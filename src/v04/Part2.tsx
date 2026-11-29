import React from "react";
import { AbsoluteFill, Audio, Easing, interpolate, random, Sequence, spring, staticFile, useVideoConfig } from "remotion";
import { FONT_NUM, FONT_TEXT } from "../fonts";
import { Expression, Hero } from "../characters/Hero";
import { Captions, clamp, Grain, useT, Vignette, Word } from "../v02/ui";
import { L } from "../v03/world";
import { NightHud, OilLamp, Porthole, Radio, RulesSheet, SourceTag, StoneWall, WallNote } from "../v03/interior";
import { AhmadFigure, AhmadPortrait, Bed, CargoShip, HandLantern, JournalPage } from "./objects";
import timing from "./timing.json";

// v04 · the lighthouse, part 2 — Persian remake of the part-2 reference, shot for shot:
// room → radio switches on (woman: "I know you can hear me") → room → window: cargo ship passes safely → noon, room (day) →
// radio: boatman about the Marigold → Ahmad's portrait → journal 1373 / 1398 / 1403 (last page, red lines) → stairs → lens (dusk) →
// bed, night 2 1:30 → the door, someone knocks → you come with a lantern, the old man pleads → face in the porthole → portrait (the cap) →
// rules sheet, rule 3 flashes → poll.
type W = Word & { sp?: string };
type Grp = { name: string; sp: string; t0: number; t1: number };
const WORDS = timing.words as W[];
const CHUNKS = timing.chunks as W[][];
const GROUPS = timing.groups as Grp[];
export const P2_TOTAL = timing.total as number;
export const P2_FRAMES = Math.ceil(P2_TOTAL * 30);
const g = (n: string) => GROUPS.find((x) => x.name === n)!;
const at = (w: string, n = 0) => WORDS.filter((x) => x.w === w)[n].t;
const cutAfter = (n: string) => {
  const i = GROUPS.findIndex((x) => x.name === n);
  return Math.min(GROUPS[i].t1 + 0.55, GROUPS[i + 1].t0 - 0.15);
};
const blinkAt = (t: number, times: number[]) => Math.max(0, ...times.map((b) => interpolate(t, [b, b + 0.06, b + 0.14], [0, 1, 0], clamp)));

// ── the keeper's room (same as part 1), optionally daytime
const Room: React.FC<{ expr?: Expression; reach?: number; level?: number; sweat?: number; day?: boolean; push?: [number, number, number, number]; look?: { x: number; y: number } }> =
  ({ expr = "neutral", reach = 0, level = 0, sweat = 0, day, push = [0, 1, 1, 1], look }) => {
    const { t } = useT();
    const sc = interpolate(t, [push[0], push[1]], [push[2], push[3]], clamp);
    return (
      <AbsoluteFill style={{ background: "#141217", overflow: "hidden" }}>
        <AbsoluteFill style={{ transform: `scale(${sc})`, transformOrigin: "40% 55%" }}>
          <StoneWall lx={day ? 230 : 760} ly={day ? 560 : 1000} warm={day ? 0.8 : 1} />
          {day && <AbsoluteFill style={{ background: "radial-gradient(circle at 21% 29%, rgba(190,225,255,.35), transparent 55%)" }} />}
          <Porthole x={230} y={560} r={130} day={day} />
          <div style={{ position: "absolute", left: 770, top: 380 }}><WallNote w={170} /></div>
          <div style={{ position: "absolute", left: 360, top: 600 }}>
            <Hero width={360} expression={expr} sweat={sweat} blink={blinkAt(t, [1.0, 9.6, 19.5])} look={look ?? (reach > 0.1 ? { x: -1, y: 0.4 } : { x: 0, y: 0.2 })}
              armL={{ shoulder: 10 + reach * 55, elbow: reach * 30 }} armR={{ shoulder: 12, elbow: 0 }} />
          </div>
          <svg width={1080} height={1920} style={{ position: "absolute", inset: 0 }}>
            <rect x={-20} y={1240} width={1120} height={50} fill="#7a4e2c" stroke={L} strokeWidth={5} />
            <rect x={-20} y={1288} width={1120} height={640} fill="#4a2e1b" stroke={L} strokeWidth={5} />
            {[0, 1, 2, 3].map((i) => <line key={i} x1={-20} y1={1340 + i * 70} x2={1100} y2={1340 + i * 70} stroke="#3a2414" strokeWidth={3} />)}
            <path d="M380 1236 L540 1222 L700 1236 L700 1250 L380 1250 Z" fill="#efe6d0" stroke={L} strokeWidth={4} />
          </svg>
          <div style={{ position: "absolute", left: 70, top: 1010 }}><Radio w={300} level={level} /></div>
          {!day && <div style={{ position: "absolute", left: 850, top: 1030 }}><OilLamp w={110} /></div>}
        </AbsoluteFill>
        <Vignette s={day ? 0.5 : 0.7} />
      </AbsoluteFill>
    );
  };

