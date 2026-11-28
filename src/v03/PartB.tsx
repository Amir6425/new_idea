import React from "react";
import { AbsoluteFill, Audio, Easing, interpolate, random, Sequence, spring, staticFile, useVideoConfig } from "remotion";
import { FONT_NUM, FONT_TEXT } from "../fonts";
import { Hero, Expression } from "../characters/Hero";
import { Captions, clamp, Grain, useT, Vignette, Word } from "../v02/ui";
import { L } from "./world";
import { NightHud, OilLamp, PollCard, Porthole, Radio, RulesSheet, ShipClock, SourceTag, StoneWall, WallNote } from "./interior";
import timing from "./timing_b.json";

// v03 part B — from "قانون‌هاش…" to the poll. Shot list mirrors the reference:
// room (rules on the wall) → rules sheet close-up (rules written one by one, rule 5 scratched out) → spiral stairs + step counter →
// lantern room (dusk, light on, HUD appears) → desk, log entry → clock 2:59→3:00 → radio close-up (mayday) → window: no boat →
// room 3:01, radio pleading, hand drifts to the radio, rule 2 flashes → poll card.
type W = Word & { sp?: string };
type Grp = { name: string; sp: string; t0: number; t1: number };
const CHUNKS = timing.chunks as W[][];
const WORDS = timing.words as W[];
const GROUPS = timing.groups as Grp[];
export const B_TOTAL = timing.total as number;
export const B_FRAMES = Math.ceil(B_TOTAL * 30);
const g = (n: string) => GROUPS.find((x) => x.name === n)!;
const at = (w: string, n = 0) => WORDS.filter((x) => x.w === w)[n].t;
const blinkAt = (t: number, times: number[]) => Math.max(0, ...times.map((b) => interpolate(t, [b, b + 0.06, b + 0.14], [0, 1, 0], clamp)));
// cut points: halfway into the pause after each group
const cutAfter = (n: string) => {
  const i = GROUPS.findIndex((x) => x.name === n);
  return (GROUPS[i].t1 + GROUPS[i + 1].t0) / 2;
};

// ═════════ the keeper's room (wide). Used for: rules on the wall, writing the log, 3:01 radio.
const Room: React.FC<{ expr?: Expression; writing?: boolean; reach?: number; level?: number; sweat?: number; push?: [number, number, number, number]; origin?: string }> =
  ({ expr = "neutral", writing, reach = 0, level = 0, sweat = 0, push = [0, 1, 1, 1], origin = "50% 50%" }) => {
    const { t } = useT();
    const sc = interpolate(t, [push[0], push[1]], [push[2], push[3]], clamp);
    const write = writing ? Math.sin(t * 9) : 0;
    return (
      <AbsoluteFill style={{ background: "#141217", overflow: "hidden" }}>
        <AbsoluteFill style={{ transform: `scale(${sc})`, transformOrigin: origin }}>
          <StoneWall lx={760} ly={1000} />
          <Porthole x={230} y={560} r={130} />
          <div style={{ position: "absolute", left: 770, top: 380 }}><WallNote w={170} /></div>
          {/* the character, sitting behind the desk */}
          <div style={{ position: "absolute", left: 360, top: 600 }}>
            <Hero width={360} expression={expr} sweat={sweat} blink={blinkAt(t, [1.2, 6.1, 39.0, 56.0])}
              look={reach > 0.1 ? { x: -1, y: 0.4 } : writing ? { x: -0.3, y: 1 } : { x: 0, y: 0.2 }}
              armL={{ shoulder: writing ? 28 + write * 4 : 10 + reach * 55, elbow: writing ? -70 + write * 6 : reach * 30 }}
              armR={{ shoulder: writing ? 22 : 12, elbow: writing ? -60 : 0 }} />
          </div>
          {/* desk */}
          <svg width={1080} height={1920} style={{ position: "absolute", inset: 0 }}>
            <defs>
              <linearGradient id="deskTop" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#8a5a34" /><stop offset="1" stopColor="#6b4426" /></linearGradient>
            </defs>
            <rect x={-20} y={1240} width={1120} height={50} fill="url(#deskTop)" stroke={L} strokeWidth={5} />
            <rect x={-20} y={1288} width={1120} height={640} fill="#4a2e1b" stroke={L} strokeWidth={5} />
            {[0, 1, 2, 3].map((i) => <line key={i} x1={-20} y1={1340 + i * 70} x2={1100} y2={1340 + i * 70} stroke="#3a2414" strokeWidth={3} />)}
            {/* open logbook */}
            <path d="M380 1236 L540 1222 L700 1236 L700 1250 L380 1250 Z" fill="#efe6d0" stroke={L} strokeWidth={4} />
            <line x1={540} y1={1222} x2={540} y2={1250} stroke={L} strokeWidth={3} />
          </svg>
          <div style={{ position: "absolute", left: 70, top: 1010 }}><Radio w={300} level={level} /></div>
          <div style={{ position: "absolute", left: 850, top: 1030 }}><OilLamp w={110} /></div>
        </AbsoluteFill>
        <Vignette s={0.7} />
      </AbsoluteFill>
    );
  };

