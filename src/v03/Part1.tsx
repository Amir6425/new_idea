import React from "react";
import { AbsoluteFill, Audio, Easing, interpolate, random, Sequence, spring, staticFile, useVideoConfig } from "remotion";
import { FONT_NUM } from "../fonts";
import { Hero } from "../characters/Hero";
import { atIn, BareCtx, Captions, clamp, Grain, useT, Vignette, Word } from "../v02/ui";
import { Beam, Boat, DockPlanks, L, Lighthouse, Rain, Sea, Sky } from "./world";
import timing from "./timing.json";
import { B_TOTAL, LighthousePartB } from "./PartB";

// v03 · the lighthouse — Persian remake of the "new Part 1 reference", first shots (until "…غیبش زد").
// Shot list follows the reference: wide lighthouse in rain → dock + boat leaving (boatman shouts) → the tower door.
type W = Word & { sp?: string };
const WORDS = timing.words as W[];
const CHUNKS = timing.chunks as W[][];
const SEGS = timing.segs as [number, number, string][];
export const V03_TOTAL = timing.total as number;
export const V03_FRAMES = Math.ceil(V03_TOTAL * 30);
const at = (w: string, n = 0) => atIn(WORDS, w, n);
const CUT1 = SEGS[0][1] + 0.3; // wide → dock
const CUT2 = SEGS[2][1] + 0.3; // dock → door
const blinkAt = (t: number, times: number[]) => Math.max(0, ...times.map((b) => interpolate(t, [b, b + 0.06, b + 0.14], [0, 1, 0], clamp)));

// ═════════ shot 1 — wide: the lighthouse on its rock, a long dock, rain, the beam turning
const ShotWide: React.FC = () => {
  const { t } = useT();
  const push = interpolate(t, [0, CUT1 + 0.4], [1, 1.07]);
  const flash = interpolate(t, [1.6, 1.65, 1.8, 1.85, 2.05], [0, 0.35, 0.05, 0.25, 0], clamp);
  return (
    <AbsoluteFill style={{ background: "#0a1024", overflow: "hidden" }}>
      <AbsoluteFill style={{ transform: `scale(${push})`, transformOrigin: "62% 55%" }}>
        <Sky horizon={1040} moon={[240, 250]} />
        <Sea horizon={1040} glitterX={240} />
        <Beam x={700} y={464} period={6.5} />
        <svg width={1080} height={1920} style={{ position: "absolute", inset: 0 }}>
          <g transform="translate(700 1110)"><Lighthouse /></g>
          {/* dock from the island down to the bottom-left corner */}
          <DockPlanks pts={[[-80, 1920], [260, 1920], [610, 1150], [540, 1150]]} n={22} />
          {[[40, 1880], [220, 1880], [300, 1560], [420, 1560], [500, 1300], [575, 1300]].map(([x, y], i) => (
            <rect key={i} x={x - 8} y={y} width={16} height={60 - i * 6} fill="#3d2a1c" stroke={L} strokeWidth={3} />
          ))}
          {/* little lamp at the end of the dock */}
          <circle cx={585} cy={1130} r={40} fill="#ffcf7a" opacity={0.25} />
          <circle cx={585} cy={1130} r={8} fill="#ffe9a6" />
        </svg>
        {/* you, tiny, at the end of the dock */}
        <div style={{ position: "absolute", left: 540, top: 1052 }}><Hero width={46} expression="neutral" /></div>
      </AbsoluteFill>
      <Rain />
      <AbsoluteFill style={{ background: "#dfe8ff", opacity: flash }} />
      <Vignette s={0.7} />
    </AbsoluteFill>
  );
};

