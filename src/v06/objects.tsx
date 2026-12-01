import React from "react";
import { random } from "remotion";
import { FONT_NUM } from "../fonts";
import { L } from "../v03/world";

// v06 · objects from the part-4 reference: the old generator, kerosene cans in the cellar, the thing climbing the tower.

// old diesel generator (side view): big spoked flywheel on the left, green housing, red fuel tank on top,
// pressure gauge, red start lever, exhaust pipe going up. run: 0..1 engine speed (shake + flywheel turn), t: seconds
export const Generator: React.FC<{ w: number; run?: number; t?: number; lit?: number }> = ({ w, run = 0, t = 0, lit = 1 }) => {
  const s = w / 600;
  const shake = run > 0.02 ? Math.sin(t * 70) * 1.6 * run : 0;
  const ang = (t * 360 * 2.2 * run) % 360;
  return (
    <svg width={w} height={430 * s} viewBox="0 0 600 430" style={{ overflow: "visible", filter: `brightness(${lit})` }}>
      {/* skid / base */}
      <rect x={40} y={378} width={540} height={34} rx={6} fill="#26282d" stroke={L} strokeWidth={6} />
      <rect x={70} y={410} width={40} height={14} fill="#1a1b1f" /><rect x={510} y={410} width={40} height={14} fill="#1a1b1f" />
      <g transform={`translate(0 ${shake})`}>
        {/* exhaust pipe */}
        <rect x={470} y={-420} width={26} height={470} fill="#2e3036" stroke={L} strokeWidth={5} />
        <rect x={462} y={30} width={42} height={22} rx={4} fill="#3a3c43" stroke={L} strokeWidth={4} />
        {/* housing */}
        <rect x={190} y={140} width={360} height={240} rx={18} fill="#5f8a5a" stroke={L} strokeWidth={7} />
        <rect x={190} y={140} width={360} height={40} rx={16} fill="#6f9c69" />
        <rect x={214} y={200} width={170} height={150} rx={10} fill="#527a4e" stroke="#3b5a38" strokeWidth={4} />
        {new Array(6).fill(0).map((_, i) => <line key={i} x1={230} y1={222 + i * 22} x2={368} y2={222 + i * 22} stroke="#3b5a38" strokeWidth={6} strokeLinecap="round" />)}
        {/* gauge */}
        <circle cx={466} cy={262} r={42} fill="#efe9da" stroke={L} strokeWidth={6} />
        <line x1={466} y1={262} x2={466 + 30 * Math.cos(((-150 + 120 * run) * Math.PI) / 180)} y2={262 + 30 * Math.sin(((-150 + 120 * run) * Math.PI) / 180)} stroke="#c0392b" strokeWidth={5} strokeLinecap="round" />
        <circle cx={466} cy={262} r={6} fill={L} />
        {/* start lever */}
        <rect x={548} y={226} width={46} height={16} rx={6} fill="#c0392b" stroke={L} strokeWidth={4} />
        {/* fuel tank */}
        <rect x={250} y={86} width={250} height={64} rx={14} fill="#c0473a" stroke={L} strokeWidth={6} />
        <rect x={262} y={92} width={226} height={14} rx={6} fill="#d75a4c" />
        <rect x={470} y={70} width={20} height={20} rx={4} fill="#2a2a2e" />
        {/* name plate */}
        <rect x={240} y={356} width={110} height={18} rx={3} fill="#d9c79a" stroke={L} strokeWidth={2} />
        {/* axle + belt to the flywheel */}
        <rect x={130} y={238} width={80} height={24} fill="#2a2c31" stroke={L} strokeWidth={4} />
        {/* flywheel */}
        <g transform={`translate(130 250) rotate(${ang})`}>
          <circle r={118} fill="none" stroke="#1f2125" strokeWidth={26} />
          <circle r={118} fill="none" stroke={L} strokeWidth={3} />
          {new Array(6).fill(0).map((_, i) => <rect key={i} x={-6} y={-108} width={12} height={108} fill="#1f2125" transform={`rotate(${i * 60})`} />)}
          <circle r={22} fill="#3a3c43" stroke={L} strokeWidth={5} />
          <circle cx={0} cy={-104} r={7} fill="#c0392b" />
        </g>
      </g>
      {/* exhaust puffs while running */}
      {run > 0.3 && new Array(3).fill(0).map((_, i) => {
        const k = ((t * 1.4 * run + i / 3) % 1);
        return <circle key={i} cx={483 + Math.sin(k * 6 + i) * 10} cy={-430 - k * 80} r={12 + k * 26} fill="#c9c9c9" opacity={0.25 * (1 - k)} />;
      })}
    </svg>
  );
};

// red jerrycan (front view); label strip below on the shelf says «نفت»
export const JerryCan: React.FC<{ w: number }> = ({ w }) => (
  <svg width={w} height={w * 1.3} viewBox="0 0 100 130">
    <path d="M10 26 L70 26 L90 42 L90 124 Q90 128 86 128 L14 128 Q10 128 10 124 Z" fill="#c0392b" stroke={L} strokeWidth={5} strokeLinejoin="round" />
    <path d="M20 6 L54 6 L60 26 L14 26 Z" fill="#a8301f" stroke={L} strokeWidth={4} />
    <rect x={24} y={11} width={10} height={10} rx={2} fill="#1a1b1f" /><rect x={38} y={11} width={10} height={10} rx={2} fill="#1a1b1f" />
    <rect x={68} y={14} width={14} height={16} rx={3} fill="#2a2a2e" stroke={L} strokeWidth={3} />
    <path d="M24 44 L76 108 M76 44 L24 108" stroke="#a52a1c" strokeWidth={6} />
    <rect x={16} y={40} width={68} height={82} fill="none" stroke="#e05a48" strokeWidth={3} opacity={0.6} />
  </svg>
);

