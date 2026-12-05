import React from "react";
import { AbsoluteFill, Audio, Easing, interpolate, random, Sequence, spring, staticFile, useVideoConfig } from "remotion";
import { FONT_NUM, FONT_TEXT } from "../fonts";
import { Hero } from "../characters/Hero";
import { BareCtx, Captions, clamp, Grain, useT, Vignette, Word } from "../v02/ui";
import { Beam, DockPlanks, L, Lighthouse, Rain, Sea, Sky } from "../v03/world";
import { NightHud, RULES, SourceTag } from "../v03/interior";
import { Shot, ShotRadio } from "../v04/Part2";
import { Room } from "../v05/Part3";
import { LensNight, ShotGenRoom, ShotSplit, ShotStorm } from "../v06/Part4";
import { Cellar, Climber, JerryCan } from "../v06/objects";
import { Brand } from "../brand/Watermark";
import timing from "./timing.json";

// v07 · the lighthouse, part 5 — Persian remake of the part-5 reference, shot for shot:
// split → down the ladder into the cellar → one can → the stairs: 93…100 (red), rule 4 → back down → 2:57 the generator →
// 2:58 the light comes back: the thing on the tower falls → the wreck on the rocks (ships lost: 1) → day 5, radio →
// the cellar: a box behind the cans → Ahmad's first journal (1373), rule 5 → 94…99 → dusk, time passes → 2:15, the generator
// dies → up the stairs with a can → 99, safe → the lamp room: a door that was never there → Ahmad's voice → poll.
type W = Word & { sp?: string; red?: boolean };
type Grp = { name: string; sp: string; t0: number; t1: number };
const RED = new Set(["صد.", "نه.", "شانسه.", "خطش", "زد.", "امیدته.", "دری", "نبوده.", "نکن.", "آتیش", "بگیره."]);
const WORDS = (timing.words as W[]).map((w) => ({ ...w, red: RED.has(w.w) }));
const CHUNKS = (timing.chunks as W[][]).map((c) => c.map((w) => ({ ...w, red: RED.has(w.w) })));
const GROUPS = timing.groups as Grp[];
export const P5_TOTAL = timing.total as number;
export const P5_FRAMES = Math.ceil(P5_TOTAL * 30);
const g = (n: string) => GROUPS.find((x) => x.name === n)!;
const at = (w: string, n = 0) => WORDS.filter((x) => x.w === w)[n].t;
const cutAfter = (n: string) => {
  const i = GROUPS.findIndex((x) => x.name === n);
  return Math.min(GROUPS[i].t1 + 0.55, GROUPS[i + 1].t0 - 0.15);
};
export const P5_POLL = g("poll").t0 - 0.15;
const fa = (s: string | number) => String(s).replace(/\d/g, (d) => "۰۱۲۳۴۵۶۷۸۹"[+d]);

// ── stairs, wide: a long flight rising to the right, the step counter top-right (like parts 1–4)
const SN = 12, SW = 84, SH = 50, SX0 = -60, SYB = 1720;
const treadXY = (k: number) => ({ x: SX0 + k * SW, y: SYB - k * SH });
const StairsWide: React.FC<{ pos: number; swing: number; count: number | null; can?: boolean; door?: boolean; red?: boolean; bump?: number }> = ({ pos, swing, count, can, door, red, bump = 0 }) => {
  const hw = 230, feet = ((904 + 90) * hw) / 400;
  const p = treadXY(pos);
  return (
    <AbsoluteFill style={{ background: "#141625", overflow: "hidden" }}>
      <svg width={1080} height={1920} style={{ position: "absolute", inset: 0 }}>
        <rect width={1080} height={1920} fill="#1b1e30" />
        {new Array(28).fill(0).map((_, r) => new Array(8).fill(0).map((__, c) => (
          <rect key={`${r}-${c}`} x={c * 146 - (r % 2) * 73 + 3} y={r * 72 + 3} width={140} height={66} rx={6} fill="#262a40" opacity={0.75 + random(`sw${r}-${c}`) * 0.25} />
        )))}
        {/* the flight */}
        <path d={`M${treadXY(SN).x} ${treadXY(SN).y} L1100 ${treadXY(SN).y} L1100 1940 L-60 1940 L-60 ${SYB} Z`} fill="#3a3330" />
        {new Array(SN).fill(0).map((_, k) => {
          const { x, y } = treadXY(k);
          return <g key={k}><rect x={x} y={y} width={SW + 1} height={1940 - y} fill="#3a3330" /><rect x={x} y={y} width={SW + 1} height={10} fill="#7d7065" /></g>;
        })}
        <rect x={treadXY(SN).x} y={treadXY(SN).y} width={1100} height={10} fill="#7d7065" />
        <text x={treadXY(SN - 1).x + SW * 0.5} y={treadXY(SN - 1).y + 40} textAnchor="middle" fontFamily={FONT_NUM} fontSize={30} fill="#efe4c8">{door ? "۹۹" : ""}</text>
        <line x1={-40} y1={SYB - 230} x2={treadXY(SN - 1).x + 40} y2={treadXY(SN - 1).y - 230} stroke="#8a6a3e" strokeWidth={9} strokeLinecap="round" />
        {[1, 4, 7, 10].map((k) => <line key={k} x1={treadXY(k).x + 30} y1={treadXY(k).y - 230 - 18} x2={treadXY(k).x + 30} y2={treadXY(k).y} stroke="#8a6a3e" strokeWidth={5} />)}
        {door && (
          <g>
            <rect x={840} y={treadXY(SN).y - 560} width={230} height={560} fill="#4a3424" stroke={L} strokeWidth={6} />
            <rect x={860} y={treadXY(SN).y - 540} width={190} height={540} fill="#6b4a32" stroke={L} strokeWidth={4} />
            <rect x={900} y={treadXY(SN).y - 500} width={90} height={70} fill="#ffd98a" stroke={L} strokeWidth={5} />
          </g>
        )}
      </svg>
      <AbsoluteFill style={{ background: "radial-gradient(circle at 55% 55%, rgba(255,200,120,.08), rgba(0,0,0,.35) 75%)" }} />
      <div style={{ position: "absolute", left: p.x + SW * 0.55 - hw / 2, top: p.y - feet }}>
        <Hero width={hw} expression="neutral" look={{ x: 1, y: -0.2 }} step={swing} armL={{ shoulder: 8, elbow: 0 }} armR={{ shoulder: -30, elbow: -30 }} />
        {can && <div style={{ position: "absolute", left: hw * 0.12, top: hw * 1.18 }}><JerryCan w={64} /></div>}
      </div>
      {count !== null && (
        <div style={{ position: "absolute", right: 60, top: 336, width: 310, height: 206, borderRadius: 20, background: "rgba(10,12,22,.92)", textAlign: "center", direction: "rtl" }}>
          <div style={{ fontFamily: FONT_TEXT, fontSize: 36, color: "rgba(244,234,213,.7)", marginTop: 24 }}>پله</div>
          <div style={{ fontFamily: FONT_NUM, fontSize: 110, lineHeight: 1, color: red ? "#ff4a3d" : count === 99 ? "#5dff9b" : "#e5b23a", transform: `scale(${1 + 0.12 * bump})` }}>{fa(count)}</div>
        </div>
      )}
      <Vignette s={0.6} />
    </AbsoluteFill>
  );
};
// climbing (or going down) a range of the flight between t0 and t1, counting the steps
export const ShotClimb: React.FC<{ t0: number; t1: number; c0: number; c1: number | null; can?: boolean; down?: boolean; door?: boolean; counter?: boolean }> = ({ t0, t1, c0, c1, can, down, door, counter = true }) => {
  const { t } = useT();
  const steps = 6;
  const per = (t1 - t0) / steps;
  const sc = Math.max(0, Math.min(steps, (t - t0) / per));
  const i = Math.min(steps - 1, Math.floor(sc)), ph = sc >= steps ? 1 : sc - i;
  const ease = ph < 0.5 ? 2 * ph * ph : 1 - Math.pow(-2 * ph + 2, 2) / 2;
  const base = down ? SN - 1 : 2;
  const pos = down ? base - (i + ease) * 1.4 : base + i + ease;
  const swing = sc < steps ? Math.sin(ph * Math.PI) * (i % 2 === 0 ? 1 : -1) : 0;
  const count = !counter || c1 === null ? null : Math.round(interpolate(sc, [0, steps], [c0, c1]));
  return <StairsWide pos={pos} swing={swing} count={count} can={can} door={door} bump={sc < steps ? Math.exp(-ph * 6) : 0} />;
};

