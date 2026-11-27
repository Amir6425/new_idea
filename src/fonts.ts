import { continueRender, delayRender, staticFile } from "remotion";

// Persian fonts: IRANSansX (Farsi numerals) from the repo's "IranSansX Pro.rar" — DemiBold for text/labels,
// Black for headlines and hero numbers. Vazirmatn / Lalezar (SIL OFL) are still in public/fonts/ as alternatives.
// Your own fonts: drop the .ttf into public/fonts/ and change the family/file below — every style reads these two names.
export const FONT_TEXT = "IRANSansX Text";
export const FONT_NUM = "IRANSansX Black";
// Same family with Latin digits (0-9) — for English captions and numbers in English videos.
export const FONT_LATIN = "IRANSansX Latin";

const fonts: [string, string][] = [
  [FONT_TEXT, "fonts/IRANSansXFaNum-DemiBold.ttf"],
  [FONT_NUM, "fonts/IRANSansXFaNum-Black.ttf"],
  [FONT_LATIN, "fonts/IRANSansX-ExtraBold.ttf"],
];

const handle = delayRender("Loading fonts");
Promise.all(
  fonts.map(([family, file]) => {
    const face = new FontFace(family, `url('${staticFile(file)}') format('truetype')`);
    return face.load().then((f) => document.fonts.add(f));
  }),
)
  .then(() => continueRender(handle))
  .catch((err) => console.error("Font load failed", err));
