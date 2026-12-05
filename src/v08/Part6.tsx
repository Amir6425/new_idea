import React from "react";
import { AbsoluteFill, Audio, Easing, interpolate, random, Sequence, spring, staticFile, useVideoConfig } from "remotion";
import { FONT_NUM, FONT_TEXT } from "../fonts";
import { Hero } from "../characters/Hero";
import { BareCtx, Captions, clamp, Grain, useT, Vignette, Word } from "../v02/ui";
import { Beam, Boat, DockPlanks, L, Lighthouse, Rain, Sea, Sky } from "../v03/world";
import { NightHud, SourceTag, StoneWall } from "../v03/interior";
import { Shot, ShotRadio } from "../v04/Part2";
import { JournalPage } from "../v04/objects";
import { Room } from "../v05/Part3";
import { LensNight } from "../v06/Part4";
import { JerryCan } from "../v06/objects";
import { Brand } from "../brand/Watermark";
import timing from "./timing.json";

// v08 · the lighthouse, part 6 — Persian remake of the part-6 reference, shot for shot:
// 2:17 the lamp room (door on the right) → closer: he pours the kerosene → 2:18 the burner catches, the lamp blazes → the door is gone →
// day 6, the radio: the boatman → the keeper's log, day 6 → dusk (outside) → he lights the burner → time passes (6:12 → 1:44) →
// 2:30 at the desk → the porthole: a boat with a green lantern → 2:31 two honks → the storm: the boat at the dock, the boatman shouting →
// the beam sweeps past, the boat isn't there → at the door, green light in its porthole → the radio: last chance → poll.
type W = Word & { sp?: string; red?: boolean; green?: boolean };
type Grp = { name: string; sp: string; t0: number; t1: number };
const RED = new Set(["نکردی.", "غیب", "شد.", "هیچ‌وقت", "نبود."]);
const GREEN = new Set(["فانوس", "سبز", "کشتیِ", "قایقرانه."]);
const groupOf = (t: number) => (timing.groups as Grp[]).find((x) => t >= x.t0 - 0.01 && t <= x.t1 + 0.01)?.name;
const mark = (w: W) => ({ ...w, red: RED.has(w.w), green: GREEN.has(w.w) && ["green", "wren"].includes(groupOf(w.t) ?? "") });
const WORDS = (timing.words as W[]).map(mark);
const CHUNKS = (timing.chunks as W[][]).map((c) => c.map(mark));
const GROUPS = timing.groups as Grp[];
export const P6_TOTAL = timing.total as number;
export const P6_FRAMES = Math.ceil(P6_TOTAL * 30);
const g = (n: string) => GROUPS.find((x) => x.name === n)!;
const at = (w: string, n = 0) => WORDS.filter((x) => x.w === w)[n].t;
const cutAfter = (n: string) => {
  const i = GROUPS.findIndex((x) => x.name === n);
  return Math.min(GROUPS[i].t1 + 0.55, GROUPS[i + 1].t0 - 0.15);
};
export const P6_POLL = g("poll").t0 - 0.15;

