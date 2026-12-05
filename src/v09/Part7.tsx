import React from "react";
import { AbsoluteFill, Audio, Easing, interpolate, random, Sequence, staticFile, useVideoConfig } from "remotion";
import { FONT_NUM, FONT_TEXT } from "../fonts";
import { Hero } from "../characters/Hero";
import { BareCtx, Captions, clamp, Grain, useT, Vignette, Word } from "../v02/ui";
import { Beam, Boat, DockPlanks, L, Lighthouse, Sea, Sky } from "../v03/world";
import { NightHud, SourceTag, StoneWall } from "../v03/interior";
import { Shot, ShotRadio } from "../v04/Part2";
import { AhmadFigure, JournalPage } from "../v04/objects";
import { Room } from "../v05/Part3";
import { LensNight } from "../v06/Part4";
import { Climber, JerryCan } from "../v06/objects";
import { ShotClimb, ShotFeet } from "../v07/Part5";
import { ShotDoorPort } from "../v08/Part6";
import { Brand } from "../brand/Watermark";
import timing from "./timing.json";

// v09 · the lighthouse, part 7 (the finale) — Persian remake of the part-7 reference, shot for shot, plus the requested insert
// (the door comes back, the old man walks out of it, the boy caught between him and a creature) right before the sunrise.
type W = Word & { sp?: string; red?: boolean; green?: boolean };
type Grp = { name: string; sp: string; t0: number; t1: number };
const RED = new Set(["دور", "نداد.", "کافی", "نیست.", "آخرین", "خالی", "آتیش.", "خاموش", "میومدن.", "ظاهر", "فراری", "نداری."]);
const GREEN = new Set(["سبز", "روشنه.", "آوردی."]);
const mark = (w: W) => ({ ...w, red: RED.has(w.w), green: GREEN.has(w.w) });
const WORDS = (timing.words as W[]).map(mark);
const CHUNKS = (timing.chunks as W[][]).map((c) => c.map(mark));
const GROUPS = timing.groups as Grp[];
export const P7_TOTAL = timing.total as number;
export const P7_FRAMES = Math.ceil(P7_TOTAL * 30);
const g = (n: string) => GROUPS.find((x) => x.name === n)!;
const at = (w: string, n = 0) => WORDS.filter((x) => x.w === w)[n].t;
const cutAfter = (n: string) => {
  const i = GROUPS.findIndex((x) => x.name === n);
  return Math.min(GROUPS[i].t1 + 0.55, GROUPS[i + 1].t0 - 0.15);
};
const fa = (s: string | number) => String(s).replace(/\d/g, (d) => "۰۱۲۳۴۵۶۷۸۹"[+d]);
const ease = { ...clamp, easing: Easing.inOut(Easing.quad) };
const E = (t: number, a: number, b: number) => interpolate(t, [a, b], [0, 1], ease);

const MOSS = { cap: "#e2b13c", capShade: "#b88a22", jacket: "#c95b2c", jacketShade: "#a8471e", rib: "#8a3a18", shirt: "#2a3a4a", skin: "#e8c9a6", skinShade: "#cfa982" };

// ── fire on something: flickering tongues + rising embers over a w×h box
const Flames: React.FC<{ w: number; h: number; k: number; seed: string }> = ({ w, h, k, seed }) => {
  const { t } = useT();
  if (k <= 0) return null;
  return (
    <svg width={w} height={h} style={{ position: "absolute", left: 0, top: 0, overflow: "visible" }}>
      <ellipse cx={w / 2} cy={h * 0.5} rx={w * 0.8} ry={h * 0.6} fill="#ff8a2a" opacity={0.35 * k} style={{ filter: "blur(18px)" }} />
      {new Array(10).fill(0).map((_, i) => {
        const x = (0.15 + 0.7 * random(`${seed}x${i}`)) * w, y = (0.15 + 0.8 * random(`${seed}y${i}`)) * h;
        const s = (0.13 + 0.1 * random(`${seed}s${i}`)) * h * k * (0.75 + 0.25 * Math.sin(t * 21 + i * 3));
        return (
          <g key={i}>
            <path d={`M${x - s * 0.42} ${y} Q${x} ${y - s * 1.7} ${x + s * 0.42} ${y} Q${x} ${y + s * 0.35} ${x - s * 0.42} ${y} Z`} fill="#ff7a1e" opacity={0.92} />
            <path d={`M${x - s * 0.2} ${y} Q${x} ${y - s * 0.95} ${x + s * 0.2} ${y} Q${x} ${y + s * 0.2} ${x - s * 0.2} ${y} Z`} fill="#ffe08a" />
          </g>
        );
      })}
      {new Array(12).fill(0).map((_, i) => {
        const p = (t * (0.7 + random(`${seed}e${i}`) * 0.6) + random(`${seed}f${i}`)) % 1;
        return <circle key={`e${i}`} cx={w * (0.2 + 0.6 * random(`${seed}g${i}`)) + Math.sin(p * 9 + i) * 14} cy={h * (0.8 - p * 1.6)} r={3} fill="#ffc35a" opacity={k * (1 - p)} />;
      })}
    </svg>
  );
};

// ── the old man (Ahmad, as he came through the door): the bust figure + legs and boots
const OldMan: React.FC<{ w: number; step?: number }> = ({ w, step = 0 }) => {
  const legH = w * 0.9, k = w / 200;
  const leg = (cx: number, a: number) => (
    <g transform={`rotate(${a} ${cx} 0)`}>
      <rect x={cx - 16 * k} y={-6} width={32 * k} height={legH - 18 * k} fill="#1f2433" stroke={L} strokeWidth={3} />
      <path d={`M${cx - 18 * k} ${legH - 22 * k} L${cx + 22 * k} ${legH - 22 * k} Q${cx + 34 * k} ${legH - 6 * k} ${cx + 22 * k} ${legH} L${cx - 18 * k} ${legH} Z`} fill="#141414" stroke={L} strokeWidth={3} />
    </g>
  );
  return (
    <div style={{ position: "relative", width: w, height: w * 1.5 + legH - 10 }}>
      <svg width={w} height={legH + 10} style={{ position: "absolute", left: 0, top: w * 1.5 - 14, overflow: "visible" }}>
        {leg(80 * k, step * 14)}
        {leg(120 * k, -step * 14)}
      </svg>
      <div style={{ position: "absolute", left: 0, top: 0 }}><AhmadFigure w={w} sepia={false} /></div>
    </div>
  );
};

// ── Ahmad's keeper cap (navy, brass badge) lying on the floor
const KeeperCap: React.FC<{ w: number }> = ({ w }) => (
  <svg width={w} height={w * 0.6} viewBox="0 0 200 120">
    <ellipse cx={100} cy={104} rx={92} ry={12} fill="rgba(0,0,0,.35)" />
    <path d="M30 80 Q34 26 100 22 Q166 26 170 80 Z" fill="#1d2433" stroke={L} strokeWidth={5} />
    <path d="M44 70 Q60 40 100 38" stroke="#2c3650" strokeWidth={6} fill="none" strokeLinecap="round" />
    <path d="M22 78 L178 78 Q186 88 172 94 L30 94 Q14 88 22 78 Z" fill="#141a26" stroke={L} strokeWidth={5} />
    <path d="M120 92 Q160 112 186 100 Q190 92 172 90 Z" fill="#0d1018" stroke={L} strokeWidth={4} />
    <rect x={40} y={70} width={120} height={8} fill="#c9a650" opacity={0.85} />
    <circle cx={100} cy={52} r={13} fill="#c9a650" stroke={L} strokeWidth={3} />
    <path d="M100 43 L103 50 L110 51 L105 56 L106 63 L100 59 L94 63 L95 56 L90 51 L97 50 Z" fill="#8a6d2c" />
  </svg>
);