// ── close-up of the feet on the top steps; the big number painted on the riser (red at 100)
export const ShotFeet: React.FC<{ from: number; n: number; dim?: number; banner?: number }> = ({ from, n, dim = 0, banner = 0 }) => {
  const { t } = useT();
  const k = interpolate(t, [from + 0.1, from + 0.9], [0, 1], { ...clamp, easing: Easing.inOut(Easing.quad) });
  const red = n === 100;
  return (
    <AbsoluteFill style={{ background: "#2a2622", overflow: "hidden" }}>
      <AbsoluteFill style={{ filter: `brightness(${1 - 0.55 * dim})` }}>
        <div style={{ position: "absolute", left: 0, right: 0, top: 0, height: 560, background: "#3a352f" }} />
        <div style={{ position: "absolute", left: 0, right: 0, top: 560, height: 40, background: "#8a7e70" }} />
        <div style={{ position: "absolute", left: 0, right: 0, top: 600, height: 520, background: "#4a443d", textAlign: "center", fontFamily: FONT_NUM, fontSize: 300, lineHeight: "520px", color: red ? "#d63a2e" : "#efe4c8" }}>{fa(n)}</div>
        <div style={{ position: "absolute", left: 0, right: 0, top: 1120, height: 40, background: "#7a6e60" }} />
        <div style={{ position: "absolute", left: 0, right: 0, top: 1160, height: 760, background: "#3e3832", textAlign: "center", fontFamily: FONT_NUM, fontSize: 220, lineHeight: "500px", color: "#efe4c8", opacity: 0.35 }}>{fa(n - 1)}</div>
        {/* the legs: the second foot comes up onto the top step */}
        <div style={{ position: "absolute", left: 540 - 550, top: 575 - 2733 }}>
          <Hero width={1100} expression="neutral" step={Math.sin(k * Math.PI) * 0.8} armL={{ shoulder: 10, elbow: 0 }} armR={{ shoulder: 10, elbow: 0 }} />
        </div>
        <div style={{ position: "absolute", right: 60, top: 336, width: 310, height: 206, borderRadius: 20, background: "rgba(10,12,22,.92)", textAlign: "center", direction: "rtl" }}>
          <div style={{ fontFamily: FONT_TEXT, fontSize: 36, color: "rgba(244,234,213,.7)", marginTop: 24 }}>پله</div>
          <div style={{ fontFamily: FONT_NUM, fontSize: 110, lineHeight: 1, color: red ? "#ff4a3d" : "#5dff9b" }}>{fa(n)}</div>
        </div>
      </AbsoluteFill>
      <Vignette s={0.6} />
      {banner > 0 && (
        <div style={{ position: "absolute", left: 110, right: 110, top: 760, padding: "16px 22px", borderRadius: 14, background: "rgba(40,10,10,.92)", border: "3px solid #ff5a4f",
          transform: `scale(${0.7 + 0.3 * banner})`, opacity: banner, direction: "rtl", textAlign: "center", boxShadow: "0 0 30px rgba(255,90,79,.45)" }}>
          <div style={{ fontFamily: FONT_NUM, fontSize: 34, color: "#ff5a4f" }}>قانون ۴</div>
          <div style={{ fontFamily: FONT_TEXT, fontSize: 32, color: "#f4ead5" }}>{RULES[3]}</div>
        </div>
      )}
    </AbsoluteFill>
  );
};