// ═════════ rules sheet close-up
const ShotRules: React.FC = () => {
  const { t } = useT();
  const groups = ["r1", "r2", "r3", "r4"].map(g);
  const reveal = groups.map((x) => interpolate(t, [x.t0 + 0.65, x.t1 - 0.2], [0, 1], clamp));
  const r5 = g("r5");
  reveal.push(interpolate(t, [r5.t0, r5.t0 + 0.4], [0, 1], clamp));
  const scribble = interpolate(t, [r5.t0 + 0.6, r5.t0 + 1.6], [0, 1], { ...clamp, easing: Easing.inOut(Easing.quad) });
  const zoom = interpolate(t, [at("کامل.") - 0.1, at("کامل.") + 0.35], [0, 1], { ...clamp, easing: Easing.out(Easing.cubic) });
  const drift = interpolate(t, [g("r1").t0, r5.t0], [1.0, 1.06], clamp);
  return (
    <AbsoluteFill style={{ background: "#2a1d14", overflow: "hidden" }}>
      {/* wooden plank wall behind the sheet */}
      <AbsoluteFill style={{ backgroundImage: "repeating-linear-gradient(90deg, #3b2818 0 120px, #332214 120px 124px, #402c1b 124px 244px, #2e1f12 244px 248px)" }} />
      <AbsoluteFill style={{ background: "radial-gradient(ellipse at 50% 40%, rgba(255,200,120,.18), rgba(0,0,0,.7) 80%)" }} />
      <AbsoluteFill style={{ transform: `scale(${drift * (1 + zoom * 0.45)}) translateY(${-zoom * 260}px)`, transformOrigin: "50% 75%" }}>
        <RulesSheet reveal={reveal} scribble={scribble} />
      </AbsoluteFill>
      <Vignette s={0.6} />
    </AbsoluteFill>
  );
};

