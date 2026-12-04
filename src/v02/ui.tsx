import React from "react";
import { AbsoluteFill, interpolate, spring, useCurrentFrame, useVideoConfig } from "remotion";
import { FONT_LATIN, FONT_NUM, FONT_TEXT } from "../fonts";
import timing from "./timing.json";

export type Word = { w: string; t: number; end: number };
export const CHUNKS = timing.chunks as Word[][];
export const SEGS = timing.segs as [number, number][];
export const TOTAL = timing.total as number;
// find a word's start time by text (n = occurrence)
export const at = (w: string, n = 0) => CHUNKS.flat().filter((x) => x.w === w)[n].t;
export const atIn = (words: Word[], w: string, n = 0) => words.filter((x) => x.w === w)[n].t;

// inside a teaser/trailer the episode scenes are reused without their own audio, captions and HUD
export const BareCtx = React.createContext(false);
export const clamp = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;
export const useT = () => {
  const f = useCurrentFrame();
  const { fps } = useVideoConfig();
  return { f, fps, t: f / fps };
};
const fa = (n: number) => n.toLocaleString("fa-IR").replace(/٬/g, ",");

// ── HUD bar (like the reference): cash / bank / suspicion chips, with delta pills
export type HudState = { cash: number; bank: number; sus: number; cashDelta?: { at: number; text: string }; susDelta?: { at: number; text: string } };
const Chip: React.FC<{ label: string; value: string; color?: string; w: number }> = ({ label, value, color = "#fff", w }) => (
  <div style={{ width: w, height: 96, borderRadius: 16, background: "rgba(14,12,18,.72)", border: "1.5px solid rgba(255,255,255,.08)",
    padding: "11px 20px", direction: "rtl", boxShadow: "0 6px 18px rgba(0,0,0,.35)", backdropFilter: "blur(6px)" }}>
    <div style={{ fontFamily: FONT_TEXT, fontSize: 22, color: "rgba(255,255,255,.55)", letterSpacing: 1 }}>{label}</div>
    <div style={{ fontFamily: FONT_NUM, fontSize: 42, color, lineHeight: 1.15, direction: "ltr", textAlign: "right" }}>{value}</div>
  </div>
);
const Pill: React.FC<{ text: string; bg: string; at: number }> = ({ text, bg, at: a }) => {
  const { f, fps, t } = useT();
  if (t < a) return null;
  const s = spring({ frame: f - Math.round(a * fps), fps, config: { damping: 12, stiffness: 200 } });
  return (
    <div style={{ marginTop: 10, display: "inline-block", padding: "4px 14px", borderRadius: 10, background: bg, fontFamily: FONT_NUM, fontSize: 30,
      color: "white", direction: "ltr", transform: `scale(${s})`, transformOrigin: "100% 0", boxShadow: `0 0 18px ${bg}88` }}>{text}</div>
  );
};
export const Hud: React.FC<HudState> = ({ cash, bank, sus, cashDelta, susDelta }) => {
  const { t } = useT();
  const o = interpolate(t, [0, 0.25], [0, 1], clamp);
  return (
    <div style={{ position: "absolute", top: HUD_TOP, left: 0, right: 0, opacity: o, display: "flex", flexDirection: "row-reverse", justifyContent: "center", gap: 14 }}>
      <div style={{ display: "flex", flexDirection: "column", alignItems: "flex-end" }}>
        <Chip label="نقد" value={`$${fa(Math.round(cash))}`} w={370} />
        {cashDelta && <Pill text={cashDelta.text} bg="#22b866" at={cashDelta.at} />}
      </div>
      <Chip label="بانک" value={`$${fa(bank)}`} w={255} />
      <div style={{ display: "flex", flexDirection: "column", alignItems: "flex-end" }}>
        <Chip label="شک" value={`${fa(Math.round(sus))}٪`} color="#ff4f8b" w={215} />
        {susDelta && <Pill text={susDelta.text} bg="#e8335f" at={susDelta.at} />}
      </div>
    </div>
  );
};

// HUD sits a bit lower than the reference (user request)
export const HUD_TOP = 150;

