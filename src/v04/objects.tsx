import React from "react";
import { random } from "remotion";
import { FONT_NUM, FONT_TEXT } from "../fonts";
import { L } from "../v03/world";

// v04 · objects that appear in the part-2 reference (portrait of the old keeper, journal, bed + cap, cargo ship, hand lantern).

// Ahmad — the previous keeper: old, white beard, navy keeper's cap with a brass badge, heavy coat. Drawn sepia (old photo).
export const AhmadFigure: React.FC<{ w: number; sepia?: boolean }> = ({ w, sepia = true }) => {
  const c = sepia
    ? { coat: "#5e4a35", cap: "#3d3024", skin: "#e8cfa8", beard: "#f1e6d2", badge: "#b8964f", line: "#2e2418" }
    : { coat: "#2c3446", cap: "#1d2433", skin: "#d8b08a", beard: "#e9e4da", badge: "#c9a650", line: L };
  return (
    <svg width={w} height={w * 1.5} viewBox="0 0 200 300">
      {/* coat */}
      <path d="M40 300 L50 150 Q100 125 150 150 L160 300 Z" fill={c.coat} stroke={c.line} strokeWidth={4} />
      <path d="M100 150 L100 300" stroke={c.line} strokeWidth={3} />
      {[180, 215, 250].map((y) => <circle key={y} cx={108} cy={y} r={4.5} fill={c.badge} />)}
      {/* head */}
      <ellipse cx={100} cy={100} rx={38} ry={44} fill={c.skin} stroke={c.line} strokeWidth={4} />
      {/* beard */}
      <path d="M64 104 Q66 160 100 166 Q134 160 136 104 Q124 128 100 128 Q76 128 64 104 Z" fill={c.beard} stroke={c.line} strokeWidth={3} />
      <path d="M84 116 Q100 108 116 116" fill="none" stroke={c.line} strokeWidth={3} />
      {/* eyes + brows */}
      <circle cx={86} cy={96} r={4} fill={c.line} /><circle cx={114} cy={96} r={4} fill={c.line} />
      <path d="M76 86 L94 84 M106 84 L124 86" stroke={c.beard} strokeWidth={5} strokeLinecap="round" />
      {/* keeper's cap */}
      <path d="M60 72 Q62 40 100 38 Q138 40 140 72 Z" fill={c.cap} stroke={c.line} strokeWidth={4} />
      <path d="M56 70 L144 70 Q150 80 140 84 L60 84 Q50 80 56 70 Z" fill={c.cap} stroke={c.line} strokeWidth={4} />
      <circle cx={100} cy={56} r={8} fill={c.badge} stroke={c.line} strokeWidth={2} />
    </svg>
  );
};

// framed sepia photo of Ahmad standing by the lighthouse
export const AhmadPortrait: React.FC<{ w: number }> = ({ w }) => (
  <div style={{ width: w, height: w * 1.28, background: "#5a3a22", padding: w * 0.07, boxSizing: "border-box", border: `5px solid ${L}`, boxShadow: "0 20px 40px rgba(0,0,0,.6)", position: "relative" }}>
    <div style={{ position: "absolute", left: "50%", top: -14, width: 18, height: 18, marginLeft: -9, borderRadius: 9, background: "#c0392b", border: `2px solid ${L}` }} />
    <div style={{ width: "100%", height: "100%", background: "linear-gradient(180deg,#d9c39b,#bfa577)", position: "relative", overflow: "hidden", border: "4px solid #efe2c4" }}>
      {/* the lighthouse behind him */}
      <svg width="100%" height="100%" viewBox="0 0 200 256" preserveAspectRatio="none" style={{ position: "absolute", inset: 0 }}>
        <path d="M140 210 L150 40 L176 40 L186 210 Z" fill="#e9dcbc" stroke="#6a563c" strokeWidth={2} />
        <rect x={146} y={70} width={34} height={10} fill="#8a7454" />
        <rect x={148} y={26} width={30} height={16} fill="#8a7454" />
        <rect y={210} width={200} height={46} fill="#a88e62" />
      </svg>
      <div style={{ position: "absolute", left: "8%", bottom: "4%" }}><AhmadFigure w={w * 0.6} /></div>
      <div style={{ position: "absolute", inset: 0, background: "radial-gradient(ellipse at 50% 45%, transparent 50%, rgba(60,40,20,.45))" }} />
    </div>
  </div>
);