// ── radio close-up (same radio). on = display lit
const ShotRadio: React.FC<{ level: number; on: number }> = ({ level, on }) => {
  const { t } = useT();
  const shake = level > 0.1 ? (random(`rs${Math.floor(t * 30)}`) - 0.5) * 4 * level : 0;
  return (
    <AbsoluteFill style={{ background: "#141217", overflow: "hidden" }}>
      <StoneWall lx={540} ly={900} warm={0.8} />
      <div style={{ position: "absolute", left: 0, right: 0, top: 1300, bottom: 0, background: "linear-gradient(180deg,#7a4e2c 0, #6b4426 40px, #4a2e1b 41px)" }} />
      <div style={{ position: "absolute", left: 30, top: 640 + shake, filter: `brightness(${0.55 + 0.45 * on})` }}><Radio w={1000} level={level} /></div>
      <Vignette s={0.6} />
    </AbsoluteFill>
  );
};

// ── window at night: rain, sea, beam — a cargo ship passes safely
const ShotShip: React.FC = () => {
  const { t } = useT();
  const s = g("ship");
  const sx = interpolate(t, [s.t0 - 0.5, s.t1 + 0.6], [-260, 1300]);
  const a = (t * 0.9) % (Math.PI * 2);
  return (
    <AbsoluteFill style={{ background: "#0b1222", overflow: "hidden" }}>
      <AbsoluteFill style={{ background: "linear-gradient(180deg,#0b1020 0%, #18233f 48%, #0d1628 49%, #070b14 100%)" }} />
      <svg width={1080} height={1920} style={{ position: "absolute", inset: 0 }}>
        {new Array(16).fill(0).map((_, i) => {
          const y = 960 + Math.pow(i / 16, 1.6) * 900;
          return <path key={i} d={`M0 ${y} Q270 ${y + Math.sin(t * 2 + i) * 8} 540 ${y} T1080 ${y}`} stroke="#22314f" strokeWidth={2 + i * 0.2} fill="none" />;
        })}
        <g transform={`translate(${sx} 950) scale(0.75)`}><CargoShip /></g>
        <polygon points={`540,120 ${540 + Math.cos(a) * 1600 - 200},1500 ${540 + Math.cos(a) * 1600 + 200},1500`} fill="#fff2c2" opacity={0.3 * Math.max(0, Math.sin(a))} style={{ filter: "blur(6px)" }} />
        {new Array(100).fill(0).map((_, i) => {
          const x = random(`wx${i}`) * 1080, y = ((random(`wy${i}`) * 2000 + t * (700 + random(`ws${i}`) * 700)) % 2000) - 40;
          return <line key={i} x1={x} y1={y} x2={x - 6} y2={y + 40} stroke="#a9bde0" strokeWidth={1.6} opacity={0.45} />;
        })}
      </svg>
      <div style={{ position: "absolute", inset: 0, border: "70px solid #2a2a30", boxShadow: "inset 0 0 60px rgba(0,0,0,.8)" }} />
      <div style={{ position: "absolute", left: 525, top: 0, bottom: 0, width: 30, background: "#2a2a30" }} />
      <div style={{ position: "absolute", top: 940, left: 0, right: 0, height: 30, background: "#2a2a30" }} />
      <Vignette s={0.6} />
    </AbsoluteFill>
  );
};

// ── Ahmad's portrait on the wall (zoom variant for "this cap")
const ShotPortrait: React.FC<{ from: number; zoomCap?: boolean }> = ({ from, zoomCap }) => {
  const { t } = useT();
  const z = interpolate(t, [from, from + 3.2], [1, zoomCap ? 1.9 : 1.12], { ...clamp, easing: Easing.inOut(Easing.quad) });
  return (
    <AbsoluteFill style={{ background: "#141217", overflow: "hidden" }}>
      <StoneWall lx={540} ly={800} warm={0.9} />
      <AbsoluteFill style={{ transform: `scale(${z})`, transformOrigin: zoomCap ? "44% 36%" : "50% 45%" }}>
        <div style={{ position: "absolute", left: 230, top: 400 }}><AhmadPortrait w={620} /></div>
      </AbsoluteFill>
      <Vignette s={0.65} />
    </AbsoluteFill>
  );
};