// ═════════ shot 2 — on the dock: the boat pulls away, the boatman shouts back
const ShotDock: React.FC = () => {
  const { t, f, fps } = useT();
  const k = interpolate(t, [CUT1, CUT2 + 0.3], [0, 1], { ...clamp, easing: Easing.inOut(Easing.quad) });
  const bx = interpolate(k, [0, 1], [520, 830]);
  const bs = interpolate(k, [0, 1], [1.0, 0.45]);
  const by = interpolate(k, [0, 1], [1090, 1062]);
  const wave = spring({ frame: f - Math.round(at("هفت") * fps), fps, config: { damping: 14 } }) - spring({ frame: f - Math.round((at("سَر") + 0.2) * fps), fps, config: { damping: 14 } });
  const expr = t >= at("هیچ‌وقت") ? "worried" : "neutral";
  return (
    <AbsoluteFill style={{ background: "#0a1024", overflow: "hidden" }}>
      <Sky horizon={1060} moon={[300, 230]} />
      <Sea horizon={1060} glitterX={300} />
      <Beam x={1200} y={700} period={6.5} len={1800} opacity={0.25} />
      <svg width={1080} height={1920} style={{ position: "absolute", inset: 0 }}>
        <g transform={`translate(${bx} ${by}) scale(${bs})`}><Boat wave={t * 2.2} /></g>
        <ellipse cx={bx} cy={by + 26 * bs} rx={170 * bs} ry={8 * bs} fill="#e9e5d0" opacity={0.12} />
        {/* dock, foreground lower-left */}
        <DockPlanks pts={[[-60, 1920], [620, 1920], [470, 1500], [-60, 1500]]} n={12} />
        <rect x={430} y={1420} width={34} height={180} fill="#3d2a1c" stroke={L} strokeWidth={4} />
        <rect x={150} y={1430} width={30} height={90} fill="#3d2a1c" stroke={L} strokeWidth={4} />
        <path d="M447 1430 Q300 1470 165 1440" stroke="#c9b08a" strokeWidth={5} fill="none" />
      </svg>
      <div style={{ position: "absolute", left: 150, top: 1050 }}>
        <Hero width={260} expression={expr} blink={blinkAt(t, [6.2, 9.4, 11.2])} look={{ x: 1, y: -0.2 }}
          armL={{ shoulder: 10, elbow: 0 }} armR={{ shoulder: 10 + wave * 150, elbow: wave * 30 }} />
      </div>
      <Rain />
      <Vignette s={0.7} />
    </AbsoluteFill>
  );
};