// ═════════ spiral stairs, step counter
const ShotStairs: React.FC = () => {
  const { t, f, fps } = useT();
  const s = g("stairs");
  const k = interpolate(t, [s.t0 - 0.3, s.t1 + 0.2], [0, 1], clamp);
  const step = Math.min(99, Math.round(interpolate(t, [s.t0 - 0.3, at("می‌شمُرد.") + 0.3], [88, 99], clamp)));
  const hx = interpolate(k, [0, 1], [120, 640]);
  const hy = interpolate(k, [0, 1], [1200, 640]);
  const bob = Math.abs(Math.sin(f * 0.5)) * 12;
  const big = spring({ frame: f - Math.round(at("احمد") * fps), fps, config: { damping: 12 } });
  const camY = interpolate(k, [0, 1], [0, 380]);
  return (
    <AbsoluteFill style={{ background: "#121117", overflow: "hidden" }}>
      <AbsoluteFill style={{ transform: `translateY(${camY}px)` }}>
        <StoneWall lx={760} ly={700} warm={0.7} h={2400} />
        {/* slit window with dusk light */}
        <div style={{ position: "absolute", left: 830, top: 360, width: 60, height: 210, borderRadius: 30, background: "linear-gradient(180deg,#ff9f6b,#7d4a8f)",
          border: `6px solid ${L}`, boxShadow: "0 0 60px rgba(255,150,100,.5)" }} />
        {/* stone steps rising to the upper right */}
        <svg width={1080} height={2400} style={{ position: "absolute", left: 0, top: 0 }}>
          {new Array(16).fill(0).map((_, i) => {
            const x = -40 + i * 75, y = 1600 - i * 70;
            return (
              <g key={i}>
                <rect x={x} y={y} width={120} height={70} fill="#5a5046" stroke={L} strokeWidth={4} />
                <rect x={x} y={y} width={120} height={12} fill="#7a6e60" />
                {i % 3 === 0 && <text x={x + 60} y={y + 52} textAnchor="middle" fontFamily={FONT_NUM} fontSize={24} fill="#c9bda8" opacity={0.6}>{(84 + i).toLocaleString("fa-IR")}</text>}
              </g>
            );
          })}
          <path d="M0 1500 L1080 490" stroke="#2a2a2e" strokeWidth={10} />
          {new Array(10).fill(0).map((_, i) => <line key={i} x1={i * 115} y1={1500 - i * 108} x2={i * 115} y2={1590 - i * 108} stroke="#2a2a2e" strokeWidth={6} />)}
          {/* door at the top */}
          <rect x={900} y={300} width={150} height={260} rx={10} fill="#5a3a22" stroke={L} strokeWidth={6} />
          <rect x={925} y={330} width={60} height={50} fill="#ffcf7a" opacity={0.85} stroke={L} strokeWidth={4} />
        </svg>
        <div style={{ position: "absolute", left: hx, top: hy - bob }}>
          <Hero width={190} expression="neutral" look={{ x: 1, y: -0.4 }} armL={{ shoulder: 14 + Math.sin(f * 0.5) * 8, elbow: 0 }} armR={{ shoulder: 14 - Math.sin(f * 0.5) * 8, elbow: 0 }} />
        </div>
      </AbsoluteFill>
      {/* step counter */}
      <div style={{ position: "absolute", right: 70, top: 300, width: 150, padding: "10px 0 6px", borderRadius: 14, background: "rgba(14,12,18,.8)",
        border: "2px solid rgba(255,255,255,.12)", textAlign: "center", direction: "rtl" }}>
        <div style={{ fontFamily: FONT_TEXT, fontSize: 22, color: "rgba(244,234,213,.6)" }}>پله</div>
        <div style={{ fontFamily: FONT_NUM, fontSize: 64, color: step === 99 ? "#5dff9b" : "#FFD23F", lineHeight: 1.1 }}>{step.toLocaleString("fa-IR")}</div>
      </div>
      {/* big 99 when he reaches the top */}
      {t >= at("احمد") && (
        <div style={{ position: "absolute", top: 640, width: "100%", textAlign: "center", fontFamily: FONT_NUM, fontSize: 300, color: "#f4ead5",
          opacity: Math.min(1, big) * interpolate(t, [at("احمد") + 1.0, at("احمد") + 1.4], [1, 0.0], clamp), transform: `scale(${0.6 + 0.4 * big})`,
          textShadow: "0 0 40px rgba(0,0,0,.8)" }}>۹۹</div>
      )}
      <Vignette s={0.75} />
    </AbsoluteFill>
  );
};