// ── the cellar: he climbs down the ladder / picks up a can / (day) a box behind the cans
const WoodBox: React.FC<{ w: number }> = ({ w }) => (
  <svg width={w} height={w * 0.95} viewBox="0 0 100 95">
    <rect x={6} y={30} width={88} height={62} rx={3} fill="#8a5a32" stroke={L} strokeWidth={4} />
    <path d="M2 18 L98 18 L94 36 L6 36 Z" fill="#a06a3c" stroke={L} strokeWidth={4} />
    <rect x={18} y={22} width={64} height={9} rx={2} fill="#c0392b" stroke={L} strokeWidth={2} />
    {[52, 70].map((y) => <line key={y} x1={10} y1={y} x2={90} y2={y} stroke="#6e4524" strokeWidth={3} />)}
    <rect x={44} y={38} width={12} height={12} rx={2} fill="#c9a650" stroke={L} strokeWidth={2} />
  </svg>
);
// the cellar floor is at H-90; lower row of cans sits on the floor shelf, the box right next to them
const CH = 1920, FLOOR = CH - 90, HW = 230, HFEET = ((904 + 90) * HW) / 400;
const ShotCellar: React.FC<{ mode: "ladder" | "can" | "box"; from: number; to: number }> = ({ mode, from, to }) => {
  const { t } = useT();
  // ladder: climbs down to the floor. can: walks left to the lower row, crouches, lifts a can from the floor, stands up with it
  const lad = interpolate(t, [from, from + 1.7], [0, 1], { ...clamp, easing: Easing.inOut(Easing.quad) });
  const walk = interpolate(t, [from + 0.05, from + 1.0], [0, 1], { ...clamp, easing: Easing.inOut(Easing.quad) });
  const crouch = interpolate(t, [from + 1.05, from + 1.4, from + 1.85, from + 2.25], [0, 1, 1, 0], clamp);
  const lifted = t > from + 1.7;
  const zoom = mode === "box" ? interpolate(t, [from, to], [1.0, 2.0], { ...clamp, easing: Easing.inOut(Easing.quad) }) : mode === "can" ? interpolate(t, [from, to], [1.12, 1.2], clamp) : 1.05;
  const origin = mode === "box" ? "840px 2350px" : mode === "can" ? "52% 80%" : "70% 70%";
  const hx = mode === "can" ? interpolate(walk, [0, 1], [740, 455]) : 750;
  const top = FLOOR - HFEET;
  return (
    <AbsoluteFill style={{ background: "#141217", overflow: "hidden" }}>
      <AbsoluteFill style={{ transform: `scale(${zoom})`, transformOrigin: origin }}>
        <Cellar w={1080} h={CH} lit={mode === "box" ? 0.95 : 0.72} />
        {/* the box sits on the floor shelf, right of the lower cans (it's there from the first night) */}
        <div style={{ position: "absolute", left: 636, top: CH - 120 - 98 }}><WoodBox w={104} /></div>
        {/* the can he takes: the last one of the lower row, gone once lifted */}
        {mode === "can" && lifted && <div style={{ position: "absolute", left: 104 + 4 * 104 - 2, top: CH - 120 - 130, width: 100, height: 130, background: "#1b1d26" }} />}
        {mode === "ladder" && (
          <div style={{ position: "absolute", left: 1080 - 300 - 30, top: interpolate(lad, [0, 1], [380, top]) }}>
            <Hero width={HW} expression="neutral" look={{ x: -0.4, y: 0.3 }} step={lad < 1 ? Math.sin(t * 8) * 0.8 : 0} armL={{ shoulder: lad < 1 ? 150 : 10, elbow: lad < 1 ? 20 : 0 }} armR={{ shoulder: lad < 1 ? 150 : 10, elbow: lad < 1 ? 20 : 0 }} />
          </div>
        )}
        {mode === "can" && (
          <div style={{ position: "absolute", left: hx, top: top + crouch * 70 }}>
            <Hero width={HW} expression={lifted ? "worried" : "neutral"} look={{ x: walk < 1 ? -1 : -0.6, y: 0.3 + 0.4 * crouch }} step={walk > 0 && walk < 1 ? Math.sin(walk * Math.PI * 4) * 0.8 : 0}
              armL={{ shoulder: 10 + 20 * crouch, elbow: 0 }} armR={{ shoulder: 10, elbow: 0 }} />
            {lifted && <div style={{ position: "absolute", left: 4, top: HW * 1.2 - crouch * 10 }}><JerryCan w={70} /></div>}
          </div>
        )}
      </AbsoluteFill>
      <Vignette s={0.7} />
    </AbsoluteFill>
  );
};

// ── back down, all the way: a fast blurred slide down the stairwell (counter running down), then the last steps to the floor
const ShotDescend: React.FC<{ from: number; to: number }> = ({ from, to }) => {
  const { t } = useT();
  const whip = from + 0.7;
  if (t < whip) {
    const k = interpolate(t, [from, whip], [0, 1], clamp);
    return (
      <AbsoluteFill style={{ background: "#3a3530", overflow: "hidden" }}>
        <AbsoluteFill style={{ filter: "blur(9px)", transform: `translateY(${(k * 2400) % 240}px)` }}>
          {new Array(12).fill(0).map((_, i) => <div key={i} style={{ position: "absolute", left: 0, right: 0, top: -240 + i * 240, height: 60, background: "#2a2622" }} />)}
        </AbsoluteFill>
        <div style={{ position: "absolute", right: 60, top: 336, width: 310, height: 206, borderRadius: 20, background: "rgba(10,12,22,.92)", textAlign: "center", direction: "rtl" }}>
          <div style={{ fontFamily: FONT_TEXT, fontSize: 36, color: "rgba(244,234,213,.7)", marginTop: 24 }}>پله</div>
          <div style={{ fontFamily: FONT_NUM, fontSize: 110, lineHeight: 1, color: "#e5b23a" }}>{fa(Math.round(interpolate(k, [0, 1], [100, 3])))}</div>
        </div>
        <Vignette s={0.7} />
      </AbsoluteFill>
    );
  }
  // last flight on the right; he comes down step by step and walks on to the left with the can
  const FL = 1500, n = 5, w = 92, h = 52, x0 = 600;
  const k = interpolate(t, [whip, to - 0.4], [0, 1], clamp);
  const stepsK = Math.min(1, k / 0.62), walkK = Math.max(0, (k - 0.62) / 0.38);
  const sp = stepsK * n, si = Math.min(n - 1, Math.floor(sp)), ph = stepsK >= 1 ? 1 : sp - si;
  const tread = n - (si + (ph < 0.5 ? 2 * ph * ph : 1 - Math.pow(-2 * ph + 2, 2) / 2));
  const onX = x0 + tread * w + w * 0.4 - walkK * 300, onY = FL - tread * h;
  const swing = stepsK < 1 ? Math.sin(ph * Math.PI) * (si % 2 ? 1 : -1) : walkK > 0 && walkK < 1 ? Math.sin(walkK * Math.PI * 4) * 0.8 : 0;
  return (
    <AbsoluteFill style={{ background: "#141625", overflow: "hidden" }}>
      <svg width={1080} height={1920} style={{ position: "absolute", inset: 0 }}>
        <rect width={1080} height={1920} fill="#1b1e30" />
        {new Array(28).fill(0).map((_, r) => new Array(8).fill(0).map((__, c) => (
          <rect key={`${r}-${c}`} x={c * 146 - (r % 2) * 73 + 3} y={r * 72 + 3} width={140} height={66} rx={6} fill="#262a40" opacity={0.75 + random(`dw${r}-${c}`) * 0.25} />
        )))}
        <rect x={140} y={260} width={70} height={230} rx={30} fill="#0c0f1c" stroke={L} strokeWidth={5} />
        <rect y={FL} width={1080} height={420} fill="#2c2824" />
        <rect y={FL} width={1080} height={8} fill="#5a524a" />
        {new Array(n).fill(0).map((_, i) => {
          const x = x0 + (i + 1) * w, y = FL - (i + 1) * h;
          return <g key={i}><rect x={x} y={y} width={1100} height={h * (i + 1)} fill="#3a3330" /><rect x={x} y={y} width={1100} height={9} fill="#7d7065" /></g>;
        })}
        <line x1={x0 + w} y1={FL - h - 210} x2={x0 + (n + 1) * w + 200} y2={FL - (n + 3) * h - 210} stroke="#8a6a3e" strokeWidth={8} strokeLinecap="round" />
        {[1, 3, 5].map((i) => <line key={i} x1={x0 + i * w + 30} y1={FL - i * h - 210 - 20} x2={x0 + i * w + 30} y2={FL - i * h} stroke="#8a6a3e" strokeWidth={5} />)}
      </svg>
      <AbsoluteFill style={{ background: "radial-gradient(circle at 60% 70%, rgba(255,200,120,.08), rgba(0,0,0,.4) 75%)" }} />
      <div style={{ position: "absolute", left: onX - HW / 2, top: onY - HFEET }}>
        <Hero width={HW} expression="worried" look={{ x: -1, y: 0.2 }} step={swing} armL={{ shoulder: 8, elbow: 0 }} armR={{ shoulder: 10, elbow: 0 }} />
        <div style={{ position: "absolute", left: HW * 0.08, top: HW * 1.2 }}><JerryCan w={64} /></div>
      </div>
      <Vignette s={0.7} />
    </AbsoluteFill>
  );
};

