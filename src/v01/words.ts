// Word timings (seconds) for voice take 2, measured from the audio's silences and checked clip by clip with Whisper.
// Each caption chunk holds at most 3 words. "t" = when the word starts being spoken.
export type Word = { w: string; t: number; end: number };
export type Chunk = Word[];

export const CHUNKS: Chunk[] = [
  [{ w: "You", t: 0.1, end: 0.28 }, { w: "just", t: 0.28, end: 0.5 }, { w: "stole", t: 0.5, end: 0.81 }],
  [{ w: "10", t: 0.91, end: 1.35 }, { w: "million", t: 1.35, end: 1.85 }, { w: "dollars.", t: 1.85, end: 2.35 }],
  [{ w: "It's", t: 2.72, end: 2.92 }, { w: "sitting", t: 2.92, end: 3.22 }, { w: "on", t: 3.22, end: 3.33 }],
  [{ w: "a", t: 3.33, end: 3.4 }, { w: "motel", t: 3.4, end: 3.76 }, { w: "bed", t: 3.76, end: 3.97 }],
  [{ w: "in", t: 4.29, end: 4.4 }, { w: "four", t: 4.55, end: 4.78 }],
  [{ w: "duffel", t: 4.84, end: 5.1 }, { w: "bags.", t: 5.16, end: 5.52 }],
  [{ w: "And", t: 5.97, end: 6.08 }, { w: "the", t: 6.08, end: 6.16 }],
  [{ w: "hard", t: 6.16, end: 6.32 }, { w: "part?", t: 6.39, end: 6.58 }],
  [{ w: "It", t: 7.16, end: 7.22 }, { w: "starts", t: 7.29, end: 7.84 }],
  [{ w: "NOW.", t: 8.0, end: 8.39 }],
  [{ w: "Because", t: 9.04, end: 9.29 }, { w: "every", t: 9.41, end: 9.68 }, { w: "dollar", t: 9.68, end: 10.17 }],
  [{ w: "leaves", t: 10.38, end: 10.64 }, { w: "a", t: 10.64, end: 10.72 }, { w: "trail.", t: 10.72, end: 11.02 }],
];

// Story beats used by the visuals (seconds)
export const BEAT = {
  stole: 0.5,
  tenStart: 0.91,
  millionLock: 2.35,
  motelCut: 2.6,
  motelWord: 3.4,
  bags: [4.29, 4.55, 4.84, 5.16],
  hardPart: 5.97,
  starts: 7.29,
  now: 8.0,
  trailCut: 8.85,
  every: 9.41,
  trailWord: 10.72,
  end: 11.6,
};