// ── the lamp room (same set as parts 5–6): lens on the left, the switch post, the door on the right (it can come back and open).
// arm 0..1 reaches out over the burner box; hold: what's in his hand; tilt: the can tipped; stream: kerosene runs;
// pageDrop: a page falling from his hand into the box; cans: full cans on the floor (front left)
const HW = 230, HFEET = ((904 + 90) * HW) / 400;
const BOX = { x: 262, w: 56, h: 38 };
const DX = 790, DW = 250, DY = 680, DH = 720, FLR = DY + DH;
const handAt = (sh: number, el: number) => {
  const r = (d: number) => (d * Math.PI) / 180, k = HW / 400;
  return { x: 360 + (126 - 122 * Math.sin(r(sh)) - 140 * Math.sin(r(sh + el))) * k, y: FLR - HFEET + (314 + 90 + 122 * Math.cos(r(sh)) + 140 * Math.cos(r(sh + el))) * k };
};
type LR = {
  zoom: [number, number, number, number]; origin: string; on?: number; flame?: number; door?: number; open?: number; keeper?: boolean;
  arm?: number; hold?: "can" | "page" | "none"; tilt?: number; stream?: boolean; pageDrop?: number; cans?: number;
  expr?: "neutral" | "worried" | "shocked" | "happy"; look?: { x: number; y: number }; sweat?: number; children?: React.ReactNode;
};
const LampRoom7: React.FC<LR> = ({ zoom, origin, on = 0, flame = 0, door = 0, open = 0, keeper = true, arm = 0, hold = "none", tilt = 0, stream = false, pageDrop = -1, cans = 0, expr, look, sweat, children }) => {
  const { t } = useT();
  const sc = interpolate(t, [zoom[0], zoom[1]], [zoom[2], zoom[3]], ease);
  const glow = 0.8 + 0.2 * Math.sin(t * 7) * Math.sin(t * 2.3);
  const sh = Math.sin(t * 1.3) * 10;
  const fl = flame * (0.85 + 0.15 * Math.sin(t * 31) * Math.sin(t * 13));
  const shimmer = door > 0 && door < 1 ? 0.75 + 0.25 * Math.sin(t * 40) : 1;
  const lit = Math.max(on, 0.45 * flame, 0.5 * open * door);
  const ash = 8 + 40 * arm, ael = -8 * arm;
  const hd = handAt(ash, ael);
  const bx = BOX.x + BOX.w / 2, by = FLR - BOX.h + 4;
  return (
    <AbsoluteFill style={{ background: "#07080d", overflow: "hidden" }}>
      <AbsoluteFill style={{ transform: `scale(${sc})`, transformOrigin: origin }}>
        <div style={{ position: "absolute", left: -330, top: 0, width: 1080, height: 1920 }}><LensNight on={on} /></div>
        <svg width={1080} height={1920} style={{ position: "absolute", inset: 0 }}>
          <defs>
            <linearGradient id="spill7" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#ffcf7a" stopOpacity={0.5 * glow} /><stop offset="1" stopColor="#ffcf7a" stopOpacity={0} /></linearGradient>
            <radialGradient id="fire7"><stop offset="0" stopColor="#ffd27a" stopOpacity={0.9} /><stop offset="0.4" stopColor="#ff8a2a" stopOpacity={0.45} /><stop offset="1" stopColor="#ff6a00" stopOpacity={0} /></radialGradient>
            <linearGradient id="beyond7" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#f7d79a" /><stop offset="1" stopColor="#b8873a" /></linearGradient>
          </defs>
          <rect x={0} y={FLR} width={1080} height={520} fill="#121216" />
          {on > 0 && <rect x={0} y={FLR} width={1080} height={520} fill="#ffcf7a" opacity={0.12 * on} />}
          {door > 0 && (
            <g opacity={door * shimmer} style={{ filter: door < 1 ? `blur(${(1 - door) * 6}px)` : undefined }}>
              <path d={`M${DX + 8} ${FLR} L${DX + DW - 8} ${FLR} L${DX + DW + 150 + 200 * open} ${FLR + 260} L${DX - 190 - 260 * open} ${FLR + 260} Z`} fill="url(#spill7)" opacity={1 + open} />
              {open < 0.2 && [0, 1].map((i) => {
                const fx = DX + 70 + i * 70 + sh;
                return <path key={i} d={`M${fx} ${FLR} L${fx + 34} ${FLR} L${fx + 34 + 60} ${FLR + 260} L${fx - 44} ${FLR + 260} Z`} fill="#121216" opacity={0.9 * (1 - open * 5)} />;
              })}
              <rect x={DX} y={DY} width={DW} height={DH} fill="#3a2618" stroke={L} strokeWidth={6} />
              {/* what's behind the door: warm light */}
              <rect x={DX + 16} y={DY + 16} width={DW - 32} height={DH - 16} fill="url(#beyond7)" opacity={open} />
              <g transform={`translate(${DX + DW - 16} 0) scale(${1 - 0.86 * open} 1) translate(${-(DX + DW - 16)} 0)`}>
                <rect x={DX + 16} y={DY + 16} width={DW - 32} height={DH - 16} fill="#5a3c26" stroke={L} strokeWidth={4} />
                {[0, 1, 2, 3, 4].map((i) => <line key={i} x1={DX + 16 + i * 44} y1={DY + 16} x2={DX + 16 + i * 44} y2={FLR} stroke="#4a301e" strokeWidth={3} />)}
                <circle cx={DX + 40} cy={DY + 380} r={10} fill="#c9a650" stroke={L} strokeWidth={3} />
              </g>
              {open < 0.2 && <rect x={DX + 8} y={FLR - 6} width={DW - 16} height={8} fill="#ffcf7a" opacity={glow} />}
              {open < 0.2 && [0, 1].map((i) => <rect key={i} x={DX + 70 + i * 70 + sh} y={FLR - 6} width={34} height={8} fill="#121216" />)}
            </g>
          )}
          {/* the burner box on the floor */}
          <rect x={BOX.x} y={FLR - BOX.h} width={BOX.w} height={BOX.h} rx={4} fill="#0c0c10" stroke="#2a2a30" strokeWidth={3} />
          <rect x={BOX.x + 6} y={FLR - BOX.h + 6} width={BOX.w - 12} height={6} fill="#1d1d24" />
          {flame > 0 && (
            <g>
              <circle cx={bx} cy={FLR - BOX.h} r={300 * (0.6 + 0.4 * fl)} fill="url(#fire7)" opacity={Math.min(1, fl)} />
              {[0, 1, 2].map((i) => {
                const fx = BOX.x + 12 + i * 16, hgt = (18 + 10 * Math.sin(t * 17 + i * 2)) * fl;
                return <path key={i} d={`M${fx - 7} ${FLR - BOX.h + 6} L${fx} ${FLR - BOX.h + 4 - hgt} L${fx + 7} ${FLR - BOX.h + 6} Z`} fill={i === 1 ? "#fff1b0" : "#ffb347"} opacity={Math.min(1, fl)} />;
              })}
            </g>
          )}
          {/* the switch on its post */}
          <line x1={640} y1={1180} x2={640} y2={FLR + 40} stroke="#2a2a2e" strokeWidth={10} />
          <rect x={596} y={1060} width={88} height={124} rx={8} fill="#3a3a40" stroke={L} strokeWidth={5} />
          <g transform="translate(640 1130) rotate(40)"><rect x={-7} y={-66} width={14} height={66} rx={5} fill="#c0392b" stroke={L} strokeWidth={3} /><circle cx={0} cy={-66} r={12} fill="#1d1f22" /></g>
          <text x={640} y={1040} textAnchor="middle" fontFamily={FONT_NUM} fontSize={30} fill="#e9e1d0">خاموش</text>
        </svg>
        {/* full cans on the floor, front left */}
        {[0, 1, 2].map((i) => {
          const o = Math.max(0, Math.min(1, cans - i));
          return o > 0 ? <div key={i} style={{ position: "absolute", left: 30 + i * 96, top: FLR + 150 - 107, opacity: o, filter: `brightness(${0.55 + 0.45 * lit})` }}><JerryCan w={82} /></div> : null;
        })}
        {keeper && (
          <>
            <div style={{ position: "absolute", left: 360, top: FLR - HFEET, filter: `brightness(${0.5 + 0.5 * lit})` }}>
              <Hero width={HW} expression={expr ?? (on > 0.5 ? "neutral" : "worried")} look={look ?? { x: arm > 0.05 ? -1 : 1, y: arm > 0.05 ? 0.6 : 0 }} sweat={sweat ?? (on > 0.5 ? 0.2 : 0.7)}
                armL={{ shoulder: ash, elbow: ael }} armR={{ shoulder: 10, elbow: 0 }} />
            </div>
            {hold === "can" && (
              <div style={{ position: "absolute", left: hd.x - 22, top: hd.y - 10, transformOrigin: "22px 10px", transform: `rotate(${-55 * tilt}deg) scaleX(${tilt > 0.02 ? -1 : 1})`, filter: `brightness(${0.6 + 0.4 * lit})` }}><JerryCan w={60} /></div>
            )}
            <svg width={1080} height={1920} style={{ position: "absolute", inset: 0, overflow: "visible" }}>
              {hold === "can" && stream && tilt > 0.8 && (
                <path d={`M${hd.x - 11} ${hd.y + 20} Q${hd.x - 37} ${hd.y + 50} ${BOX.x + BOX.w * 0.55} ${by}`} stroke="#d9c07a" strokeWidth={5} fill="none" strokeLinecap="round" opacity={0.85} strokeDasharray="14 5" strokeDashoffset={-t * 120} />
              )}
              {hold === "page" && pageDrop < 1 && (() => {
                const d = Math.max(0, pageDrop);
                const px = hd.x - 6 + (bx - hd.x + 6) * d + Math.sin(d * 9) * 16 * d, py = hd.y + 6 + (by - hd.y - 6) * d * d;
                return (
                  <g transform={`rotate(${-10 + 70 * d * Math.sin(d * 6)} ${px} ${py})`} style={{ filter: `brightness(${0.6 + 0.4 * lit})` }}>
                    <rect x={px - 17} y={py - 22} width={34} height={44} fill="#efe4c8" stroke="#8a7a5a" strokeWidth={2} />
                    {[0, 1, 2, 3, 4].map((j) => <line key={j} x1={px - 12} y1={py - 14 + j * 7} x2={px + 12 - (j % 2) * 7} y2={py - 14 + j * 7} stroke="#4a4034" strokeWidth={1.6} />)}
                  </g>
                );
              })()}
            </svg>
          </>
        )}
        {children}
        {on > 0 && <AbsoluteFill style={{ background: "radial-gradient(circle at 20% 43%, rgba(255,220,140,.25), transparent 60%)", opacity: on }} />}
      </AbsoluteFill>
      <Vignette s={0.85 - 0.25 * on} />
    </AbsoluteFill>
  );
};

// ── porthole frame used for the outside views (night rain / morning)
const PortFrame: React.FC<{ sc: number; day?: boolean; children: React.ReactNode }> = ({ sc, day, children }) => (
  <AbsoluteFill style={{ background: "#0b0d14", overflow: "hidden" }}>
    <StoneWall lx={540} ly={900} warm={day ? 0.7 : 0.35} />
    <AbsoluteFill style={{ background: day ? "rgba(10,12,20,.35)" : "rgba(5,8,20,.55)" }} />
    <div style={{ position: "absolute", left: 90, top: 480, width: 900, height: 900, borderRadius: "50%", overflow: "hidden", transform: `scale(${sc})`, background: "#0a1222", boxShadow: `0 0 0 10px ${L}` }}>
      {children}
      <div style={{ position: "absolute", left: 440, top: 0, bottom: 0, width: 20, background: "#22242a" }} />
      <div style={{ position: "absolute", top: 440, left: 0, right: 0, height: 20, background: "#22242a" }} />
      <div style={{ position: "absolute", inset: 0, borderRadius: "50%", boxShadow: `inset 0 0 60px rgba(0,0,0,${day ? 0.5 : 0.9})` }} />
    </div>
    <div style={{ position: "absolute", left: 60, top: 450, width: 960, height: 960, borderRadius: "50%", border: "34px solid #2e2a26", boxShadow: `0 0 0 6px ${L}, inset 0 0 0 6px ${L}`, boxSizing: "border-box", transform: `scale(${sc})` }} />
    <Vignette s={0.8} />
  </AbsoluteFill>
);

// ── through the porthole: the green light drifts away into the rain
const ShotPortDrift: React.FC<{ from: number; to: number }> = ({ from, to }) => {
  const { t } = useT();
  const k = interpolate(t, [from, to], [0, 1], clamp);
  const bx = interpolate(k, [0, 1], [430, 560]), by = interpolate(k, [0, 1], [500, 432]), bs = interpolate(k, [0, 1], [0.7, 0.18]);
  const go = interpolate(k, [0.6, 1], [1, 0.25], clamp);
  return (
    <PortFrame sc={interpolate(t, [from, to], [1, 1.1], clamp)}>
      <AbsoluteFill style={{ background: "linear-gradient(180deg,#0b1020 0%, #16203a 47%, #0d1628 48%, #060a14 100%)" }} />
      <svg width={900} height={900} style={{ position: "absolute", inset: 0 }}>
        {new Array(14).fill(0).map((_, i) => {
          const y = 432 + Math.pow(i / 14, 1.5) * 470;
          return <path key={i} d={`M0 ${y} Q225 ${y + Math.sin(t * 3 + i) * 14} 450 ${y} T900 ${y}`} stroke="#22314f" strokeWidth={3} fill="none" />;
        })}
        <g opacity={go} transform={`translate(${bx} ${by}) scale(${bs})`}><Boat wave={t * 2.2} /></g>
        <circle cx={bx - 70 * bs} cy={by - 120 * bs} r={60 * bs + 10} fill="#3dff8a" opacity={(0.22 + 0.08 * Math.sin(t * 4)) * go} style={{ filter: "blur(10px)" }} />
        <circle cx={bx - 70 * bs} cy={by - 120 * bs} r={4 + 8 * bs} fill="#9dffc4" opacity={go} />
        {new Array(70).fill(0).map((_, i) => {
          const x = random(`pd${i}`) * 900, y = ((random(`pdy${i}`) * 960 + t * (900 + random(`pds${i}`) * 500)) % 960) - 30;
          return <line key={i} x1={x} y1={y} x2={x - 10} y2={y + 44} stroke="#a9bde0" strokeWidth={2} opacity={0.5} />;
        })}
      </svg>
    </PortFrame>
  );
};