// journal page: year at the top, lines written in (k: 0..1 per line), some lines red
export const JournalPage: React.FC<{ year: string; lines: { text: string; red?: boolean }[]; k: number[]; tilt?: number; header?: string }> = ({ year, lines, k, tilt = 0, header }) => (
  <div style={{ position: "absolute", left: 140, top: 300, width: 800, height: 1060, background: "linear-gradient(180deg,#f3e9cf,#e8dbb8)", transform: `rotate(${tilt}deg)`,
    boxShadow: "0 30px 60px rgba(0,0,0,.6)", border: "2px solid #c2b28c", direction: "rtl" }}>
    <div style={{ position: "absolute", right: 80, top: 0, bottom: 0, width: 3, background: "#d9867a", opacity: 0.7 }} />
    {new Array(15).fill(0).map((_, i) => <div key={i} style={{ position: "absolute", left: 30, right: 30, top: 220 + i * 60, height: 2, background: "#9fb6c9", opacity: 0.45 }} />)}
    {header && <div style={{ position: "absolute", top: 42, width: "100%", textAlign: "center", fontFamily: FONT_TEXT, fontSize: 28, color: "#6b5d48" }}>{header}</div>}
    <div style={{ position: "absolute", top: 80, width: "100%", textAlign: "center", fontFamily: FONT_NUM, fontSize: 70, color: "#8a2b20" }}>{year}</div>
    <div style={{ position: "absolute", top: 222, right: 110, left: 60 }}>
      {lines.map((l, i) => {
        const p = Math.max(0, Math.min(1, k[i] ?? 0));
        return (
          <div key={i} style={{ height: 60, fontFamily: FONT_TEXT, fontSize: 44, lineHeight: "56px", color: l.red ? "#a3271b" : "#2b2620", whiteSpace: "nowrap" }}>
            {l.text.slice(0, Math.ceil(l.text.length * p))}
          </div>
        );
      })}
    </div>
  </div>
);

// narrow iron bed with a grey blanket (side view); the keeper's cap and the radio sit on the shelf above
export const Bed: React.FC = () => (
  <svg width={1080} height={700} viewBox="0 0 1080 700">
    <rect x={60} y={420} width={960} height={40} rx={8} fill="#3a3a40" stroke={L} strokeWidth={5} />
    <rect x={60} y={460} width={20} height={200} fill="#2a2a30" /><rect x={1000} y={460} width={20} height={200} fill="#2a2a30" />
    <rect x={40} y={260} width={26} height={400} rx={10} fill="#2a2a30" stroke={L} strokeWidth={4} />
    <rect x={90} y={330} width={900} height={100} rx={30} fill="#6b6f86" stroke={L} strokeWidth={5} />
    <path d="M300 340 Q640 300 980 350 L980 420 L300 420 Z" fill="#7d6f9a" stroke={L} strokeWidth={4} />
    <ellipse cx={190} cy={340} rx={100} ry={36} fill="#e9e1d0" stroke={L} strokeWidth={4} />
  </svg>
);

// cargo ship silhouette with deck lights (side view, faces right). origin = waterline centre
export const CargoShip: React.FC = () => (
  <g>
    <path d="M-300 0 L300 0 L260 50 L-280 50 Z" fill="#141a26" stroke={L} strokeWidth={4} />
    {[-220, -150, -80, -10, 60].map((x, i) => <rect key={i} x={x} y={-44} width={64} height={44} fill={["#5a2a2a", "#2a4a5a", "#5a4a2a", "#2a5a3a", "#4a2a5a"][i]} stroke={L} strokeWidth={3} />)}
    <rect x={150} y={-90} width={90} height={90} fill="#1d2433" stroke={L} strokeWidth={4} />
    {[0, 1, 2].map((i) => <rect key={i} x={160 + i * 26} y={-76} width={16} height={12} fill="#ffcf7a" />)}
    <line x1={200} y1={-90} x2={200} y2={-150} stroke={L} strokeWidth={4} />
    <circle cx={200} cy={-152} r={6} fill="#fff" />
    <circle cx={290} cy={-8} r={6} fill="#3dff8a" style={{ filter: "drop-shadow(0 0 8px #3dff8a)" }} />
    <circle cx={-290} cy={-8} r={6} fill="#ff4b4b" style={{ filter: "drop-shadow(0 0 8px #ff4b4b)" }} />
  </g>
);

// small hand lantern (held by the character)
export const HandLantern: React.FC<{ w: number; t: number }> = ({ w, t }) => {
  const fl = 0.85 + 0.15 * Math.sin(t * 14) * random(`hl${Math.floor(t * 12)}`);
  return (
    <div style={{ position: "relative", width: w, height: w * 1.5 }}>
      <div style={{ position: "absolute", left: -w * 3, top: -w * 2.4, width: w * 7, height: w * 7, borderRadius: "50%",
        background: "radial-gradient(circle, rgba(255,200,110,.5), rgba(255,200,110,0) 65%)", opacity: fl }} />
      <svg width={w} height={w * 1.5} viewBox="0 0 60 90" style={{ position: "absolute", inset: 0 }}>
        <path d="M20 10 Q30 0 40 10" fill="none" stroke={L} strokeWidth={4} />
        <rect x={16} y={10} width={28} height={8} rx={2} fill="#2a2a2e" />
        <rect x={18} y={18} width={24} height={46} rx={4} fill="#ffe2a0" opacity={0.85} stroke={L} strokeWidth={3} />
        <path d={`M30 ${48 - 12 * fl} Q25 46 30 56 Q35 46 30 ${48 - 12 * fl} Z`} fill="#ff9a2e" />
        <rect x={14} y={64} width={32} height={12} rx={3} fill="#2a2a2e" stroke={L} strokeWidth={3} />
      </svg>
    </div>
  );
};