// ── the generator at night with you beside it: the start lever, the engine catches, the bulb comes on (or the opposite)
const ShotGenKeeper: React.FC<{ run: number; lit: number; bulb: number; pull?: number; keeper?: boolean }> = ({ run, lit, bulb, pull = 0, keeper = true }) => {
  // the start cord comes out of the generator's right side; its red T-handle is in his hand
  const X = keeper ? -170 : 0; // with him in the shot the generator sits further left so he fits on its right
  const hx = 985 + X + 95 * pull, hy = 1150 - 10 * pull;
  return (
    <AbsoluteFill>
      <AbsoluteFill style={{ filter: `brightness(${lit})` }}>
        <div style={{ position: "absolute", right: 0, top: 0, width: 200, height: 1340, background: "#1f2233" }} />
        <div style={{ position: "absolute", right: 0, top: 1340, width: 200, height: 580, background: "#24252b", borderTop: "10px solid #33343c" }} />
      </AbsoluteFill>
      <AbsoluteFill style={{ transform: `translateX(${X}px)` }}><ShotGenRoom night run={run} lit={lit} /></AbsoluteFill>
      <svg width={1080} height={1920} style={{ position: "absolute", inset: 0 }}>
        <line x1={330} y1={0} x2={330} y2={250} stroke="#1a1a1e" strokeWidth={4} />
        <circle cx={330} cy={270} r={24} fill={bulb > 0.5 ? "#fff2c2" : "#3a3a40"} stroke={L} strokeWidth={4} style={{ filter: bulb > 0.5 ? "drop-shadow(0 0 30px #ffe9a0)" : "none" }} />
        {keeper && (
          <g style={{ filter: `brightness(${0.55 + 0.45 * lit})` }}>
            <path d={`M${955 + X} 1132 Q${(955 + X + hx) / 2} ${1150 + 18 * (1 - pull)} ${hx} ${hy}`} stroke="#d8d0c0" strokeWidth={4} fill="none" />
            <rect x={hx - 6} y={hy - 22} width={12} height={44} rx={5} fill="#c0392b" stroke={L} strokeWidth={3} />
          </g>
        )}
      </svg>
      <AbsoluteFill style={{ background: "radial-gradient(circle at 30% 14%, rgba(255,230,160,.28), transparent 40%)", opacity: bulb }} />
      {keeper && (
        <div style={{ position: "absolute", left: 930 + X + 70 * pull, top: 905, filter: `brightness(${0.55 + 0.45 * lit})` }}>
          <Hero width={240} expression={run > 0.5 ? "neutral" : "worried"} look={{ x: -1, y: 0.25 }} armL={{ shoulder: 55 - 30 * pull, elbow: 25 }} armR={{ shoulder: 10, elbow: 0 }} sweat={0.5} />
        </div>
      )}
    </AbsoluteFill>
  );
};

// ── close on the tower top: the light comes back — the thing clinging under the gallery lets go and falls
const ShotTowerFall: React.FC<{ from: number; lightT: number }> = ({ from, lightT }) => {
  const { t } = useT();
  const on = t < lightT ? 0 : interpolate(t, [lightT, lightT + 0.06, lightT + 0.14, lightT + 0.22, lightT + 0.5], [0, 1, 0.3, 1, 1], clamp);
  const fl = interpolate(t, [lightT, lightT + 0.05, lightT + 0.35], [0, 1, 0], clamp);
  const ft = Math.max(0, t - lightT - 0.18);
  const fy = 0.5 * 2600 * ft * ft, rot = ft * 260, fx = ft * 120;
  const push = interpolate(t, [from, lightT + 1.5], [1, 1.06], clamp);
  return (
    <AbsoluteFill style={{ background: "#060912", overflow: "hidden" }}>
      <AbsoluteFill style={{ transform: `scale(${2.3 * push})`, transformOrigin: "50% 42%" }}>
        <Sky horizon={1300} moon={[-300, -300]} />
        <AbsoluteFill style={{ background: "rgba(6,9,20,.5)" }} />
        {on > 0 && <Beam x={540} y={840} period={5} len={1500} opacity={0.35 * on} />}
        <svg width={1080} height={1920} style={{ position: "absolute", inset: 0 }}>
          <g transform="translate(540 1480)"><Lighthouse glow={on} /></g>
        </svg>
      </AbsoluteFill>
      <AbsoluteFill style={{ background: "rgba(4,6,14,.3)", opacity: 1 - on * 0.6 }} />
      {/* the climber: hanging under the gallery, then flung off by the light */}
      {fy < 2200 && (
        <>
          {ft > 0 && [0.06, 0.12].map((d, i) => {
            const f2 = Math.max(0, ft - d);
            return <div key={i} style={{ position: "absolute", left: 610 + f2 * 120, top: 980 + 0.5 * 2600 * f2 * f2, opacity: 0.25 - i * 0.1, transform: `rotate(${f2 * 260}deg)` }}><Climber h={290} p={0.25} eyes={0} /></div>;
          })}
          <div style={{ position: "absolute", left: 610 + fx, top: 980 + fy, transform: `rotate(${rot}deg)`, transformOrigin: "50% 40%" }}>
            <Climber h={290} p={t < lightT ? (t - from) * 0.8 : 0.25} eyes={t < lightT ? 0.7 : 0.9 * Math.max(0, 1 - ft * 2)} />
          </div>
        </>
      )}
      <Rain n={240} opacity={0.55} angle={18} />
      <AbsoluteFill style={{ background: "#fff6d6", opacity: fl * 0.6 }} />
      <Vignette s={0.8} />
    </AbsoluteFill>
  );
};