// ═════════ shot 3 — the tower door: you walk up, reach for the ring, it swings open
const ShotDoor: React.FC = () => {
  const { t, f, fps } = useT();
  const walk = interpolate(t, [CUT2 - 0.1, CUT2 + 2.0], [0, 1], { ...clamp, easing: Easing.out(Easing.quad) });
  const hx = interpolate(walk, [0, 1], [1150, 690]);
  const bob = walk < 1 ? Math.abs(Math.sin(f * 0.45)) * 10 : 0;
  const reach = spring({ frame: f - Math.round(at("پیش…") * fps), fps, config: { damping: 14 } });
  const open = interpolate(t, [at("غیبش"), at("غیبش") + 1.0], [0, 1], { ...clamp, easing: Easing.inOut(Easing.cubic) });
  const lamp = 0.85 + 0.15 * Math.sin(t * 9) * random(`lf${Math.floor(t * 8)}`);
  const push = interpolate(t, [CUT2, V03_TOTAL], [1, 1.06]);
  return (
    <AbsoluteFill style={{ background: "#0b0e16", overflow: "hidden" }}>
      <AbsoluteFill style={{ transform: `scale(${push})`, transformOrigin: "40% 55%" }}>
        <svg width={1080} height={1920} style={{ position: "absolute", inset: 0 }}>
          <defs>
            <linearGradient id="wallG" x1="0" y1="0" x2="1" y2="0">
              <stop offset="0" stopColor="#d9d2c2" /><stop offset="0.6" stopColor="#bfb8a8" /><stop offset="1" stopColor="#6f6a60" />
            </linearGradient>
            <radialGradient id="sconce"><stop offset="0" stopColor="#ffd98a" stopOpacity="0.85" /><stop offset="1" stopColor="#ffd98a" stopOpacity="0" /></radialGradient>
          </defs>
          {/* night beyond the tower edge */}
          <rect width={1080} height={1920} fill="#0d1322" />
          {/* the tower wall, curved */}
          <path d="M-40 0 L860 0 Q930 960 860 1920 L-40 1920 Z" fill="url(#wallG)" stroke={L} strokeWidth={6} />
          {new Array(22).fill(0).map((_, i) => (
            <line key={i} x1={-40} y1={i * 90} x2={870} y2={i * 90} stroke="#a59e8e" strokeWidth={2} opacity={0.5} />
          ))}
          {new Array(40).fill(0).map((_, i) => {
            const y = Math.floor(i / 4) * 90 + 10, x = (i % 4) * 230 + ((Math.floor(i / 4) % 2) * 115) + 40;
            return <line key={i} x1={x} y1={y} x2={x} y2={y + 70} stroke="#a59e8e" strokeWidth={2} opacity={0.45} />;
          })}
          {/* teal band */}
          <path d="M-40 300 L880 300 Q890 360 880 420 L-40 420 Z" fill="#2f5d62" stroke={L} strokeWidth={5} />
          {/* stone frame + arched door */}
          <path d="M190 1560 L190 900 Q190 690 430 690 Q670 690 670 900 L670 1560 Z" fill="#8f897c" stroke={L} strokeWidth={6} />
          <path d="M230 1560 L230 910 Q230 735 430 735 Q630 735 630 910 L630 1560 Z" fill="#090b10" />
          {/* faint warm light inside when it opens */}
          <path d="M230 1560 L230 910 Q230 735 430 735 Q630 735 630 910 L630 1560 Z" fill="#ffb44a" opacity={0.18 * open} />
          <g transform={`translate(230 0) scale(${1 - open * 0.82} 1) translate(-230 0)`}>
            <path d="M230 1560 L230 910 Q230 735 430 735 Q630 735 630 910 L630 1560 Z" fill="#6a4529" stroke={L} strokeWidth={6} />
            {[300, 370, 440, 510, 580].map((x) => <line key={x} x1={x} y1={760} x2={x} y2={1560} stroke="#4b301c" strokeWidth={4} />)}
            {[880, 1350].map((y) => (
              <g key={y}>
                <rect x={232} y={y} width={396} height={26} fill="#2a2a2e" stroke={L} strokeWidth={3} />
                {[260, 330, 400, 470, 540, 600].map((x) => <circle key={x} cx={x} cy={y + 13} r={5} fill="#5a5a60" />)}
              </g>
            ))}
            <circle cx={430} cy={1050} r={52} fill="#c39a4a" stroke={L} strokeWidth={5} />
            <circle cx={430} cy={1050} r={38} fill="#1c2436" />
            <circle cx={418} cy={1038} r={10} fill="#5b6c8f" opacity={0.6} />
            {/* iron ring handle */}
            <circle cx={590} cy={1180} r={10} fill="#2a2a2e" />
            <path d={`M574 1188 Q590 ${1236 + reach * 4} 606 1188`} fill="none" stroke="#2a2a2e" strokeWidth={8} />
          </g>
          {/* stone step + wet ground */}
          <rect x={170} y={1556} width={520} height={34} fill="#7d776b" stroke={L} strokeWidth={5} />
          <rect x={-40} y={1588} width={1160} height={340} fill="#262a33" />
          <ellipse cx={520} cy={1700} rx={240} ry={26} fill="#3b465e" opacity={0.6} />
          <ellipse cx={520} cy={1700} rx={120} ry={10} fill="#ffd98a" opacity={0.12 + 0.2 * open} />
          {/* wall lantern */}
          <circle cx={780} cy={860} r={210} fill="url(#sconce)" opacity={lamp} />
          <rect x={760} y={790} width={40} height={64} rx={6} fill="#ffe2a0" stroke={L} strokeWidth={4} />
          <path d="M754 790 L806 790 L796 772 L764 772 Z" fill="#2a2a2e" stroke={L} strokeWidth={3} />
          <path d="M780 772 L780 742 L830 742" stroke="#2a2a2e" strokeWidth={6} fill="none" />
        </svg>
        <div style={{ position: "absolute", left: hx, top: 1090 - bob }}>
          <Hero width={240} expression={t >= at("غیبش") ? "worried" : "neutral"} blink={blinkAt(t, [13.6, 16.0])} look={{ x: -1, y: 0 }}
            armL={{ shoulder: 10 + reach * 72, elbow: reach * 10 }} armR={{ shoulder: 10, elbow: 0 }} />
        </div>
      </AbsoluteFill>
      <Rain opacity={0.45} />
      <Vignette s={0.75} />
    </AbsoluteFill>
  );
};

