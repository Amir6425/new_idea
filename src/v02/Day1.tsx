import React from "react";
import { AbsoluteFill, Audio, Easing, interpolate, random, Sequence, spring, staticFile, useVideoConfig } from "remotion";
import { FONT_NUM, FONT_TEXT } from "../fonts";
import { Duffel, Hero } from "../characters/Hero";
import { RoomWalls } from "./scenes";
import { atIn, Captions, clamp, DayBadge, Grain, Hud, useT, Vignette, Word } from "./ui";
import timing from "./timing_day1.json";

// v02 · problem 1 (the weight) — rebuilt shot-for-shot from the reference screen recording:
// room (he can't lift the bag) → cream "1 bill ≈ 1 gram" → grid fills + counter → "100 kg" → close-up straining → cream "half a ton".
// (The grey ring in the reference is the iPhone screen-recording indicator — not part of the design.)
const WORDS = timing.words as Word[];
const CHUNKS = timing.chunks as Word[][];
const SEGS = timing.segs as [number, number][];
export const DAY1_TOTAL = timing.total as number;
const at = (w: string, n = 0) => atIn(WORDS, w, n);
const L = "#1E1A16";
const PINK = "#ff3f86";
const INK = "#141414";
const CREAM = "#F3ECE0";
const fa = (n: number) => n.toLocaleString("fa-IR").replace(/٬/g, ",");
const CUT_A = SEGS[2][1] + 0.3; // room → cream (after "…بلند کنی")
const CUT_B = SEGS[6][1] + 0.35; // cream → close-up (after "صد کیلو")
const CUT_C = at("نیم") - 0.12; // close-up → "half a ton"

// ═════════════ room, wide: he pulls a bag and it won't come up
const SceneLift: React.FC = () => {
  const { t, f, fps } = useT();
  const tTry = at("حتی");
  const grab = spring({ frame: f - Math.round((tTry - 0.5) * fps), fps, config: { damping: 14 } });
  const strain = interpolate(t, [tTry, tTry + 0.6], [0, 1], clamp);
  const jit = (k: string, a: number) => (random(`${k}${f}`) - 0.5) * a * strain;
  const lean = 6 * strain + jit("l", 1.4);
  const tug = Math.sin(t * 22) * 2.5 * strain;
  const push = interpolate(t, [0, CUT_A + 0.3], [1.12, 1.17]);
  const dropY = ((t - tTry) * 140) % 120;
  return (
    <AbsoluteFill style={{ background: "#2a1a14", overflow: "hidden" }}>
      <AbsoluteFill style={{ transform: `translate(${1080 - push * 1080}px, ${1080 - push * 1150}px) scale(${push})`, transformOrigin: "0 0" }}>
        <svg width={1080} height={1920} viewBox="0 0 1080 1920">
          <RoomWalls />
          <g transform="translate(-10 -250) scale(1.16)">
            <rect x={20} y={1060} width={70} height={420} rx={14} fill="#5a3522" stroke={L} strokeWidth={6} />
            <path d="M60 1240 L720 1240 L760 1340 L60 1340 Z" fill="url(#floral)" stroke={L} strokeWidth={6} />
            <path d="M60 1340 L760 1340 L760 1470 L60 1470 Z" fill="#a8885d" stroke={L} strokeWidth={6} />
            <path d="M60 1340 L760 1340 L760 1470 L60 1470 Z" fill="url(#floral)" opacity={0.55} />
            <rect x={60} y={1470} width={700} height={20} fill="#2a1a12" />
            <ellipse cx={150} cy={1250} rx={80} ry={36} fill="#efe6d2" stroke={L} strokeWidth={5} />
            {[190, 310, 430].map((x, i) => (
              <g key={i} transform={`translate(${x} 1232) scale(1.2)`}><Duffel hue={[140, 25, 210][i]} /></g>
            ))}
            <g transform={`translate(${552 + jit("bx", 2)} ${1232 + jit("by", 1.5)}) scale(1.2)`}>
              <ellipse cx={0} cy={66} rx={74} ry={14} fill="#000" opacity={0.35} />
              <Duffel hue={0} />
            </g>
          </g>
          <ellipse cx={880} cy={1650} rx={150} ry={28} fill="#000" opacity={0.35} />
        </svg>
        <div style={{ position: "absolute", left: 730, top: 720, transform: `rotate(${lean}deg)`, transformOrigin: "50% 95%" }}>
          <Hero width={340} expression="worried" blink={0.45 * strain} flush={strain} look={{ x: -1, y: 0.9 }}
            armL={{ shoulder: 10 + grab * (52 + tug), elbow: grab * 6 }} armR={{ shoulder: 10 + grab * 8, elbow: grab * 10 }} />
        </div>
        {strain > 0.05 && (
          <svg width={1080} height={1920} style={{ position: "absolute", inset: 0 }}>
            {[0, 1, 2].map((i) => {
              const a = ((-60 + i * 30) * Math.PI) / 180, r = 150 + Math.sin(t * 18 + i) * 6;
              return <line key={i} x1={905 + Math.cos(a) * r} y1={820 + Math.sin(a) * r} x2={905 + Math.cos(a) * (r + 34)} y2={820 + Math.sin(a) * (r + 34)}
                stroke="#fff" strokeWidth={7} strokeLinecap="round" opacity={0.8 * strain} />;
            })}
            <path d={`M955 ${800 + dropY} q10 16 0 24 q-10 -8 0 -24 Z`} fill="#9BD8F2" stroke={L} strokeWidth={3} opacity={strain * (1 - dropY / 120)} />
          </svg>
        )}
      </AbsoluteFill>
      <Vignette s={0.75} />
    </AbsoluteFill>
  );
};