// ── morning porthole: blue sea — the boatman's boat (green lantern) coming in
const ShotPortBoat: React.FC<{ from: number; to: number }> = ({ from, to }) => {
  const { t } = useT();
  const k = interpolate(t, [from - 0.3, to + 0.3], [0, 1]);
  const bx = interpolate(k, [0, 1], [700, 470]), bs = interpolate(k, [0, 1], [0.35, 0.8]), by = interpolate(k, [0, 1], [450, 520]);
  return (
    <PortFrame sc={interpolate(t, [from, to], [1, 1.06], clamp)} day>
      <AbsoluteFill style={{ background: "linear-gradient(180deg,#8cc3ee 0%, #d6ecff 47%, #3f86c2 48%, #1f5a90 100%)" }} />
      <svg width={900} height={900} style={{ position: "absolute", inset: 0 }}>
        <circle cx={220} cy={190} r={60} fill="#fff6c8" opacity={0.9} />
        {new Array(14).fill(0).map((_, i) => {
          const y = 440 + Math.pow(i / 14, 1.5) * 460;
          return <path key={i} d={`M0 ${y} Q225 ${y + Math.sin(t * 2 + i) * 10} 450 ${y} T900 ${y}`} stroke="#9fd0f5" strokeWidth={3} fill="none" opacity={0.6} />;
        })}
        <path d={`M${bx + 120 * bs} ${by + 20 * bs} q60 10 140 4`} stroke="#e8f4ff" strokeWidth={4} fill="none" opacity={0.7} />
        <g transform={`translate(${bx} ${by}) scale(${bs})`}><Boat wave={t * 2} /></g>
        {[0, 1].map((i) => {
          const x = ((t * 40 + i * 400) % 1000) - 50;
          return <path key={i} d={`M${x} ${150 + i * 60} q12 -12 24 0 q12 -12 24 0`} stroke="#3a4a5a" strokeWidth={4} fill="none" />;
        })}
      </svg>
    </PortFrame>
  );
};

// ── the cellar, day 7: only three cans left on the shelf
const ShotCans: React.FC<{ from: number; to: number }> = ({ from, to }) => {
  const { t } = useT();
  const sc = interpolate(t, [from, to], [1, 1.12], ease);
  return (
    <AbsoluteFill style={{ background: "#141217", overflow: "hidden" }}>
      <AbsoluteFill style={{ transform: `scale(${sc})`, transformOrigin: "50% 62%" }}>
        <svg width={1080} height={1920} style={{ position: "absolute", inset: 0 }}>
          <rect width={1080} height={1920} fill="#1b1d26" />
          {new Array(31).fill(0).map((_, r) => new Array(9).fill(0).map((__, c) => (
            <rect key={`${r}-${c}`} x={c * 130 - (r % 2) * 65 + 3} y={r * 64 + 3} width={124} height={58} rx={5} fill="#2a2d3a" opacity={0.75 + random(`cs${r}-${c}`) * 0.25} />
          )))}
          <rect y={1500} width={1080} height={420} fill="#2a2621" />
          <rect x={130} y={1170} width={820} height={26} fill="#5a4030" stroke={L} strokeWidth={5} />
          <rect x={160} y={1196} width={22} height={304} fill="#4a3426" /><rect x={898} y={1196} width={22} height={304} fill="#4a3426" />
          {/* dust marks where the other cans used to stand */}
          {[160, 770].map((x) => <rect key={x} x={x} y={1162} width={130} height={8} rx={3} fill="#7a6a58" opacity={0.5} />)}
        </svg>
        {[0, 1, 2].map((i) => <div key={i} style={{ position: "absolute", left: 315 + i * 160, top: 1170 - 190 }}><JerryCan w={146} /></div>)}
        <AbsoluteFill style={{ background: "radial-gradient(circle at 50% 40%, rgba(255,210,140,.18), rgba(0,0,0,.45) 70%)" }} />
      </AbsoluteFill>
      <Vignette s={0.7} />
    </AbsoluteFill>
  );
};

// ── outside at dusk: the lighthouse — then the lamp comes on
const ShotDuskLight: React.FC<{ from: number; onT: number }> = ({ from, onT }) => {
  const { t } = useT();
  const sc = interpolate(t, [from, from + 4], [1, 1.05], clamp);
  const on = t < onT ? 0 : interpolate(t, [onT, onT + 0.07, onT + 0.15, onT + 0.25, onT + 0.6], [0, 1, 0.3, 1, 1], clamp);
  return (
    <AbsoluteFill style={{ background: "#141a33", overflow: "hidden" }}>
      <AbsoluteFill style={{ transform: `scale(${sc})`, transformOrigin: "50% 55%" }}>
        <Sky horizon={1100} moon={[860, 440]} />
        <AbsoluteFill style={{ background: "linear-gradient(180deg, rgba(60,40,90,.35) 0%, rgba(200,110,80,.28) 52%, rgba(0,0,0,0) 58%)" }} />
        <Sea horizon={1100} glitterX={860} />
        {on > 0 && <Beam x={560} y={520} period={4} opacity={0.3 * on} />}
        <svg width={1080} height={1920} style={{ position: "absolute", inset: 0 }}>
          <g transform="translate(560 1160)"><Lighthouse glow={on} /></g>
          <DockPlanks pts={[[620, 1920], [1060, 1920], [660, 1210], [600, 1210]]} n={22} />
        </svg>
      </AbsoluteFill>
      <Vignette s={0.7} />
    </AbsoluteFill>
  );
};

// ── Ahmad's logbooks: a bookcase of thirty years, the camera moves in, his hand takes the last one
const ShotBooks: React.FC<{ from: number; to: number; grab: number }> = ({ from, to, grab }) => {
  const { t } = useT();
  const sc = interpolate(t, [from, to], [1, 1.32], ease);
  const reach = E(t, grab - 0.7, grab), pull = E(t, grab + 0.1, grab + 0.7);
  const COLS = ["#6b2a22", "#2e4a3a", "#26344e", "#5a4026", "#4a2a3e", "#3e4a2a"];
  const books: React.ReactNode[] = [];
  for (let s = 0; s < 4; s++) for (let i = 0; i < 8; i++) {
    const n = s * 8 + i; if (n > 30) continue;
    const x = 175 + i * 92, y = 520 + s * 270, last = n === 30;
    const dy = last ? -30 * reach - 0 : 0, dx = last ? 40 * pull : 0, z = last ? 1 + 0.25 * pull : 1;
    books.push(
      <g key={n} transform={`translate(${x + dx} ${y + dy}) scale(${z})`}>
        <rect x={0} y={0} width={80} height={230} rx={4} fill={COLS[n % 6]} stroke={L} strokeWidth={4} />
        <rect x={0} y={24} width={80} height={6} fill="#c9a650" opacity={0.7} /><rect x={0} y={196} width={80} height={6} fill="#c9a650" opacity={0.7} />
        <rect x={12} y={70} width={56} height={44} rx={3} fill="#e9dcc0" />
        <text x={40} y={102} textAnchor="middle" fontFamily={FONT_NUM} fontSize={22} fill="#3a2a1a">{fa(1373 + n)}</text>
      </g>,
    );
  }
  return (
    <AbsoluteFill style={{ background: "#141217", overflow: "hidden" }}>
      <AbsoluteFill style={{ transform: `scale(${sc})`, transformOrigin: "78% 82%" }}>
        <StoneWall lx={540} ly={900} warm={0.7} />
        <svg width={1080} height={1920} style={{ position: "absolute", inset: 0 }}>
          <rect x={140} y={420} width={800} height={1130} fill="#3a2618" stroke={L} strokeWidth={8} />
          <rect x={160} y={440} width={760} height={1090} fill="#22160e" />
          {[0, 1, 2, 3].map((s) => <rect key={s} x={150} y={760 + s * 270} width={780} height={20} fill="#5a3c26" stroke={L} strokeWidth={4} />)}
          {books}
          <rect x={300} y={330} width={480} height={70} rx={8} fill="#c9a650" stroke={L} strokeWidth={5} />
          <text x={540} y={378} textAnchor="middle" fontFamily={FONT_NUM} fontSize={32} fill="#2a1e10" style={{ direction: "rtl" }}>احمد · نگهبان · ۱۳۷۳–۱۴۰۳</text>
        </svg>
        {/* his hand comes in from below and pulls the last book */}
        {reach > 0 && (
          <svg width={1080} height={1920} style={{ position: "absolute", inset: 0 }}>
            {(() => {
              const hx = 175 + 6 * 92 + 40 + 40 * pull, hy = interpolate(reach, [0, 1], [2100, 1460]) + 40 * pull;
              return (
                <g>
                  <path d={`M${hx + 60} 2000 L${hx - 40} 2000 L${hx - 30} ${hy + 60} L${hx + 50} ${hy + 60} Z`} fill="#66733A" stroke={L} strokeWidth={5} />
                  <rect x={hx - 34} y={hy - 30} width={80} height={96} rx={26} fill="#C68A5C" stroke={L} strokeWidth={5} />
                </g>
              );
            })()}
          </svg>
        )}
      </AbsoluteFill>
      <AbsoluteFill style={{ background: "radial-gradient(circle at 60% 55%, transparent 40%, rgba(0,0,0,.5) 85%)" }} />
      <Vignette s={0.65} />
    </AbsoluteFill>
  );
};

// ── an open logbook: his hand tears the pages out one by one — every page has Ahmad's night written on it
const PAGE_L = ["شب ۱۲۰۴.", "امشب آروم بود.", "کسی نیومد.", "چراغ تا صبح", "روشن موند."];
const PAGE_T = [
  ["امشب یکی", "می‌خواست وارد بشه.", "در رو باز نکردم."],
  ["هیولاها", "بهم می‌خندن.", "از پشت شیشه", "نگام می‌کنن."],
  ["سه بار در زدن.", "صدای زنم بود.", "جواب ندادم."],
];
const PAGE_R = ["بارون و باد.", "نفت داره", "تموم میشه."];
const Hand: React.FC<{ x: number; lines: string[]; top?: number }> = ({ x, lines, top = 600 }) => (
  <>
    {lines.map((l, i) => <text key={i} x={x + 400} y={top + i * 74} textAnchor="end" fontFamily={FONT_TEXT} fontSize={42} fill="#352c22" style={{ direction: "rtl" }}>{l}</text>)}
  </>
);
const ShotTear: React.FC<{ from: number; tears: number[] }> = ({ from, tears }) => {
  const { t } = useT();
  const sc = interpolate(t, [from - 0.1, from + 0.5], [0.9, 1], { ...clamp, easing: Easing.out(Easing.cubic) });
  const torn = tears.filter((a) => t > a).length;
  return (
    <AbsoluteFill style={{ background: "#2a1d14", overflow: "hidden" }}>
      <AbsoluteFill style={{ background: "radial-gradient(ellipse at 50% 45%, #4a3322, #120c08 80%)" }} />
      <AbsoluteFill style={{ transform: `scale(${sc})`, transformOrigin: "50% 50%" }}>
        <svg width={1080} height={1920} style={{ position: "absolute", inset: 0 }}>
          <rect x={60} y={380} width={960} height={1080} rx={16} fill="#5a2a1e" stroke={L} strokeWidth={6} />
          <rect x={90} y={410} width={445} height={1020} fill="#efe4c8" stroke="#b9a882" strokeWidth={3} />
          <rect x={545} y={410} width={445} height={1020} fill="#e9dcbc" stroke="#b9a882" strokeWidth={3} />
          <line x1={540} y1={410} x2={540} y2={1430} stroke="#8a7a5a" strokeWidth={6} />
          <text x={312} y={500} textAnchor="middle" fontFamily={FONT_NUM} fontSize={48} fill="#8a2b20">۱۴۰۳</text>
          <Hand x={90} lines={PAGE_L} />
          {/* the page under the ones being torn */}
          {torn < tears.length ? <Hand x={545} lines={PAGE_T[Math.min(torn, PAGE_T.length - 1)]} top={560} /> : <Hand x={545} lines={PAGE_R} top={560} />}
          {tears.map((a, i) => t > a + 0.25 && <path key={i} d={`M548 ${420 + i * 6} l14 30 l-10 30 l12 30 l-12 30`} stroke="#d9cba8" strokeWidth={4} fill="none" />)}
          {/* the page being torn: lifts, rips off and flies up-right */}
          {tears.map((a, i) => {
            const p = interpolate(t, [a, a + 0.9], [0, 1], clamp);
            if (p <= 0 || p >= 1) return null;
            return (
              <g key={`p${i}`} transform={`translate(${545 + 420 * p * p} ${410 - 700 * p * p}) rotate(${-50 * p} 0 510)`} opacity={1 - p * 0.3}>
                <rect x={0} y={0} width={445} height={1020} fill="#efe4c8" stroke="#b9a882" strokeWidth={3} />
                <Hand x={0} lines={PAGE_T[i % PAGE_T.length]} top={150} />
              </g>
            );
          })}
        </svg>
      </AbsoluteFill>
      <Vignette s={0.6} />
    </AbsoluteFill>
  );
};

