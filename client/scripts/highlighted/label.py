"""Label a song for the real-song rhyme benchmark from a Highlighted video frame.

Reads the final frame of a "Rhymes Highlighted" video (1920x1080), where the
whole verse is on screen with every syllable colored: OCR finds the word boxes
and the highlight color under each syllable is read from the pixels. The words
are then aligned to the song's LRCLIB lyrics, and one entry for songs.json is
printed. No lyric text is written: only LRCLIB positions, the video's line
numbers and color ids.

usage: uv run --with pillow --with numpy python label.py FRAME --name NAME \
         --title TITLE --artist ARTIST --video VIDEO_ID --lrclib ID --split dev
Needs tesseract on PATH.
"""
import argparse, csv, difflib, hashlib, io, json, re, subprocess, sys, urllib.request
import numpy as np
from PIL import Image

TOP = 95  # below the title bar
TEXT_MAX = 90  # pixels darker than this (all channels) are glyph ink


def ocr_words(img):
    rgb = np.asarray(img).astype(int)
    ink = rgb.max(axis=2) < TEXT_MAX
    mask = Image.fromarray(np.where(ink, 0, 255).astype(np.uint8))
    out = subprocess.run(
        ["tesseract", "stdin", "stdout", "--psm", "6", "tsv"],
        input=_png(mask), capture_output=True, check=True,
    ).stdout.decode()
    rows = list(csv.DictReader(io.StringIO(out), delimiter="\t", quoting=csv.QUOTE_NONE))
    words = []
    for r in rows:
        if r["level"] != "5" or not r["text"].strip():
            continue
        words.append({
            "text": r["text"], "line": (int(r["block_num"]), int(r["par_num"]), int(r["line_num"])),
            "x": int(r["left"]), "y": int(r["top"]), "w": int(r["width"]), "h": int(r["height"]),
        })
    return words


def _png(im):
    b = io.BytesIO(); im.save(b, "PNG"); return b.getvalue()


