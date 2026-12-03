import React from "react";
import { AbsoluteFill, Audio, Easing, interpolate, random, Sequence, spring, staticFile, useVideoConfig } from "remotion";
import { FONT_NUM, FONT_TEXT } from "../fonts";
import { BareCtx, Captions, clamp, Grain, useT, Vignette, Word } from "../v02/ui";
import { Beam, DockPlanks, L, Lighthouse, Rain, Sea, Sky } from "../v03/world";
import { NightHud, RULES, SourceTag, StoneWall } from "../v03/interior";
import { CargoShip } from "../v04/objects";
import { Shot, ShotDoor, ShotLens, ShotPortrait, ShotRadio, ShotStairs } from "../v04/Part2";
import { Room, ShotExterior } from "../v05/Part3";
import { Brand } from "../brand/Watermark";
import { Cellar, Climber, Generator } from "./objects";
import timing from "./timing.json";

// v06 · the lighthouse, part 4 — Persian remake of the part-4 reference, shot for shot:
// 3:21 the room goes dark → noon: you tell the boatman → radio (he was asleep; a month ago Ahmad called…) → portrait →
// radio → room ("then what was it?") → radio (storm tonight) → the generator → radio (kerosene in the cellar) →
// cut-away down to the cellar → the lighthouse → 99 steps → lens lights at dusk → 2:00 the storm, lightning →
// 2:40 the generator dies → the light goes out, rule 1 → porthole: a ship heading for the rocks → 2:41 the knocking →
// something climbing the tower → split: generator / kerosene → poll.
type W = Word & { sp?: string; red?: boolean };
type Grp = { name: string; sp: string; t0: number; t1: number };
const RED = new Set(["چی", "بود؟", "خاموش", "صخره‌ها.", "تموم", "نمیشه.", "بیرونیِ", "فانوس", "دیر"]);
const redOK = (w: W, i: number, all: W[]) => RED.has(w.w) && !(w.w === "فانوس" && !all.slice(Math.max(0, i - 3), i).some((x) => x.w === "بیرونیِ")) && !(w.w === "خاموش" && all[i + 1]?.w !== "شد.");
const RAW = timing.words as W[];
const WORDS = RAW.map((w, i) => ({ ...w, red: redOK(w, i, RAW) }));
const CHUNKS = (timing.chunks as W[][]).map((c) => c.map((w) => ({ ...w, red: WORDS.find((x) => x.t === w.t)?.red })));
const GROUPS = timing.groups as Grp[];
export const P4_TOTAL = timing.total as number;
export const P4_FRAMES = Math.ceil(P4_TOTAL * 30);
const g = (n: string) => GROUPS.find((x) => x.name === n)!;
const at = (w: string, n = 0) => WORDS.filter((x) => x.w === w)[n].t;
const cutAfter = (n: string) => {
  const i = GROUPS.findIndex((x) => x.name === n);
  return Math.min(GROUPS[i].t1 + 0.55, GROUPS[i + 1].t0 - 0.15);
};
export const P4_POLL = g("poll").t0 - 0.15;