// ── the last page: a red logbook, a few lines
const ShotLastPage: React.FC<{ from: number; to: number }> = ({ from, to }) => {
  const { t } = useT();
  const sc = interpolate(t, [from, to], [1, 1.12], ease) * interpolate(t, [from - 0.1, from + 0.5], [0.9, 1], { ...clamp, easing: Easing.out(Easing.cubic) });
  return (
    <AbsoluteFill style={{ background: "#1a0f0c", overflow: "hidden" }}>
      <AbsoluteFill style={{ background: "radial-gradient(ellipse at 50% 45%, #3a2018, #0c0705 80%)" }} />
      <AbsoluteFill style={{ transform: `scale(${sc}) rotate(-1.5deg)`, transformOrigin: "50% 50%" }}>
        <div style={{ position: "absolute", left: 90, top: 250, width: 900, height: 1160, background: "#8a1f1a", borderRadius: 18, border: `6px solid ${L}`, boxShadow: "0 30px 70px rgba(0,0,0,.7)" }} />
        <JournalPage year="آخرین صفحه" header="دفتر احمد · ۱۴۰۳" k={[1, 1, 1, 1]} lines={[
          { text: "نفت تموم شد." }, { text: "دفترها رو سوزوندم." }, { text: "اگه صبح بشه…" }, { text: "فقط تا اولین نور.", red: true },
        ]} />
      </AbsoluteFill>
      <Vignette s={0.6} />
    </AbsoluteFill>
  );
};

// ── outside, the light is out: things rise out of the sea and crawl toward the tower
const CREEPS = [
  { x: 140, y: 1500, h: 230, d: 0.0, tx: 470, ty: 1180 },
  { x: 880, y: 1420, h: 200, d: 0.6, tx: 640, ty: 1170 },
  { x: 300, y: 1760, h: 300, d: 1.1, tx: 500, ty: 1230 },
  { x: 760, y: 1700, h: 280, d: 1.6, tx: 690, ty: 1240 },
];
const ShotCreatures: React.FC<{ from: number; to: number }> = ({ from, to }) => {
  const { t } = useT();
  const sc = interpolate(t, [from, to], [1, 1.07], ease);
  return (
    <AbsoluteFill style={{ background: "#070b18", overflow: "hidden" }}>
      <AbsoluteFill style={{ transform: `scale(${sc})`, transformOrigin: "50% 60%" }}>
        <Sky horizon={1100} moon={[860, 430]} />
        <AbsoluteFill style={{ background: "rgba(6,9,20,.35)" }} />
        <Sea horizon={1100} glitterX={860} />
        <svg width={1080} height={1920} style={{ position: "absolute", inset: 0 }}>
          <g transform="translate(560 1160)"><Lighthouse glow={0} /></g>
          <DockPlanks pts={[[620, 1920], [1060, 1920], [660, 1210], [600, 1210]]} n={22} />
        </svg>
        {CREEPS.map((c, i) => {
          const t0 = from + 0.3 + c.d;
          const e = E(t, t0, t0 + 1.3), m = E(t, t0 + 1.3, t0 + 5.5);
          if (e <= 0) return null;
          const h = c.h * (1 - 0.45 * m), x = c.x + (c.tx - c.x) * m, y = c.y + (c.ty - c.y) * m;
          const body = <Climber h={h} p={(t - t0) * 1.6} eyes={0.9} />;
          return m <= 0 ? (
            <div key={i} style={{ position: "absolute", left: x - 0.35 * h, top: y - h, width: 0.7 * h + 40, height: h, overflow: "hidden" }}>
              <div style={{ position: "absolute", left: 0, top: h * (1 - 0.8 * e) }}>{body}</div>
              <div style={{ position: "absolute", left: -20, right: -20, bottom: 0, height: 10, background: "#1d2a44", borderRadius: "50%", opacity: 0.8 }} />
            </div>
          ) : (
            <div key={i} style={{ position: "absolute", left: x - 0.35 * h, top: y - h * 0.96 }}>{body}</div>
          );
        })}
      </AbsoluteFill>
      <Vignette s={0.8} />
    </AbsoluteFill>
  );
};

// ── the tower, close: several of them climbing
const ShotTowerMany: React.FC<{ from: number; to: number }> = ({ from, to }) => {
  const { t } = useT();
  const k = interpolate(t, [from, to], [0, 1], clamp);
  return (
    <AbsoluteFill style={{ background: "#060912", overflow: "hidden" }}>
      <AbsoluteFill style={{ transform: `scale(2.3) translateY(${interpolate(k, [0, 1], [-40, 40])}px)`, transformOrigin: "50% 42%" }}>
        <Sky horizon={1300} moon={[-300, -300]} />
        <AbsoluteFill style={{ background: "rgba(6,9,20,.5)" }} />
        <svg width={1080} height={1920} style={{ position: "absolute", inset: 0 }}><g transform="translate(540 1480)"><Lighthouse glow={0} /></g></svg>
      </AbsoluteFill>
      <AbsoluteFill style={{ background: "rgba(4,6,14,.3)" }} />
      {[[330, 1650, 1000], [560, 1450, 700], [720, 1800, 1150]].map(([x, y0, y1], i) => (
        <div key={i} style={{ position: "absolute", left: x, top: interpolate(k, [0, 1], [y0, y1]) }}><Climber h={250} p={k * (5 + i)} eyes={0.8} /></div>
      ))}
      <Vignette s={0.85} />
    </AbsoluteFill>
  );
};

// ── 6:00 — the sun comes up: the things on the tower and the dock catch fire and fall into the sea
const BURN = [
  { x: 500, y: 770, h: 120, ig: 0.5, dir: -1 },
  { x: 610, y: 900, h: 120, ig: 0.9, dir: 1 },
  { x: 465, y: 1020, h: 130, ig: 1.3, dir: -1 },
  { x: 780, y: 1500, h: 230, ig: 0.7, dir: -1 },
  { x: 880, y: 1760, h: 290, ig: 1.1, dir: -1 },
];
const WATER = 1330;
const ShotSunrise: React.FC<{ from: number; to: number; dawn: number; burn?: number }> = ({ from, to, dawn, burn }) => {
  const { t } = useT();
  const k = E(t, dawn - 0.2, dawn + 1.6);
  const sc = interpolate(t, [from, to], [1, 1.06], ease);
  const rise = 130 * E(t, dawn - 0.2, dawn + 12);
  return (
    <AbsoluteFill style={{ background: "#141a33", overflow: "hidden" }}>
      <AbsoluteFill style={{ transform: `scale(${sc})`, transformOrigin: "50% 58%" }}>
        <Sky horizon={1100} moon={[860, 330 - 200 * k]} />
        <AbsoluteFill style={{ height: 1104, background: "linear-gradient(180deg, #3a3d6e 0%, #9a5a7c 38%, #ff9a5a 72%, #ffc27a 100%)", opacity: k }} />
        <svg width={1080} height={1104} style={{ position: "absolute", left: 0, top: 0 }}>
          <circle cx={830} cy={1100 - rise + 90} r={260} fill="#ffcf7a" opacity={0.35 * k} style={{ filter: "blur(30px)" }} />
          <circle cx={830} cy={1100 - rise + 90} r={95} fill="#fff1b8" opacity={k} />
        </svg>
        <Sea horizon={1100} glitterX={830} />
        <AbsoluteFill style={{ top: 1100, background: "linear-gradient(180deg, rgba(255,150,90,.45), rgba(60,40,80,.25))", opacity: k }} />
        {new Array(10).fill(0).map((_, i) => (
          <div key={i} style={{ position: "absolute", left: 830 - (40 + i * 12) / 2 + Math.sin(t * 3 + i) * 14, top: 1112 + i * 22, width: 40 + i * 12, height: 4, borderRadius: 2, background: "#ffd38a", opacity: 0.6 * k }} />
        ))}
        <svg width={1080} height={1920} style={{ position: "absolute", inset: 0 }}>
          <g transform="translate(560 1160)"><Lighthouse glow={0} /></g>
          <DockPlanks pts={[[620, 1920], [1060, 1920], [660, 1210], [600, 1210]]} n={22} />
        </svg>
        <AbsoluteFill style={{ background: "linear-gradient(90deg, transparent 40%, rgba(255,170,90,.18))", opacity: k }} />
        {BURN.map((b, i) => {
          const ig = burn === undefined ? 1e9 : burn + b.ig, fk = interpolate(t, [ig, ig + 0.3], [0, 1], clamp);
          const ft = Math.max(0, t - ig - 0.7);
          const onDock = b.y > 1300;
          const x = b.x + b.dir * (onDock ? 260 : 220) * ft, y = b.y + (onDock ? 120 * ft : 0.5 * 1900 * ft * ft);
          const hitY = onDock ? b.y + 160 : WATER;
          const tHit = onDock ? ig + 0.7 + 1.3 : ig + 0.7 + Math.sqrt((2 * (WATER - b.y)) / 1900);
          const char = 1 - 0.7 * fk;
          if (t < tHit) {
            return (
              <div key={i} style={{ position: "absolute", left: x - 0.35 * b.h, top: y - b.h * 0.5, transform: `rotate(${b.dir * 200 * ft}deg)`, transformOrigin: "50% 40%", opacity: onDock ? 1 - 0.8 * Math.max(0, ft - 0.8) : 1 }}>
                <div style={{ filter: `brightness(${0.4 + 2 * fk * char})` }}><Climber h={b.h} p={fk > 0 ? 0.25 : (t - dawn) * 1.2} eyes={0.8 * (1 - fk)} /></div>
                <div style={{ position: "absolute", left: -b.h * 0.15, top: -b.h * 0.25, width: b.h, height: b.h * 1.2 }}><Flames w={b.h} h={b.h * 1.2} k={fk} seed={`b${i}`} /></div>
              </div>
            );
          }
          const sp = (t - tHit) / 0.9;
          if (sp > 1) return null;
          return (
            <svg key={i} width={1080} height={1920} style={{ position: "absolute", inset: 0 }}>
              <ellipse cx={x} cy={hitY} rx={30 + 120 * sp} ry={8 + 26 * sp} fill="none" stroke="#ffe2b8" strokeWidth={4} opacity={1 - sp} />
              {[0, 1, 2, 3, 4, 5].map((j) => <circle key={j} cx={x + (j - 2.5) * 22 * sp * 2} cy={hitY - 90 * sp + 160 * sp * sp} r={5} fill="#ffe2b8" opacity={1 - sp} />)}
              <circle cx={x} cy={hitY - 30 - 120 * sp} r={22 + 30 * sp} fill="#8a8a92" opacity={0.4 * (1 - sp)} style={{ filter: "blur(8px)" }} />
            </svg>
          );
        })}
      </AbsoluteFill>
      <Vignette s={0.6} />
    </AbsoluteFill>
  );
};

