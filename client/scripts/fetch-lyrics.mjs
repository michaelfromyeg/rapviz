// Caches the LRCLIB lyrics the real-song benchmark reads, in .cache/lrclib.
import { createHash } from "node:crypto";
import { existsSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";

const songs = JSON.parse(
    readFileSync(
        new URL("../src/rhymes/benchmark/real/songs.json", import.meta.url),
    ),
);
const dir = new URL("../.cache/lrclib/", import.meta.url);
mkdirSync(dir, { recursive: true });

for (const song of songs) {
    const file = new URL(`${song.lrclib}.json`, dir);
    if (existsSync(file)) continue;
    const response = await fetch(`https://lrclib.net/api/get/${song.lrclib}`, {
        headers: { "User-Agent": "rapviz-benchmark" },
    });
    if (!response.ok)
        throw new Error(`${song.name}: LRCLIB ${response.status}`);
    const { plainLyrics } = await response.json();
    const sha1 = createHash("sha1").update(plainLyrics).digest("hex");
    if (sha1 !== song.lyricsSha1) {
        throw new Error(`${song.name}: LRCLIB lyrics changed since labeling`);
    }
    writeFileSync(file, JSON.stringify({ plainLyrics }));
    console.log(`fetched ${song.name}`);
}
