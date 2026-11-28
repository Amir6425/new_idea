import React from "react";
import { AbsoluteFill, Audio, interpolate, Sequence, spring, staticFile, useVideoConfig } from "remotion";
import { FONT_NUM } from "../fonts";
import { SceneBlinds, SceneLot, SceneRoom } from "./scenes";
import { Day1, DAY1_TOTAL } from "./Day1";
import { at, Captions, clamp, Grain, Hud, SEGS, TOTAL, useT } from "./ui";

// v02 · Persian · Part 1 — first ~12 s ("همین الان ده میلیون دلار دزدیدی" … "یه رد از خودش جا می‌ذاره")
// Style reference: the English reel (HUD bar, PART badge, slow push-ins, cross-fades, name tag, delta pills).
export const PART1_FRAMES = Math.ceil(TOTAL * 30);

// Title card over the parking lot (like the reference's "EVERY DOLLAR LEAVES A TRAIL"): big cream text, the key word pink.
const TitleCard: React.FC<{ from: number }> = ({ from }) => {
  const { t, f, fps } = useT();
  if (t < from) return null;
  const dim = interpolate(t, [from, from + 0.35], [0, 0.55], clamp);
  const line = (i: number) => spring({ frame: f - Math.round((from + i * 0.12) * fps), fps, config: { damping: 14, stiffness: 160 } });
  const rad = spring({ frame: f - Math.round((at("رَد") - 0.03) * fps), fps, config: { damping: 9, stiffness: 220 } });
  const st = (i: number): React.CSSProperties => ({ opacity: line(i), transform: `translateY(${(1 - line(i)) * 40}px)` });
  return (
    <AbsoluteFill>
      <AbsoluteFill style={{ background: `rgba(6,4,10,${dim})` }} />
      <div style={{ position: "absolute", top: 470, width: "100%", textAlign: "center", direction: "rtl", fontFamily: FONT_NUM, color: "#F4EAD5",
        fontSize: 150, lineHeight: 1.12, textShadow: "0 8px 30px rgba(0,0,0,.6)" }}>
        <div style={st(0)}>هر دلار</div>
        <div style={st(1)}>یه <span style={{ color: "#ff3f86", display: "inline-block", transform: `scale(${0.85 + 0.15 * rad})` }}>رَد</span></div>
        <div style={{ ...st(2), fontSize: 104 }}>از خودش جا میذاره</div>
      </div>
    </AbsoluteFill>
  );
};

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
      <TitleCard from={cutC + 0.1} />
      {t < cutC + 0.1 && <Captions />}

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

// Full Part 1 so far: intro + Day 1 (problem 1). Day 1 starts half a second after the intro's last word.
export const DAY1_START = SEGS[7][1] + 0.5;
export const PART1_FULL_FRAMES = Math.ceil((DAY1_START + DAY1_TOTAL) * 30);
export const Part1Full: React.FC = () => {
  const { fps } = useVideoConfig();
  return (
    <AbsoluteFill style={{ background: "black" }}>
      <Sequence durationInFrames={PART1_FRAMES}><Part1 /></Sequence>
      <Sequence from={Math.round(DAY1_START * fps)}><Day1 /></Sequence>
    </AbsoluteFill>
  );
};
