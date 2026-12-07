/**
 * Original verses (written for this benchmark, not from any song), each
 * annotated with the rhymes a listener would hear. `word/X` puts a word in
 * rhyme group X; untagged words shouldn't be highlighted. Each verse targets
 * one kind of rhyme so a score change points at its cause.
 *
 * Convention, as in rhyme breakdown videos and the RapViz paper: words rhyme
 * when they share their vowel sounds from the stressed syllable on
 * (assonance), whatever consonants end them. A stressed word and the
 * unstressed word after it can rhyme as one ("get it" / "forget it").
 */
export const VERSES: Record<string, string> = {
  perfect: `Came/A up from the rain/A with a pain/A in my chest/B
Now I'm on the train/A to the top/C and I'm the best/B
Never gonna stop/C till I'm sittin' on the crest/B`,

  // "talk" and "block" rhyme for most American rappers (cot-caught merger).
  merger: `Caught/D a lot/D of the talk/D on the block/D
Every walk/D with the squad/D and we never gon' stop/D`,

  multisyllabic: `Keep/E the beat/E steady/F, I been ready/F already/F
Got the heat/E heavy/F, I'm the reason they be petty/F`,

  // "resent me" rhymes with "Bentley" across a word boundary.
  phrase: `Pull up in the Bentley/G, all the haters resent/G me/G
Every day they pretend/H, but they never been friends/H`,

  trailing: `I just want the money, so I go and get/I it/I
If they never/I wanna pay me, I will not forget/I it/I`,

  lineFinal: `Everybody wanna see/J me/J
Now they all wanna be/J me/J
Ain't nobody gonna free/J me/J`,

  slang: `Me and brodie/K lowkey/K showin'/L out/M
Every homie/K rollin/L, we knowin'/L what it's about/M`,

  dense: `Cold/N in the zone/N, I'm alone/N on the throne/N
Told/N 'em I'm grown/N, now I'm known/N for the tone/N`,

  // "sit" / "beast" and "bet" / "back" share near vowels but don't rhyme.
  nearVowels: `Sit in the back/P, I'm a beast with the pack/P
Bet/Q on the track/P, never left/Q on the map/P`,

  // Unstressed endings all reduce to the same "uh" sound.
  schwa: `Better/R get/R it/R, I would never/R let/R it/R go/S
Told/S you so, every letter/R that I said/R it/R`,

  stanza: `Up in the morning/F, I been working since/H the dawn/C
Every day/D I'm grinding till/H the lights are gone/C
Never stopping/F, never dropping/F, I just keep it moving/G on/C
Took my pain/D and made/D a lane/D, now I'm proving/G I belong/C`,

  // "good" / "food", "cut" / "hot" and "bit" / "bet" are near misses.
  nearVowels2: `Bit by bit I bet it all/V, the cut was hot/V
Good/T food/U in the hood/T, a mood/U`,

  // Compounds rhyme on their second half.
  compounds: `Sunlight/W on the street/X, it's a beautiful night/W
Moonlight/W on the beat/X, I'ma treat/X it right/W`,

  ing: `Talking/Z and walking/Z, nothing/Y is stopping/Z me
Running/Y and gunning/Y, coming/Y for the money`,

  // Words said again ("y'all", "ain't") aren't rhymes with themselves.
  repeats: `Y'all ain't ready/A for the heavy/A
Y'all ain't steady/A, I'm already/A`,

  // Particles in phrasal verbs are stressed: "pull up", "show out".
  particles: `I pull up/A, then I show out/B in front/A of the crowd/B
Turn it up/A, cut/A it off/C, and the boss/C is proud/B`,

  // "to" tucks onto the word before it like a pronoun.
  trailingTo: `Call me the master/D, I'm faster/D than the last/D to/D try/E
Got the answer/D, I'm a dancer/D, tell me why/E`,

  // Nothing here rhymes; anything highlighted is a false positive.
  none: `Coffee on the counter and a letter from my uncle
Sunlight through the window as the neighbors start to wake`,
};