// ── the lamp room (as at the end of part 5): lens on the left, the switch on its post «خاموش», the door on the right.
// on: the lamp; flame: the small fire at the burner; door: 0 gone … 1 there; pour: he tips the can into the burner
const HW = 230, HFEET = ((904 + 90) * HW) / 400;
// pour: he tips the can, kerosene runs into the small burner box on the floor; down: he sets the can on the floor;
// match: he holds a lit match out over the box and lets it drop (flame starts in the box)
const BOX = { x: 262, w: 56, h: 38 };
const handAt = (sh: number, el: number, FLR: number) => {
  const r = (d: number) => (d * Math.PI) / 180, k = HW / 400;
  return { x: 360 + (126 - 122 * Math.sin(r(sh)) - 140 * Math.sin(r(sh + el))) * k, y: FLR - HFEET + (314 + 90 + 122 * Math.cos(r(sh)) + 140 * Math.cos(r(sh + el))) * k };
};
const LampRoom: React.FC<{ zoom: [number, number, number, number]; origin: string; on?: number; flame?: number; door?: number; pour?: number; down?: number; match?: number; drop?: number; keeper?: boolean }> =
  ({ zoom, origin, on = 0, flame = 0, door = 1, pour = 0, down = 0, match = 0, drop = 0, keeper = true }) => {
    const { t } = useT();
    const sc = interpolate(t, [zoom[0], zoom[1]], [zoom[2], zoom[3]], { ...clamp, easing: Easing.inOut(Easing.quad) });
    const glow = 0.8 + 0.2 * Math.sin(t * 7) * Math.sin(t * 2.3);
    const sh = Math.sin(t * 1.3) * 10;
    const DX = 790, DW = 250, DY = 680, DH = 720, FLR = DY + DH;
    const fl = flame * (0.85 + 0.15 * Math.sin(t * 31) * Math.sin(t * 13));
    // the door fades out with a little shimmer
    const dOp = door, dBlur = (1 - door) * 6;
    return (
      <AbsoluteFill style={{ background: "#07080d", overflow: "hidden" }}>
        <AbsoluteFill style={{ transform: `scale(${sc})`, transformOrigin: origin }}>
          <div style={{ position: "absolute", left: -330, top: 0, width: 1080, height: 1920 }}><LensNight on={on} /></div>
          <svg width={1080} height={1920} style={{ position: "absolute", inset: 0 }}>
            <rect x={0} y={FLR} width={1080} height={520} fill="#121216" />
            {on > 0 && <rect x={0} y={FLR} width={1080} height={520} fill="#ffcf7a" opacity={0.12 * on} />}
            <defs>
              <linearGradient id="spill6" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#ffcf7a" stopOpacity={0.5 * glow} /><stop offset="1" stopColor="#ffcf7a" stopOpacity={0} /></linearGradient>
              <radialGradient id="fire6"><stop offset="0" stopColor="#ffd27a" stopOpacity={0.9} /><stop offset="0.4" stopColor="#ff8a2a" stopOpacity={0.45} /><stop offset="1" stopColor="#ff6a00" stopOpacity={0} /></radialGradient>
            </defs>
            <g opacity={dOp} style={{ filter: dBlur > 0.2 ? `blur(${dBlur}px)` : undefined }}>
              <path d={`M${DX + 8} ${FLR} L${DX + DW - 8} ${FLR} L${DX + DW + 150} ${FLR + 260} L${DX - 190} ${FLR + 260} Z`} fill="url(#spill6)" />
              {[0, 1].map((i) => {
                const fx = DX + 70 + i * 70 + sh;
                return <path key={i} d={`M${fx} ${FLR} L${fx + 34} ${FLR} L${fx + 34 + 60} ${FLR + 260} L${fx - 44} ${FLR + 260} Z`} fill="#121216" opacity={0.9} />;
              })}
              <rect x={DX} y={DY} width={DW} height={DH} fill="#3a2618" stroke={L} strokeWidth={6} />
              <rect x={DX + 16} y={DY + 16} width={DW - 32} height={DH - 16} fill="#5a3c26" stroke={L} strokeWidth={4} />
              {[0, 1, 2, 3, 4].map((i) => <line key={i} x1={DX + 16 + i * 44} y1={DY + 16} x2={DX + 16 + i * 44} y2={FLR} stroke="#4a301e" strokeWidth={3} />)}
              <circle cx={DX + 40} cy={DY + 380} r={10} fill="#c9a650" stroke={L} strokeWidth={3} />
              <rect x={DX + 8} y={FLR - 6} width={DW - 16} height={8} fill="#ffcf7a" opacity={glow} />
              {[0, 1].map((i) => <rect key={i} x={DX + 70 + i * 70 + sh} y={FLR - 6} width={34} height={8} fill="#121216" />)}
            </g>
            {/* the small burner box on the floor, at the foot of the lens */}
            <rect x={BOX.x} y={FLR - BOX.h} width={BOX.w} height={BOX.h} rx={4} fill="#0c0c10" stroke="#2a2a30" strokeWidth={3} />
            <rect x={BOX.x + 6} y={FLR - BOX.h + 6} width={BOX.w - 12} height={6} fill="#1d1d24" />
            {flame > 0 && (
              <g>
                <circle cx={BOX.x + BOX.w / 2} cy={FLR - BOX.h} r={300 * (0.6 + 0.4 * fl)} fill="url(#fire6)" opacity={fl} />
                {[0, 1, 2].map((i) => {
                  const fx = BOX.x + 12 + i * 16, hgt = (18 + 10 * Math.sin(t * 17 + i * 2)) * fl;
                  return <path key={i} d={`M${fx - 7} ${FLR - BOX.h + 6} L${fx} ${FLR - BOX.h + 4 - hgt} L${fx + 7} ${FLR - BOX.h + 6} Z`} fill={i === 1 ? "#fff1b0" : "#ffb347"} opacity={fl} />;
                })}
              </g>
            )}
            {/* the switch on its post */}
            <line x1={640} y1={1180} x2={640} y2={FLR + 40} stroke="#2a2a2e" strokeWidth={10} />
            <rect x={596} y={1060} width={88} height={124} rx={8} fill="#3a3a40" stroke={L} strokeWidth={5} />
            <g transform="translate(640 1130) rotate(40)"><rect x={-7} y={-66} width={14} height={66} rx={5} fill="#c0392b" stroke={L} strokeWidth={3} /><circle cx={0} cy={-66} r={12} fill="#1d1f22" /></g>
            <text x={640} y={1040} textAnchor="middle" fontFamily={FONT_NUM} fontSize={30} fill="#e9e1d0">خاموش</text>
          </svg>
          {keeper && (() => {
            // arm: hanging with the can → forward and low to pour → back down → out over the box with the match
            const sh = 8 + 30 * pour * (1 - down) + 44 * match, el = -8 * pour * (1 - down) + 6 * match;
            const hd = handAt(sh, el, FLR);
            const tilt = 55 * pour * (1 - down);
            const held = { x: hd.x, y: hd.y }, floor = { x: 352, y: FLR - 70 };
            const cx = held.x + (floor.x - held.x) * down, cy = held.y + (floor.y - held.y) * down;
            const spout = { x: hd.x - 11, y: hd.y + 20 };
            const lit = Math.max(on, 0.4 * flame);
            const emb = { x: hd.x - 4 + (BOX.x + BOX.w / 2 - hd.x + 4) * drop, y: hd.y + 14 + (FLR - BOX.h + 6 - hd.y - 14) * drop * drop };
            return (
              <>
                <div style={{ position: "absolute", left: 360, top: FLR - HFEET, filter: `brightness(${0.55 + 0.45 * lit})` }}>
                  <Hero width={HW} expression={on > 0.5 ? "neutral" : "worried"} look={{ x: pour > 0.05 || match > 0.05 || flame > 0 ? -1 : 1, y: pour > 0.05 || match > 0.05 ? 0.6 : 0 }} sweat={on > 0.5 ? 0.2 : 0.7}
                    armL={{ shoulder: sh, elbow: el }} armR={{ shoulder: 10, elbow: 0 }} />
                </div>
                {/* the can: in his hand (handle at the hand), tipped forward to pour, then set on the floor */}
                <div style={{ position: "absolute", left: cx - 22, top: cy - 10, transformOrigin: "22px 10px", transform: `rotate(${-tilt}deg) scaleX(${pour > 0.02 && down < 0.5 ? -1 : 1})`, filter: `brightness(${0.6 + 0.4 * lit})` }}><JerryCan w={60} /></div>
                <svg width={1080} height={1920} style={{ position: "absolute", inset: 0, overflow: "visible" }}>
                  {/* kerosene running from the spout into the box */}
                  {pour > 0.8 && down < 0.05 && (
                    <path d={`M${spout.x} ${spout.y} Q${spout.x - 26} ${spout.y + 30} ${BOX.x + BOX.w * 0.55} ${FLR - BOX.h + 4}`} stroke="#d9c07a" strokeWidth={5} fill="none" strokeLinecap="round"
                      opacity={0.85} strokeDasharray="14 5" strokeDashoffset={-t * 120} />
                  )}
                  {/* the lit match in his fingers, then the ember falling into the box */}
                  {match > 0.6 && drop < 1 && (
                    <g>
                      <circle cx={emb.x} cy={emb.y} r={16} fill="#ffb347" opacity={0.35} style={{ filter: "blur(4px)" }} />
                      <path d={`M${emb.x} ${emb.y - 9} Q${emb.x + 5} ${emb.y} ${emb.x} ${emb.y + 4} Q${emb.x - 5} ${emb.y} ${emb.x} ${emb.y - 9} Z`} fill="#ffd27a" />
                      {drop < 0.05 && <line x1={hd.x - 2} y1={hd.y + 8} x2={emb.x} y2={emb.y + 2} stroke="#e8d3a0" strokeWidth={3} />}
                    </g>
                  )}
                </svg>
              </>
            );
          })()}
          {on > 0 && <AbsoluteFill style={{ background: "radial-gradient(circle at 20% 43%, rgba(255,220,140,.25), transparent 60%)", opacity: on }} />}
        </AbsoluteFill>
        <Vignette s={0.85 - 0.25 * on} />
      </AbsoluteFill>
    );
  };