// ── journal pages (Persian calendar years), lines appear as they're read
const ShotJournal: React.FC = () => {
  const { t } = useT();
  const j = g("journal"), lp = g("lastpage");
  const p2 = at("سی"), p3 = at("صفحه‌ی");
  const page = t < p2 - 0.1 ? 0 : t < p3 - 0.15 ? 1 : 2;
  const fill = (a: number, n: number, dur = 0.9) => new Array(n).fill(0).map((_, i) => interpolate(t, [a + i * (dur / n), a + (i + 1) * (dur / n)], [0, 1], clamp));
  const lineAt = (w: string, dur: number) => interpolate(t, [at(w), at(w) + dur], [0, 1], clamp);
  const pages = [
    { year: "۱۳۷۳", lines: [{ text: "۳ اسفند. آرام." }, { text: "۴ اسفند. آرام." }, { text: "۵ اسفند. مه. آرام." }, { text: "۶ اسفند. آرام." }], k: fill(j.t0 + 0.2, 4, 1.2) },
    { year: "۱۳۹۸", lines: [{ text: "۲ دی. آرام." }, { text: "۳ دی. آرام." }, { text: "۴ دی. آرام." }, { text: "۵ دی. آرام." }], k: fill(p2, 4, 1.0) },
    {
      year: "۱۴۰۵",
      lines: [{ text: "آرام." }, { text: "آرام." }, { text: "دوباره زنگ زد." }, { text: "چیزهایی می‌دونه که" }, { text: "فقط خودش می‌دونه." },
        { text: "قانون پنجم اشتباهه.", red: true }, { text: "امشب، اجازه میدم بیاد داخل.", red: true }],
      k: [...fill(p3, 2, 0.5), lineAt("حالا", 1.0), lineAt("چیزهایی", 1.0), interpolate(t, [at("چیزهایی") + 1.0, at("چیزهایی") + 2.0], [0, 1], clamp),
        lineAt("قانون", 1.2), interpolate(t, [at("امشب،"), lp.t1], [0, 1], clamp)],
    },
  ][page];
  const push = interpolate(t, [j.t0, lp.t1], [1.0, 1.1], clamp);
  return (
    <AbsoluteFill style={{ background: "#2a1d14", overflow: "hidden" }}>
      <AbsoluteFill style={{ background: "radial-gradient(ellipse at 50% 40%, #4a3322, #120c08 80%)" }} />
      <AbsoluteFill style={{ transform: `scale(${push})` }}>
        <JournalPage key={page} year={pages.year} lines={pages.lines} k={pages.k} tilt={[-1.5, 1.2, -0.6][page]} />
      </AbsoluteFill>
      <Vignette s={0.6} />
    </AbsoluteFill>
  );
};

// ── stairs: he climbs step by step (feet on the treads, legs alternate), camera follows
const STEP_W = 84, STEP_H = 58, N_STEPS = 30, Y0 = 2600;
const ShotStairs: React.FC<{ from: number; to: number }> = ({ from, to }) => {
  const { t } = useT();
  const per = 0.42;
  const sc = Math.max(0, (t - from) / per);
  const i = Math.floor(sc), p = sc - i;
  const ease = p < 0.5 ? 2 * p * p : 1 - Math.pow(-2 * p + 2, 2) / 2;
  const pos = 10 + i + ease; // step index under his feet
  const fx = pos * STEP_W + STEP_W / 2, fy = Y0 - pos * STEP_H - Math.sin(p * Math.PI) * 14;
  const camX = 520 - fx, camY = 1330 - (Y0 - pos * STEP_H);
  const hw = 230, feet = ((904 + 90) * hw) / 400;
  const swing = Math.sin(p * Math.PI) * (i % 2 === 0 ? 1 : -1);
  void to;
  return (
    <AbsoluteFill style={{ background: "#121117", overflow: "hidden" }}>
      <div style={{ position: "absolute", left: camX * 0.35 - 200, top: camY * 0.35 - 400, width: 1600, height: 3000 }}>
        <svg width={1600} height={3000}><StoneWallPattern /></svg>
      </div>
      <AbsoluteFill style={{ background: "radial-gradient(circle at 50% 40%, rgba(255,190,110,.22), transparent 60%)" }} />
      <div style={{ position: "absolute", left: camX, top: camY }}>
        <svg width={STEP_W * N_STEPS + 400} height={Y0 + 200} style={{ position: "absolute", left: 0, top: 0, overflow: "visible" }}>
          {/* wall lamps along the stairs */}
          {[8, 14, 20, 26].map((k) => (
            <g key={k}>
              <circle cx={k * STEP_W} cy={Y0 - k * STEP_H - 520} r={120} fill="#ffc878" opacity={0.18} />
              <rect x={k * STEP_W - 16} y={Y0 - k * STEP_H - 560} width={32} height={50} rx={6} fill="#ffe2a0" stroke={L} strokeWidth={4} />
            </g>
          ))}
          {/* stone treads */}
          {new Array(N_STEPS).fill(0).map((_, k) => {
            const x = k * STEP_W, y = Y0 - k * STEP_H;
            return (
              <g key={k}>
                <rect x={x} y={y} width={STEP_W + 2} height={STEP_H * (k + 1) + 200} fill="#4d443b" />
                <rect x={x} y={y} width={STEP_W + 2} height={14} fill="#7a6e60" stroke={L} strokeWidth={3} />
                <line x1={x} y1={y} x2={x} y2={y + STEP_H} stroke={L} strokeWidth={3} />
              </g>
            );
          })}
          {/* iron handrail */}
          <line x1={0} y1={Y0 - 300} x2={N_STEPS * STEP_W} y2={Y0 - N_STEPS * STEP_H - 300} stroke="#24242a" strokeWidth={12} strokeLinecap="round" />
          {new Array(N_STEPS / 2).fill(0).map((_, k) => (
            <line key={k} x1={k * 2 * STEP_W + 40} y1={Y0 - k * 2 * STEP_H - 300 - 40 * 0.69} x2={k * 2 * STEP_W + 40} y2={Y0 - k * 2 * STEP_H} stroke="#24242a" strokeWidth={6} />
          ))}
          {/* the lantern-room door at the top */}
          <rect x={20 * STEP_W} y={Y0 - 20 * STEP_H - 300} width={150} height={300} rx={10} fill="#5a3a22" stroke={L} strokeWidth={6} />
          <rect x={20 * STEP_W + 25} y={Y0 - 20 * STEP_H - 270} width={60} height={50} fill="#ffcf7a" stroke={L} strokeWidth={4} opacity={0.9} />
        </svg>
        <div style={{ position: "absolute", left: fx - hw / 2, top: fy - feet }}>
          <Hero width={hw} look={{ x: 1, y: -0.5 }} step={swing}
            armL={{ shoulder: 12 - swing * 12, elbow: 0 }} armR={{ shoulder: 12 + swing * 12, elbow: 0 }} />
        </div>
      </div>
      <Vignette s={0.75} />
    </AbsoluteFill>
  );
};
const StoneWallPattern: React.FC = () => (
  <>
    <rect width={1600} height={3000} fill="#1a171c" />
    {new Array(43).fill(0).map((_, r) => new Array(10).fill(0).map((__, c) => (
      <rect key={`${r}-${c}`} x={c * 170 - (r % 2) * 85 + 3} y={r * 70 + 3} width={164} height={64} rx={8} fill="#4a3d33" opacity={0.6 + random(`sp${r}-${c}`) * 0.3} />
    )))}
  </>
);