// ── Ahmad's first journal (1373): rules 1–5 in full, a red note, the line under rule 5
const JPAGE = { x: 120, y: 260, w: 840, h: 1120 };
const ShotJournal5: React.FC<{ from: number; zoomAt: number; zoomEnd: number }> = ({ from, zoomAt, zoomEnd }) => {
  const { t } = useT();
  const z = interpolate(t, [zoomAt, zoomEnd], [0, 1], { ...clamp, easing: Easing.inOut(Easing.cubic) });
  const sc = interpolate(z, [0, 1], [interpolate(t, [from, zoomAt], [1, 1.04], clamp), 1.3]);
  const hl = interpolate(t, [zoomEnd - 0.2, zoomEnd + 0.5], [0, 1], clamp);
  const lines: { n?: string; text: string; red?: boolean; hl?: boolean; small?: boolean }[] = [
    { n: "۱.", text: RULES[0] }, { n: "۲.", text: RULES[1] }, { n: "۳.", text: RULES[2] }, { n: "۴.", text: RULES[3] },
    { text: "صد تا پله یعنی اون روی فانوسه.", red: true, small: true },
    { n: "۵.", text: "هرگز اجازه نده کسی از اون بیرون بیاد داخل.", hl: true },
    { text: "نور فانوس فقط برای کشتی‌ها نیست. برای اوناست.", hl: true },
  ];
  return (
    <AbsoluteFill style={{ background: "#2a1d14", overflow: "hidden" }}>
      <AbsoluteFill style={{ background: "radial-gradient(ellipse at 50% 40%, #4a3322, #120c08 80%)" }} />
      <AbsoluteFill style={{ transform: `scale(${sc})`, transformOrigin: "50% 70%" }}>
        <div style={{ position: "absolute", left: JPAGE.x, top: JPAGE.y, width: JPAGE.w, height: JPAGE.h, background: "linear-gradient(180deg,#f3e9cf,#e8dbb8)", transform: "rotate(-0.8deg)",
          boxShadow: "0 30px 60px rgba(0,0,0,.6)", border: "2px solid #c2b28c", direction: "rtl" }}>
          <div style={{ position: "absolute", right: 80, top: 0, bottom: 0, width: 3, background: "#d9867a", opacity: 0.7 }} />
          {new Array(17).fill(0).map((_, i) => <div key={i} style={{ position: "absolute", left: 30, right: 30, top: 230 + i * 52, height: 2, background: "#9fb6c9", opacity: 0.4 }} />)}
          <div style={{ position: "absolute", top: 40, width: "100%", textAlign: "center", fontFamily: FONT_TEXT, fontSize: 28, color: "#6b5d48" }}>احمد · دفتر نگهبان</div>
          <div style={{ position: "absolute", top: 82, width: "100%", textAlign: "center", fontFamily: FONT_NUM, fontSize: 70, color: "#8a2b20" }}>۱۳۷۳</div>
          <div style={{ position: "absolute", top: 210, right: 105, left: 60 }}>
            {lines.map((l, i) => (
              <div key={i} style={{ position: "relative", fontFamily: FONT_TEXT, fontSize: l.small ? 28 : 36, lineHeight: l.small ? "44px" : "52px", color: l.red ? "#a3271b" : "#2b2620", marginBottom: 8,
                background: l.hl ? `rgba(255,214,70,${0.55 * hl})` : "transparent", borderRadius: 6, padding: "0 6px" }}>
                {l.n && <span style={{ fontFamily: FONT_NUM, color: "#8a2b20", marginLeft: 10 }}>{l.n}</span>}{l.text}
              </div>
            ))}
          </div>
          <div style={{ position: "absolute", left: 60, top: 930, padding: "4px 16px", borderRadius: 20, background: "#c0392b", color: "white", fontFamily: FONT_NUM, fontSize: 28, opacity: hl, transform: `scale(${0.7 + 0.3 * hl})` }}>قانون ۵</div>
        </div>
      </AbsoluteFill>
      <Vignette s={0.6} />
    </AbsoluteFill>
  );
};

// ── the lighthouse on a calm night, time passing (dusk → after midnight)
const ShotNightPass: React.FC<{ from: number }> = ({ from }) => {
  const { t } = useT();
  return (
    <AbsoluteFill style={{ background: "#0a1024", overflow: "hidden" }}>
      <Sky horizon={1100} moon={[interpolate(t, [from, from + 5], [820, 760], clamp), interpolate(t, [from, from + 5], [300, 240], clamp)]} />
      <Sea horizon={1100} glitterX={800} />
      <Beam x={560} y={500} period={2.6} opacity={0.3} />
      <svg width={1080} height={1920} style={{ position: "absolute", inset: 0 }}>
        <g transform="translate(560 1160)"><Lighthouse /></g>
        <DockPlanks pts={[[620, 1920], [1060, 1920], [660, 1210], [600, 1210]]} n={22} />
      </svg>
      <Vignette s={0.7} />
    </AbsoluteFill>
  );
};