// ═════════ lantern room: the big lens lights up at dusk
const ShotLens: React.FC = () => {
  const { f, fps } = useT();
  const on = spring({ frame: f - Math.round(at("روشنه.") * fps - 3), fps, config: { damping: 18 } });
  const lever = spring({ frame: f - Math.round(at("غروب،") * fps), fps, config: { damping: 12 } });
  return (
    <AbsoluteFill style={{ background: "#120f1a", overflow: "hidden" }}>
      {/* panes looking out at the dusk sky */}
      <AbsoluteFill style={{ background: "linear-gradient(180deg,#2a2347 0%, #6b3f6b 45%, #d77a5a 70%, #1c2238 71%, #0e1424 100%)" }} />
      {[0, 1, 2, 3].map((i) => <div key={i} style={{ position: "absolute", left: i * 280 - 20, top: 0, bottom: 0, width: 18, background: "#1a1a20" }} />)}
      <div style={{ position: "absolute", left: 0, right: 0, top: 1380, height: 18, background: "#1a1a20" }} />
      <div style={{ position: "absolute", left: 0, right: 0, top: 1400, bottom: 0, background: "linear-gradient(180deg,#2a2a30,#121216)" }} />
      {/* glow */}
      <div style={{ position: "absolute", left: 540 - 520, top: 820 - 520, width: 1040, height: 1040, borderRadius: "50%",
        background: "radial-gradient(circle, rgba(255,226,140,.95), rgba(255,200,90,0) 65%)", opacity: on }} />
      {/* the Fresnel lens: stacked glass prism rings in a brass frame */}
      <svg width={1080} height={1920} style={{ position: "absolute", inset: 0 }}>
        <rect x={430} y={1240} width={220} height={150} fill="#7a5a2a" stroke={L} strokeWidth={6} />
        <rect x={400} y={1220} width={280} height={30} rx={6} fill="#b08a4a" stroke={L} strokeWidth={5} />
        <ellipse cx={540} cy={820} rx={250} ry={420} fill={on > 0.5 ? "#fff3c4" : "#9bb3c9"} opacity={0.35 + 0.4 * on} stroke={L} strokeWidth={6} />
        {new Array(13).fill(0).map((_, i) => {
          const y = 430 + i * 60, w = 250 * Math.sqrt(1 - ((y + 30 - 820) / 420) ** 2);
          return <rect key={i} x={540 - w} y={y} width={w * 2} height={50} rx={18} fill={on > 0.3 ? "#ffe9a6" : "#b9cde0"} opacity={0.55 + 0.35 * on} stroke="#5a6a7a" strokeWidth={2} />;
        })}
        <circle cx={540} cy={820} r={70} fill={on > 0.2 ? "#fffef0" : "#d8e6f2"} stroke="#b08a4a" strokeWidth={10} />
        <rect x={290} y={390} width={500} height={24} rx={8} fill="#b08a4a" stroke={L} strokeWidth={5} />
        <rect x={290} y={1196} width={500} height={24} rx={8} fill="#b08a4a" stroke={L} strokeWidth={5} />
        {/* lever on a brass box */}
        <rect x={810} y={1120} width={110} height={130} rx={10} fill="#3a3a40" stroke={L} strokeWidth={5} />
        <g transform={`translate(865 1150) rotate(${-40 + lever * 80})`}>
          <rect x={-8} y={-110} width={16} height={110} rx={6} fill="#c0392b" stroke={L} strokeWidth={4} />
          <circle cx={0} cy={-110} r={16} fill="#1d1f22" />
        </g>
      </svg>
      <div style={{ position: "absolute", left: 830, top: 1000 }}>
        <Hero width={260} expression={on > 0.5 ? "happy" : "neutral"} look={{ x: -1, y: 0 }} armL={{ shoulder: 20 + lever * 40, elbow: 10 }} armR={{ shoulder: 10, elbow: 0 }} />
      </div>
      <div style={{ position: "absolute", left: 0, right: 0, top: 1700, bottom: 0, background: "linear-gradient(180deg,#1a1a1e,#0d0d10)" }} />
      <Vignette s={0.7} />
    </AbsoluteFill>
  );
};