// ── morning: the tower door from inside (wood, round porthole). It opens — the boatman comes in to get him
const ShotDoorDay: React.FC<{ from: number; to: number; openT: number; happyT: number }> = ({ from, to, openT, happyT }) => {
  const { t } = useT();
  const sc = interpolate(t, [from, to], [1, 1.06], ease);
  const op = E(t, openT, openT + 0.8);
  const X = 190, Y = 560, Wd = 440, Hd = 1040, F = Y + Hd;
  const mw = 280, mf = ((904 + 90) * mw) / 400;
  const inn = E(t, openT + 0.5, openT + 1.6);           // the boatman steps in
  const mx = interpolate(inn, [0, 1], [X + 90, X + 250]);
  return (
    <AbsoluteFill style={{ background: "#141618", overflow: "hidden" }}>
      <AbsoluteFill style={{ transform: `scale(${sc})`, transformOrigin: "50% 55%" }}>
        <svg width={1080} height={1920} style={{ position: "absolute", inset: 0 }}>
          <rect width={1080} height={1920} fill="#23262a" />
          {new Array(28).fill(0).map((_, r) => new Array(8).fill(0).map((__, c) => (
            <rect key={`${r}-${c}`} x={c * 146 - (r % 2) * 73 + 3} y={r * 72 + 3} width={140} height={66} rx={5} fill="#2e3236" opacity={0.75 + random(`dd${r}-${c}`) * 0.25} />
          )))}
          <rect x={-20} y={F} width={1120} height={340} fill="#2a2622" />
          <rect x={X - 16} y={Y - 16} width={Wd + 32} height={Hd + 16} fill="#3a2a1c" stroke={L} strokeWidth={6} />
        </svg>
        {/* outside, through the open door: sky, sea, the dock with his boat */}
        <div style={{ position: "absolute", left: X, top: Y, width: Wd, height: Hd, overflow: "hidden", background: "linear-gradient(180deg,#9fd0ff 0%, #e0f2ff 52%, #3d7fb8 53%, #24609a 80%)" }}>
          <svg width={Wd} height={Hd} style={{ position: "absolute", inset: 0 }}>
            {new Array(8).fill(0).map((_, i) => {
              const y = 560 + i * 34;
              return <path key={i} d={`M0 ${y} Q110 ${y + Math.sin(t * 2 + i) * 8} 220 ${y} T440 ${y}`} stroke="#9fd0f5" strokeWidth={3} fill="none" opacity={0.5} />;
            })}
            <g transform={`translate(300 640) scale(0.7)`}><Boat wave={t * 2} /></g>
            <path d={`M0 ${Hd} L${Wd} ${Hd} L${Wd} ${Hd - 150} L0 ${Hd - 120} Z`} fill="#8a6a44" />
            {[0, 1, 2, 3].map((i) => <line key={i} x1={0} y1={Hd - 120 + i * 36} x2={Wd} y2={Hd - 150 + i * 40} stroke="#6b4f30" strokeWidth={4} />)}
          </svg>
          {inn < 0.35 && <div style={{ position: "absolute", left: 80, top: Hd - mf + 4 }}><Hero width={mw} expression="happy" look={{ x: 1, y: 0 }} colors={MOSS} step={inn > 0 ? Math.sin(inn * 12) * 0.8 : 0} armL={{ shoulder: 8, elbow: 0 }} armR={{ shoulder: 10, elbow: 0 }} /></div>}
        </div>
        {/* the door panel, hinged on the left */}
        <svg width={1080} height={1920} style={{ position: "absolute", inset: 0 }}>
          <g transform={`translate(${X} 0) scale(${1 - 0.88 * op} 1) translate(${-X} 0)`}>
            <rect x={X} y={Y} width={Wd} height={Hd} fill="#5a3a24" stroke={L} strokeWidth={6} />
            {[1, 2, 3, 4].map((i) => <line key={i} x1={X + i * 88} y1={Y} x2={X + i * 88} y2={F} stroke="#4a2e1c" strokeWidth={4} />)}
            <circle cx={X + Wd / 2} cy={Y + 260} r={110} fill="#b08a4a" stroke={L} strokeWidth={6} />
            <circle cx={X + Wd / 2} cy={Y + 260} r={88} fill="#bfe2ff" stroke={L} strokeWidth={4} />
            <rect x={X + Wd / 2 - 6} y={Y + 172} width={12} height={176} fill="#b08a4a" /><rect x={X + Wd / 2 - 88} y={Y + 254} width={176} height={12} fill="#b08a4a" />
            <circle cx={X + Wd - 50} cy={Y + 560} r={14} fill="#c9a650" stroke={L} strokeWidth={4} />
          </g>
        </svg>
        <AbsoluteFill style={{ background: "radial-gradient(circle at 38% 60%, rgba(220,240,255,.35), transparent 55%)", opacity: op }} />
        <AbsoluteFill style={{ background: "radial-gradient(circle at 38% 34%, rgba(190,225,255,.18), transparent 30%)", opacity: 1 - op }} />
        {/* once inside, he stands in front of the doorway, facing the boy */}
        {inn >= 0.35 && (
          <div style={{ position: "absolute", left: mx, top: F - mf + 4 }}>
            <Hero width={mw} expression="happy" look={{ x: 1, y: 0 }} colors={MOSS} step={inn < 1 ? Math.sin(inn * 12) * 0.8 : 0}
              armL={{ shoulder: 8, elbow: 0 }} armR={{ shoulder: t > happyT - 0.2 && t < happyT + 1.2 ? 60 : 10, elbow: t > happyT - 0.2 && t < happyT + 1.2 ? -40 : 0 }} />
          </div>
        )}
        <div style={{ position: "absolute", left: 720, top: F - ((904 + 90) * 300) / 400, filter: `brightness(${0.75 + 0.25 * op})` }}>
          <Hero width={300} expression={t > happyT ? "happy" : op > 0.5 ? "neutral" : "worried"} look={{ x: -1, y: 0 }} sweat={op > 0.5 ? 0 : 0.4} armL={{ shoulder: 8, elbow: 0 }} armR={{ shoulder: 10, elbow: 0 }} />
        </div>
      </AbsoluteFill>
      <Vignette s={0.7} />
    </AbsoluteFill>
  );
};

// ── outside the tower door in the morning: he and the boatman walk out; he stops at Ahmad's cap on the ground and looks at it
const ShotDoorway: React.FC<{ from: number; to: number }> = ({ from, to }) => {
  const { t } = useT();
  const wb = E(t, from + 0.3, from + 1.9), wm = E(t, from + 0.1, from + 2.0);
  const hs = 300, hf = ((904 + 90) * hs) / 400, F = 1650;
  const bx = interpolate(wb, [0, 1], [390, 470]), mx = interpolate(wm, [0, 1], [400, 760]);
  const looking = t > from + 1.9;
  return (
    <AbsoluteFill style={{ background: "#d9d2c4", overflow: "hidden" }}>
      <AbsoluteFill style={{ transform: `scale(${interpolate(t, [from, to], [1, 1.08], ease)})`, transformOrigin: "55% 80%" }}>
        <svg width={1080} height={1920} style={{ position: "absolute", inset: 0 }}>
          <rect width={1080} height={1920} fill="#e9e4d8" />
          <rect y={0} width={1080} height={300} fill="#2f5d62" />
          {new Array(20).fill(0).map((_, i) => <line key={i} x1={0} y1={340 + i * 70} x2={1080} y2={340 + i * 70} stroke="#cfc8b8" strokeWidth={2} />)}
          <path d="M250 1650 L250 760 Q250 640 460 640 Q670 640 670 760 L670 1650 Z" fill="#1a1410" stroke={L} strokeWidth={8} />
          <rect x={0} y={1650} width={1080} height={270} fill="#a39c90" />
          <rect x={220} y={1650} width={480} height={30} fill="#8f887c" />
        </svg>
        <AbsoluteFill style={{ background: "linear-gradient(120deg, rgba(255,200,130,.25), transparent 60%)" }} />
        <div style={{ position: "absolute", left: 560, top: 1700 }}><KeeperCap w={170} /></div>
        <div style={{ position: "absolute", left: mx, top: F - hf + 8 }}>
          <Hero width={hs} expression={looking ? "neutral" : "happy"} look={{ x: looking ? -1 : 1, y: looking ? 0.4 : 0 }} colors={MOSS} step={wm > 0 && wm < 1 ? Math.sin(wm * Math.PI * 6) * 0.9 : 0} armL={{ shoulder: 8, elbow: 0 }} armR={{ shoulder: 8, elbow: 0 }} />
        </div>
        <div style={{ position: "absolute", left: bx, top: F - hf + 40 }}>
          <Hero width={hs} expression={looking ? "worried" : "neutral"} look={{ x: looking ? 0.6 : 1, y: looking ? 1 : 0 }} step={wb > 0 && wb < 1 ? Math.sin(wb * Math.PI * 4) * 0.9 : 0} armL={{ shoulder: 8, elbow: 0 }} armR={{ shoulder: 8, elbow: 0 }} />
        </div>
      </AbsoluteFill>
      <Vignette s={0.45} />
    </AbsoluteFill>
  );
};