// ── lantern room: lens lights up (same lens as part 1)
const ShotLens: React.FC = () => {
  const { f, fps } = useT();
  const on = spring({ frame: f - Math.round(at("روشنه.") * fps - 3), fps, config: { damping: 18 } });
  const lever = spring({ frame: f - Math.round(at("غروب،") * fps), fps, config: { damping: 12 } });
  return (
    <AbsoluteFill style={{ background: "#120f1a", overflow: "hidden" }}>
      <AbsoluteFill style={{ background: "linear-gradient(180deg,#2a2347 0%, #6b3f6b 45%, #d77a5a 70%, #1c2238 71%, #0e1424 100%)" }} />
      {[0, 1, 2, 3].map((i) => <div key={i} style={{ position: "absolute", left: i * 280 - 20, top: 0, bottom: 0, width: 18, background: "#1a1a20" }} />)}
      <div style={{ position: "absolute", left: 0, right: 0, top: 1400, bottom: 0, background: "linear-gradient(180deg,#2a2a30,#121216)" }} />
      <div style={{ position: "absolute", left: 20, top: 300, width: 1040, height: 1040, borderRadius: "50%", background: "radial-gradient(circle, rgba(255,226,140,.95), rgba(255,200,90,0) 65%)", opacity: on }} />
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
        <rect x={810} y={1120} width={110} height={130} rx={10} fill="#3a3a40" stroke={L} strokeWidth={5} />
        <g transform={`translate(865 1150) rotate(${-40 + lever * 80})`}><rect x={-8} y={-110} width={16} height={110} rx={6} fill="#c0392b" stroke={L} strokeWidth={4} /><circle cx={0} cy={-110} r={16} fill="#1d1f22" /></g>
      </svg>
      <div style={{ position: "absolute", left: 830, top: 1000 }}>
        <Hero width={260} expression="neutral" look={{ x: -1, y: 0 }} armL={{ shoulder: 20 + lever * 40, elbow: 10 }} armR={{ shoulder: 10, elbow: 0 }} />
      </div>
      <div style={{ position: "absolute", left: 0, right: 0, top: 1700, bottom: 0, background: "linear-gradient(180deg,#1a1a1e,#0d0d10)" }} />
      <Vignette s={0.7} />
    </AbsoluteFill>
  );
};