// Episode badge slot: top-left, just under the HUD (where "PART 1" used to be). Next episode shows "Day 1" here.
export const DayBadge: React.FC<{ text: string }> = ({ text }) => (
  <div style={{ position: "absolute", left: 60, top: HUD_TOP + 112, padding: "6px 16px", borderRadius: 10, background: "#ff3f86", color: "white",
    fontFamily: FONT_LATIN, fontSize: 30, letterSpacing: 3, boxShadow: "0 4px 18px rgba(255,63,134,.45)" }}>{text}</div>
);

// ── captions: max 3 words, bottom, spoken word yellow / others cream (RTL)
export const Captions: React.FC<{ y?: number; size?: number; chunks?: Word[][] }> = ({ y = 1490, size = 64, chunks = CHUNKS }) => {
  const { t, f, fps } = useT();
  const bare = React.useContext(BareCtx);
  if (bare) return null;
  const idx = chunks.findIndex((c, i) => {
    const next = chunks[i + 1];
    const stop = Math.min(next ? next[0].t - 0.04 : Infinity, c[c.length - 1].end + 0.5);
    return t >= c[0].t - 0.06 && t < stop;
  });
  if (idx < 0) return null;
  const chunk = chunks[idx];
  const pop = spring({ frame: f - Math.round((chunk[0].t - 0.06) * fps), fps, config: { damping: 14, stiffness: 220 } });
  return (
    <div style={{ position: "absolute", left: 70, right: 70, top: y - size, height: size * 2, display: "flex", justifyContent: "center",
      alignItems: "center", gap: size * 0.3, direction: "rtl", opacity: pop, transform: `translateY(${(1 - pop) * 22}px) scale(${0.92 + 0.08 * pop})` }}>
      {chunk.map((w, i) => {
        const nextT = chunk[i + 1]?.t ?? Infinity;
        const active = t >= w.t - 0.03 && t < nextT - 0.03;
        const ws = spring({ frame: f - Math.round((w.t - 0.03) * fps), fps, config: { damping: 12, stiffness: 260 } });
        return (
          <span key={i} style={{ fontFamily: FONT_NUM, fontSize: size, lineHeight: 1.3, display: "inline-block", whiteSpace: "nowrap",
            color: active ? ((w as Word & { red?: boolean }).red ? "#FF5A4F" : (w as Word & { green?: boolean }).green ? "#5DFF9B" : "#FFD23F") : "#F4EAD5", transform: `scale(${active ? 1 + 0.08 * ws : 1})`,
            textShadow: `0 4px 0 rgba(0,0,0,.55), 0 0 22px rgba(0,0,0,.85)${active ? ", 0 0 24px #FFD23F66" : ""}` }}>{w.w}</span>
        );
      })}
    </div>
  );
};

// ── name tag (like "COUSIN DRE" in the reference)
export const NameTag: React.FC<{ text: string; x: number; y: number; at: number }> = ({ text, x, y, at: a }) => {
  const { f, fps, t } = useT();
  if (t < a) return null;
  const s = spring({ frame: f - Math.round(a * fps), fps, config: { damping: 12 } });
  return (
    <div style={{ position: "absolute", left: x, top: y, transform: `scale(${s})`, padding: "6px 18px", borderRadius: 10,
      background: "rgba(14,12,18,.8)", fontFamily: FONT_NUM, fontSize: 38, color: "white", direction: "rtl" }}>
      {text}
    </div>
  );
};

export const Grain: React.FC = () => {
  const { f } = useT();
  return (
    <AbsoluteFill style={{ mixBlendMode: "overlay", opacity: 0.18, pointerEvents: "none" }}>
      <svg width="100%" height="100%">
        <filter id="g2"><feTurbulence type="fractalNoise" baseFrequency="0.9" numOctaves="2" seed={f % 10} /></filter>
        <rect width="100%" height="100%" filter="url(#g2)" />
      </svg>
    </AbsoluteFill>
  );
};

export const Vignette: React.FC<{ s?: number }> = ({ s = 0.7 }) => (
  <AbsoluteFill style={{ background: `radial-gradient(ellipse at 50% 45%, transparent 45%, rgba(0,0,0,${s}) 100%)`, pointerEvents: "none" }} />
);