// ── the lamp room in the dark: a door that was never there, light under it; the switch says «خاموش»
const ShotDoorRoom: React.FC<{ close?: boolean; from: number; to: number; knocks?: number[] }> = ({ close, from, to, knocks = [] }) => {
  const { t } = useT();
  const sc = close ? interpolate(t, [from, to], [1.85, 1.95], clamp) : interpolate(t, [from, to], [1, 1.05], clamp);
  const glow = 0.8 + 0.2 * Math.sin(t * 7) * Math.sin(t * 2.3);
  const kick = Math.max(0, ...knocks.map((k) => (t >= k && t < k + 0.14 ? 1 - (t - k) / 0.14 : 0)));
  // his feet behind the door: two dark gaps in the light strip, shifting a little
  const sh = Math.sin(t * 1.3) * 10;
  const DX = 790, DW = 250, DY = 680, DH = 720, FLR = DY + DH;
  return (
    <AbsoluteFill style={{ background: "#07080d", overflow: "hidden" }}>
      <AbsoluteFill style={{ transform: `scale(${sc})`, transformOrigin: close ? "66% 64%" : "55% 60%" }}>
        <div style={{ position: "absolute", left: -330, top: 0, width: 1080, height: 1920 }}><LensNight on={0} /></div>
        <svg width={1080} height={1920} style={{ position: "absolute", inset: 0 }}>
          <rect x={0} y={FLR} width={1080} height={520} fill="#121216" />
          {/* light spilling under the door onto the floor, broken by the shadow of his feet */}
          <defs>
            <linearGradient id="spill" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#ffcf7a" stopOpacity={0.5 * glow} /><stop offset="1" stopColor="#ffcf7a" stopOpacity={0} /></linearGradient>
          </defs>
          <path d={`M${DX + 8} ${FLR} L${DX + DW - 8} ${FLR} L${DX + DW + 150} ${FLR + 260} L${DX - 190} ${FLR + 260} Z`} fill="url(#spill)" />
          {[0, 1].map((i) => {
            const fx = DX + 70 + i * 70 + sh;
            return <path key={i} d={`M${fx} ${FLR} L${fx + 34} ${FLR} L${fx + 34 + 60} ${FLR + 260} L${fx - 44} ${FLR + 260} Z`} fill="#121216" opacity={0.9} />;
          })}
          {/* the door */}
          <g transform={`translate(${kick * 4} 0)`}>
            <rect x={DX} y={DY} width={DW} height={DH} fill="#3a2618" stroke={L} strokeWidth={6} />
            <rect x={DX + 16} y={DY + 16} width={DW - 32} height={DH - 16} fill="#5a3c26" stroke={L} strokeWidth={4} />
            {[0, 1, 2, 3, 4].map((i) => <line key={i} x1={DX + 16 + i * 44} y1={DY + 16} x2={DX + 16 + i * 44} y2={FLR} stroke="#4a301e" strokeWidth={3} />)}
            <circle cx={DX + 40} cy={DY + 380} r={10} fill="#c9a650" stroke={L} strokeWidth={3} />
          </g>
          {/* the light strip under the door with the two shadow gaps */}
          <rect x={DX + 8} y={FLR - 6} width={DW - 16} height={8} fill="#ffcf7a" opacity={glow} />
          {[0, 1].map((i) => <rect key={i} x={DX + 70 + i * 70 + sh} y={FLR - 6} width={34} height={8} fill="#121216" />)}
          {/* the switch on its post */}
          <line x1={640} y1={1180} x2={640} y2={FLR + 40} stroke="#2a2a2e" strokeWidth={10} />
          <rect x={596} y={1060} width={88} height={124} rx={8} fill="#3a3a40" stroke={L} strokeWidth={5} />
          <g transform="translate(640 1130) rotate(40)"><rect x={-7} y={-66} width={14} height={66} rx={5} fill="#c0392b" stroke={L} strokeWidth={3} /><circle cx={0} cy={-66} r={12} fill="#1d1f22" /></g>
          <text x={640} y={1040} textAnchor="middle" fontFamily={FONT_NUM} fontSize={30} fill="#e9e1d0">خاموش</text>
        </svg>
        {!close && (
          <div style={{ position: "absolute", left: 360, top: FLR - HFEET, filter: "brightness(.55)" }}>
            <Hero width={HW} expression="worried" look={{ x: 1, y: 0 }} sweat={0.7} armL={{ shoulder: 8, elbow: 0 }} armR={{ shoulder: 10, elbow: 0 }} />
            <div style={{ position: "absolute", left: HW * 0.08, top: HW * 1.2 }}><JerryCan w={60} /></div>
          </div>
        )}
      </AbsoluteFill>
      <Vignette s={0.85} />
    </AbsoluteFill>
  );
};