// ── outside at dusk: the lighthouse, lamp still off
const ShotDusk: React.FC<{ from: number }> = ({ from }) => {
  const { t } = useT();
  const sc = interpolate(t, [from, from + 2], [1, 1.04], clamp);
  return (
    <AbsoluteFill style={{ background: "#141a33", overflow: "hidden" }}>
      <AbsoluteFill style={{ transform: `scale(${sc})`, transformOrigin: "50% 55%" }}>
        <Sky horizon={1100} moon={[860, 440]} />
        <AbsoluteFill style={{ background: "linear-gradient(180deg, rgba(60,40,90,.35) 0%, rgba(200,110,80,.28) 52%, rgba(0,0,0,0) 58%)" }} />
        <Sea horizon={1100} glitterX={860} />
        <svg width={1080} height={1920} style={{ position: "absolute", inset: 0 }}>
          <g transform="translate(560 1160)"><Lighthouse glow={0} /></g>
          <DockPlanks pts={[[620, 1920], [1060, 1920], [660, 1210], [600, 1210]]} n={22} />
        </svg>
      </AbsoluteFill>
      <Vignette s={0.7} />
    </AbsoluteFill>
  );
};

// ── the lighthouse on a calm night, the light on, time passing (moon moves, beam turns)
const ShotTimeLapse: React.FC<{ from: number; to: number }> = ({ from, to }) => {
  const { t } = useT();
  const k = interpolate(t, [from, to], [0, 1], clamp);
  return (
    <AbsoluteFill style={{ background: "#0a1024", overflow: "hidden" }}>
      <Sky horizon={1100} moon={[interpolate(k, [0, 1], [880, 780]), interpolate(k, [0, 1], [470, 400])]} />
      <Sea horizon={1100} glitterX={interpolate(k, [0, 1], [880, 780])} />
      <Beam x={560} y={500} period={1.3} opacity={0.32} />
      <svg width={1080} height={1920} style={{ position: "absolute", inset: 0 }}>
        <g transform="translate(560 1160)"><Lighthouse /></g>
        <DockPlanks pts={[[620, 1920], [1060, 1920], [660, 1210], [600, 1210]]} n={22} />
      </svg>
      <Vignette s={0.7} />
    </AbsoluteFill>
  );
};