// ═════════════ room, close-up: face squeezed, still pulling (like the reference's "220 pounds / twenties?" shot)
const SceneStrain: React.FC = () => {
  const { t, f } = useT();
  const jx = (random(`sx${f}`) - 0.5) * 6, jy = (random(`sy${f}`) - 0.5) * 4;
  const push = interpolate(t, [CUT_B, CUT_C + 0.3], [1, 1.06]);
  const dropY = ((t - CUT_B) * 120) % 160;
  return (
    <AbsoluteFill style={{ background: "#2a1a14", overflow: "hidden" }}>
      <AbsoluteFill style={{ transform: "translate(-700px, -500px) scale(2.1)", transformOrigin: "0 0", filter: "blur(6px) brightness(0.8)" }}>
        <svg width={1080} height={1920} viewBox="0 0 1080 1920"><RoomWalls /></svg>
      </AbsoluteFill>
      <AbsoluteFill style={{ transform: `scale(${push}) translate(${jx}px, ${jy}px)`, transformOrigin: "50% 40%" }}>
        <div style={{ position: "absolute", left: 40, top: 560 }}>
          <Hero width={1000} expression="worried" blink={0.85} flush={1} sweat={1} look={{ x: 0, y: 0.5 }}
            armL={{ shoulder: 4, elbow: 0 }} armR={{ shoulder: 4, elbow: 0 }} />
        </div>
        <svg width={1080} height={1920} style={{ position: "absolute", inset: 0 }}>
          <path d={`M770 ${870 + dropY} q14 22 0 34 q-14 -12 0 -34 Z`} fill="#9BD8F2" stroke={L} strokeWidth={4} opacity={1 - dropY / 160} />
          {[0, 1, 2, 3].map((i) => {
            const a = ((-150 + i * 40) * Math.PI) / 180, r = 420 + Math.sin(t * 20 + i) * 10;
            return <line key={i} x1={540 + Math.cos(a) * r} y1={790 + Math.sin(a) * r} x2={540 + Math.cos(a) * (r + 60)} y2={790 + Math.sin(a) * (r + 60)}
              stroke="#fff" strokeWidth={10} strokeLinecap="round" opacity={0.75} />;
          })}
        </svg>
      </AbsoluteFill>
      <Vignette s={0.8} />
    </AbsoluteFill>
  );
};

// ═════════════ cream infographic pieces
const BillIcon: React.FC<{ w: number; ghost?: boolean }> = ({ w, ghost }) => {
  const h = w * 0.42;
  return (
    <div style={{ width: w, height: h, borderRadius: h * 0.16, boxSizing: "border-box", position: "relative",
      background: ghost ? "#e6dccb" : "#8fbf85", border: `${Math.max(1.5, h * 0.09)}px solid ${ghost ? "#d8ccb6" : INK}` }}>
      {!ghost && w > 60 && (
        <div style={{ position: "absolute", left: "50%", top: "50%", width: h * 0.5, height: h * 0.5, marginLeft: -h * 0.25, marginTop: -h * 0.25,
          borderRadius: "50%", border: `${h * 0.07}px solid ${INK}`, boxSizing: "border-box" }} />
      )}
    </div>
  );
};