// ── night 2: asleep in bed; the cap and the radio on the shelf
const ShotBed: React.FC = () => (
  <AbsoluteFill style={{ background: "#141217", overflow: "hidden" }}>
    <StoneWall lx={600} ly={700} warm={0.55} />
    <div style={{ position: "absolute", left: 0, right: 0, top: 820, height: 30, background: "#5a3a22", borderTop: `5px solid ${L}`, borderBottom: `5px solid ${L}` }} />
    <div style={{ position: "absolute", left: 120, top: 640 }}><Radio w={240} /></div>
    {/* the cap (same black cap) on the shelf */}
    <svg width={200} height={120} style={{ position: "absolute", left: 470, top: 730 }} viewBox="0 0 200 120">
      <path d="M30 90 Q30 20 100 16 Q170 20 170 90 Z" fill="#222226" stroke={L} strokeWidth={5} />
      <path d="M20 88 Q100 70 190 92 Q196 108 176 110 Q100 96 24 108 Q8 104 20 88 Z" fill="#111113" stroke={L} strokeWidth={5} />
    </svg>
    <div style={{ position: "absolute", left: 0, top: 1000 }}><Bed /></div>
    {/* him, asleep: head on the pillow, eyes closed */}
    <div style={{ position: "absolute", left: 105, top: 1215, transform: "rotate(-78deg)" }}>
      <Hero headOnly width={200} expression="neutral" blink={1} />
    </div>
    <AbsoluteFill style={{ background: "rgba(10,14,40,.35)" }} />
    <Vignette s={0.8} />
  </AbsoluteFill>
);

// ── the door from inside (with porthole). knock shakes it; the lantern walks up; face in the porthole
const ShotDoor: React.FC<{ knocks: number[]; walkFrom?: number; showFace?: number }> = ({ knocks, walkFrom, showFace = 0 }) => {
  const { t, f } = useT();
  const kick = Math.max(0, ...knocks.map((k) => (t >= k && t < k + 0.15 ? 1 - (t - k) / 0.15 : 0)));
  const walk = walkFrom !== undefined ? interpolate(t, [walkFrom, walkFrom + 2.2], [0, 1], { ...clamp, easing: Easing.out(Easing.quad) }) : -1;
  const hx = interpolate(walk, [0, 1], [1150, 720]);
  const lit = walk >= 0 ? interpolate(walk, [0, 1], [0.15, 1]) : 0;
  return (
    <AbsoluteFill style={{ background: "#08090d", overflow: "hidden" }}>
      <AbsoluteFill style={{ filter: `brightness(${0.35 + 0.55 * lit})` }}>
        <StoneWall lx={760} ly={1000} warm={0.6} />
        <svg width={1080} height={1920} style={{ position: "absolute", inset: 0 }}>
          <g transform={`translate(${kick * 6} 0)`}>
            <path d="M200 1600 L200 700 Q200 520 450 520 Q700 520 700 700 L700 1600 Z" fill="#5a3a22" stroke={L} strokeWidth={8} />
            {[290, 380, 470, 560, 650].map((x) => <line key={x} x1={x} y1={560} x2={x} y2={1600} stroke="#3e2716" strokeWidth={5} />)}
            {[760, 1380].map((y) => <g key={y}><rect x={204} y={y} width={492} height={30} fill="#2a2a2e" />{[240, 330, 420, 510, 600, 670].map((x) => <circle key={x} cx={x} cy={y + 15} r={6} fill="#55555c" />)}</g>)}
            <circle cx={450} cy={980} r={90} fill="#b08a4a" stroke={L} strokeWidth={6} />
            <circle cx={450} cy={980} r={70} fill="#0d1424" />
            <rect x={620} y={1120} width={30} height={70} rx={8} fill="#2a2a2e" />
          </g>
          <rect x={-20} y={1600} width={1120} height={340} fill="#1c1a20" />
        </svg>
        {/* face in the porthole: an old man in a keeper's cap */}
        {showFace > 0 && (
          <div style={{ position: "absolute", left: 380, top: 900, width: 140, height: 140, borderRadius: "50%", overflow: "hidden", opacity: showFace }}>
            <div style={{ marginLeft: -40, marginTop: -20, filter: "brightness(.55) saturate(.4) hue-rotate(180deg)" }}><AhmadFigure w={220} sepia={false} /></div>
          </div>
        )}
      </AbsoluteFill>
      {walk >= 0 && (
        <div style={{ position: "absolute", left: hx, top: 1120 - (walk < 1 ? Math.abs(Math.sin(f * 0.45)) * 10 : 0) }}>
          <Hero width={260} expression="worried" look={{ x: -1, y: -0.2 }} sweat={0.8} armL={{ shoulder: 10, elbow: 0 }} armR={{ shoulder: 18, elbow: -20 }} />
          <div style={{ position: "absolute", left: 200, top: 360 }}><HandLantern w={60} t={t} /></div>
        </div>
      )}
      <Vignette s={0.85} />
    </AbsoluteFill>
  );
};