// ── close: Ahmad's cap on the stones — «کلاه احمد»
const ShotCap: React.FC<{ from: number; to: number }> = ({ from, to }) => {
  const { t } = useT();
  const sc = interpolate(t, [from, to], [1, 1.14], ease);
  const lab = E(t, from + 0.5, from + 1.0);
  return (
    <AbsoluteFill style={{ background: "#9a9286", overflow: "hidden" }}>
      <AbsoluteFill style={{ transform: `scale(${sc})`, transformOrigin: "50% 62%" }}>
        <svg width={1080} height={1920} style={{ position: "absolute", inset: 0 }}>
          <rect width={1080} height={700} fill="#1a1410" />
          <rect y={700} width={1080} height={1220} fill="#a39c90" />
          {new Array(10).fill(0).map((_, r) => new Array(6).fill(0).map((__, c) => (
            <rect key={`${r}-${c}`} x={c * 200 - (r % 2) * 100 + 4} y={720 + r * 130} width={192} height={122} rx={10} fill="#b2ab9f" opacity={0.6 + random(`cp${r}-${c}`) * 0.4} />
          )))}
        </svg>
        <div style={{ position: "absolute", left: 190, top: 1150 }}><KeeperCap w={700} /></div>
        <AbsoluteFill style={{ background: "linear-gradient(110deg, rgba(255,205,140,.3), transparent 55%)" }} />
      </AbsoluteFill>
      <div style={{ position: "absolute", left: 0, right: 0, top: 820, textAlign: "center", fontFamily: FONT_NUM, fontSize: 76, color: "#ffd23f", direction: "rtl", opacity: lab,
        transform: `translateY(${(1 - lab) * 20}px)`, textShadow: "0 4px 0 rgba(0,0,0,.55), 0 0 26px rgba(0,0,0,.8)" }}>کلاه احمد</div>
      <Vignette s={0.5} />
    </AbsoluteFill>
  );
};

// ── the last shot: the boatman's boat carries the two of them away from the lighthouse
const ShotLeave: React.FC<{ from: number; to: number }> = ({ from, to }) => {
  const { t } = useT();
  const k = interpolate(t, [from - 0.2, to + 1.5], [0, 1], { ...clamp, easing: Easing.in(Easing.quad) });
  const bx = interpolate(k, [0, 1], [560, 150]), by = interpolate(k, [0, 1], [1480, 1160]), bs = interpolate(k, [0, 1], [1.5, 0.35]);
  return (
    <AbsoluteFill style={{ background: "#9fd0ff", overflow: "hidden" }}>
      <AbsoluteFill style={{ height: 1104, background: "linear-gradient(180deg, #7fb8ea 0%, #cfe8ff 60%, #ffe2b8 100%)" }} />
      <svg width={1080} height={1104} style={{ position: "absolute", left: 0, top: 0 }}>
        <circle cx={260} cy={760} r={200} fill="#fff1c8" opacity={0.4} style={{ filter: "blur(30px)" }} />
        <circle cx={260} cy={760} r={80} fill="#fff6d8" />
        {[0, 1, 2].map((i) => {
          const x = ((t * 35 + i * 330) % 1200) - 80;
          return <path key={i} d={`M${x} ${300 + i * 70} q14 -14 28 0 q14 -14 28 0`} stroke="#34404c" strokeWidth={5} fill="none" />;
        })}
      </svg>
      <AbsoluteFill style={{ top: 1100, background: "linear-gradient(180deg,#4a90c8,#1f5a90)" }} />
      <svg width={1080} height={1920} style={{ position: "absolute", inset: 0 }}>
        {new Array(18).fill(0).map((_, i) => {
          const y = 1100 + Math.pow(i / 18, 1.6) * 820;
          return <path key={i} d={`M0 ${y} Q270 ${y + Math.sin(t * 2 + i) * (4 + i)} 540 ${y} T1080 ${y}`} stroke="#9fd0f5" strokeWidth={2 + i * 0.15} fill="none" opacity={0.45} />;
        })}
        <g transform="translate(820 1140) scale(0.9)"><Lighthouse glow={0} /></g>
        <DockPlanks pts={[[700, 1920], [1080, 1920], [900, 1230], [850, 1230]]} n={20} />
        <path d={`M${bx + 150 * bs} ${by + 26 * bs} q${120 * bs} ${14 * bs} ${300 * bs} ${4 * bs}`} stroke="#e8f4ff" strokeWidth={6 * bs} fill="none" opacity={0.7} />
        <g transform={`translate(${bx} ${by}) scale(${bs})`}>
          <Boat wave={t * 2} />
          {/* the boy, on deck next to the boatman */}
          <g transform={`rotate(${Math.sin(t * 2) * 3})`}>
            <rect x={-104} y={-34} width={18} height={26} rx={4} fill="#66733A" stroke={L} strokeWidth={3} />
            <circle cx={-95} cy={-46} r={11} fill="#C68A5C" stroke={L} strokeWidth={3} />
            <path d="M-107 -54 L-83 -54 L-86 -62 L-104 -62 Z" fill="#222226" stroke={L} strokeWidth={2.5} />
          </g>
        </g>
      </svg>
      <Vignette s={0.45} />
    </AbsoluteFill>
  );
};

// ── end card
const EndCard: React.FC<{ from: number }> = ({ from }) => {
  const { t } = useT();
  const a = E(t, from + 0.2, from + 0.9), b = E(t, from + 0.9, from + 1.4), c = E(t, from + 1.8, from + 2.3), d = E(t, from + 2.4, from + 2.9);
  const pulse = 1 + 0.03 * Math.sin(t * 5);
  return (
    <AbsoluteFill>
      <AbsoluteFill style={{ filter: "blur(12px) brightness(.35)" }}><ShotLeave from={from - 6} to={from - 5} /></AbsoluteFill>
      <div style={{ position: "absolute", left: 0, right: 0, top: 660, textAlign: "center", direction: "rtl" }}>
        <div style={{ fontFamily: FONT_NUM, fontSize: 84, color: "#f4ead5", opacity: a, transform: `translateY(${(1 - a) * 30}px)`, textShadow: "0 6px 24px rgba(0,0,0,.6)" }}>هفت شب</div>
        <div style={{ fontFamily: FONT_TEXT, fontSize: 48, color: "#f4ead5", opacity: a, marginTop: 6 }}>در فانوس دریایی</div>
        <div style={{ fontFamily: FONT_NUM, fontSize: 120, color: "#e8473a", opacity: b, transform: `scale(${0.8 + 0.2 * b})`, marginTop: 30, textShadow: "0 0 30px rgba(232,71,58,.45)" }}>پایان</div>
      </div>
      <div style={{ position: "absolute", left: 0, right: 0, top: 1180, display: "flex", justifyContent: "center", opacity: c, transform: `scale(${(0.85 + 0.15 * c) * pulse})` }}>
        <div style={{ padding: "18px 48px", borderRadius: 40, background: "#ffc928", color: "#1a1406", fontFamily: FONT_NUM, fontSize: 40, direction: "rtl", boxShadow: "0 10px 30px rgba(255,201,40,.35)" }}>فالو کن برای داستان بعدی</div>
      </div>
      <div style={{ position: "absolute", left: 60, right: 60, top: 1310, textAlign: "center", fontFamily: FONT_TEXT, fontSize: 38, color: "#f4ead5", direction: "rtl", opacity: d, textShadow: "0 3px 14px rgba(0,0,0,.8)" }}>
        داستان چطوری بود؟ برام توی کامنت‌ها بنویس
      </div>
    </AbsoluteFill>
  );
};