// ── the generator room (inside the tower): brick wall, pipes, a narrow high window
export const ShotGenRoom: React.FC<{ run?: number; lit?: number; night?: boolean; push?: [number, number, number, number] }> = ({ run = 0, lit = 1, night, push = [0, 1, 1, 1] }) => {
  const { t } = useT();
  const sc = interpolate(t, [push[0], push[1]], [push[2], push[3]], clamp);
  return (
    <AbsoluteFill style={{ background: "#121420", overflow: "hidden" }}>
      <AbsoluteFill style={{ transform: `scale(${sc})`, transformOrigin: "50% 60%", filter: `brightness(${lit})` }}>
        <svg width={1080} height={1920} style={{ position: "absolute", inset: 0 }}>
          <rect width={1080} height={1920} fill={night ? "#1a1d2c" : "#2a3048"} />
          {new Array(24).fill(0).map((_, r) => new Array(9).fill(0).map((__, c) => (
            <rect key={`${r}-${c}`} x={c * 130 - (r % 2) * 65 + 3} y={r * 64 + 3} width={124} height={58} rx={5} fill={night ? "#222639" : "#353c5a"} opacity={0.75 + random(`gb${r}-${c}`) * 0.25} />
          )))}
          {/* window */}
          <rect x={760} y={200} width={70} height={240} rx={6} fill={night ? "#0b1020" : "#bcd3ea"} stroke={L} strokeWidth={6} />
          {/* pipes */}
          <path d="M120 0 L120 520 Q120 560 160 560 L330 560" stroke="#2a2c33" strokeWidth={22} fill="none" />
          <path d="M600 0 L600 380" stroke="#2a2c33" strokeWidth={16} fill="none" />
          {[200, 380].map((y) => <rect key={y} x={104} y={y} width={32} height={20} rx={4} fill="#3a3c43" />)}
          {/* floor */}
          <rect y={1340} width={1080} height={580} fill="#24252b" />
          <rect y={1340} width={1080} height={10} fill="#33343c" />
        </svg>
        {night && <AbsoluteFill style={{ background: "radial-gradient(circle at 50% 30%, rgba(255,214,140,.18), transparent 50%)" }} />}
        <div style={{ position: "absolute", left: 170, top: 760 }}><Generator w={820} run={run} t={t} /></div>
      </AbsoluteFill>
      <Vignette s={night ? 0.8 : 0.6} />
    </AbsoluteFill>
  );
};

// ── cut-away: the room, then the camera goes down through the floor to the cellar under it
const ShotCutaway: React.FC<{ from: number; down: number; downEnd: number }> = ({ from, down, downEnd }) => {
  const { t } = useT();
  const k = interpolate(t, [down, downEnd], [0, 1], { ...clamp, easing: Easing.inOut(Easing.cubic) });
  const y = interpolate(k, [0, 1], [0, -1240]);
  return (
    <AbsoluteFill style={{ background: "#141217", overflow: "hidden" }}>
      <div style={{ position: "absolute", left: 0, top: y, width: 1080, height: 1920 + 60 + 1240 }}>
        <div style={{ position: "relative", width: 1080, height: 1920, overflow: "hidden" }}><Room day expr="worried" push={[from, from + 1, 1, 1]} noteOn={false} /></div>
        <div style={{ width: 1080, height: 60, background: "linear-gradient(180deg,#8d877c,#5d584f)", borderTop: `6px solid ${L}`, borderBottom: `6px solid ${L}` }} />
        <Cellar w={1080} h={1240} />
      </div>
      <Vignette s={0.6} />
    </AbsoluteFill>
  );
};

// ── the lighthouse in the storm, lightning
const Bolt: React.FC<{ x: number; seed: string; o: number }> = ({ x, seed, o }) => {
  let d = `M${x} 0`; let cx = x;
  for (let i = 1; i <= 9; i++) { cx += (random(`${seed}${i}`) - 0.5) * 120; d += ` L${cx} ${i * 120}`; }
  return <path d={d} stroke="#f4f7ff" strokeWidth={6} fill="none" opacity={o} style={{ filter: "drop-shadow(0 0 14px #cfe0ff)" }} />;
};
export const ShotStorm: React.FC<{ flashes: number[]; glow?: number; push?: [number, number, number, number]; wreck?: boolean }> = ({ flashes, glow = 1, push = [0, 1, 1, 1], wreck }) => {
  const { t } = useT();
  const fl = Math.max(0, ...flashes.map((a) => interpolate(t, [a, a + 0.05, a + 0.18, a + 0.24, a + 0.6], [0, 1, 0.2, 0.7, 0], clamp)));
  const sc = interpolate(t, [push[0], push[1]], [push[2], push[3]], clamp);
  const last = flashes.filter((a) => t >= a).pop();
  return (
    <AbsoluteFill style={{ background: "#070b18", overflow: "hidden" }}>
      <AbsoluteFill style={{ transform: `scale(${sc})`, transformOrigin: "50% 50%" }}>
        <Sky horizon={1100} moon={[-300, -300]} />
        <AbsoluteFill style={{ background: "rgba(10,14,30,.45)" }} />
        <Sea horizon={1100} glitterX={-500} />
        {glow > 0 && <Beam x={560} y={500} period={5} opacity={0.28 * glow} />}
        <svg width={1080} height={1920} style={{ position: "absolute", inset: 0 }}>
          {last !== undefined && <Bolt x={820} seed={`b${last}`} o={fl} />}
          <g transform="translate(560 1160)"><Lighthouse glow={glow} /></g>
          <DockPlanks pts={[[620, 1920], [1060, 1920], [660, 1210], [600, 1210]]} n={22} />
          {wreck && (
            <g>
              {/* rocks + the wrecked ship, broken and tilted, half under water */}
              <path d="M760 1130 Q820 1080 880 1100 Q950 1060 1010 1095 L1100 1110 L1100 1160 L740 1160 Z" fill="#0a0c12" />
              <g transform="translate(900 1118) rotate(-14) scale(0.42)"><CargoShip /></g>
              <rect x={740} y={1128} width={360} height={40} fill="#0d1628" opacity={0.85} />
            </g>
          )}
        </svg>
      </AbsoluteFill>
      <Rain n={260} opacity={0.6} angle={18} />
      <AbsoluteFill style={{ background: "#e6eeff", opacity: fl * 0.55 }} />
      <Vignette s={0.75} />
    </AbsoluteFill>
  );
};