// close-up of the porthole: the face outside
const ShotFace: React.FC<{ from: number }> = ({ from }) => {
  const { t } = useT();
  const z = interpolate(t, [from, from + 2.8], [1.0, 1.35], { ...clamp, easing: Easing.inOut(Easing.quad) });
  return (
    <AbsoluteFill style={{ background: "#08090d", overflow: "hidden" }}>
      <AbsoluteFill style={{ transform: `scale(${z})` }}>
        <AbsoluteFill style={{ background: "#3e2716" }} />
        {[0, 1, 2, 3, 4, 5].map((i) => <div key={i} style={{ position: "absolute", left: i * 190, top: 0, bottom: 0, width: 8, background: "#2a1a0e" }} />)}
        <div style={{ position: "absolute", left: 140, top: 560, width: 800, height: 800, borderRadius: "50%", border: "60px solid #b08a4a", boxShadow: `0 0 0 10px ${L}`, overflow: "hidden", background: "#0b1222" }}>
          <div style={{ position: "absolute", left: 60, top: 40, filter: "brightness(.6) saturate(.35)" }}><AhmadFigure w={560} sepia={false} /></div>
          {new Array(40).fill(0).map((_, i) => (
            <div key={i} style={{ position: "absolute", left: random(`fr${i}`) * 680, top: ((random(`fy${i}`) * 900 + t * 600) % 900) - 60, width: 2, height: 30, background: "#a9bde0", opacity: 0.4 }} />
          ))}
        </div>
      </AbsoluteFill>
      <Vignette s={0.8} />
    </AbsoluteFill>
  );
};

// rules sheet with rule 3 flashing
const ShotRule3: React.FC<{ from: number }> = ({ from }) => {
  const { t, f, fps } = useT();
  const s = spring({ frame: f - Math.round((from + 0.3) * fps), fps, config: { damping: 12 } });
  const pulse = 0.7 + 0.3 * Math.sin(t * 8);
  return (
    <AbsoluteFill style={{ background: "#2a1d14", overflow: "hidden" }}>
      <AbsoluteFill style={{ backgroundImage: "repeating-linear-gradient(90deg, #3b2818 0 120px, #332214 120px 124px, #402c1b 124px 244px, #2e1f12 244px 248px)" }} />
      <AbsoluteFill style={{ transform: "scale(1.15)", transformOrigin: "50% 60%" }}>
        <RulesSheet reveal={[1, 1, 1, 1, 1]} scribble={1} />
      </AbsoluteFill>
      <div style={{ position: "absolute", left: 140, right: 140, top: 250, padding: "14px 20px", borderRadius: 14, background: "rgba(40,10,10,.9)", border: "3px solid #ff5a4f",
        transform: `scale(${0.7 + 0.3 * s})`, opacity: s, direction: "rtl", textAlign: "center", boxShadow: `0 0 ${30 * pulse}px rgba(255,90,79,.5)` }}>
        <div style={{ fontFamily: FONT_NUM, fontSize: 34, color: "#ff5a4f" }}>قانون ۳</div>
        <div style={{ fontFamily: FONT_TEXT, fontSize: 32, color: "#f4ead5" }}>هیچ‌کس شب‌ها به جزیره نمی‌آید. هیچ‌کس.</div>
      </div>
      <Vignette s={0.6} />
    </AbsoluteFill>
  );
};

// ── poll card for part 2
const Poll2: React.FC<{ k: number }> = ({ k }) => {
  const { t } = useT();
  const pulse = 1 + 0.03 * Math.sin(t * 5);
  return (
    <>
      <div style={{ position: "absolute", left: 100, right: 100, top: 520, transform: `scale(${0.85 + 0.15 * k})`, opacity: k, direction: "rtl" }}>
        <div style={{ background: "#f3ece0", borderRadius: 26, padding: "40px 40px 30px", boxShadow: "0 30px 70px rgba(0,0,0,.6)", textAlign: "center" }}>
          <div style={{ fontFamily: FONT_NUM, fontSize: 38, color: "#c0392b" }}>کلاهِ احمد رو سرشه.</div>
          <div style={{ fontFamily: FONT_NUM, fontSize: 70, color: "#141414", margin: "10px 0 30px" }}>در رو باز می‌کنی؟</div>
          <div style={{ display: "flex", gap: 22, justifyContent: "center" }}>
            <div style={{ flex: 1, padding: "20px 0", borderRadius: 16, background: "#2e9e5b", color: "white", fontFamily: FONT_NUM, fontSize: 46, transform: `scale(${pulse})` }}>باز کن</div>
            <div style={{ flex: 1, padding: "20px 0", borderRadius: 16, background: "#d64533", color: "white", fontFamily: FONT_NUM, fontSize: 46, transform: `scale(${2 - pulse})` }}>قفل بمونه</div>
          </div>
          <div style={{ fontFamily: FONT_TEXT, fontSize: 26, color: "#7d766a", marginTop: 26 }}>انتخابت رو کامنت کن · اکثریت تصمیم می‌گیره بعدش چی میشه</div>
        </div>
      </div>
      <div style={{ position: "absolute", left: 0, right: 0, top: 1110, display: "flex", justifyContent: "center", opacity: interpolate(k, [0.6, 1], [0, 1], clamp) }}>
        <div style={{ padding: "16px 44px", borderRadius: 40, background: "#ffc928", color: "#1a1406", fontFamily: FONT_NUM, fontSize: 38, direction: "rtl", boxShadow: "0 10px 30px rgba(255,201,40,.35)" }}>
          فالو کن تا ببینی شب سوم چی میشه
        </div>
      </div>
    </>
  );
};