const Header: React.FC<{ text: string; at: number }> = ({ text, at: a }) => {
  const { t } = useT();
  return (
    <div style={{ position: "absolute", top: 300, width: "100%", textAlign: "center", fontFamily: FONT_TEXT, fontSize: 34, color: "#8b857a",
      direction: "rtl", opacity: interpolate(t, [a, a + 0.25], [0, 1], clamp) }}>{text}</div>
  );
};

// grid that fills row by row from the top (ghost tiles first, like the reference)
const FillGrid: React.FC<{ cols: number; rows: number; w: number; gap: number; shown: number; top: number }> = ({ cols, rows, w, gap, shown, top }) => {
  const h = w * 0.42;
  const width = cols * w + (cols - 1) * gap;
  return (
    <div style={{ position: "absolute", top, left: (1080 - width) / 2, width, display: "grid", gridTemplateColumns: `repeat(${cols}, ${w}px)`, gap, direction: "rtl" }}>
      {new Array(cols * rows).fill(0).map((_, i) => {
        const k = Math.max(0, Math.min(1, shown - i));
        return (
          <div key={i} style={{ position: "relative", width: w, height: h }}>
            <div style={{ position: "absolute", inset: 0 }}><BillIcon w={w} ghost /></div>
            {k > 0 && <div style={{ position: "absolute", inset: 0, opacity: k }}><BillIcon w={w} /></div>}
          </div>
        );
      })}
    </div>
  );
};

// ═════════════ cream screen 1: 1 bill ≈ 1 gram → 100,000 bills → 100 kg
const SceneGram: React.FC = () => {
  const { t, f, fps } = useT();
  const tOne = at("هر"), tGram = at("گرمه."), tTen = at("ده"), tK = at("هزار"), tKilo = at("صد", 2);
  const single = spring({ frame: f - Math.round((tOne - 0.05) * fps), fps, config: { damping: 12 } });
  const gridOn = t >= tTen;
  const shown = interpolate(t, [tTen, tK + 0.35], [0, 100], { ...clamp, easing: Easing.inOut(Easing.quad) });
  const count = Math.round(interpolate(t, [tTen, tK + 0.35], [0, 100_000], { ...clamp, easing: Easing.inOut(Easing.quad) }));
  const kg = spring({ frame: f - Math.round(tKilo * fps), fps, config: { damping: 10, stiffness: 180 } });
  return (
    <AbsoluteFill style={{ background: CREAM }}>
      <Header text="مشکلِ ۱ · وزن" at={CUT_A} />
      {!gridOn && t >= tOne - 0.05 && (
        <div style={{ position: "absolute", top: 470, width: "100%", display: "flex", justifyContent: "center",
          transform: `scale(${0.5 + 0.5 * single})`, opacity: single }}>
          <BillIcon w={250} />
        </div>
      )}
      {!gridOn && t >= tGram - 0.25 && (
        <div style={{ position: "absolute", top: 640, width: "100%", textAlign: "center", fontFamily: FONT_NUM, fontSize: 52, color: INK, direction: "rtl",
          opacity: interpolate(t, [tGram - 0.25, tGram], [0, 1], clamp) }}>
          ۱ اسکناس ≈ <span style={{ color: PINK }}>۱ گرم</span>
        </div>
      )}
      {gridOn && <FillGrid cols={10} rows={10} w={66} gap={9} shown={shown} top={430} />}
      {gridOn && (
        <div style={{ position: "absolute", top: 790, width: "100%", textAlign: "center", fontFamily: FONT_NUM, fontSize: 54, color: INK, direction: "rtl", lineHeight: 1.3 }}>
          <div>۱۰ میلیون با صد دلاری =</div>
          <div>{fa(count)} اسکناس</div>
        </div>
      )}
      {t >= tKilo && (
        <div style={{ position: "absolute", top: 980, width: "100%", textAlign: "center", fontFamily: FONT_NUM, fontSize: 130, color: INK, direction: "rtl",
          transform: `scale(${0.6 + 0.4 * kg})`, opacity: Math.min(1, kg * 1.4) }}>۱۰۰ کیلو</div>
      )}
    </AbsoluteFill>
  );
};

