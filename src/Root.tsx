import "./index.css";
import "./fonts";
import { Composition } from "remotion";
import { Demo, demoSchema } from "./demo/Demo";
import { Heist, heistSchema } from "./v01/Heist";
import { HeroPreview, HeroSheet } from "./characters/HeroSheet";
import { Part1, PART1_FRAMES, Part1Full, PART1_FULL_FRAMES } from "./v02/Part1";
import { LighthouseFull, FULL_FRAMES, LighthousePart1, V03_FRAMES } from "./v03/Part1";
import { LighthousePart2, P2_FRAMES } from "./v04/Part2";
import { LighthousePart3, P3_FRAMES } from "./v05/Part3";
import { BrandPreview, Ep2Branded, Ep3Branded, MarkSheet, WatermarkPng } from "./brand/Preview";
import { EpisodeStill, LighthouseTeaser, TEASER_FRAMES } from "./teaser/Teaser";
import { LighthousePart4, P4_FRAMES } from "./v06/Part4";
import { LighthousePart5, P5_FRAMES } from "./v07/Part5";
import { LighthousePart6, P6_FRAMES } from "./v08/Part6";
import { LighthousePart7, P7_FRAMES } from "./v09/Part7";
import { BoatmanSheet } from "./characters/BoatmanSheet";
import { LighthouseCover } from "./v03/Cover";
import { ForestCover } from "./covers/ForestCover";
import { TikTokCover, COVERS } from "./covers/TikTokCover";

// Every video = one <Composition>. Add yours below (import it, give it an id, size, fps and length).
export const RemotionRoot: React.FC = () => (
  <>
    {/* Vertical reel 1080x1920, 30fps, 8 s */}
    <Composition id="Demo" component={Demo} width={1080} height={1920} fps={30} durationInFrames={240}
      defaultProps={demoSchema} />
    {/* Same scene, horizontal 1920x1080 (YouTube) */}
    <Composition id="Demo-Wide" component={Demo} width={1920} height={1080} fps={30} durationInFrames={240}
      defaultProps={demoSchema} />
    {/* your videos */}
    {/* v02 · Persian · Part 1 — first ~12 s, code-drawn scenes, ElevenLabs Persian voice */}
    <Composition id="FA-Part1-Intro" component={Part1} width={1080} height={1920} fps={30} durationInFrames={PART1_FRAMES} />
    {/* intro + Day 1 (problem 1: the weight) */}
    <Composition id="FA-Part1" component={Part1Full} width={1080} height={1920} fps={30} durationInFrames={PART1_FULL_FRAMES} />
    {/* v03 · the lighthouse (Persian remake of the new Part 1 reference) — first shots */}
    <Composition id="FA-Lighthouse-P1" component={LighthousePart1} width={1080} height={1920} fps={30} durationInFrames={V03_FRAMES} />
    <Composition id="FA-Lighthouse-Ep1" component={LighthouseFull} width={1080} height={1920} fps={30} durationInFrames={FULL_FRAMES} />
    {/* forest cover: three boys */}
    <Composition id="Forest-Cover" component={ForestCover} width={1080} height={1920} fps={30} durationInFrames={1} />
    {/* post cover (still) */}
    {COVERS.map(({ id, ...p }) => (
      <Composition key={id} id={`TikTok-Cover-${id}`} component={TikTokCover} defaultProps={p} width={1080} height={1920} fps={30} durationInFrames={1} />
    ))}
    <Composition id="Lighthouse-Cover" component={LighthouseCover} width={1080} height={1920} fps={30} durationInFrames={1} />
    {/* v04 · the lighthouse, part 2 */}
    <Composition id="FA-Lighthouse-Ep2" component={LighthousePart2} width={1080} height={1920} fps={30} durationInFrames={P2_FRAMES} />
    <Composition id="FA-Lighthouse-Ep3" component={LighthousePart3} width={1080} height={1920} fps={30} durationInFrames={P3_FRAMES} />
    <Composition id="Brand-Preview" component={BrandPreview} width={1080} height={1920} fps={30} durationInFrames={P3_FRAMES} />
    <Composition id="FA-Lighthouse-Ep2-Brand" component={Ep2Branded} width={1080} height={1920} fps={30} durationInFrames={P2_FRAMES} />
    <Composition id="FA-Lighthouse-Ep3-Brand" component={Ep3Branded} width={1080} height={1920} fps={30} durationInFrames={P3_FRAMES} />
    <Composition id="Lighthouse-Teaser" component={LighthouseTeaser} width={1080} height={1920} fps={30} durationInFrames={TEASER_FRAMES} />
    <Composition id="Episode-Still" component={EpisodeStill} width={1080} height={1920} fps={30} durationInFrames={1} defaultProps={{ ep: 1, t: 1.5 }} />
    <Composition id="FA-Lighthouse-Ep4" component={LighthousePart4} width={1080} height={1920} fps={30} durationInFrames={P4_FRAMES} />
    <Composition id="FA-Lighthouse-Ep5" component={LighthousePart5} width={1080} height={1920} fps={30} durationInFrames={P5_FRAMES} />
    <Composition id="FA-Lighthouse-Ep6" component={LighthousePart6} width={1080} height={1920} fps={30} durationInFrames={P6_FRAMES} />
    <Composition id="FA-Lighthouse-Ep7" component={LighthousePart7} width={1080} height={1920} fps={30} durationInFrames={P7_FRAMES} />
    <Composition id="Boatman-Sheet" component={BoatmanSheet} width={2200} height={1000} fps={30} durationInFrames={1} />
    <Composition id="Mark-Sheet" component={MarkSheet} width={1080} height={600} fps={30} durationInFrames={1} />
    <Composition id="Watermark-PNG" component={WatermarkPng} width={250} height={70} fps={30} durationInFrames={1} />
    {/* main character drawn in code: sheet (still) + 6 s animated preview */}
    <Composition id="Hero-Sheet" component={HeroSheet} width={2200} height={1100} fps={30} durationInFrames={1} />
    <Composition id="Hero-Preview" component={HeroPreview} width={1080} height={1920} fps={30} durationInFrames={180} />
    {/* v01 · "You stole $10 million" — part 1 test (first ~11 s), voice: ElevenLabs Christian, take 2 */}
    <Composition id="Heist-Intro" component={Heist} width={1080} height={1920} fps={30} durationInFrames={348}
      defaultProps={heistSchema} />
  </>
);