// ── poll card for part 5
const Poll5: React.FC<{ k: number }> = ({ k }) => {
  const { t } = useT();
  const pulse = 1 + 0.03 * Math.sin(t * 5);
  return (
    <>
      <div style={{ position: "absolute", left: 90, right: 90, top: 500, transform: `scale(${0.85 + 0.15 * k})`, opacity: k, direction: "rtl" }}>
        <div style={{ background: "#f3ece0", borderRadius: 26, padding: "40px 36px 30px", boxShadow: "0 30px 70px rgba(0,0,0,.6)", textAlign: "center" }}>
          <div style={{ fontFamily: FONT_NUM, fontSize: 36, color: "#c0392b" }}>۲:۱۷ بامداد. احمد پشت دره.</div>
          <div style={{ fontFamily: FONT_NUM, fontSize: 64, color: "#141414", margin: "12px 0 30px" }}>چیکار می‌کنی؟</div>
          <div style={{ display: "flex", gap: 22, justifyContent: "center" }}>
            <div style={{ flex: 1, padding: "20px 0", borderRadius: 16, background: "#2e9e5b", color: "white", fontFamily: FONT_NUM, fontSize: 42, transform: `scale(${pulse})` }}>در رو باز کن</div>
            <div style={{ flex: 1, padding: "20px 0", borderRadius: 16, background: "#d64533", color: "white", fontFamily: FONT_NUM, fontSize: 42, transform: `scale(${2 - pulse})` }}>چراغ رو روشن کن</div>
          </div>
          <div style={{ fontFamily: FONT_TEXT, fontSize: 26, color: "#7d766a", marginTop: 26 }}>انتخابت رو کامنت کن · اکثریت تصمیم می‌گیره بعدش چی میشه</div>
        </div>
      </div>
      <div style={{ position: "absolute", left: 0, right: 0, top: 1110, display: "flex", justifyContent: "center", opacity: interpolate(k, [0.6, 1], [0, 1], clamp) }}>
        <div style={{ padding: "16px 44px", borderRadius: 40, background: "#ffc928", color: "#1a1406", fontFamily: FONT_NUM, fontSize: 38, direction: "rtl", boxShadow: "0 10px 30px rgba(255,201,40,.35)" }}>
          فالو کن تا ببینی شب ششم چی میشه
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

export const LighthousePart5: React.FC = () => {
  const { t } = useT();
  const { fps } = useVideoConfig();
  const bare = React.useContext(BareCtx);
  const s = (x: number) => Math.round(x * fps);
  const lvB = useLevel("b");
  // ── cuts
  const sp1 = 1.3;                                     // split → ladder
  const lad = g("can").t0 - 0.15;                      // ladder → picking up the can
  const cn = cutAfter("can");                          // → climbing with the can
  const hu = g("hundred");
  const feet100 = hu.t0 - 0.25, dim100 = hu.t1 + 0.35, ban = dim100 + 0.15;
  const dn0 = g("down").t0 - 0.6;                      // → the fast slide + going back down
  const dn = cutAfter("down");                         // → generator 2:57
  const gn = g("gen");
  const leverT = gn.t1 + 0.4, startT = leverT + 0.35;
  const tw = startT + 1.3;                             // → the tower
  const bk = g("back"), lightT = tw + 0.9;
  const wide = bk.t0 - 0.2;                            // → the wreck, wide
  const lostT = at("نه.");
  const rd = cutAfter("ship"), rdE = cutAfter("burner");
  const bx = cutAfter("box"), jr = g("journal"), jrE = cutAfter("crossed");
  const nn = g("ninety"), stUp = jrE, feet99 = nn.t0 + 0.55, nnE = cutAfter("ninety");
  const dk = cutAfter("dusk"), rm = cutAfter("two15"), dd = cutAfter("died");
  const offT = at("خاموش", 1);
  const hp = g("hope"), climb2 = hp.t1 + 0.2, sf = g("safe"), feetSafe = sf.t0 - 0.15, sfE = cutAfter("safe");
  const nv = cutAfter("never"), a1 = cutAfter("ahmad1"), P = P5_POLL;
  const knocks = [nv + 0.1, nv + 0.42, nv + 0.74, a1 + 0.15, a1 + 0.47];
  // ── HUD per section
  const tp = interpolate(t, [dk - 2.9, dk - 0.3], [0, 1], clamp);
  const pass = ["6:12", "6:50", "9:40", "1:29"][Math.min(3, Math.floor(tp * 4))];
  const hud = t < dn ? { label: "شب ۴ از ۷", time: "2:41", ampm: "ق.ظ", light: "فانوس: خاموش", on: false }
    : t < lightT ? { label: "شب ۴ از ۷", time: "2:57", ampm: "ق.ظ", light: "فانوس: خاموش", on: false }
    : t < rd ? { label: "شب ۴ از ۷", time: "2:58", ampm: "ق.ظ", light: "فانوس: روشن", on: true }
    : t < jr.t0 - 0.15 ? { label: "روز ۵", time: "12:00", ampm: "ظ", light: "فانوس: خاموش (روز)", on: false }
    : t < dk ? { label: "شب ۵ از ۷", time: pass, ampm: pass === "1:29" ? "ق.ظ" : "ب.ظ", light: "فانوس: روشن", on: true }
    : t < nv ? { label: "شب ۵ از ۷", time: "2:15", ampm: "ق.ظ", light: t >= offT ? "فانوس: خاموش" : "فانوس: روشن", on: t < offT }
    : { label: "شب ۵ از ۷", time: "2:17", ampm: "ق.ظ", light: "فانوس: خاموش", on: false };
  const showHud = (t >= sp1 && t < cn) || (t >= dn && t < jr.t0 - 0.15) || (t >= nnE && t < climb2) || (t >= sfE && t < P);
  const lost = t >= lostT ? 1 : 0;
  const tag = GROUPS.find((x) => x.sp !== "n" && t >= x.t0 - 0.1 && t < x.t1 + 0.4);
  const tagText = tag ? { b: "قایقران · بی‌سیم", o: "صدای احمد · پشت در" }[tag.sp] : null;
  const runUp = interpolate(t, [startT, startT + 0.8], [0, 1], clamp);
  const banK = t > ban ? spring({ frame: Math.round((t - ban) * fps), fps, config: { damping: 13 } }) : 0;
  return (
    <AbsoluteFill style={{ background: "black" }}>
      {/* 1 · you chose the cellar: split → down the ladder → one can */}
      <Shot from={-1} to={sp1}><AbsoluteFill style={{ filter: "brightness(.6)" }}><ShotSplit from={-5} keroAt={-5} /></AbsoluteFill></Shot>
      <Shot from={sp1} to={lad}><ShotCellar mode="ladder" from={sp1} to={lad} /></Shot>
      <Shot from={lad} to={cn}><ShotCellar mode="can" from={lad} to={cn} /></Shot>
      {/* 2 · the stairs: 93 … 100 → rule 4 */}
      <Shot from={cn} to={feet100}><ShotClimb t0={cn} t1={feet100 + 0.1} c0={93} c1={99} can /></Shot>
      <Shot from={feet100} to={dn0}><ShotFeet from={feet100} n={100} dim={interpolate(t, [dim100, dim100 + 0.5], [0, 1], clamp)} banner={banK} /></Shot>
      {/* 3 · back down, all the way */}
      <Shot from={dn0} to={dn}><ShotDescend from={dn0} to={dn} /></Shot>
      {/* 4 · 2:57 the generator, your last chance → 2:58 the light: the thing falls → the wreck */}
      <Shot from={dn} to={tw}><ShotGenKeeper run={runUp} lit={interpolate(t, [startT + 0.2, startT + 0.6], [0.35, 0.85], clamp)} bulb={t > startT + 0.3 ? (t < startT + 0.6 ? 0.5 + 0.5 * Math.sin(t * 60) : 1) : 0} pull={[leverT - 1.5, leverT - 0.75, leverT].reduce((m, p) => Math.max(m, interpolate(t, [p - 0.25, p, p + 0.3], [0, 1, 0], clamp)), 0)} /></Shot>
      <Shot from={tw} to={wide}><ShotTowerFall from={tw} lightT={lightT} /></Shot>
      <Shot from={wide} to={rd}><ShotStorm flashes={[]} wreck push={[wide, rd, 1, 1.05]} /></Shot>
      {/* 5 · day 5, the radio */}
      <Shot from={rd} to={rdE}><ShotRadio level={lvB} on={1} /></Shot>
      {/* 6 · behind the cans, a box → the journal → rule 5 */}
      <Shot from={rdE} to={bx}><ShotCellar mode="box" from={rdE} to={bx} /></Shot>
      <Shot from={bx} to={jrE}><ShotJournal5 from={bx} zoomAt={jr.t1 - 0.4} zoomEnd={jr.t1 + 0.9} /></Shot>
      {/* 7 · this time, 99 */}
      <Shot from={stUp} to={feet99}><ShotClimb t0={stUp} t1={feet99 + 0.05} c0={94} c1={99} door /></Shot>
      <Shot from={feet99} to={nnE}><ShotFeet from={feet99} n={99} /></Shot>
      {/* 8 · dusk, the light is on — time passes */}
      <Shot from={nnE} to={dk}><ShotNightPass from={nnE} /></Shot>
      {/* 9 · 2:15 the generator died again */}
      <Shot from={dk} to={rm}><Room expr={t > g("two15").t0 + 0.6 ? "shocked" : "worried"} noteOn={false} push={[dk, rm, 1, 1.08]} /></Shot>
      <Shot from={rm} to={dd}><ShotGenKeeper keeper={false} run={interpolate(t, [offT - 0.6, offT + 0.4], [1, 0], clamp)} lit={interpolate(t, [offT - 0.2, offT + 0.3], [0.85, 0.3], clamp)} bulb={t < offT - 0.3 ? 1 : t < offT + 0.2 ? 0.5 + 0.5 * Math.sin(t * 70) : 0} /></Shot>
      {/* 10 · the burner is your last hope: up with a can → 99, safe */}
      <Shot from={dd} to={climb2}><ShotClimb t0={dd + 99} t1={dd + 100} c0={92} c1={null} can counter={false} /></Shot>
      <Shot from={climb2} to={feetSafe}><ShotClimb t0={climb2} t1={feetSafe + 0.05} c0={92} c1={98} can /></Shot>
      <Shot from={feetSafe} to={sfE}><ShotFeet from={feetSafe} n={99} /></Shot>
      {/* 11 · 2:17 the lamp room: a door that was never there → Ahmad's voice */}
      <Shot from={sfE} to={nv}><ShotDoorRoom from={sfE} to={nv} /></Shot>
      <Shot from={nv} to={a1}><ShotDoorRoom close from={nv} to={a1} knocks={knocks} /></Shot>
      <Shot from={a1} to={P}><ShotDoorRoom from={a1} to={P} knocks={knocks} /></Shot>
      {/* 12 · poll */}
      <Shot from={P} to={999}>
        <AbsoluteFill style={{ filter: "blur(10px) brightness(0.4)" }}><ShotDoorRoom from={P} to={P + 1} /></AbsoluteFill>
        <Poll5 k={spring({ frame: Math.round((t - P) * fps), fps, config: { damping: 14 } })} />
      </Shot>
      <Grain />
      {!bare && showHud && <NightHud label={hud.label} time={hud.time} ampm={hud.ampm} light={hud.light} lightOn={hud.on} ships={1} lost={lost}
        lostPop={t < lostT ? 0 : spring({ frame: Math.round((t - lostT) * fps), fps, config: { damping: 14, stiffness: 90 }, durationInFrames: 42 })} />}
      {!bare && tagText && <SourceTag text={tagText} />}
      <Captions chunks={CHUNKS} y={t >= P ? 1420 : 1490} />
      {!bare && <Brand until={P} cycle={15} />}

      {!bare && (<>
        <Audio src={staticFile("voice/v07_part5.wav")} />
        <Audio src={staticFile("sfx/p4/rain.wav")} loop volume={(fr) => {
          const tt = fr / fps;
          const day = interpolate(tt, [rd - 0.3, rd + 0.3, jr.t0 - 0.4, jr.t0], [0, 1, 1, 0], clamp);
          const storm = interpolate(tt, [tw - 0.3, tw + 0.3, rd - 0.3, rd + 0.3], [0, 1, 1, 0], clamp);
          const calm = interpolate(tt, [nnE - 0.3, nnE + 0.3], [0, 1], clamp);
          return 0.07 - 0.05 * day + 0.1 * storm - 0.04 * calm;
        }} />
        <Audio src={staticFile("sfx/p4/wind.wav")} loop volume={(fr) => interpolate(fr / fps, [tw - 0.3, tw + 0.3, rd - 0.3, rd + 0.3], [0.04, 0.16, 0.16, 0.03], clamp)} />
        <Audio src={staticFile("sfx/p4/drone.wav")} volume={0.11} loop />
        {GROUPS.filter((x) => x.sp === "b").map((x, i) => (
          <React.Fragment key={i}>
            <Sequence from={s(x.t0 - 0.15)}><Audio src={staticFile("sfx/p4/squelch.wav")} volume={0.4} /></Sequence>
            <Sequence from={s(x.t0 - 0.1)} durationInFrames={s(x.t1 - x.t0 + 0.3)}><Audio src={staticFile("sfx/p4/static.wav")} volume={0.07} /></Sequence>
          </React.Fragment>
        ))}
        {/* ladder, can, steps */}
        {new Array(4).fill(0).map((_, i) => <Sequence key={`l${i}`} from={s(sp1 + 0.2 + i * 0.35)}><Audio src={staticFile("sfx/p4/step.wav")} volume={0.2} /></Sequence>)}
        <Sequence from={s(lad + 1.2)}><Audio src={staticFile("sfx/p5/can.wav")} volume={0.45} /></Sequence>
        {new Array(6).fill(0).map((_, i) => <Sequence key={`u${i}`} from={s(cn + 0.1 + i * ((feet100 - cn) / 6))}><Audio src={staticFile("sfx/p4/step.wav")} volume={0.25} /></Sequence>)}
        <Sequence from={s(ban)}><Audio src={staticFile("sfx/p4/impact.wav")} volume={0.3} /></Sequence>
        {new Array(5).fill(0).map((_, i) => <Sequence key={`d${i}`} from={s(dn0 + 0.3 + i * 0.5)}><Audio src={staticFile("sfx/p4/step.wav")} volume={0.22} /></Sequence>)}
        {/* generator start, the light, the fall */}
        <Sequence from={s(leverT)}><Audio src={staticFile("sfx/p4/clunk.wav")} volume={0.6} /></Sequence>
        <Sequence from={s(startT)} durationInFrames={s(tw - startT + 0.2)}><Audio src={staticFile("sfx/p4/gen_run.wav")} loop volume={0.32} /></Sequence>
        <Sequence from={s(startT + 0.3)} durationInFrames={s(tw - startT)}><Audio src={staticFile("sfx/p5/buzz.wav")} loop volume={0.06} /></Sequence>
        <Sequence from={s(lightT)}><Audio src={staticFile("sfx/p5/ignite.wav")} volume={0.5} /></Sequence>
        <Sequence from={s(lightT + 0.15)}><Audio src={staticFile("sfx/p5/fall.wav")} volume={0.55} /></Sequence>
        <Sequence from={s(tw)}><Audio src={staticFile("sfx/p4/thunder.wav")} volume={0.35} /></Sequence>
        {/* journal pages, stairs again */}
        <Sequence from={s(bx)}><Audio src={staticFile("sfx/p5/page.wav")} volume={0.4} /></Sequence>
        {new Array(6).fill(0).map((_, i) => <Sequence key={`n${i}`} from={s(stUp + 0.1 + i * ((feet99 - stUp) / 6))}><Audio src={staticFile("sfx/p4/step.wav")} volume={0.25} /></Sequence>)}
        <Sequence from={s(rm)} durationInFrames={s(offT - rm + 0.3)}><Audio src={staticFile("sfx/p4/gen_run.wav")} loop volume={0.3} /></Sequence>
        <Sequence from={s(offT - 0.5)}><Audio src={staticFile("sfx/p4/gen_die.wav")} volume={0.35} /></Sequence>
        {new Array(6).fill(0).map((_, i) => <Sequence key={`h${i}`} from={s(climb2 + 0.1 + i * ((feetSafe - climb2) / 6))}><Audio src={staticFile("sfx/p4/step.wav")} volume={0.25} /></Sequence>)}
        <Sequence from={s(sfE)}><Audio src={staticFile("sfx/p4/impact.wav")} volume={0.22} /></Sequence>
        {knocks.map((k, i) => <Sequence key={`k${i}`} from={s(k)}><Audio src={staticFile("sfx/p4/knock.wav")} volume={0.7} /></Sequence>)}
        {[leverT - 1.5, leverT - 0.75, leverT].map((p, i) => <Sequence key={`c${i}`} from={s(p - 0.1)}><Audio src={staticFile("sfx/p4/clunk.wav")} volume={0.35} /></Sequence>)}
      </>)}
    </AbsoluteFill>
  );
};