// the cellar: dark brick, a ladder up through the floor hatch, a shelf of red kerosene cans + a row on the floor
export const Cellar: React.FC<{ w?: number; h?: number; lit?: number }> = ({ w = 1080, h = 900, lit = 1 }) => (
  <div style={{ position: "relative", width: w, height: h, overflow: "hidden", background: "#1b1d26", filter: `brightness(${lit})` }}>
    <svg width={w} height={h} style={{ position: "absolute", inset: 0 }}>
      {new Array(Math.ceil(h / 64)).fill(0).map((_, r) => new Array(9).fill(0).map((__, c) => (
        <rect key={`${r}-${c}`} x={c * 130 - (r % 2) * 65 + 3} y={r * 64 + 3} width={124} height={58} rx={5} fill="#262936" opacity={0.75 + random(`cb${r}-${c}`) * 0.25} />
      )))}
      <rect y={h - 90} width={w} height={90} fill="#2a2621" />
      {/* ladder */}
      <g transform={`translate(${w - 300} 0)`}>
        <rect x={0} y={-10} width={16} height={h - 80} fill="#8a6a3e" stroke={L} strokeWidth={4} />
        <rect x={110} y={-10} width={16} height={h - 80} fill="#8a6a3e" stroke={L} strokeWidth={4} />
        {new Array(Math.floor((h - 100) / 70)).fill(0).map((_, i) => <rect key={i} x={14} y={30 + i * 70} width={98} height={12} fill="#a07c48" stroke={L} strokeWidth={3} />)}
      </g>
      {/* shelf */}
      <rect x={80} y={h - 330} width={560} height={18} fill="#5a4030" stroke={L} strokeWidth={4} />
      <rect x={96} y={h - 312} width={14} height={222} fill="#4a3426" /><rect x={610} y={h - 312} width={14} height={222} fill="#4a3426" />
      <rect x={80} y={h - 120} width={560} height={18} fill="#5a4030" stroke={L} strokeWidth={4} />
    </svg>
    {[0, 1, 2, 3, 4].map((i) => <div key={i} style={{ position: "absolute", left: 104 + i * 104, top: h - 330 - 128 }}><JerryCan w={96} /></div>)}
    {[0, 1, 2, 3, 4].map((i) => <div key={`b${i}`} style={{ position: "absolute", left: 104 + i * 104, top: h - 120 - 128 }}><JerryCan w={96} /></div>)}
    <div style={{ position: "absolute", left: 260, top: h - 172, width: 200, height: 44, borderRadius: 6, background: "#e9dcc0", border: `3px solid ${L}`, textAlign: "center",
      fontFamily: FONT_NUM, fontSize: 30, lineHeight: "40px", color: "#8a2b20", direction: "rtl" }}>نفت</div>
  </div>
);

// the thing on the tower: a long-limbed dark silhouette climbing (p = climb phase, alternating limbs)
export const Climber: React.FC<{ h: number; p: number; eyes?: number }> = ({ h, p, eyes = 0.8 }) => {
  const a = Math.sin(p * Math.PI * 2), b = Math.cos(p * Math.PI * 2);
  const limb = (x1: number, y1: number, x2: number, y2: number, x3: number, y3: number) => (
    <path d={`M${x1} ${y1} L${x2} ${y2} L${x3} ${y3}`} fill="none" stroke="#07080b" strokeWidth={7} strokeLinecap="round" strokeLinejoin="round" />
  );
  return (
    <svg width={h * 0.7} height={h} viewBox="-70 -60 140 200" style={{ overflow: "visible" }}>
      {/* arms reaching up, legs bent below — swapped each half cycle */}
      {limb(-12, 10, -46, -18 + a * 14, -40, -58 + a * 18)}
      {limb(12, 10, 46, -18 - a * 14, 40, -58 - a * 18)}
      {limb(-10, 70, -44, 96 - b * 12, -30, 132 - b * 10)}
      {limb(10, 70, 44, 96 + b * 12, 30, 132 + b * 10)}
      {/* claws */}
      {[[-40, -58 + a * 18], [40, -58 - a * 18]].map(([x, y], i) => (
        <path key={i} d={`M${x - 8} ${y} l-4 -10 M${x} ${y - 2} l0 -11 M${x + 8} ${y} l4 -10`} stroke="#07080b" strokeWidth={3.5} strokeLinecap="round" />
      ))}
      {/* body + head */}
      <path d="M-15 4 Q-20 40 -11 76 L11 76 Q20 40 15 4 Q0 -4 -15 4 Z" fill="#07080b" />
      <ellipse cx={0} cy={-12} rx={14} ry={17} fill="#07080b" />
      <circle cx={-5} cy={-14} r={2.4} fill="#e8f0ff" opacity={eyes} />
      <circle cx={5} cy={-14} r={2.4} fill="#e8f0ff" opacity={eyes} />
    </svg>
  );
};