const Shot: React.FC<{ from: number; to: number; children: React.ReactNode }> = ({ from, to, children }) => {
  const { t } = useT();
  const o = interpolate(t, [from - 0.12, from + 0.12, to - 0.12, to + 0.12], [0, 1, 1, 0], clamp);
  if (o <= 0) return null;
  return <AbsoluteFill style={{ opacity: o }}>{children}</AbsoluteFill>;
};

const useLevel = (sp: string) => {
  const { t } = useT();
  const w = WORDS.find((x) => x.sp === sp && t >= x.t && t < x.end + 0.05);
  return w ? 0.55 + 0.45 * Math.abs(Math.sin(t * 23)) : 0;
};

export const LighthousePart2: React.FC = () => {
  const { t } = useT();
  const { fps } = useVideoConfig();
  const s = (x: number) => Math.round(x * fps);
  const lvW = useLevel("w"), lvB = useLevel("b");
  const C = {
    a: cutAfter("silent"), b: cutAfter("woman"), c: cutAfter("nothing"), d: cutAfter("ship"), e: cutAfter("noon"), f: cutAfter("moss"), gg: cutAfter("kid"),
    h: cutAfter("lastpage"), i: g("dusk").t0 - 0.15, j: cutAfter("dusk"), k: cutAfter("night2"), l: cutAfter("knock"), m: g("cap").t0 - 0.15, n: Math.min(g("cap").t1 + 1.4, g("freeze").t0 - 0.15), o: cutAfter("freeze"),
  };
  const knockT = g("knock").t1 + 0.15;
  const knocks = [knockT, knockT + 0.38, knockT + 0.76];
  const radioOnT = at("روشن");
  const faceT = g("door").t1 + 0.4;
  // HUD state per section
  const hud = t < C.c ? { label: "شب ۱ از ۷", time: "3:05", ampm: "ق.ظ", light: "فانوس: روشن", on: true, ships: 0 }
    : t < C.d ? { label: "شب ۱ از ۷", time: "4:10", ampm: "ق.ظ", light: "فانوس: روشن", on: true, ships: t >= at("سالم.") ? 1 : 0 }
    : t < C.gg ? { label: "روز ۲", time: "12:00", ampm: "ظ", light: "فانوس: خاموش (روز)", on: false, ships: 1 }
    : t < C.k ? { label: "شب ۲ از ۷", time: "6:41", ampm: "ب.ظ", light: "فانوس: روشن", on: true, ships: 1 }
    : { label: "شب ۲ از ۷", time: "1:30", ampm: "ق.ظ", light: "فانوس: روشن", on: true, ships: 1 };
  const showHud = (t < C.gg && !(t >= C.f)) || (t >= at("روشنه.") && t < C.m);
  const tag = GROUPS.find((x) => x.sp !== "n" && t >= x.t0 - 0.1 && t < x.t1 + 0.4);
  const tagText = tag ? { w: "بی‌سیم · کانال ۱۶", b: "قایقران · بی‌سیم", o: "پشت در" }[tag.sp] : null;
  return (
    <AbsoluteFill style={{ background: "black" }}>
      <Shot from={-1} to={C.a}><Room expr="worried" look={{ x: -1, y: 0.4 }} push={[0, C.a, 1, 1.06]} /></Shot>
      <Shot from={C.a} to={C.b}><ShotRadio level={lvW} on={interpolate(t, [radioOnT, radioOnT + 0.3], [0, 1], clamp)} /></Shot>
      <Shot from={C.b} to={C.c}><Room expr="worried" look={{ x: -1, y: 0.4 }} push={[C.b, C.c, 1, 1.05]} /></Shot>
      <Shot from={C.c} to={C.d}><ShotShip /></Shot>
      <Shot from={C.d} to={C.e}><Room day reach={interpolate(t, [C.d + 0.8, C.d + 2.0], [0, 1], clamp)} /></Shot>
      <Shot from={C.e} to={C.f}><ShotRadio level={lvB} on={1} /></Shot>
      <Shot from={C.f} to={C.gg}><ShotPortrait from={C.f} /></Shot>
      <Shot from={C.gg} to={C.h}><ShotJournal /></Shot>
      <Shot from={C.h} to={C.i}><ShotStairs from={C.h} to={C.i} /></Shot>
      <Shot from={C.i} to={C.j}><ShotLens /></Shot>
      <Shot from={C.j} to={C.k}><ShotBed /></Shot>
      <Shot from={C.k} to={C.l}><ShotDoor knocks={knocks} /></Shot>
      <Shot from={C.l} to={faceT}><ShotDoor knocks={[]} walkFrom={C.l - 0.3} /></Shot>
      <Shot from={faceT} to={C.m}><ShotFace from={faceT} /></Shot>
      <Shot from={C.m} to={C.n}><ShotPortrait from={C.m} zoomCap /></Shot>
      <Shot from={C.n} to={C.o}><ShotRule3 from={C.n} /></Shot>
      <Shot from={C.o} to={99}>
        <AbsoluteFill style={{ filter: "blur(10px) brightness(0.35)" }}><ShotDoor knocks={[]} walkFrom={-10} /></AbsoluteFill>
        <Poll2 k={spring({ frame: Math.round((t - C.o) * fps), fps, config: { damping: 14 } })} />
      </Shot>
      <Grain />
      {showHud && <NightHud label={hud.label} time={hud.time} ampm={hud.ampm} light={hud.light} lightOn={hud.on} ships={hud.ships}
        shipsPop={t < at("سالم.") ? 1 : spring({ frame: Math.round((t - at("سالم.")) * fps), fps, config: { damping: 14, stiffness: 90 }, durationInFrames: 42 })} />}
      {tagText && <SourceTag text={tagText} />}
      <Captions chunks={CHUNKS} y={t >= C.o ? 1420 : 1490} />

      <Audio src={staticFile("voice/v04_part2.wav")} />
      <Audio src={staticFile("sfx/rain.wav")} loop volume={(fr) => {
        const tt = fr / fps;
        const win = interpolate(tt, [C.c - 0.4, C.c + 0.4, C.d - 0.4, C.d + 0.4], [0, 1, 1, 0], clamp); // window shot: rain louder
        const day = interpolate(tt, [C.d - 0.4, C.d + 0.4, C.gg - 0.4, C.gg + 0.4], [0, 1, 1, 0], clamp); // daytime: quiet
        return 0.07 + 0.08 * win - 0.05 * day;
      }} />
      <Audio src={staticFile("sfx/drone2.wav")} volume={0.12} loop />
      <Sequence from={s(radioOnT - 0.05)}><Audio src={staticFile("sfx/squelch.wav")} volume={0.6} /></Sequence>
      {GROUPS.filter((x) => x.sp === "w" || x.sp === "b").map((x, i) => (
        <React.Fragment key={i}>
          <Sequence from={s(x.t0 - 0.15)}><Audio src={staticFile("sfx/squelch.wav")} volume={0.45} /></Sequence>
          <Sequence from={s(x.t0 - 0.1)} durationInFrames={s(x.t1 - x.t0 + 0.3)}><Audio src={staticFile("sfx/static2.wav")} volume={0.08} /></Sequence>
          <Sequence from={s(x.t1 + 0.1)}><Audio src={staticFile("sfx/squelch.wav")} volume={0.35} /></Sequence>
        </React.Fragment>
      ))}
      <Sequence from={s(g("journal").t0 - 0.3)}><Audio src={staticFile("sfx/pen.wav")} volume={0.25} /></Sequence>
      {new Array(9).fill(0).map((_, i) => <Sequence key={i} from={s(C.h + 0.21 + i * 0.42)}><Audio src={staticFile("sfx/step.wav")} volume={0.25} /></Sequence>)}
      <Sequence from={s(at("غروب،"))}><Audio src={staticFile("sfx/switch_clunk.wav")} volume={0.7} /></Sequence>
      <Sequence from={s(knockT)}><Audio src={staticFile("sfx/knock3.wav")} volume={0.9} /></Sequence>
      {[0, 1, 2, 3].map((i) => <Sequence key={i} from={s(C.l + i * 0.45)}><Audio src={staticFile("sfx/step.wav")} volume={0.3} /></Sequence>)}
      <Sequence from={s(C.l)}><Audio src={staticFile("sfx/wind.wav")} volume={0.22} /></Sequence>
      <Sequence from={s(faceT)}><Audio src={staticFile("sfx/impact.wav")} volume={0.3} /></Sequence>
    </AbsoluteFill>
  );
};
