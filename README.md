# rapviz 🔥

_Visualize your bars right in the browser!_

- [rapviz 🔥](#rapviz-)
  - [About](#about)
  - [Usage](#usage)
    - [Client](#client)
    - [Rhyme benchmarks](#rhyme-benchmarks)
  - [See more](#see-more)

## About

This project was inspired by one of my favourite YouTube trends, the "rap visualizer" video. Take a look a Genius' [Check The Rhyme](https://youtube.com/watch?v=1VNHp_flJKE) or [Vox's Rap Deconstructed](https://youtube.com/watch?v=QWveXdj6oZU) as examples. We thought we could leverage NLP, a couple of free APIs, and some basic React to create a website that generates these kinds of 'highlighted' rhymes. Introducing: `rapviz`!

rapviz is a static React app; there's no server. Rhymes are found in the browser using the [CMU Pronouncing Dictionary](http://www.speech.cs.cmu.edu/cgi-bin/cmudict): words rhyme when their vowel sounds match from a stressed syllable on, the way breakdown videos color them. Lyrics come from [LRCLIB](https://lrclib.net), either by search or from what you're playing on Spotify. You can also paste your own bars or open a `.txt`/`.lrc` file.

## Usage

Head to <https://rapviz.michaeldemar.co> to try it out!

### Client

The client is a React app built with Vite. It needs Node 24 (see `client/.nvmrc`).

```sh
cd client
npm install
npm run dev     # http://localhost:3000
npm test
npm run build
```

### Rhyme benchmarks

Rhyme detection is scored against labeled verses, by how many pairs of words it groups the same way the labels do.

- `src/rhymes/benchmark/` holds verses I wrote and labeled. They run in CI with `npm test`.
- `src/rhymes/benchmark/real/` holds real songs, labeled from the colors in [Highlighted](https://www.youtube.com/@Highlighted)'s "Rhymes Highlighted" videos. Only word positions and colors are stored; the lyrics come from LRCLIB when you run `npm run bench:real`. This is the benchmark to tune against. See `scripts/highlighted/README.md` to add songs.

## See more

- [The original DevPost submission](https://devpost.com/software/rapviz-breakdown-your-favourite-lyricist-s-rhyme-schemes)
- [Project write-up](https://michaeldemar.co/projects/rapviz)
