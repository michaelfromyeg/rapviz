# rapviz 🔥

_Visualize your bars right in the browser!_

- [rapviz 🔥](#rapviz-)
  - [About](#about)
  - [Usage](#usage)
    - [Client](#client)
  - [See more](#see-more)

## About

This project was inspired by one of my favourite YouTube trends, the "rap visualizer" video. Take a look a Genius' [Check The Rhyme](https://youtube.com/watch?v=1VNHp_flJKE) or [Vox's Rap Deconstructed](https://youtube.com/watch?v=QWveXdj6oZU) as examples. We thought we could leverage NLP, a couple of free APIs, and some basic React to create a website that generates these kinds of 'highlighted' rhymes. Introducing: `rapviz`!

rapviz is a static React app; there's no server. Rhymes are found in the browser using the [CMU Pronouncing Dictionary](http://www.speech.cs.cmu.edu/cgi-bin/cmudict): words rhyme when their vowel sounds match from the last stressed syllable on, and runs of matching vowels across several words count as multisyllabic rhymes. Lyrics come from [LRCLIB](https://lrclib.net), either by search or from what you're playing on Spotify. You can also paste your own bars or open a `.txt`/`.lrc` file.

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

## See more

- [The original DevPost submission](https://devpost.com/software/rapviz-breakdown-your-favourite-lyricist-s-rhyme-schemes)
- [Project write-up](https://michaeldemar.co/projects/rapviz)
