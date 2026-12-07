# Labeling songs from Highlighted videos

The real-song benchmark (`src/rhymes/benchmark/real`) takes its gold labels
from Highlighted's "Rhymes Highlighted" videos
(<https://www.youtube.com/@Highlighted>). Each video ends on the whole verse
with every syllable colored by its sound, held for a few seconds before it
fades out.

To add a song:

1. Take some 1920x1080 frames from the last seven seconds of the video, and
   pick the clearest one (the full verse, before the fade):
   `uv run --with pillow --with numpy python pick_frame.py frames/*.png`
2. Find the song on LRCLIB (`https://lrclib.net/api/search?track_name=...&artist_name=...`)
   and note its id.
3. Label it, which needs `tesseract` on PATH:
   ```sh
   uv run --with pillow --with numpy python label.py FRAME --name allcaps \
     --title "All Caps" --artist "MF DOOM" --video OKHXsgY6-pE \
     --lrclib 2000297 --split dev
   ```
   It prints how many of the frame's words lined up with the LRCLIB lyrics
   (expect over 90%) and one JSON entry. Add the entry to `songs.json`.
4. Check the colors against the frame: OCR and color reading both make
   mistakes on very small text. Videos of long verses shrink the text to fit,
   and below about 12px a line it isn't reliable.
5. Run `npm run bench:real`.

Keep about a third of the songs as `heldout`, and look at their score only
as a total once you're done tuning, or they stop telling you anything.