def find_palette(rgb, height):
    """Colors that fill solid patches. Anti-aliased edges blend two colors but
    never fill a patch, so blends stay out of the palette."""
    a = rgb[TOP:]
    k = max(1, int(height / 10))
    step = max(1, k)
    sub = a[k:-k:step, k:-k:step]
    solid = np.ones(sub.shape[:2], bool)
    for dy in (-k, 0, k):
        for dx in (-k, 0, k):
            shifted = a[k + dy:a.shape[0] - k + dy:step, k + dx:a.shape[1] - k + dx:step]
            solid &= np.abs(shifted[:sub.shape[0], :sub.shape[1]] - sub).max(2) <= 8
    px = sub[solid]
    sat = px.max(1) - px.min(1)
    colored = px[sat > 40]
    q = (colored // 8) * 8 + 4
    vals, counts = np.unique(q, axis=0, return_counts=True)
    # A color needs a couple of syllables' worth of solid patches to count.
    min_count = max(8, 0.25 * (height / step) ** 2)
    clusters = []  # [summed color, count]
    for i in np.argsort(-counts):
        v = vals[i]
        for c in clusters:
            if dist(c[0] / c[1], v) <= 30:
                c[0] = c[0] + v * counts[i]; c[1] += counts[i]; break
        else:
            clusters.append([v * counts[i], counts[i]])
    palette = [tuple(int(x) for x in c[0] / c[1]) for c in clusters if c[1] >= min_count]
    white = (px.min(1) >= 228) & (sat < 12)
    if white.sum() >= min_count:
        palette.append((250, 250, 250))
    return palette


def snap(pixels, palette):
    pal = np.array(palette)
    d = np.sqrt(((pixels[:, None, :] - pal[None, :, :]) ** 2).sum(-1))
    idx = d.argmin(1)
    idx[d.min(1) > 26] = -1
    return idx


def runs_under(rgb, wd, band, palette, min_run):
    y0, y1 = band
    x0, x1 = wd["x"], wd["x"] + wd["w"]
    labels = []
    for x in range(x0, x1):
        ids = snap(rgb[y0:y1, x], palette)
        ids = ids[ids >= 0]
        if len(ids) >= 3:
            vals, counts = np.unique(ids, return_counts=True)
            labels.append(int(vals[counts.argmax()]))
        else:
            labels.append(None)
    runs, cur, start = [], None, 0
    for i, c in enumerate(labels + ["END"]):
        if c == cur:
            continue
        if cur is not None and i - start >= min_run:
            if runs and runs[-1]["id"] == cur and x0 + start - runs[-1]["x1"] <= 2 * min_run:
                runs[-1]["x1"] = x0 + i - 1
            else:
                runs.append({"id": cur, "x0": x0 + start, "x1": x0 + i - 1})
        cur, start = (None if c == "END" else c), i
    return runs


def dist(a, b):
    return sum((x - y) ** 2 for x, y in zip(a, b)) ** 0.5


def read_frame(path):
    img = Image.open(path).convert("RGB")
    words = [w for w in ocr_words(img) if w["y"] > TOP]
    height = np.median([w["h"] for w in words])
    scale = 1
    if height < 30:
        # Long verses shrink to fit the screen; OCR needs bigger glyphs. Colors
        # are still read at the original size, where they aren't resampled.
        scale = int(np.ceil(40 / height))
        big = img.resize((img.width * scale, img.height * scale), Image.LANCZOS)
        words = []
        for w in ocr_words(big):
            for k in ("x", "y", "w", "h"):
                w[k] = round(w[k] / scale)
            if w["y"] > TOP:
                words.append(w)
        height = np.median([w["h"] for w in words])
    rgb = np.asarray(img).astype(int)
    palette = find_palette(rgb, height)
    lines = {}
    for w in words:
        lines.setdefault(w["line"], []).append(w)
    half, min_run = max(3, int(0.4 * height)), max(3, int(0.15 * height))
    for ws in lines.values():
        center = int(np.median([w["y"] + w["h"] / 2 for w in ws if w["h"] < 1.6 * height]))
        for w in ws:
            w["runs"] = runs_under(rgb, w, (center - half, center + half), palette, min_run)
    return words



parser = argparse.ArgumentParser()
parser.add_argument("frame")
for flag in ("name", "title", "artist", "video"):
    parser.add_argument(f"--{flag}", required=True)
parser.add_argument("--lrclib", type=int, required=True)
parser.add_argument("--split", choices=("dev", "heldout"), required=True)
args = parser.parse_args()
words_in_frame = read_frame(args.frame)


def norm(word):
    word = word.lower().replace("’", "'").replace("‘", "'").replace("|", "i")
    return re.sub(r"[^a-z0-9']", "", word).strip("'")


req = urllib.request.Request(f"https://lrclib.net/api/get/{args.lrclib}", headers={"User-Agent": "rapviz-benchmark"})
plain = json.load(urllib.request.urlopen(req, timeout=20))["plainLyrics"]
lrc = [(li, wi, norm(w)) for li, line in enumerate(plain.split("\n")) for wi, w in enumerate(line.split())]

video_lines, prev = [], None
for w in words_in_frame:
    key = tuple(w["line"])
    if key != prev:
        video_lines.append([]); prev = key
    video_lines[-1].append(w)
# Colors in syllable order, each once: "nasty" is [lime, cyan].
vid = [(vl, norm(w["text"]), list(dict.fromkeys(r["id"] for r in w["runs"])))
       for vl, ws in enumerate(video_lines) for w in ws]

a = [t[1] for t in vid]
b = [t[2] for t in lrc]
pairs = []
sm = difflib.SequenceMatcher(None, a, b, autojunk=False)
for op, i1, i2, j1, j2 in sm.get_opcodes():
    if op == "equal":
        pairs += zip(range(i1, i2), range(j1, j2))
    elif op == "replace" and i2 - i1 == j2 - j1:
        for i, j in zip(range(i1, i2), range(j1, j2)):
            if difflib.SequenceMatcher(None, a[i], b[j]).ratio() >= 0.5:
                pairs.append((i, j))

# Keep the aligned run that covers the verse: drop stray matches far outside it.
matched = sorted(j for _, j in pairs)
lo, hi = matched[len(matched) // 20], matched[-1 - len(matched) // 20]
span = max(30, (hi - lo) // 4)
pairs = [(i, j) for i, j in pairs if lo - span <= j <= hi + span]

words = [[lrc[j][0], lrc[j][1], vid[i][0], vid[i][2]] for i, j in pairs]
print(f"{args.name}: {len(pairs)}/{len(vid)} video words aligned, {len(video_lines)} lines, "
      f"{sum(1 for w in words if w[3])} highlighted", file=sys.stderr)
json.dump({
    "name": args.name, "title": args.title, "artist": args.artist, "video": args.video,
    "lrclib": args.lrclib, "split": args.split,
    "lyricsSha1": hashlib.sha1(plain.encode()).hexdigest(), "words": words,
}, sys.stdout)