// ═════════ the log entry card (pops over the room while he writes)
const LogCard: React.FC = () => {
  const { t } = useT();
  const s = g("log");
  const k = interpolate(t, [s.t0 + 0.2, s.t0 + 0.5], [0, 1], clamp);
  const l1 = "شب ۱. آرام.";
  const l2 = "فانوس روشن شد: ۶:۴۲ بعدازظهر";
  const p1 = interpolate(t, [s.t0 + 0.4, s.t0 + 1.6], [0, 1], clamp);
  const p2 = interpolate(t, [s.t0 + 1.6, s.t1], [0, 1], clamp);
  return (
    <div style={{ position: "absolute", left: 200, right: 200, top: 560, padding: "26px 34px", background: "#f1e7cc", borderRadius: 8, transform: `rotate(-2deg) scale(${0.9 + 0.1 * k})`,
      opacity: k, boxShadow: "0 20px 40px rgba(0,0,0,.55)", direction: "rtl" }}>
      <div style={{ fontFamily: FONT_NUM, fontSize: 52, color: "#2a2018", minHeight: 64 }}>{l1.slice(0, Math.ceil(l1.length * p1))}</div>
      <div style={{ fontFamily: FONT_TEXT, fontSize: 30, color: "#6a5c48", minHeight: 40 }}>{l2.slice(0, Math.ceil(l2.length * p2))}</div>
    </div>
  );
};

// ═════════ clock close-up 2:59 → 3:00
const ShotClock: React.FC = () => {
  const { t, f, fps } = useT();
  const tc = at("ساعت", 1);
  const three = t >= tc - 0.25;
  const m = three ? 180 : interpolate(t, [g("clock").t0 - 1.2, tc - 0.25], [178.9, 179.9], clamp);
  const pop = spring({ frame: f - Math.round((tc - 0.25) * fps), fps, config: { damping: 10 } });
  return (
    <AbsoluteFill style={{ background: "radial-gradient(circle at 50% 40%, #2a2a36, #0d0d12 75%)" }}>
      <div style={{ position: "absolute", left: 190, top: 330 }}><ShipClock size={700} minutes={m} red={three} /></div>
      <div style={{ position: "absolute", top: 1120, width: "100%", textAlign: "center", fontFamily: FONT_NUM, fontSize: 110, direction: "ltr",
        color: three ? "#ff5a4f" : "#f4ead5", transform: `scale(${three ? 1 + 0.12 * (1 - pop) : 1})` }}>
        {three ? "۳:۰۰" : "۲:۵۹"} <span style={{ fontSize: 50 }}>بامداد</span>
      </div>
      <Vignette s={0.6} />
    </AbsoluteFill>
  );
};

// ═════════ radio close-up (mayday)
const ShotRadio: React.FC<{ level: number }> = ({ level }) => {
  const { t } = useT();
  const shake = level > 0.1 ? (random(`rs${Math.floor(t * 30)}`) - 0.5) * 4 * level : 0;
  return (
    <AbsoluteFill style={{ background: "#141217", overflow: "hidden" }}>
      <StoneWall lx={540} ly={900} warm={0.8} />
      <div style={{ position: "absolute", left: 0, right: 0, top: 1300, bottom: 0, background: "linear-gradient(180deg,#8a5a34 0, #6b4426 40px, #4a2e1b 41px)" }} />
      <div style={{ position: "absolute", left: 30, top: 640 + shake }}><Radio w={1000} level={level} /></div>
      <Vignette s={0.6} />
    </AbsoluteFill>
  );
};