// ═════════════ cream screen 2: and in twenties? → half a ton
const SceneHalfTon: React.FC = () => {
  const { t, f, fps } = useT();
  const tHalf = at("نیم"), tTon = at("تُن.");
  const shown = interpolate(t, [CUT_C, CUT_C + 1.1], [0, 500], { ...clamp, easing: Easing.inOut(Easing.quad) });
  const big = spring({ frame: f - Math.round((tHalf - 0.03) * fps), fps, config: { damping: 11, stiffness: 190 } });
  const ton = spring({ frame: f - Math.round((tTon - 0.03) * fps), fps, config: { damping: 9, stiffness: 220 } });
  return (
    <AbsoluteFill style={{ background: CREAM }}>
      <Header text="و با بیست دلاری؟" at={CUT_C} />
      <FillGrid cols={20} rows={25} w={36} gap={4} shown={shown} top={400} />
      <div style={{ position: "absolute", top: 1040, width: "100%", textAlign: "center", fontFamily: FONT_NUM, fontSize: 150, color: INK, direction: "rtl",
        transform: `scale(${0.6 + 0.4 * big})`, opacity: Math.min(1, big * 1.4), lineHeight: 1.1 }}>
        نیم <span style={{ color: PINK, display: "inline-block", transform: `scale(${t >= tTon ? 0.7 + 0.3 * ton : 0.7})`, opacity: t >= tTon - 0.03 ? 1 : 0 }}>تُن</span>
      </div>
      <div style={{ position: "absolute", top: 1250, width: "100%", textAlign: "center", fontFamily: FONT_TEXT, fontSize: 30, color: "#8b857a", direction: "rtl",
        opacity: interpolate(t, [tTon + 0.2, tTon + 0.5], [0, 1], clamp) }}>
        ۱۰ میلیون با بیست دلاری = ۵۰۰٬۰۰۰ اسکناس ≈ ۵۰۰ کیلو
      </div>
    </AbsoluteFill>
  );
};

// ═════════════ sequence
const Shot: React.FC<{ from: number; to: number; children: React.ReactNode }> = ({ from, to, children }) => {
  const { t } = useT();
  const o = interpolate(t, [from - 0.12, from + 0.12, to - 0.12, to + 0.12], [0, 1, 1, 0], clamp);
  if (o <= 0) return null;
  return <AbsoluteFill style={{ opacity: o }}>{children}</AbsoluteFill>;
};

const RoomOverlay: React.FC = () => (
  <>
    <Grain />
    <Hud cash={10_000_000} bank={0} sus={5} />
    <DayBadge text="مشکل اول" />
    <Captions chunks={CHUNKS} />
  </>
);

export const Day1: React.FC = () => {
  const { fps } = useVideoConfig();
  const s = (x: number) => Math.round(x * fps);
  return (
    <AbsoluteFill>
      <Shot from={-1} to={CUT_A}><SceneLift /><RoomOverlay /></Shot>
      <Shot from={CUT_A} to={CUT_B}><SceneGram /></Shot>
      <Shot from={CUT_B} to={CUT_C}><SceneStrain /><RoomOverlay /></Shot>
      <Shot from={CUT_C} to={99}><SceneHalfTon /></Shot>

      <Audio src={staticFile("voice/v02_day1_fa.wav")} />
      <Audio src={staticFile("sfx/drone.wav")} volume={0.2} />
      <Sequence from={s(CUT_A - 0.15)}><Audio src={staticFile("sfx/whoosh.wav")} volume={0.22} /></Sequence>
      <Sequence from={s(at("هر"))}><Audio src={staticFile("sfx/tick.wav")} volume={0.6} /></Sequence>
      <Sequence from={s(at("ده"))}><Audio src={staticFile("sfx/riffle.wav")} volume={0.35} /></Sequence>
      <Sequence from={s(at("صد", 2) - 0.02)}><Audio src={staticFile("sfx/thud.wav")} volume={0.7} /></Sequence>
      <Sequence from={s(CUT_B - 0.15)}><Audio src={staticFile("sfx/whoosh.wav")} volume={0.22} /></Sequence>
      <Sequence from={s(CUT_C)}><Audio src={staticFile("sfx/riffle.wav")} volume={0.3} /></Sequence>
      <Sequence from={s(at("تُن.") - 0.02)}><Audio src={staticFile("sfx/impact.wav")} volume={0.5} /></Sequence>
    </AbsoluteFill>
  );
};