// ── through the porthole: rain, the dark sea, a boat with a green lantern
const ShotPortholeBoat: React.FC<{ from: number; to: number }> = ({ from, to }) => {
  const { t } = useT();
  const bx = interpolate(t, [from - 0.5, to + 0.5], [330, 470]);
  const sc = interpolate(t, [from, to], [1, 1.12], clamp);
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
          {/* the green lantern's reflection on the water */}
          <ellipse cx={bx - 50} cy={520} rx={22} ry={60} fill="#3dff8a" opacity={0.12 + 0.05 * Math.sin(t * 5)} style={{ filter: "blur(6px)" }} />
          <g transform={`translate(${bx} 470) scale(0.75)`}><Boat wave={t * 2.2} /></g>
          <circle cx={bx - 52} cy={380} r={40} fill="#3dff8a" opacity={0.18 + 0.08 * Math.sin(t * 4)} style={{ filter: "blur(10px)" }} />
          {new Array(70).fill(0).map((_, i) => {
            const x = random(`pb${i}`) * 900, y = ((random(`pby${i}`) * 960 + t * (900 + random(`pbs${i}`) * 500)) % 960) - 30;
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

// ── the desk at night; the porthole can glow green (the boat's lantern outside)
const ShotDesk: React.FC<{ from: number; to: number; green?: number; expr?: "neutral" | "worried" | "shocked" }> = ({ from, to, green = 0, expr = "neutral" }) => (
  <AbsoluteFill>
    <Room expr={expr} noteOn={false} push={[from, to, 1, 1.06]} look={green > 0 ? { x: -1, y: -0.6 } : undefined} sweat={green > 0 ? 0.6 : 0} />
    {green > 0 && <AbsoluteFill style={{ background: "radial-gradient(circle at 21% 29%, rgba(61,255,138,.45), rgba(61,255,138,.08) 18%, transparent 34%)", opacity: green, mixBlendMode: "screen" }} />}
  </AbsoluteFill>
);

// ── the storm: the lighthouse, the boat at the dock with the boatman; the beam sweeps across — and the boat is gone
const ShotStormBoat: React.FC<{ from: number; to: number; sweep: [number, number]; flashes: number[] }> = ({ from, to, sweep, flashes }) => {
  const { t } = useT();
  const sc = interpolate(t, [from, to], [1, 1.14], { ...clamp, easing: Easing.inOut(Easing.quad) });
  const sw = interpolate(t, [sweep[0], sweep[1]], [0, 1], clamp);
  const sweeping = t >= sweep[0] && t <= sweep[1] + 0.3;
  const ang = interpolate(sw, [0, 1], [-62, 58]);               // degrees from straight down
  const boatGone = sw >= 0.42;                                   // the beam is right on it
  const bright = sweeping ? Math.max(0, 1 - Math.abs(sw - 0.42) / 0.3) : 0;
  const fl = Math.max(0, ...flashes.map((a) => interpolate(t, [a, a + 0.05, a + 0.18, a + 0.24, a + 0.6], [0, 1, 0.2, 0.7, 0], clamp)));
  const LX = 560, LY = 500;
  const r = (d: number) => (d * Math.PI) / 180;
  const len = 1900, half = 9;
  return (
    <AbsoluteFill style={{ background: "#070b18", overflow: "hidden" }}>
      <AbsoluteFill style={{ transform: `scale(${sc})`, transformOrigin: "50% 62%" }}>
        <Sky horizon={1100} moon={[-300, -300]} />
        <AbsoluteFill style={{ background: "rgba(10,14,30,.45)" }} />
        <Sea horizon={1100} glitterX={-500} />
        {!sweeping && <Beam x={LX} y={LY} period={5} opacity={0.28} />}
        <svg width={1080} height={1920} style={{ position: "absolute", inset: 0 }}>
          <g transform="translate(560 1160)"><Lighthouse /></g>
          <DockPlanks pts={[[620, 1920], [1060, 1920], [660, 1210], [600, 1210]]} n={22} />
          {!boatGone && <g transform={`translate(420 1330) scale(0.95)`}><Boat wave={t * 3} /></g>}
          {!boatGone && <circle cx={420 - 66} cy={1330 - 114} r={36} fill="#3dff8a" opacity={0.2 + 0.08 * Math.sin(t * 4)} style={{ filter: "blur(10px)" }} />}
          {sweeping && (
            <polygon points={`${LX},${LY} ${LX + len * Math.sin(r(ang - half))},${LY + len * Math.cos(r(ang - half))} ${LX + len * Math.sin(r(ang + half))},${LY + len * Math.cos(r(ang + half))}`}
              fill="#fff2c2" opacity={0.42} style={{ filter: "blur(10px)" }} />
          )}
        </svg>
      </AbsoluteFill>
      <Rain n={280} opacity={0.62} angle={18} />
      <AbsoluteFill style={{ background: "#fff6d8", opacity: bright * 0.35 }} />
      <AbsoluteFill style={{ background: "#e6eeff", opacity: fl * 0.5 }} />
      <Vignette s={0.75} />
    </AbsoluteFill>
  );
};

// ── at the tower door at night: green light in its porthole; the keeper on the right, looking at it
export const ShotDoorPort: React.FC<{ from: number; to: number }> = ({ from, to }) => {
  const { t } = useT();
  const sc = interpolate(t, [from, to], [1, 1.08], clamp);
  const gl = 0.75 + 0.25 * Math.sin(t * 3.1);
  return (
    <AbsoluteFill style={{ background: "#0a0e12", overflow: "hidden" }}>
      <AbsoluteFill style={{ transform: `scale(${sc})`, transformOrigin: "50% 55%" }}>
        <svg width={1080} height={1920} style={{ position: "absolute", inset: 0 }}>
          <rect width={1080} height={1920} fill="#141c1c" />
          {new Array(28).fill(0).map((_, r) => new Array(8).fill(0).map((__, c) => (
            <rect key={`${r}-${c}`} x={c * 146 - (r % 2) * 73 + 3} y={r * 72 + 3} width={140} height={66} rx={5} fill="#1c2626" opacity={0.75 + random(`dp${r}-${c}`) * 0.25} />
          )))}
          <path d="M160 1600 L160 700 Q160 520 410 520 Q660 520 660 700 L660 1600 Z" fill="#3e4a2e" stroke={L} strokeWidth={8} />
          {[250, 340, 430, 520, 610].map((x) => <line key={x} x1={x} y1={560} x2={x} y2={1600} stroke="#2e3822" strokeWidth={5} />)}
          {[760, 1380].map((y) => <g key={y}><rect x={164} y={y} width={492} height={30} fill="#2a2e30" />{[200, 290, 380, 470, 560, 630].map((x) => <circle key={x} cx={x} cy={y + 15} r={6} fill="#55595e" />)}</g>)}
          <circle cx={410} cy={980} r={150} fill="#2e3622" stroke={L} strokeWidth={6} />
          <circle cx={410} cy={980} r={128} fill="#06120c" stroke={L} strokeWidth={5} />
          <clipPath id="dpp"><circle cx={410} cy={980} r={124} /></clipPath>
          <g clipPath="url(#dpp)">
            <rect x={280} y={850} width={260} height={260} fill="#0a1a14" />
            <circle cx={440} cy={1000} r={70} fill="#3dff8a" opacity={0.25 * gl} style={{ filter: "blur(18px)" }} />
            <circle cx={440} cy={1000} r={9} fill="#9dffc4" opacity={gl} />
            {new Array(18).fill(0).map((_, i) => {
              const x = 290 + random(`dr${i}`) * 240, y = 850 + ((random(`dry${i}`) * 300 + t * 600) % 300);
              return <line key={i} x1={x} y1={y} x2={x - 4} y2={y + 26} stroke="#9fb7b0" strokeWidth={2} opacity={0.35} />;
            })}
          </g>
          <rect x={396} y={852} width={28} height={256} fill="#2a2e30" />
          <rect x={282} y={966} width={256} height={28} fill="#2a2e30" />
          <circle cx={410} cy={980} r={140} fill="none" stroke="#6b7a4a" strokeWidth={14} />
          <rect x={580} y={1120} width={30} height={70} rx={8} fill="#2a2e30" />
          <rect x={-20} y={1600} width={1120} height={340} fill="#1a1d1e" />
        </svg>
        {/* green light from the porthole spilling into the room */}
        <AbsoluteFill style={{ background: "radial-gradient(circle at 38% 51%, rgba(61,255,138,.28), rgba(61,255,138,.06) 22%, transparent 40%)", opacity: gl, mixBlendMode: "screen" }} />
        <div style={{ position: "absolute", left: 720, top: 1600 - ((904 + 90) * 300) / 400, filter: "brightness(.75)" }}>
          <Hero width={300} expression="worried" look={{ x: -1, y: -0.1 }} sweat={0.5} armL={{ shoulder: 8, elbow: 0 }} armR={{ shoulder: 10, elbow: 0 }} />
        </div>
      </AbsoluteFill>
      <Vignette s={0.85} />
    </AbsoluteFill>
  );
};

// ── poll card for part 6
const Poll6: React.FC<{ k: number }> = ({ k }) => {
  const { t } = useT();
  const pulse = 1 + 0.03 * Math.sin(t * 5);
  return (
    <>
      <div style={{ position: "absolute", left: 90, right: 90, top: 500, transform: `scale(${0.85 + 0.15 * k})`, opacity: k, direction: "rtl" }}>
        <div style={{ background: "#f3ece0", borderRadius: 26, padding: "40px 36px 30px", boxShadow: "0 30px 70px rgba(0,0,0,.6)", textAlign: "center" }}>
          <div style={{ fontFamily: FONT_NUM, fontSize: 36, color: "#c0392b" }}>۲:۳۱ بامداد. دو تا بوق.</div>
          <div style={{ fontFamily: FONT_NUM, fontSize: 60, color: "#141414", margin: "12px 0 30px" }}>میری پایین سمت قایق؟</div>
          <div style={{ display: "flex", gap: 22, justifyContent: "center" }}>
            <div style={{ flex: 1, padding: "20px 0", borderRadius: 16, background: "#2e9e5b", color: "white", fontFamily: FONT_NUM, fontSize: 42, transform: `scale(${pulse})` }}>برو پایین</div>
            <div style={{ flex: 1, padding: "20px 0", borderRadius: 16, background: "#d64533", color: "white", fontFamily: FONT_NUM, fontSize: 42, transform: `scale(${2 - pulse})` }}>بمون</div>
          </div>
          <div style={{ fontFamily: FONT_TEXT, fontSize: 26, color: "#7d766a", marginTop: 26 }}>انتخابت رو کامنت کن · اکثریت تصمیم می‌گیره بعدش چی میشه</div>
        </div>
      </div>
      <div style={{ position: "absolute", left: 0, right: 0, top: 1110, display: "flex", justifyContent: "center", opacity: interpolate(k, [0.6, 1], [0, 1], clamp) }}>
        <div style={{ padding: "16px 44px", borderRadius: 40, background: "#ffc928", color: "#1a1406", fontFamily: FONT_NUM, fontSize: 38, direction: "rtl", boxShadow: "0 10px 30px rgba(255,201,40,.35)" }}>
          فالو کن تا شب آخر رو ببینی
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

export const LighthousePart6: React.FC = () => {
  const { t } = useT();
  const { fps } = useVideoConfig();
  const bare = React.useContext(BareCtx);
  const s = (x: number) => Math.round(x * fps);
  const lvB = useLevel("b");
  // ── cuts
  const cl = g("door").t0 - 0.15;                       // wide → closer: he pours
  const pour0 = cl + 0.5, pour1 = pour0 + 0.5;
  const E = (a: number, b: number) => interpolate(t, [a, b], [0, 1], { ...clamp, easing: Easing.inOut(Easing.quad) });
  const ig = g("burner").t0 - 1.1;                      // 2:18 the burner catches
  const onT = ig + 0.5;
  const goneT = at("غیب") - 0.25;                      // the door fades out
  const rd = cutAfter("gone");                           // → day 6 radio
  const jr = cutAfter("noon");                           // → the log
  const dk = g("dusk").t0 - 0.15;                        // → dusk outside
  const lt = Math.max(dk + 1.75, g("dusk").t1 + 0.35);                                 // → he lights the burner
  const tl = lt + 2.2;                                   // → time passes
  const d30 = g("two30").t0 - 0.15;                      // → 2:30 the desk
  const ph = g("green").t0 - 0.15;                       // → the porthole
  const hk = cutAfter("wren");                           // → 2:31 two honks
  const honkT = hk + 0.55;
  const st = g("storm").t0 - 0.2;                        // → the storm, the boat at the dock
  const sweep: [number, number] = [at("وقتی") - 0.1, at("شد…") + 0.6];
  const dp = cutAfter("beam");                           // → the door, green light
  const lr = cutAfter("honks2");                         // → the radio: last chance
  const P = P6_POLL;
  // ── HUD per section
  const lapse = ["6:12", "7:11", "10:02", "1:44"];
  const li = Math.max(0, Math.min(3, Math.floor(((t - tl) / (d30 - tl)) * 4)));
  const hud = t < ig ? { label: "شب ۵ از ۷", time: "2:17", ampm: "ق.ظ", light: "فانوس: خاموش", on: false }
    : t < rd ? { label: "شب ۵ از ۷", time: "2:18", ampm: "ق.ظ", light: "فانوس: روشن", on: true }
    : t < jr ? { label: "روز ۶", time: "12:00", ampm: "ظ", light: "فانوس: خاموش (روز)", on: false }
    : t < lt + 0.7 ? { label: "شب ۶ از ۷", time: "6:12", ampm: "ب.ظ", light: "فانوس: خاموش", on: false }
    : t < d30 ? { label: "شب ۶ از ۷", time: lapse[li], ampm: li === 3 ? "ق.ظ" : "ب.ظ", light: "فانوس: روشن", on: true }
    : { label: "شب ۶ از ۷", time: t < hk ? "2:30" : "2:31", ampm: "ق.ظ", light: "فانوس: روشن", on: true };
  const showHud = !(t >= jr && t < dk) && t < P;
  const tag = GROUPS.find((x) => x.sp === "b" && t >= x.t0 - 0.1 && t < x.t1 + 0.4);
  // the log, day 6: written line by line
  const wr = (a: number, d: number) => interpolate(t, [a, a + d], [0, 1], clamp);
  const jk = [wr(jr + 0.3, 0.6), wr(jr + 0.9, 0.7), wr(jr + 1.6, 0.6), wr(g("honks").t0 - 0.05, 0.5), wr(g("honks").t1 + 0.15, 0.55)];
  const jz = interpolate(t, [g("first").t0 - 0.3, g("first").t1 + 0.3], [1, 1.22], { ...clamp, easing: Easing.inOut(Easing.cubic) });
  const honkCap = t >= honkT && t < honkT + 2.4;
  return (
    <AbsoluteFill style={{ background: "black" }}>
      {/* 1 · 2:17 you chose to light the lamp → closer: you didn't open the door, he pours */}
      <Shot from={-1} to={cl}><LampRoom zoom={[0, cl, 1, 1.05]} origin="55% 60%" /></Shot>
      <Shot from={cl} to={ig + 0.15}><LampRoom zoom={[cl, ig + 0.15, 1.45, 1.55]} origin="40% 62%" pour={E(pour0, pour1)} down={E(ig - 1.65, ig - 1.25)} match={E(ig - 1.05, ig - 0.65)} drop={interpolate(t, [ig - 0.4, ig - 0.12], [0, 1], clamp)}
        flame={interpolate(t, [ig - 0.12, ig + 0.1], [0, 1], clamp)} /></Shot>
      {/* 2 · 2:18 the burner was fine → the door was gone */}
      <Shot from={ig + 0.15} to={rd}>
        <LampRoom zoom={[ig + 0.15, rd, 1, 1.05]} origin="50% 58%" down={1} match={1 - E(ig + 0.15, ig + 0.6)} drop={1}
          flame={interpolate(t, [onT + 0.4, onT + 1.0], [1, 0.25], clamp)}
          on={interpolate(t, [onT, onT + 0.5], [0, 1], { ...clamp, easing: Easing.out(Easing.quad) })}
          door={interpolate(t, [goneT, goneT + 0.7], [1, 0], clamp)} />
      </Shot>
      {/* 3 · day 6, the radio: the boatman */}
      <Shot from={rd} to={jr}><ShotRadio level={lvB} on={1} /></Shot>
      {/* 4 · the keeper's log, day 6 — "two honks", "first light" */}
      <Shot from={jr} to={dk}>
        <AbsoluteFill style={{ background: "#2a1d14", overflow: "hidden" }}>
          <AbsoluteFill style={{ background: "radial-gradient(ellipse at 50% 40%, #4a3322, #120c08 80%)" }} />
          <AbsoluteFill style={{ transform: `scale(${interpolate(t, [jr, jr + 0.6], [0.82, 1], { ...clamp, easing: Easing.out(Easing.cubic) }) * jz})`, transformOrigin: "50% 45%" }}>
            <JournalPage year="روز ۶" header="دفتر نگهبان" tilt={-0.8} k={jk} lines={[
              { text: "قایقران ظهر زنگ زد." }, { text: "قطعه‌های ژنراتور: خراب شده." }, { text: "روز ۸، اولِ صبح." }, { text: "دو تا بوق.", red: true }, { text: "هیچ‌وقت شب." },
            ]} />
          </AbsoluteFill>
          <Vignette s={0.6} />
        </AbsoluteFill>
      </Shot>
      {/* 5 · dusk → he lights the burner → time passes, the light is on */}
      <Shot from={dk} to={lt}><ShotDusk from={dk} /></Shot>
      <Shot from={lt} to={tl}><LampRoom zoom={[lt, tl, 1.4, 1.46]} origin="40% 62%" door={0} match={E(lt + 0.2, lt + 0.6)} drop={interpolate(t, [lt + 0.75, lt + 1.0], [0, 1], clamp)} flame={interpolate(t, [lt + 1.0, lt + 1.2], [0, 1], clamp)} on={interpolate(t, [lt + 1.4, lt + 2.0], [0, 0.6], clamp)} /></Shot>
      <Shot from={tl} to={d30}><ShotTimeLapse from={tl} to={d30} /></Shot>
      {/* 6 · 2:30 the desk → the porthole: a green lantern, the boatman's boat → 2:31 two honks */}
      <Shot from={d30} to={ph}><ShotDesk from={d30} to={ph} /></Shot>
      <Shot from={ph} to={hk}><ShotPortholeBoat from={ph} to={hk} /></Shot>
      <Shot from={hk} to={st}><ShotDesk from={hk} to={st} expr={t > honkT + 0.3 ? "shocked" : "neutral"} green={interpolate(t, [hk, hk + 0.4], [0.5, 1], clamp) * (0.8 + 0.2 * Math.sin(t * 4))} /></Shot>
      {/* 7 · the storm: the boat at the dock, the boatman shouting → the beam passes: the boat isn't there */}
      <Shot from={st} to={dp}><ShotStormBoat from={st} to={dp} sweep={sweep} flashes={[st + 0.25]} /></Shot>
      {/* 8 · two honks, just like he said: at the door */}
      <Shot from={dp} to={lr}><ShotDoorPort from={dp} to={lr} /></Shot>
      {/* 9 · the radio: last chance */}
      <Shot from={lr} to={P}>
        <AbsoluteFill style={{ filter: "brightness(.62) saturate(.7)" }}><ShotRadio level={lvB} on={1} /></AbsoluteFill>
        <AbsoluteFill style={{ background: "rgba(40,90,60,.28)", mixBlendMode: "multiply" }} />
        <AbsoluteFill style={{ background: "rgba(30,120,70,.12)" }} />
      </Shot>
      {/* 10 · poll */}
      <Shot from={P} to={999}>
        <AbsoluteFill style={{ filter: "blur(10px) brightness(0.4)" }}><ShotDoorPort from={P} to={P + 1} /></AbsoluteFill>
        <Poll6 k={spring({ frame: Math.round((t - P) * fps), fps, config: { damping: 14 } })} />
      </Shot>
      <Grain />
      {!bare && showHud && <NightHud label={hud.label} time={hud.time} ampm={hud.ampm} light={hud.light} lightOn={hud.on} ships={1} lost={1} lostPop={1} />}
      {!bare && tag && <SourceTag text="قایقران · بی‌سیم" />}
      {!bare && honkCap && (
        <div style={{ position: "absolute", left: 0, right: 0, top: 1450, textAlign: "center", fontFamily: FONT_NUM, fontSize: 50, color: "#cfd6e4", direction: "rtl",
          opacity: interpolate(t, [honkT, honkT + 0.15, honkT + 2.2, honkT + 2.4], [0, 1, 1, 0], clamp), textShadow: "0 4px 0 rgba(0,0,0,.55), 0 0 22px rgba(0,0,0,.85)" }}>( بوق… بوق… )</div>
      )}
      <Captions chunks={CHUNKS} y={t >= P ? 1420 : 1490} />
      {!bare && <Brand until={P} cycle={15} />}

      {!bare && (<>
        <Audio src={staticFile("voice/v08_part6.wav")} />
        <Audio src={staticFile("sfx/p4/drone.wav")} volume={0.1} loop />
        <Audio src={staticFile("sfx/p4/rain.wav")} loop volume={(fr) => {
          const tt = fr / fps;
          const storm = interpolate(tt, [st - 0.3, st + 0.3, dp - 0.3, dp + 0.3], [0, 1, 1, 0], clamp);
          const wet = interpolate(tt, [d30 - 0.3, d30 + 0.3], [0, 1], clamp);
          const day = interpolate(tt, [rd - 0.3, rd + 0.3, dk - 0.3, dk + 0.3], [0, 1, 1, 0], clamp);
          return 0.04 - 0.03 * day + 0.05 * wet + 0.11 * storm;
        }} />
        <Audio src={staticFile("sfx/p4/wind.wav")} loop volume={(fr) => interpolate(fr / fps, [st - 0.3, st + 0.3, dp - 0.3, dp + 0.3], [0.03, 0.17, 0.17, 0.05], clamp)} />
        {GROUPS.filter((x) => x.sp === "b").map((x, i) => (
          <React.Fragment key={i}>
            <Sequence from={s(x.t0 - 0.15)}><Audio src={staticFile("sfx/p4/squelch.wav")} volume={0.4} /></Sequence>
            <Sequence from={s(x.t0 - 0.1)} durationInFrames={s(x.t1 - x.t0 + 0.3)}><Audio src={staticFile("sfx/p4/static.wav")} volume={0.07} /></Sequence>
          </React.Fragment>
        ))}
        {/* kerosene, the burner, the door */}
        <Sequence from={s(pour1 - 0.1)}><Audio src={staticFile("sfx/p6/pour.wav")} volume={0.4} /></Sequence>
        <Sequence from={s(ig - 1.3)}><Audio src={staticFile("sfx/p5/can.wav")} volume={0.3} /></Sequence>
        <Sequence from={s(ig - 0.9)}><Audio src={staticFile("sfx/p6/flare.wav")} volume={0.3} /></Sequence>
        <Sequence from={s(ig - 0.12)}><Audio src={staticFile("sfx/p6/flare.wav")} volume={0.45} /></Sequence>
        <Sequence from={s(onT)}><Audio src={staticFile("sfx/p5/ignite.wav")} volume={0.5} /></Sequence>
        <Sequence from={s(goneT - 0.3)}><Audio src={staticFile("sfx/p6/vanish.wav")} volume={0.45} /></Sequence>
        {/* the log, lighting the burner again, time passing */}
        <Sequence from={s(jr)}><Audio src={staticFile("sfx/p5/page.wav")} volume={0.4} /></Sequence>
        <Sequence from={s(lt + 1.0)}><Audio src={staticFile("sfx/p6/flare.wav")} volume={0.35} /></Sequence>
        {[0, 1, 2, 3].map((q) => tl + (q * (d30 - tl)) / 4).map((x, i) => <Sequence key={`t${i}`} from={s(x)}><Audio src={staticFile("sfx/p6/tick.wav")} volume={0.25} /></Sequence>)}
        {/* two honks, the storm, the beam */}
        <Sequence from={s(honkT)}><Audio src={staticFile("sfx/p6/honk.wav")} volume={0.6} /></Sequence>
        <Sequence from={s(st + 0.2)}><Audio src={staticFile("sfx/p4/thunder.wav")} volume={0.35} /></Sequence>
        <Sequence from={s(sweep[0])}><Audio src={staticFile("sfx/p6/sweep.wav")} volume={0.3} /></Sequence>
        <Sequence from={s(P)}><Audio src={staticFile("sfx/p4/impact.wav")} volume={0.3} /></Sequence>
      </>)}
    </AbsoluteFill>
  );
};