// speaker tag above the caption while the boatman talks (like "MOSS" in the reference)
const SpeakerTag: React.FC = () => {
  const { t } = useT();
  const on = SEGS.some(([a, b, sp]) => sp === "b" && t >= a - 0.06 && t < b + 0.4);
  if (!on) return null;
  return (
    <div style={{ position: "absolute", top: 1490 - 64 - 58, width: "100%", textAlign: "center", fontFamily: FONT_NUM, fontSize: 30, color: "#5dff9b",
      direction: "rtl", textShadow: "0 2px 10px rgba(0,0,0,.9)" }}>قایقران</div>
  );
};

const Shot: React.FC<{ from: number; to: number; children: React.ReactNode }> = ({ from, to, children }) => {
  const { t } = useT();
  const o = interpolate(t, [from - 0.15, from + 0.15, to - 0.15, to + 0.15], [0, 1, 1, 0], clamp);
  if (o <= 0) return null;
  return <AbsoluteFill style={{ opacity: o }}>{children}</AbsoluteFill>;
};

export const LighthousePart1: React.FC = () => {
  const { fps } = useVideoConfig();
  const bare = React.useContext(BareCtx);
  const s = (x: number) => Math.round(x * fps);
  const { t } = useT();
  const fadeIn = interpolate(t, [0, 0.4], [0, 1], clamp);
  return (
    <AbsoluteFill style={{ background: "black" }}>
      <AbsoluteFill style={{ opacity: fadeIn }}>
        <Shot from={-1} to={CUT1}><ShotWide /></Shot>
        <Shot from={CUT1} to={CUT2}><ShotDock /></Shot>
        <Shot from={CUT2} to={99}><ShotDoor /></Shot>
        <Grain />
        {!bare && <SpeakerTag />}
        <Captions chunks={CHUNKS} />
      </AbsoluteFill>

      {!bare && (<>
      <Audio src={staticFile("voice/v03_part1_a.wav")} />
      <Audio src={staticFile("sfx/rain.wav")} volume={0.16} />
      <Audio src={staticFile("sfx/waves.wav")} volume={(fr) => (fr / fps < CUT2 ? 0.35 : 0.12)} />
      <Sequence from={s(1.6)}><Audio src={staticFile("sfx/thunder.wav")} volume={0.6} /></Sequence>
      {[0, 1, 2, 3, 4].map((i) => (
        <Sequence key={i} from={s(CUT2 + 0.05 + i * 0.4)}><Audio src={staticFile("sfx/step.wav")} volume={0.35} /></Sequence>
      ))}
      <Sequence from={s(at("غیبش") - 0.05)}><Audio src={staticFile("sfx/creak.wav")} volume={0.5} /></Sequence>
      </>)}
    </AbsoluteFill>
  );
};

// Whole episode 1: part A (outside → the door) + part B (inside → the poll). B starts half a second after A's last word.
export const B_START = SEGS[SEGS.length - 1][1] + 0.5;
export const FULL_FRAMES = Math.ceil((B_START + B_TOTAL) * 30);
export const LighthouseFull: React.FC = () => {
  const { fps } = useVideoConfig();
  const { t } = useT();
  const fade = interpolate(t, [B_START - 0.05, B_START + 0.3], [0, 1], clamp);
  return (
    <AbsoluteFill style={{ background: "black" }}>
      <Sequence durationInFrames={V03_FRAMES}><LighthousePart1 /></Sequence>
      <Sequence from={Math.round(B_START * fps)}><AbsoluteFill style={{ opacity: fade }}><LighthousePartB /></AbsoluteFill></Sequence>
    </AbsoluteFill>
  );
};