// ═════════ window: rain, sea, the beam sweeping — and no boat
const ShotWindow: React.FC = () => {
  const { t } = useT();
  const a = (t * 0.9) % (Math.PI * 2);
  return (
    <AbsoluteFill style={{ background: "#0b1222", overflow: "hidden" }}>
      <AbsoluteFill style={{ background: "linear-gradient(180deg,#0b1020 0%, #18233f 48%, #0d1628 49%, #070b14 100%)" }} />
      <svg width={1080} height={1920} style={{ position: "absolute", inset: 0 }}>
        {new Array(18).fill(0).map((_, i) => {
          const y = 960 + Math.pow(i / 18, 1.6) * 900;
          return <path key={i} d={`M0 ${y} Q270 ${y + Math.sin(t * 2 + i) * 8} 540 ${y} T1080 ${y}`} stroke="#22314f" strokeWidth={2 + i * 0.2} fill="none" />;
        })}
        {/* beam sweeping across the water */}
        <polygon points={`540,120 ${540 + Math.cos(a) * 1600 - 200},${1500} ${540 + Math.cos(a) * 1600 + 200},${1500}`} fill="#fff2c2" opacity={0.38 * Math.max(0, Math.sin(a))} style={{ filter: "blur(6px)" }} />
        {new Array(110).fill(0).map((_, i) => {
          const x = random(`wx${i}`) * 1080, y = ((random(`wy${i}`) * 2000 + t * (700 + random(`ws${i}`) * 700)) % 2000) - 40;
          return <line key={i} x1={x} y1={y} x2={x - 6} y2={y + 40} stroke="#a9bde0" strokeWidth={1.6} opacity={0.45} />;
        })}
        {/* droplets on the glass */}
        {new Array(40).fill(0).map((_, i) => (
          <circle key={i} cx={random(`dx${i}`) * 1080} cy={(random(`dy${i}`) * 1920 + t * 30 * random(`dv${i}`)) % 1920} r={3 + random(`dr${i}`) * 6} fill="#c9d6f0" opacity={0.25} />
        ))}
      </svg>
      {/* window frame */}
      <div style={{ position: "absolute", inset: 0, border: "70px solid #2a2a30", boxShadow: "inset 0 0 60px rgba(0,0,0,.8)" }} />
      <div style={{ position: "absolute", left: 525, top: 0, bottom: 0, width: 30, background: "#2a2a30" }} />
      <div style={{ position: "absolute", top: 940, left: 0, right: 0, height: 30, background: "#2a2a30" }} />
      <Vignette s={0.6} />
    </AbsoluteFill>
  );
};

// red "rule 2" reminder card (like the reference)
const Rule2Card: React.FC<{ at: number }> = ({ at: a }) => {
  const { t, f, fps } = useT();
  if (t < a) return null;
  const s = spring({ frame: f - Math.round(a * fps), fps, config: { damping: 12 } });
  return (
    <div style={{ position: "absolute", right: 70, top: 420, width: 560, padding: "18px 24px", borderRadius: 14, background: "rgba(40,10,10,.88)", border: "3px solid #ff5a4f",
      transform: `scale(${0.7 + 0.3 * s})`, opacity: s, direction: "rtl", textAlign: "center", boxShadow: "0 0 30px rgba(255,90,79,.4)" }}>
      <div style={{ fontFamily: FONT_NUM, fontSize: 34, color: "#ff5a4f" }}>قانون ۲</div>
      <div style={{ fontFamily: FONT_TEXT, fontSize: 32, color: "#f4ead5" }}>بعد از ساعت ۳ صبح، هرگز جواب بی‌سیم را نده.</div>
    </div>
  );
};

const Shot: React.FC<{ from: number; to: number; children: React.ReactNode }> = ({ from, to, children }) => {
  const { t } = useT();
  const o = interpolate(t, [from - 0.12, from + 0.12, to - 0.12, to + 0.12], [0, 1, 1, 0], clamp);
  if (o <= 0) return null;
  return <AbsoluteFill style={{ opacity: o }}>{children}</AbsoluteFill>;
};

// voice level of the radio caller (for the radio display / shake): on while a radio word is spoken
const useRadioLevel = () => {
  const { t } = useT();
  const w = WORDS.find((x) => x.sp === "r" && t >= x.t && t < x.end + 0.05);
  return w ? 0.55 + 0.45 * Math.abs(Math.sin(t * 23)) : 0;
};