// ── the lens room at night: lit, then it goes out (same lens as before)
export const LensNight: React.FC<{ on: number; banner?: number }> = ({ on, banner = 0 }) => (
  <AbsoluteFill style={{ background: "#0b0d16", overflow: "hidden" }}>
    <AbsoluteFill style={{ background: "linear-gradient(180deg,#0e1222 0%, #151a30 70%, #0b0e18 71%, #07090f 100%)" }} />
    {[0, 1, 2, 3].map((i) => <div key={i} style={{ position: "absolute", left: i * 280 - 20, top: 0, bottom: 0, width: 18, background: "#0a0a0e" }} />)}
    <div style={{ position: "absolute", left: 0, right: 0, top: 1400, bottom: 0, background: "linear-gradient(180deg,#1c1c22,#0c0c10)" }} />
    <div style={{ position: "absolute", left: 20, top: 300, width: 1040, height: 1040, borderRadius: "50%", background: "radial-gradient(circle, rgba(255,226,140,.95), rgba(255,200,90,0) 65%)", opacity: on }} />
    <svg width={1080} height={1920} style={{ position: "absolute", inset: 0, filter: `brightness(${0.45 + 0.55 * on})` }}>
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
      <g transform="translate(865 1150) rotate(40)"><rect x={-8} y={-110} width={16} height={110} rx={6} fill="#c0392b" stroke={L} strokeWidth={4} /><circle cx={0} cy={-110} r={16} fill="#1d1f22" /></g>
    </svg>
    <AbsoluteFill style={{ background: "rgba(0,0,10,.25)", opacity: 1 - on }} />
    <Vignette s={0.8} />
    {banner > 0 && (
      <div style={{ position: "absolute", left: 120, right: 120, top: 520, padding: "16px 22px", borderRadius: 14, background: "rgba(40,10,10,.9)", border: "3px solid #ff5a4f",
        transform: `scale(${0.7 + 0.3 * banner})`, opacity: banner, direction: "rtl", textAlign: "center", boxShadow: "0 0 30px rgba(255,90,79,.45)" }}>
        <div style={{ fontFamily: FONT_NUM, fontSize: 34, color: "#ff5a4f" }}>قانون ۱</div>
        <div style={{ fontFamily: FONT_TEXT, fontSize: 32, color: "#f4ead5" }}>{RULES[0]}</div>
      </div>
    )}
  </AbsoluteFill>
);

