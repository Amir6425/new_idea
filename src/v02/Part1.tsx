import React from "react";
import { AbsoluteFill, Audio, interpolate, Sequence, staticFile, useVideoConfig } from "remotion";
import { SceneBlinds, SceneLot, SceneRoom } from "./scenes";
import { at, Captions, clamp, Grain, Hud, SEGS, TOTAL, useT } from "./ui";

// v02 · Persian · Part 1 — first ~12 s ("همین الان ده میلیون دلار دزدیدی" … "یه رد از خودش جا می‌ذاره")
// Style reference: the English reel (HUD bar, PART badge, slow push-ins, cross-fades, name tag, delta pills).
export const PART1_FRAMES = Math.ceil(TOTAL * 30);

const Fade: React.FC<{ from: number; to: number; children: React.ReactNode }> = ({ from, to, children }) => {
  const { t } = useT();
  const o = interpolate(t, [from - 0.25, from + 0.25, to - 0.25, to + 0.25], [0, 1, 1, 0], clamp);
  if (o <= 0) return null;
  return <AbsoluteFill style={{ opacity: o }}>{children}</AbsoluteFill>;
};

export const Part1: React.FC = () => {
  const { t } = useT();
  const { fps } = useVideoConfig();
  const s = (x: number) => Math.round(x * fps);
  const tTen = at("ده"), tStoleEnd = SEGS[1][1], tNow = at("الان"), tTrail = at("رَد");
  const cutB = SEGS[3][1] + 0.35, cutC = SEGS[5][1] + 0.35; // fade starts only after the sentence has fully ended
  const cash = interpolate(t, [tTen, tStoleEnd], [0, 10_000_000], { ...clamp, easing: (x) => 1 - (1 - x) ** 3 });
  const sus = interpolate(t, [tTrail, tTrail + 0.4], [0, 5], clamp);
  return (
    <AbsoluteFill style={{ background: "black" }}>
      <Fade from={-1} to={cutB}><SceneRoom /></Fade>
      <Fade from={cutB} to={cutC}><SceneBlinds /></Fade>
      <Fade from={cutC} to={99}><SceneLot /></Fade>
      <Grain />
      <Hud cash={cash} bank={0} sus={sus} cashDelta={{ at: tStoleEnd, text: "+$۱۰,۰۰۰,۰۰۰" }} susDelta={{ at: tTrail + 0.1, text: "+۵٪" }} />
      {/* episode badge slot (DayBadge from ./ui) is empty in Part 1; next part: <DayBadge text="Day 1" /> */}
      <Captions />

      <Audio src={staticFile("voice/v02_part1_fa.wav")} />
      <Audio src={staticFile("sfx/drone.wav")} volume={0.25} />
      <Sequence from={s(tStoleEnd - 0.02)}><Audio src={staticFile("sfx/impact.wav")} volume={0.45} /></Sequence>
      {[0, 1, 2, 3].map((i) => (
        <Sequence key={i} from={s(at("چهارتا") + i * 0.26)}><Audio src={staticFile("sfx/thud.wav")} volume={0.35} /></Sequence>
      ))}
      <Sequence from={s(cutB - 0.25)}><Audio src={staticFile("sfx/whoosh.wav")} volume={0.3} /></Sequence>
      <Sequence from={s(tNow - 1.45)}><Audio src={staticFile("sfx/riser.wav")} volume={0.3} /></Sequence>
      <Sequence from={s(tNow - 0.02)}><Audio src={staticFile("sfx/impact.wav")} volume={0.75} /></Sequence>
      <Sequence from={s(tNow)}><Audio src={staticFile("sfx/siren.wav")} volume={0.2} /></Sequence>
      <Sequence from={s(cutC - 0.25)}><Audio src={staticFile("sfx/whoosh.wav")} volume={0.3} /></Sequence>
      <Sequence from={s(tTrail)}><Audio src={staticFile("sfx/ping.wav")} volume={0.45} /></Sequence>
    </AbsoluteFill>
  );
};