export const LighthousePartB: React.FC = () => {
  const { t } = useT();
  const { fps } = useVideoConfig();
  const s = (x: number) => Math.round(x * fps);
  const level = useRadioLevel();
  const C1 = cutAfter("wall"), C2 = cutAfter("r5"), C3 = cutAfter("stairs"), C4 = cutAfter("dusk"), C5 = cutAfter("log"), C6 = cutAfter("clock"),
    C7 = cutAfter("mayday"), C8 = cutAfter("window"), C9 = cutAfter("keeper");
  const lightOn = at("روشنه.");
  const showHud = t >= lightOn && t < C9;
  const hud = t < C5 ? { time: "6:42", ampm: "ب.ظ" } : t < at("ساعت", 1) - 0.25 ? { time: "2:59", ampm: "ق.ظ" } : t < C8 ? { time: "3:00", ampm: "ق.ظ" } : { time: "3:01", ampm: "ق.ظ" };
  const radioTalking = GROUPS.some((x) => x.sp === "r" && t >= x.t0 - 0.1 && t < x.t1 + 0.5);
  return (
    <AbsoluteFill style={{ background: "black" }}>
      <Shot from={-1} to={C1}><Room push={[0, C1 + 0.3, 1, 1.12]} origin="78% 25%" /></Shot>
      <Shot from={C1} to={C2}><ShotRules /></Shot>
      <Shot from={C2} to={C3}><ShotStairs /></Shot>
      <Shot from={C3} to={C4}><ShotLens /></Shot>
      <Shot from={C4} to={C5}><Room writing /><LogCard /></Shot>
      <Shot from={C5} to={C6}><ShotClock /></Shot>
      <Shot from={C6} to={C7}><ShotRadio level={level} /></Shot>
      <Shot from={C7} to={C8}><ShotWindow /></Shot>
      <Shot from={C8} to={C9}>
        <Room expr="worried" sweat={1} level={level} reach={interpolate(t, [g("keeper").t0 + 1.5, g("keeper").t1 + 0.3], [0, 1], clamp)} push={[C8, C9, 1, 1.08]} origin="30% 60%" />
        <Rule2Card at={g("keeper").t1 - 0.6} />
      </Shot>
      <Shot from={C9} to={99}>
        <AbsoluteFill style={{ filter: "blur(10px) brightness(0.35)" }}><Room expr="worried" /></AbsoluteFill>
        <PollCard k={spring({ frame: Math.round((t - C9) * fps), fps, config: { damping: 14 } })} />
      </Shot>
      <Grain />
      {showHud && <NightHud time={hud.time} ampm={hud.ampm} red={hud.time !== "6:42" && t < C8 && t >= at("ساعت", 1) - 0.25} />}
      {radioTalking && <SourceTag text="بی‌سیم · کانال ۱۶" />}
      <Captions chunks={CHUNKS} y={t >= C9 ? 1420 : 1490} />

      <Audio src={staticFile("voice/v03_part1_b.wav")} />
      <Audio src={staticFile("sfx/rain.wav")} volume={(fr) => (fr / fps > C7 && fr / fps < C8 ? 0.22 : 0.06)} loop />
      <Audio src={staticFile("sfx/drone.wav")} volume={0.18} loop />
      {[0, 1, 2, 3, 4, 5, 6, 7, 8].map((i) => (
        <Sequence key={i} from={s(C2 + 0.1 + i * 0.45)}><Audio src={staticFile("sfx/step.wav")} volume={0.3} /></Sequence>
      ))}
      <Sequence from={s(at("غروب،"))}><Audio src={staticFile("sfx/switch_clunk.wav")} volume={0.7} /></Sequence>
      <Sequence from={s(g("log").t0 + 0.3)}><Audio src={staticFile("sfx/pen.wav")} volume={0.35} /></Sequence>
      {[0, 1, 2].map((i) => (
        <Sequence key={i} from={s(C5 + 0.1 + i * 0.5)}><Audio src={staticFile("sfx/clocktick.wav")} volume={0.6} /></Sequence>
      ))}
      <Sequence from={s(at("ساعت", 1) - 0.25)}><Audio src={staticFile("sfx/impact.wav")} volume={0.35} /></Sequence>
      {GROUPS.filter((x) => x.sp === "r").map((x, i) => (
        <React.Fragment key={i}>
          <Sequence from={s(x.t0 - 0.15)}><Audio src={staticFile("sfx/squelch.wav")} volume={0.5} /></Sequence>
          <Sequence from={s(x.t0 - 0.1)} durationInFrames={s(x.t1 - x.t0 + 0.3)}><Audio src={staticFile("sfx/static.wav")} volume={0.12} /></Sequence>
          <Sequence from={s(x.t1 + 0.1)}><Audio src={staticFile("sfx/squelch.wav")} volume={0.4} /></Sequence>
        </React.Fragment>
      ))}
    </AbsoluteFill>
  );
};