// ── porthole: in the storm a ship heads straight for the rocks
const ShotPortholeShip: React.FC<{ from: number; to: number }> = ({ from, to }) => {
  const { t } = useT();
  const sx = interpolate(t, [from - 0.3, to + 0.5], [-100, 520]);
  const sc = interpolate(t, [from, to], [1, 1.1], clamp);
  return (
    <AbsoluteFill style={{ background: "#0b0d14", overflow: "hidden" }}>
      <StoneWall lx={540} ly={900} warm={0.35} />
      <AbsoluteFill style={{ background: "rgba(5,8,20,.55)" }} />
      <div style={{ position: "absolute", left: 90, top: 480, width: 900, height: 900, borderRadius: "50%", overflow: "hidden", transform: `scale(${sc})`, background: "#0a1222", boxShadow: `0 0 0 10px ${L}` }}>
        <AbsoluteFill style={{ background: "linear-gradient(180deg,#0b1020 0%, #16203a 45%, #0d1628 46%, #060a14 100%)" }} />
        <svg width={900} height={900} style={{ position: "absolute", inset: 0 }}>
          {new Array(14).fill(0).map((_, i) => {
            const y = 420 + Math.pow(i / 14, 1.5) * 480;
            return <path key={i} d={`M0 ${y} Q225 ${y + Math.sin(t * 3 + i) * 14} 450 ${y} T900 ${y}`} stroke="#22314f" strokeWidth={3} fill="none" />;
          })}
          {/* rocks on the right */}
          <path d="M640 430 Q690 380 740 400 Q800 360 860 400 L900 420 L900 470 L630 470 Z" fill="#05070c" />
          <g transform={`translate(${sx} 420) scale(0.62) rotate(${Math.sin(t * 2.2) * 3})`}><CargoShip /></g>
          {new Array(70).fill(0).map((_, i) => {
            const x = random(`ph${i}`) * 900, y = ((random(`py${i}`) * 960 + t * (900 + random(`ps${i}`) * 500)) % 960) - 30;
            return <line key={i} x1={x} y1={y} x2={x - 10} y2={y + 44} stroke="#a9bde0" strokeWidth={2} opacity={0.5} />;
          })}
        </svg>
        <div style={{ position: "absolute", left: 440, top: 0, bottom: 0, width: 20, background: "#22242a" }} />
        <div style={{ position: "absolute", top: 440, left: 0, right: 0, height: 20, background: "#22242a" }} />
        <div style={{ position: "absolute", inset: 0, borderRadius: "50%", boxShadow: "inset 0 0 60px rgba(0,0,0,.9)" }} />
      </div>
      <div style={{ position: "absolute", left: 60, top: 450, width: 960, height: 960, borderRadius: "50%", border: "34px solid #2e2a26", boxShadow: `0 0 0 6px ${L}, inset 0 0 0 6px ${L}`, boxSizing: "border-box", transform: `scale(${sc})` }} />
      <Vignette s={0.8} />
    </AbsoluteFill>
  );
};

// ── the tower, close, in the dark: something climbs the outside wall
const ShotTowerClimb: React.FC<{ from: number; to: number; flash: number }> = ({ from, to, flash }) => {
  const { t } = useT();
  const k = interpolate(t, [from, to], [0, 1], clamp);
  const fl = interpolate(t, [flash, flash + 0.05, flash + 0.2, flash + 0.26, flash + 0.7], [0, 1, 0.2, 0.6, 0], clamp);
  const cy = interpolate(k, [0, 1], [1500, 760]);
  return (
    <AbsoluteFill style={{ background: "#060912", overflow: "hidden" }}>
      <AbsoluteFill style={{ transform: `scale(2.3) translateY(${interpolate(k, [0, 1], [-40, 40])}px)`, transformOrigin: "50% 42%" }}>
        <Sky horizon={1300} moon={[-300, -300]} />
        <AbsoluteFill style={{ background: "rgba(6,9,20,.55)" }} />
        <svg width={1080} height={1920} style={{ position: "absolute", inset: 0 }}>
          <g transform="translate(540 1480)"><Lighthouse glow={0} /></g>
        </svg>
      </AbsoluteFill>
      <AbsoluteFill style={{ background: "rgba(4,6,14,.35)" }} />
      <div style={{ position: "absolute", left: 590, top: cy }}><Climber h={290} p={k * 6} eyes={0.35 + 0.6 * fl} /></div>
      <Rain n={260} opacity={0.6} angle={18} />
      <AbsoluteFill style={{ background: "#e6eeff", opacity: fl * 0.5 }} />
      <Vignette s={0.85} />
    </AbsoluteFill>
  );
};