export const LighthousePart7: React.FC = () => {
  const { t } = useT();
  const { fps } = useVideoConfig();
  const bare = React.useContext(BareCtx);
  const s = (x: number) => Math.round(x * fps);
  // ── cuts
  const c1 = g("drift").t0 - 0.15;                 // → porthole: the green light drifts away
  const c2 = g("day7").t0 - 0.4;                   // → day 7, the radio
  const c3 = g("cans").t0 - 0.15;                  // → the cellar: three cans
  const c4 = cutAfter("cans");                     // → the stairs with a can
  const c5 = g("ninety").t0 - 0.45;                // → feet on 99
  const c6 = g("dusk").t0 - 0.9;                   // → dusk outside
  const onT = at("روشنه.") - 0.1;
  const c7 = g("gen").t0 - 0.3;                     // → time-lapse in the lamp room: "the generator is broken…"
  const c8 = g("four50").t0 - 0.15;                // → 4:50
  const c9 = cutAfter("find");                     // → the desk
  const c10 = g("logs").t0 - 0.15;                 // → the bookcase
  const grab = g("logs").t1 + 0.9;
  const c11 = g("pages").t0 - 0.15;                // → tearing pages
  const c12 = g("pages").t1 + 0.15;                // → feeding the fire
  const c13 = g("lastpage").t0 - 0.15;             // → the last page
  const c14 = g("lastpage").t1 + 2.1;              // → 5:56, he drops it in
  const outT = at("خاموش") - 0.05;
  const c15 = g("out").t1 + 0.6;                   // → outside: they rise from the sea
  const c16 = g("coming").t1 + 1.2;                // → close on the tower
  const c17 = g("doorback").t0 - 0.15;             // → INSERT: the door comes back
  const doorT = at("ظاهر") - 0.3;
  const openT = g("doorback").t1 + 1.1;            // a second of footsteps, then he opens it
  const c18 = g("noescape").t0 - 0.15;             // → caught between them
  const c19 = g("first").t0 - 0.15;                // → first light, outside (the sun comes up)
  const sx = g("first").t1 + 1.2;                  // → back inside, in the sunlight: the old man vanishes, the creature burns
  const sunT = sx;
  const bk = sx + 3.0;                             // → outside: the ones on the tower burn and fall into the sea
  const c20 = bk + 5.0;                            // → day 8, the porthole: the boatman's boat
  const honkT = c20 + 0.9;
  const c21 = g("moss").t0 - 1.6;                  // → the door opens: the boatman comes in
  const openD = c21 + 0.35;
  const c22 = g("moss").t1 + 0.9;                  // → they walk out together; the cap
  const c23 = c22 + 3.6;                           // → close on the cap: «کلاه احمد»
  const c24 = c23 + 3.0;                           // → the boat takes them away
  const END = c24 + 4.6;                           // → end card
  // time-lapse steps
  const D = (c8 - c7) / 4;
  const li = Math.max(0, Math.min(3, Math.floor((t - c7) / D)));
  const ls = c7 + li * D;
  const lArm = E(t, ls + 0.15, ls + 0.45) - E(t, ls + 0.95, ls + 1.2);
  // feeding the pages
  const FP = 1.8, fph = Math.max(0, (t - c12 - 0.2) % FP) / FP;
  const fArm = interpolate(fph, [0, 0.25, 0.6, 0.85], [0, 1, 1, 0], clamp);
  const fDrop = t < c12 + 0.2 ? -1 : interpolate(fph, [0.4, 0.62], [0, 1], clamp);
  const fFlare = interpolate(fph, [0.6, 0.7, 0.95], [0, 1, 0], clamp);
  // the last page, the light dies
  const lpArm = E(t, c14 + 0.2, c14 + 0.6) - E(t, c14 + 1.4, c14 + 1.8);
  const lpDrop = interpolate(t, [c14 + 0.9, c14 + 1.25], [0, 1], clamp);
  const sputter = t > outT - 0.8 && t < outT ? 0.6 + 0.4 * Math.abs(Math.sin(t * 37)) : 1;
  const lampLast = t >= outT ? 0 : interpolate(t, [c14, g("out").t0, outT - 0.3, outT], [0.7, 0.6, 0.4, 0.2], clamp) * sputter;
  const flameLast = t >= outT ? 0 : interpolate(t, [c14 + 1.25, c14 + 1.6, g("out").t0, outT], [0.6, 1.2, 0.5, 0.1], clamp) * sputter;
  // insert: the old man
  const omX = interpolate(t, [openT + 0.4, c18], [805, 650], clamp);
  const omStep = t > openT + 0.4 && t < c18 ? Math.sin((t - openT) * 6) : 0;
  const omO = interpolate(t, [openT + 0.15, openT + 0.6], [0, 1], clamp);
  // split: old man / boy / creature
  const sunK = t >= sx - 0.5 ? 1 : 0;
  const vanish = interpolate(t, [sunT + 0.35, sunT + 0.95], [0, 1], clamp);    // first the old man fades away
  const crFire = interpolate(t, [sunT + 1.3, sunT + 1.55], [0, 1], clamp);    // then the creature catches fire
  const crFt = Math.max(0, t - sunT - 2.0);                                   // and falls out
  // ── HUD
  const lapse = ["8:40", "1:20", "4:02", "4:32"], lapseAm = ["ب.ظ", "ق.ظ", "ق.ظ", "ق.ظ"], oil = ["نفت: ۳ گالن", "نفت: ۲ گالن", "نفت: آخرین گالن", "نفت: آخرین گالن"];
  const feedMin = Math.min(50, 10 + Math.floor(((t - c12) / (c13 - c12)) * 41));
  type H = { label: string; time: string; ampm: string; light: string; on: boolean; chip?: string; chipRed?: boolean } | null;
  const hud: H = t < c2 ? { label: "شب ۶ از ۷", time: "2:32", ampm: "ق.ظ", light: "فانوس: روشن", on: true }
    : t < c3 ? { label: "روز ۷", time: "12:00", ampm: "ظ", light: "فانوس: خاموش (روز)", on: false }
    : t < c4 ? { label: "روز ۷", time: "12:05", ampm: "ظ", light: "فانوس: خاموش (روز)", on: false }
    : t < c6 ? null
    : t < c7 ? { label: "شب ۷ از ۷", time: "6:10", ampm: "ب.ظ", light: t > onT ? "فانوس: روشن" : "فانوس: خاموش", on: t > onT }
    : t < c8 ? { label: "شب ۷ از ۷", time: lapse[li], ampm: lapseAm[li], light: "فانوس: روشن", on: true, chip: oil[li] }
    : t < c9 ? { label: "شب ۷ از ۷", time: "4:50", ampm: "ق.ظ", light: "فانوس: روشن", on: true, chip: t > at("خالی") ? "نفت: خالی" : "نفت: آخرین گالن", chipRed: t > at("خالی") }
    : t < c12 ? null
    : t < c13 ? { label: "شب ۷ از ۷", time: `5:${feedMin}`, ampm: "ق.ظ", light: "فانوس: روشن", on: true, chip: "سوخت: دفترها", chipRed: true }
    : t < c14 ? null
    : t < c15 ? { label: "شب ۷ از ۷", time: "5:56", ampm: "ق.ظ", light: t > outT ? "فانوس: خاموش" : "فانوس: روشن", on: t <= outT, chip: t > outT ? "سوخت: تموم شد" : "سوخت: دفترها", chipRed: true }
    : t < c16 ? { label: "شب ۷ از ۷", time: "5:57", ampm: "ق.ظ", light: "فانوس: خاموش", on: false }
    : t < c17 ? { label: "شب ۷ از ۷", time: "5:58", ampm: "ق.ظ", light: "فانوس: خاموش", on: false }
    : t < c19 ? { label: "شب ۷ از ۷", time: "5:59", ampm: "ق.ظ", light: "فانوس: خاموش", on: false }
    : t < c20 ? { label: "شب ۷ از ۷", time: "6:00", ampm: "ق.ظ", light: "فانوس: خاموش (روز)", on: false }
    : t < END ? { label: "روز ۸", time: "7:00", ampm: "ق.ظ", light: "فانوس: خاموش (روز)", on: false }
    : null;
  const lit7 = t >= sx - 0.5;
  const split = (
    <LampRoom7 zoom={lit7 ? [sx, bk, 1.05, 1.1] : [c18, c19, 1.0, 1.05]} origin="50% 60%" door={1} open={1} keeper={false}>
      <div style={{ position: "absolute", left: 425, top: FLR - HFEET, filter: `brightness(${0.6 + 0.5 * sunK})` }}>
        <Hero width={HW} expression="shocked" look={{ x: lit7 ? (t < sunT + 1.2 ? 1 : -1) : Math.sign(Math.sin((t - c18) * 3.4) + 0.01), y: 0 }} sweat={1 - sunK} armL={{ shoulder: 25, elbow: -30 }} armR={{ shoulder: 25, elbow: -30 }} />
      </div>
      {vanish < 1 && (
        <div style={{ position: "absolute", left: interpolate(t, [c18, c19], [760, 690], clamp), top: FLR - 528, opacity: 1 - vanish, filter: `brightness(${0.85 + 1.5 * vanish}) saturate(.7) blur(${vanish * 10}px)` }}>
          <OldMan w={220} step={t < c19 ? Math.sin((t - c18) * 5) : 0} />
        </div>
      )}
      {(() => {
        const h = 520, x = interpolate(t, [c18, c19], [-300, 50], clamp) - 300 * crFt, y = FLR - h * 0.96 + 0.5 * 2600 * crFt * crFt;
        return crFt < 1 ? (
          <div style={{ position: "absolute", left: x, top: y, transform: `rotate(${-120 * crFt}deg)`, transformOrigin: "50% 40%" }}>
            <div style={{ filter: `brightness(${0.5 + 2 * crFire}) drop-shadow(0 0 12px rgba(150,170,255,.45))` }}><Climber h={h} p={t < c19 ? (t - c18) * 1.4 : 0.25 + 0.05 * Math.sin(t * 9)} eyes={0.95 * (1 - crFire)} /></div>
            <div style={{ position: "absolute", left: -60, top: -80, width: 480, height: 600 }}><Flames w={420} h={600} k={crFire} seed="cr" /></div>
          </div>
        ) : null;
      })()}
      <AbsoluteFill style={{ background: "linear-gradient(90deg, rgba(255,170,80,.8) 0%, rgba(255,190,110,.4) 45%, rgba(255,200,130,.1) 85%)", opacity: sunK }} />
    </LampRoom7>
  );
  const tag = GROUPS.find((x) => x.sp !== "n" && t >= x.t0 - 0.1 && t < x.t1 + 0.4);
  const honkCap = t >= honkT && t < honkT + 2.4;
  return (
    <AbsoluteFill style={{ background: "black" }}>
      {/* 1 · you chose to stay → the green light drifted away → day 7, the radio: no answer */}
      <Shot from={-1} to={c1}><ShotDoorPort from={0} to={c1} /></Shot>
      <Shot from={c1} to={c2}><ShotPortDrift from={c1} to={c2} /></Shot>
      <Shot from={c2} to={c3}><ShotRadio level={0} on={1} /></Shot>
      {/* 2 · three cans left → up the stairs with one → 99 */}
      <Shot from={c3} to={c4}><ShotCans from={c3} to={c4} /></Shot>
      <Shot from={c4} to={c5}><ShotClimb t0={c4 + 0.05} t1={c5 - 0.1} c0={91} c1={98} can /></Shot>
      <Shot from={c5} to={c6}><ShotFeet from={c5} n={99} /></Shot>
      {/* 3 · dusk, the light comes on → the night passes, can by can */}
      <Shot from={c6} to={c7}><ShotDuskLight from={c6} onT={onT} /></Shot>
      <Shot from={c7} to={c8}>
        <LampRoom7 zoom={[c7, c8, 1, 1.04]} origin="45% 60%" on={1} flame={0.6} hold="can" arm={lArm} tilt={lArm} stream cans={[2, 1, 0, 0][li]} />
        <AbsoluteFill style={{ background: "#fff", opacity: Math.max(0, ...[1, 2, 3].map((q) => interpolate(t, [c7 + q * D - 0.04, c7 + q * D, c7 + q * D + 0.12], [0, 0.18, 0], clamp))) }} />
      </Shot>
      {/* 4 · 4:50 — the last can is empty, the light weakens */}
      <Shot from={c8} to={c9}>
        <LampRoom7 zoom={[c8, c9, 1.2, 1.32]} origin="40% 62%" on={interpolate(t, [at("خالی") - 0.6, c9], [1, 0.45], clamp) * (0.92 + 0.08 * Math.sin(t * 23))} flame={0.5}
          hold="can" arm={E(t, at("خالی") - 0.9, at("خالی") - 0.5) - E(t, g("find").t0 - 0.5, g("find").t0 - 0.1)} tilt={(E(t, at("خالی") - 0.9, at("خالی") - 0.5) - E(t, g("find").t0 - 0.5, g("find").t0 - 0.1)) * (0.9 + 0.1 * Math.sin(t * 30))}
          expr="worried" sweat={0.8} look={t > g("find").t0 ? { x: Math.sin((t - g("find").t0) * 2.6) > 0 ? 1 : -1, y: -0.1 } : undefined} />
      </Shot>
      {/* 5 · Ahmad's logbooks — thirty years → page by page, into the fire */}
      <Shot from={c9} to={c10}><Room expr="worried" noteOn={false} push={[c9, c10, 1, 1.06]} look={{ x: 1, y: 0 }} sweat={0.6} dim={0.15} /></Shot>
      <Shot from={c10} to={c11}><ShotBooks from={c10} to={c11} grab={grab} /></Shot>
      <Shot from={c11} to={c12}><ShotTear from={c11} tears={[at("صفحه") + 0.1, at("انداختیشون") - 0.1, at("آتیش.") + 0.2]} /></Shot>
      <Shot from={c12} to={c13}>
        <LampRoom7 zoom={[c12, c13, 1.15, 1.25]} origin="40% 62%" on={0.75 + 0.1 * Math.sin(t * 9) + 0.1 * fFlare} flame={0.55 + 0.6 * fFlare} hold="page" arm={fArm} pageDrop={fDrop} />
      </Shot>
      {/* 6 · the last page → 5:56 he drops it in → and then… the light went out */}
      <Shot from={c13} to={c14}><ShotLastPage from={c13} to={c14} /></Shot>
      <Shot from={c14} to={c15}>
        <LampRoom7 zoom={[c14, c15, 1.0, 1.08]} origin="45% 60%" on={lampLast} flame={flameLast} hold="page" arm={lpArm} pageDrop={lpDrop} expr={t > outT ? "shocked" : "worried"} look={t > outT ? { x: 1, y: -0.3 } : undefined} />
      </Shot>
      {/* 7 · 5:57 they were coming — out of the sea, up the tower */}
      <Shot from={c15} to={c16}><ShotCreatures from={c15} to={c16} /></Shot>
      <Shot from={c16} to={c17}><ShotTowerMany from={c16} to={c17} /></Shot>
      {/* 8 · INSERT: the door is back, footsteps — the old man opens it and walks to the boy */}
      <Shot from={c17} to={c18}>
        <LampRoom7 zoom={[c17, c18, 1.0, 1.12]} origin="64% 58%" door={interpolate(t, [doorT, doorT + 0.8], [0, 1], clamp)} open={E(t, openT, openT + 0.7)}
          expr={t > doorT ? "shocked" : "worried"} look={{ x: 1, y: -0.1 }} sweat={1}>
          {omO > 0 && (
            <div style={{ position: "absolute", left: omX, top: FLR - 528, opacity: omO, filter: "brightness(.85) saturate(.7) drop-shadow(0 0 18px rgba(255,210,140,.35))" }}><OldMan w={220} step={omStep} /></div>
          )}
        </LampRoom7>
      </Shot>
      {/* 9 · no way out: the old man on one side, a creature on the other, closing in */}
      <Shot from={c18} to={c19}>{split}</Shot>
      {/* 10 · 6:00 first light — the sun comes up over the sea (they're still on the tower) */}
      <Shot from={c19} to={sx}><ShotSunrise from={c19} to={sx} dawn={c19} /></Shot>
      {/* 11 · back to the boy, in the sunlight: the old man vanishes, then the creature catches fire and falls */}
      <Shot from={sx} to={bk}>{split}</Shot>
      {/* 12 · outside: the ones on the tower and the dock burn and fall into the sea */}
      <Shot from={bk} to={c20}><ShotSunrise from={bk} to={c20} dawn={c19 - 3} burn={bk} /></Shot>
      {/* 13 · day 8, 7:00 — the boatman's boat, two honks → the door: the boatman comes in → out together → the cap → the boat leaves */}
      <Shot from={c20} to={c21}><ShotPortBoat from={c20} to={c21} /></Shot>
      <Shot from={c21} to={c22}><ShotDoorDay from={c21} to={c22} openT={openD} happyT={at("دووم")} /></Shot>
      <Shot from={c22} to={c23}><ShotDoorway from={c22} to={c23} /></Shot>
      <Shot from={c23} to={c24}><ShotCap from={c23} to={c24} /></Shot>
      <Shot from={c24} to={END}><ShotLeave from={c24} to={END} /></Shot>
      <Shot from={END} to={999}><EndCard from={END} /></Shot>
      <Grain />
      {!bare && hud && (
        <>
          <NightHud label={hud.label} time={hud.time} ampm={hud.ampm} light={hud.light} lightOn={hud.on} ships={1} lost={1} lostPop={1} />
          {hud.chip && (
            <div style={{ position: "absolute", top: 400, right: 70, padding: "4px 14px", borderRadius: 8, border: `2px solid ${hud.chipRed ? "#ff5a4f" : "#e5b23a"}`, color: hud.chipRed ? "#ff7a6f" : "#ffd27a", fontFamily: FONT_NUM, fontSize: 24, direction: "rtl" }}>● {hud.chip}</div>
          )}
        </>
      )}
      {!bare && tag && <SourceTag text={tag.sp === "o" ? "پیرمرد" : "قایقران"} color={tag.sp === "o" ? "#e9e1d0" : "#5dff9b"} />}
      {!bare && honkCap && (
        <div style={{ position: "absolute", left: 0, right: 0, top: 1450, textAlign: "center", fontFamily: FONT_NUM, fontSize: 50, color: "#e4ecf6", direction: "rtl",
          opacity: interpolate(t, [honkT, honkT + 0.15, honkT + 2.2, honkT + 2.4], [0, 1, 1, 0], clamp), textShadow: "0 4px 0 rgba(0,0,0,.55), 0 0 22px rgba(0,0,0,.85)" }}>( بوق… بوق… )</div>
      )}
      <Captions chunks={CHUNKS} y={1490} />
      {!bare && <Brand until={END} cycle={15} />}

      {!bare && (<>
        <Audio src={staticFile("voice/v09_part7.wav")} />
        <Audio src={staticFile("sfx/p4/drone.wav")} loop volume={(fr) => interpolate(fr / fps, [0, c17, c19, c19 + 2], [0.09, 0.12, 0.16, 0], clamp)} />
        <Audio src={staticFile("sfx/p4/rain.wav")} loop volume={(fr) => interpolate(fr / fps, [c2 - 0.3, c2 + 0.3], [0.08, 0], clamp)} />
        <Audio src={staticFile("sfx/waves.wav")} loop volume={(fr) => {
          const tt = fr / fps;
          const out = (a: number, b: number) => interpolate(tt, [a - 0.2, a + 0.2, b - 0.2, b + 0.2], [0, 1, 1, 0], clamp);
          return 0.12 * out(c6, c7) + 0.16 * out(c15, c17) + 0.16 * out(c19, sx) + 0.16 * out(bk, c20) + 0.1 * out(c20, c21) + 0.12 * out(openD, END + 1);
        }} />
        {/* day 7: the radio is silent */}
        <Sequence from={s(c2 + 0.2)}><Audio src={staticFile("sfx/p4/squelch.wav")} volume={0.35} /></Sequence>
        <Sequence from={s(c2 + 0.3)} durationInFrames={s(c3 - c2 - 0.3)}><Audio src={staticFile("sfx/p4/static.wav")} volume={0.06} loop /></Sequence>
        <Sequence from={s(c3 + 0.4)}><Audio src={staticFile("sfx/p5/can.wav")} volume={0.25} /></Sequence>
        {/* stairs */}
        {new Array(6).fill(0).map((_, i) => <Sequence key={`st${i}`} from={s(c4 + 0.05 + (i + 0.5) * ((c5 - c4 - 0.15) / 6))}><Audio src={staticFile("sfx/p4/step.wav")} volume={0.3} /></Sequence>)}
        <Sequence from={s(c5 + 0.5)}><Audio src={staticFile("sfx/p4/step.wav")} volume={0.35} /></Sequence>
        {/* the light comes on, the night passes */}
        <Sequence from={s(onT)}><Audio src={staticFile("sfx/p5/ignite.wav")} volume={0.45} /></Sequence>
        {[0, 1, 2, 3].map((q) => (
          <React.Fragment key={`tl${q}`}>
            <Sequence from={s(c7 + q * D)}><Audio src={staticFile("sfx/p6/tick.wav")} volume={0.25} /></Sequence>
            <Sequence from={s(c7 + q * D + 0.45)}><Audio src={staticFile("sfx/p6/pour.wav")} volume={0.25} /></Sequence>
          </React.Fragment>
        ))}
        <Sequence from={s(at("خالی") - 0.5)}><Audio src={staticFile("sfx/p5/can.wav")} volume={0.3} /></Sequence>
        {/* the books, tearing, feeding the fire */}
        <Sequence from={s(grab + 0.1)}><Audio src={staticFile("sfx/p5/page.wav")} volume={0.4} /></Sequence>
        {[at("صفحه") + 0.1, at("انداختیشون") - 0.1, at("آتیش.") + 0.2].map((x, i) => <Sequence key={`tr${i}`} from={s(x)}><Audio src={staticFile("sfx/p7/tear.wav")} volume={0.45} /></Sequence>)}
        <Sequence from={s(c12)} durationInFrames={s(outT - c12)}><Audio src={staticFile("sfx/p7/sizzle.wav")} loop volume={0.1} /></Sequence>
        {[0, 1, 2, 3].map((q) => <Sequence key={`fd${q}`} from={s(c12 + 0.2 + q * FP + 0.62 * FP)}><Audio src={staticFile("sfx/p6/flare.wav")} volume={0.3} /></Sequence>)}
        <Sequence from={s(c13)}><Audio src={staticFile("sfx/p5/page.wav")} volume={0.35} /></Sequence>
        <Sequence from={s(c14 + 1.25)}><Audio src={staticFile("sfx/p6/flare.wav")} volume={0.35} /></Sequence>
        <Sequence from={s(outT - 0.9)}><Audio src={staticFile("sfx/p7/lampout.wav")} volume={0.5} /></Sequence>
        <Sequence from={s(outT)}><Audio src={staticFile("sfx/p4/impact.wav")} volume={0.25} /></Sequence>
        {/* they come */}
        <Sequence from={s(c15 + 0.2)}><Audio src={staticFile("sfx/p7/splash.wav")} volume={0.18} /></Sequence>
        <Sequence from={s(c15 + 1.3)}><Audio src={staticFile("sfx/p7/splash.wav")} volume={0.14} /></Sequence>
        <Sequence from={s(c15 + 0.8)}><Audio src={staticFile("sfx/p7/skitter.wav")} volume={0.35} /></Sequence>
        <Sequence from={s(c16)}><Audio src={staticFile("sfx/p4/climb.wav")} volume={0.4} /></Sequence>
        {/* the door comes back; footsteps coming closer behind it (a second of them, no door sound) — then he walks out */}
        <Sequence from={s(doorT)}><Audio src={staticFile("sfx/p6/vanish.wav")} volume={0.35} /></Sequence>
        {[0, 1, 2, 3, 4].map((i) => <Sequence key={`bt${i}`} from={s(at("صدای") + 0.2 + i * 0.45)}><Audio src={staticFile("sfx/p7/boot.wav")} volume={0.2 + i * 0.07} /></Sequence>)}
        {[0, 1, 2, 3, 4, 5].map((i) => <Sequence key={`ob${i}`} from={s(openT + 0.6 + i * 0.55)}><Audio src={staticFile("sfx/p7/boot.wav")} volume={0.25} /></Sequence>)}
        <Sequence from={s(c18)}><Audio src={staticFile("sfx/p7/skitter.wav")} volume={0.3} /></Sequence>
        <Sequence from={s(c18 + 0.2)}><Audio src={staticFile("sfx/p4/riser.wav")} volume={0.25} /></Sequence>
        {/* first light → the old man fades, the creature burns */}
        <Sequence from={s(c19)}><Audio src={staticFile("sfx/p6/flare.wav")} volume={0.4} /></Sequence>
        <Sequence from={s(sunT + 0.3)}><Audio src={staticFile("sfx/p6/vanish.wav")} volume={0.45} /></Sequence>
        <Sequence from={s(sunT + 1.3)}><Audio src={staticFile("sfx/p7/burst.wav")} volume={0.5} /></Sequence>
        <Sequence from={s(sunT + 1.4)} durationInFrames={s(c20 - sunT - 1.4)}><Audio src={staticFile("sfx/p7/sizzle.wav")} loop volume={0.18} /></Sequence>
        {BURN.map((b, i) => <Sequence key={`bu${i}`} from={s(bk + b.ig)}><Audio src={staticFile("sfx/p7/burst.wav")} volume={0.3} /></Sequence>)}
        <Sequence from={s(c20 - 2.0)}><Audio src={staticFile("sfx/p7/gulls.wav")} volume={0.18} /></Sequence>
        {/* day 8 — the boat honks; the door opens without a sound; they leave */}
        <Sequence from={s(honkT)}><Audio src={staticFile("sfx/p6/honk.wav")} volume={0.6} /></Sequence>
        {[0, 1, 2].map((i) => <Sequence key={`mi${i}`} from={s(openD + 0.6 + i * 0.4)}><Audio src={staticFile("sfx/p4/step.wav")} volume={0.25} /></Sequence>)}
        <Sequence from={s(openD + 0.9)}><Audio src={staticFile("sfx/p7/gulls.wav")} volume={0.15} /></Sequence>
        {[0, 1, 2, 3].map((i) => <Sequence key={`wo${i}`} from={s(c22 + 0.3 + i * 0.4)}><Audio src={staticFile("sfx/p4/step.wav")} volume={0.3} /></Sequence>)}
        <Sequence from={s(c24 + 0.5)}><Audio src={staticFile("sfx/p7/gulls.wav")} volume={0.18} /></Sequence>
        <Sequence from={s(END)}><Audio src={staticFile("sfx/p4/impact.wav")} volume={0.3} /></Sequence>
      </>)}
    </AbsoluteFill>
  );
};