// ── split screen: generator (might start) / cellar (kerosene, 99 steps up)
const Label: React.FC<{ text: string; k: number }> = ({ text, k }) => (
  <div style={{ display: "inline-block", padding: "8px 24px", borderRadius: 30, background: "rgba(20,16,6,.88)", border: "3px solid #FFD23F", color: "#FFD23F",
    fontFamily: FONT_NUM, fontSize: 34, direction: "rtl", opacity: k, transform: `scale(${0.7 + 0.3 * k})` }}>{text}</div>
);
export const ShotSplit: React.FC<{ from: number; keroAt: number }> = ({ from, keroAt }) => {
  const { f, fps } = useT();
  const a = spring({ frame: f - Math.round((from + 0.2) * fps), fps, config: { damping: 14 } });
  const b = spring({ frame: f - Math.round(keroAt * fps), fps, config: { damping: 14 } });
  return (
    <AbsoluteFill style={{ background: "#08090d", overflow: "hidden" }}>
      <div style={{ position: "absolute", left: 0, top: 0, width: 1080, height: 950, overflow: "hidden" }}>
        <div style={{ position: "absolute", left: 0, top: -470, width: 1080, height: 1920 }}><ShotGenRoom lit={0.45} night /></div>
        <div style={{ position: "absolute", bottom: 26, width: "100%", textAlign: "center" }}><Label text="ژنراتور · شاید روشن بشه" k={a} /></div>
      </div>
      <div style={{ position: "absolute", left: 0, top: 944, width: 1080, height: 12, background: "#FFD23F", boxShadow: "0 0 20px rgba(255,210,63,.6)" }} />
      <div style={{ position: "absolute", left: 0, top: 956, width: 1080, height: 964, overflow: "hidden" }}>
        <Cellar w={1080} h={964} lit={0.55} />
        <div style={{ position: "absolute", top: 26, width: "100%", textAlign: "center" }}><Label text="نفت بیار بالا" k={b} /></div>
      </div>
      <Vignette s={0.6} />
    </AbsoluteFill>
  );
};

// ── poll card for part 4
const Poll4: React.FC<{ k: number }> = ({ k }) => {
  const { t } = useT();
  const pulse = 1 + 0.03 * Math.sin(t * 5);
  return (
    <>
      <div style={{ position: "absolute", left: 90, right: 90, top: 500, transform: `scale(${0.85 + 0.15 * k})`, opacity: k, direction: "rtl" }}>
        <div style={{ background: "#f3ece0", borderRadius: 26, padding: "40px 36px 30px", boxShadow: "0 30px 70px rgba(0,0,0,.6)", textAlign: "center" }}>
          <div style={{ fontFamily: FONT_NUM, fontSize: 36, color: "#c0392b" }}>۲:۴۱ بامداد. نه برقی هست، نه وقتی.</div>
          <div style={{ fontFamily: FONT_NUM, fontSize: 62, color: "#141414", margin: "12px 0 30px" }}>چطوری نور رو برمی‌گردونی؟</div>
          <div style={{ display: "flex", gap: 22, justifyContent: "center" }}>
            <div style={{ flex: 1, padding: "20px 0", borderRadius: 16, background: "#2e9e5b", color: "white", fontFamily: FONT_NUM, fontSize: 40, transform: `scale(${pulse})` }}>ژنراتور رو روشن کن</div>
            <div style={{ flex: 1, padding: "20px 0", borderRadius: 16, background: "#d64533", color: "white", fontFamily: FONT_NUM, fontSize: 40, transform: `scale(${2 - pulse})` }}>برو زیرزمین</div>
          </div>
          <div style={{ fontFamily: FONT_TEXT, fontSize: 26, color: "#7d766a", marginTop: 26 }}>انتخابت رو کامنت کن · اکثریت تصمیم می‌گیره بعدش چی میشه</div>
        </div>
      </div>
      <div style={{ position: "absolute", left: 0, right: 0, top: 1110, display: "flex", justifyContent: "center", opacity: interpolate(k, [0.6, 1], [0, 1], clamp) }}>
        <div style={{ padding: "16px 44px", borderRadius: 40, background: "#ffc928", color: "#1a1406", fontFamily: FONT_NUM, fontSize: 38, direction: "rtl", boxShadow: "0 10px 30px rgba(255,201,40,.35)" }}>
          فالو کن تا ببینی شب پنجم چی میشه
        </div>
      </div>
    </>
  );
};

const useLevel = (sp: string) => {
  const { t } = useT();
  const w = WORDS.find((x) => x.sp === sp && t >= x.t && t < x.end + 0.05);
  return w ? 0.55 + 0.45 * Math.abs(Math.sin(t * 23)) : 0;
};

export const LighthousePart4: React.FC = () => {
  const { t } = useT();
  const { fps } = useVideoConfig();
  const bare = React.useContext(BareCtx);
  const s = (x: number) => Math.round(x * fps);
  const lvB = useLevel("b");
  // ── cuts (each scene holds until its line is fully spoken)
  const A = cutAfter("waited"), B = cutAfter("told"), Pt = at("احمد") - 0.1, Pe = cutAfter("month"), Gn = cutAfter("gone"), Wh = cutAfter("what");
  const St = cutAfter("storm"), Ge = cutAfter("gen"), Ke = cutAfter("kero"), Ce = cutAfter("cellar");
  const nn = g("ninety"), Ex = Ce + 1.9, Sx = g("dusk").t0 - 0.15, Du = cutAfter("dusk");
  const So = g("storm2"), StE = So.t1 + 0.9;
  const offT = at("خاموش", 1), OutE = Math.min(offT + 0.7 + 2.7, g("ship").t0 - 0.15); // rule 1 stays ~2.5 s on screen
  const Sh = cutAfter("ship"), Kn = cutAfter("knock"), Cl = cutAfter("climb"), P = P4_POLL;
  const dieT = at("بعد…") - 0.3;
  const lensOn = at("روشنه.");
  const knocks = new Array(8).fill(0).map((_, i) => Sh + 0.15 + i * 0.55).filter((k) => k < Cl);
  // ── HUD per section
  const hud = t < A ? { label: "شب ۳ از ۷", time: "3:21", ampm: "ق.ظ", light: "فانوس: روشن", on: true }
    : t < Ce ? { label: "روز ۴", time: "12:00", ampm: "ظ", light: "فانوس: خاموش (روز)", on: false }
    : t < Du ? { label: "شب ۴ از ۷", time: "6:40", ampm: "ب.ظ", light: t >= lensOn ? "فانوس: روشن" : "فانوس: خاموش", on: t >= lensOn }
    : t < StE ? { label: "شب ۴ از ۷", time: "2:00", ampm: "ق.ظ", light: "فانوس: روشن", on: true }
    : t < Sh ? { label: "شب ۴ از ۷", time: "2:40", ampm: "ق.ظ", light: t >= offT ? "فانوس: خاموش" : "فانوس: روشن", on: t < offT }
    : { label: "شب ۴ از ۷", time: "2:41", ampm: "ق.ظ", light: "فانوس: خاموش", on: false };
  const showHud = t < Ce || (t >= Sx && t < P);
  const tag = GROUPS.find((x) => x.sp !== "n" && t >= x.t0 - 0.1 && t < x.t1 + 0.4);
  const genRun = interpolate(t, [dieT, dieT + 1.6], [1, 0], clamp);
  const lensK = t < offT ? 1 : interpolate(t, [offT, offT + 0.08, offT + 0.16, offT + 0.26, offT + 0.45], [1, 0.25, 0.7, 0.1, 0], clamp);
  const ruleK = spring({ frame: Math.round((t - offT - 0.7) * fps), fps, config: { damping: 13 } }) * (t > offT + 0.7 ? 1 : 0);
  return (
    <AbsoluteFill style={{ background: "black" }}>
      {/* 1 · 3:21, the room goes dark */}
      <Shot from={-1} to={A}><Room expr="shocked" noteOn={false} dim={interpolate(t, [0.3, A], [0.15, 0.85], clamp)} sweat={0.6} /></Shot>
      {/* 2 · noon: you tell the boatman everything */}
      <Shot from={A} to={B}><Room day reach={interpolate(t, [A + 0.2, A + 1.0], [0, 1], clamp)} push={[A, B, 1, 1.05]} noteOn={false} /></Shot>
      <Shot from={B} to={Pt}><ShotRadio level={lvB} on={1} /></Shot>
      <Shot from={Pt} to={Pe}><ShotPortrait from={Pt} /></Shot>
      <Shot from={Pe} to={Gn}><ShotRadio level={lvB} on={1} /></Shot>
      {/* 3 · if it wasn't the boatman… */}
      <Shot from={Gn} to={Wh}><Room day expr="worried" look={{ x: -0.6, y: 0.3 }} noteOn={false} push={[Gn, Wh, 1.0, 1.12]} origin="40% 40%" /></Shot>
      <Shot from={Wh} to={St}><ShotRadio level={lvB} on={1} /></Shot>
      {/* 4 · the generator */}
      <Shot from={St} to={Ge}><ShotGenRoom push={[St, Ge, 1, 1.08]} /></Shot>
      <Shot from={Ge} to={Ke}><ShotRadio level={lvB} on={1} /></Shot>
      {/* 5 · the cellar, right under your room */}
      <Shot from={Ke} to={Ce}><ShotCutaway from={Ke} down={at("زیرزمین.") - 0.1} downEnd={at("اتاقته.") + 0.3} /></Shot>
      {/* 6 · the lighthouse → 99 steps */}
      <Shot from={Ce} to={Ex}><ShotExterior from={Ce} /></Shot>
      <Shot from={Ex} to={Sx}><ShotStairs from={Ex} to={Sx} climbEnd={nn.t0 + 0.15} closeEnd={nn.t1 + 0.15} /></Shot>
      {/* 7 · dusk, the light is on */}
      <Shot from={Sx} to={Du}><ShotLens leverT={at("غروب،")} onT={lensOn} /></Shot>
      {/* 8 · 2:00 the storm came */}
      <Shot from={Du} to={StE}><ShotStorm flashes={[So.t0 + 0.2, So.t0 + 1.9, So.t1 + 0.5]} push={[Du, StE, 1, 1.06]} /></Shot>
      {/* 9 · 2:40 the generator dies… the light goes out, rule 1 */}
      <Shot from={StE} to={offT - 0.6}><ShotGenRoom night run={genRun} lit={interpolate(t, [dieT + 0.4, dieT + 1.4], [0.85, 0.35], clamp) * (t > dieT + 0.4 && t < dieT + 1.4 ? 0.8 + 0.2 * Math.sin(t * 60) : 1)} push={[StE, offT, 1, 1.06]} /></Shot>
      <Shot from={offT - 0.6} to={OutE}><LensNight on={lensK} banner={ruleK} /></Shot>
      {/* 10 · a ship heading for the rocks */}
      <Shot from={OutE} to={Sh}><ShotPortholeShip from={OutE} to={Sh} /></Shot>
      {/* 11 · 2:41 the knocking doesn't stop */}
      <Shot from={Sh} to={Kn}><ShotDoor knocks={knocks} /></Shot>
      {/* 12 · something is climbing the tower */}
      <Shot from={Kn} to={Cl}><ShotTowerClimb from={Kn} to={Cl} flash={g("climb").t0 + 0.1} /></Shot>
      {/* 13 · generator might start / kerosene, 99 steps up */}
      <Shot from={Cl} to={P}><ShotSplit from={Cl} keroAt={at("نفت", 1)} /></Shot>
      {/* 14 · poll */}
      <Shot from={P} to={999}>
        <AbsoluteFill style={{ filter: "blur(10px) brightness(0.4)" }}><LensNight on={0} /></AbsoluteFill>
        <Poll4 k={spring({ frame: Math.round((t - P) * fps), fps, config: { damping: 14 } })} />
      </Shot>
      <Grain />
      {!bare && showHud && <NightHud label={hud.label} time={hud.time} ampm={hud.ampm} light={hud.light} lightOn={hud.on} ships={1} />}
      {!bare && tag && <SourceTag text="قایقران · بی‌سیم" />}
      <Captions chunks={CHUNKS} y={t >= P ? 1420 : 1490} />
      {!bare && <Brand until={P} cycle={15} />}

      {!bare && (<>
        <Audio src={staticFile("voice/v06_part4.wav")} />
        <Audio src={staticFile("sfx/p4/rain.wav")} loop volume={(fr) => {
          const tt = fr / fps;
          const day = interpolate(tt, [A - 0.3, A + 0.3, Ce - 0.3, Ce + 0.3], [0, 1, 1, 0], clamp);
          const storm = interpolate(tt, [Du - 0.5, Du + 0.5], [0, 1], clamp) * interpolate(tt, [P - 0.5, P + 0.5], [1, 0.4], clamp);
          return 0.07 - 0.05 * day + 0.12 * storm;
        }} />
        <Audio src={staticFile("sfx/p4/wind.wav")} loop volume={(fr) => interpolate(fr / fps, [Du - 0.5, Du + 0.5, P - 0.5, P + 0.5], [0, 0.18, 0.18, 0.06], clamp)} />
        <Audio src={staticFile("sfx/p4/drone.wav")} volume={0.12} loop />
        {GROUPS.filter((x) => x.sp === "b").map((x, i) => (
          <React.Fragment key={i}>
            <Sequence from={s(x.t0 - 0.15)}><Audio src={staticFile("sfx/p4/squelch.wav")} volume={0.45} /></Sequence>
            <Sequence from={s(x.t0 - 0.1)} durationInFrames={s(x.t1 - x.t0 + 0.3)}><Audio src={staticFile("sfx/p4/static.wav")} volume={0.08} /></Sequence>
            <Sequence from={s(x.t1 + 0.1)}><Audio src={staticFile("sfx/p4/squelch.wav")} volume={0.35} /></Sequence>
          </React.Fragment>
        ))}
        {new Array(6).fill(0).map((_, i) => <Sequence key={i} from={s(Ex + 0.1 + i * ((nn.t0 + 0.05 - Ex) / 5.5))}><Audio src={staticFile("sfx/p4/step.wav")} volume={0.25} /></Sequence>)}
        <Sequence from={s(at("غروب،"))}><Audio src={staticFile("sfx/p4/clunk.wav")} volume={0.7} /></Sequence>
        {[So.t0 + 0.2, So.t0 + 1.9, So.t1 + 0.5, g("climb").t0 + 0.1].map((a, i) => <Sequence key={i} from={s(a)}><Audio src={staticFile("sfx/p4/thunder.wav")} volume={0.6} /></Sequence>)}
        <Sequence from={s(StE)} durationInFrames={s(dieT - StE + 0.1)}><Audio src={staticFile("sfx/p4/gen_run.wav")} loop volume={0.35} /></Sequence>
        <Sequence from={s(dieT)}><Audio src={staticFile("sfx/p4/gen_die.wav")} volume={0.4} /></Sequence>
        <Sequence from={s(offT)}><Audio src={staticFile("sfx/p4/clunk.wav")} volume={0.5} /></Sequence>
        <Sequence from={s(offT + 0.7)}><Audio src={staticFile("sfx/p4/impact.wav")} volume={0.3} /></Sequence>
        {knocks.map((k, i) => <Sequence key={i} from={s(k)}><Audio src={staticFile("sfx/p4/knock.wav")} volume={0.8} /></Sequence>)}
        <Sequence from={s(Kn)}><Audio src={staticFile("sfx/p4/climb.wav")} volume={0.55} /></Sequence>
        <Sequence from={s(Cl)}><Audio src={staticFile("sfx/p4/riser.wav")} volume={0.15} /></Sequence>
      </>)}
    </AbsoluteFill>
  );
};
