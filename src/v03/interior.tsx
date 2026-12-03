import React from "react";
import { AbsoluteFill, interpolate, random } from "remotion";
import { FONT_LATIN, FONT_NUM, FONT_TEXT } from "../fonts";
import { clamp, useT } from "../v02/ui";
import { L } from "./world";

// Code-drawn objects for the inside of the lighthouse (v03). Our own designs, inspired by the reference's shots.
const fa = (s: string | number) => String(s).replace(/[0-9]/g, (d) => "۰۱۲۳۴۵۶۷۸۹"[+d]);

// ── curved stone wall of the tower, warm-lit from a point (lx, ly)
export const StoneWall: React.FC<{ lx?: number; ly?: number; warm?: number; h?: number }> = ({ lx = 760, ly = 1050, warm = 1, h = 1920 }) => (
  <svg width={1080} height={h} style={{ position: "absolute", left: 0, top: 0 }}>
    <defs>
      <radialGradient id={`wallLight${lx}${ly}`} cx={lx / 1080} cy={ly / h} r="0.75">
        <stop offset="0" stopColor="#7a6248" stopOpacity={warm} /><stop offset="0.55" stopColor="#3a3029" /><stop offset="1" stopColor="#15131a" />
      </radialGradient>
    </defs>
    <rect width={1080} height={h} fill="#1a171c" />
    {new Array(Math.ceil(h / 70)).fill(0).map((_, r) =>
      new Array(7).fill(0).map((__, c) => {
        const w = 170, x = c * w - (r % 2) * 85 - 20, y = r * 70;
        const shade = 0.75 + random(`sw${r}-${c}`) * 0.25;
        return <rect key={`${r}-${c}`} x={x + 3} y={y + 3} width={w - 6} height={64} rx={8} fill="#4a3d33" opacity={shade} />;
      }),
    )}
    <rect width={1080} height={h} fill={`url(#wallLight${lx}${ly})`} style={{ mixBlendMode: "multiply" }} />
    <rect width={1080} height={h} fill={`url(#wallLight${lx}${ly})`} opacity={0.55} />
  </svg>
);

// ── round porthole window with night + rain outside
export const Porthole: React.FC<{ x: number; y: number; r: number; day?: boolean }> = ({ x, y, r, day }) => {
  const { t } = useT();
  return (
    <div style={{ position: "absolute", left: x - r, top: y - r, width: r * 2, height: r * 2, borderRadius: "50%", overflow: "hidden",
      border: `${r * 0.12}px solid #b08a4a`, boxShadow: `0 0 0 6px ${L}, inset 0 0 40px rgba(0,0,0,${day ? 0.3 : 0.8})`, background: day ? "linear-gradient(180deg,#9fd0ff,#dff1ff)" : "#0c1426" }}>
      {day ? <svg width={r * 2} height={r * 2}><rect y={r * 1.15} width={r * 2} height={r} fill="#3d7fb8" /><circle cx={r * 1.4} cy={r * 0.6} r={r * 0.22} fill="#fff6c8" /></svg> :
      <svg width={r * 2} height={r * 2}>
        <rect y={r * 1.1} width={r * 2} height={r} fill="#101b30" />
        {new Array(28).fill(0).map((_, i) => {
          const yy = ((random(`ph${i}`) * r * 2.4 + t * 900) % (r * 2.4)) - r * 0.2;
          const xx = random(`px${i}`) * r * 2;
          return <line key={i} x1={xx} y1={yy} x2={xx - 4} y2={yy + 22} stroke="#9fb3d6" strokeWidth={1.5} opacity={0.5} />;
        })}
      </svg>}
      <div style={{ position: "absolute", left: "50%", top: 0, bottom: 0, width: r * 0.06, marginLeft: -r * 0.03, background: "#b08a4a" }} />
    </div>
  );
};

// ── marine VHF radio (our design): dark green metal box, red 7-seg "16", knobs, handset on a coiled cord
export const Radio: React.FC<{ w: number; level?: number; channelLabel?: boolean }> = ({ w, level = 0, channelLabel = true }) => {
  const s = w / 360;
  return (
    <svg width={w} height={260 * s} viewBox="0 0 360 260" style={{ overflow: "visible" }}>
      <rect x={10} y={40} width={300} height={190} rx={16} fill="#2f4a3f" stroke={L} strokeWidth={6} />
      <rect x={10} y={40} width={300} height={34} rx={14} fill="#3d5e51" />
      {/* speaker grille */}
      {new Array(6).fill(0).map((_, r) => new Array(7).fill(0).map((__, c) => (
        <circle key={`${r}${c}`} cx={36 + c * 14} cy={98 + r * 18} r={4.2} fill="#16241e" />
      )))}
      {/* display */}
      <rect x={150} y={88} width={140} height={70} rx={8} fill="#1a0806" stroke={L} strokeWidth={4} />
      <text x={220} y={140} textAnchor="middle" fontFamily={FONT_LATIN} fontSize={44} fill="#ff3b2f" style={{ filter: "drop-shadow(0 0 8px #ff3b2f)" }}>16</text>
      {channelLabel && <text x={163} y={104} fontFamily={FONT_LATIN} fontSize={12} fill="#ff8a7f">CH</text>}
      {/* signal bars react to the voice */}
      {new Array(6).fill(0).map((_, i) => (
        <rect key={i} x={160 + i * 9} y={150 - (i + 1) * 4} width={6} height={(i + 1) * 4} fill={level > i / 6 ? "#ffcc33" : "#4a2a24"} />
      ))}
      {/* knobs */}
      {[175, 255].map((x) => (
        <g key={x}><circle cx={x} cy={195} r={18} fill="#1d1f22" stroke={L} strokeWidth={4} /><line x1={x} y1={195} x2={x + 8} y2={182} stroke="#d8d0c0" strokeWidth={4} strokeLinecap="round" /></g>
      ))}
      <circle cx={295} cy={58} r={6} fill={level > 0.05 ? "#5dff9b" : "#2a4a3a"} />
      {/* antenna */}
      <line x1={290} y1={40} x2={330} y2={-30} stroke={L} strokeWidth={5} strokeLinecap="round" />
      {/* handset + coiled cord */}
      <path d="M318 120 q14 6 0 12 q-14 6 0 12 q14 6 0 12 q-14 6 0 12 q14 6 0 12" fill="none" stroke="#1d1f22" strokeWidth={4} />
      <rect x={316} y={60} width={34} height={70} rx={14} fill="#1d1f22" stroke={L} strokeWidth={4} />
      <rect x={322} y={70} width={22} height={14} rx={4} fill="#3a3c40" />
    </svg>
  );
};

// ── brass hurricane oil lamp with flickering flame
export const OilLamp: React.FC<{ w: number }> = ({ w }) => {
  const { t, f } = useT();
  const fl = 0.85 + 0.15 * Math.sin(t * 13) * random(`fl${Math.floor(f / 2)}`);
  const s = w / 120;
  return (
    <div style={{ position: "relative", width: w, height: 220 * s }}>
      <div style={{ position: "absolute", left: -w * 2.2, top: -w * 1.6, width: w * 5.4, height: w * 5.4, borderRadius: "50%",
        background: "radial-gradient(circle, rgba(255,200,110,.55), rgba(255,200,110,0) 65%)", opacity: fl }} />
      <svg width={w} height={220 * s} viewBox="0 0 120 220" style={{ position: "absolute", inset: 0 }}>
        <path d="M40 20 Q60 4 80 20" fill="none" stroke="#7a5a2a" strokeWidth={5} />
        <rect x={34} y={20} width={52} height={10} rx={3} fill="#b08a4a" stroke={L} strokeWidth={3} />
        <path d="M38 30 Q24 80 38 130 L82 130 Q96 80 82 30 Z" fill="#fff2cc" opacity={0.45} stroke={L} strokeWidth={3} />
        <path d={`M60 ${108 - 26 * fl} Q50 100 60 120 Q70 100 60 ${108 - 26 * fl} Z`} fill="#ffb02e" />
        <path d={`M60 ${112 - 14 * fl} Q55 108 60 120 Q65 108 60 ${112 - 14 * fl} Z`} fill="#fff6c8" />
        <rect x={30} y={130} width={60} height={14} rx={4} fill="#b08a4a" stroke={L} strokeWidth={3} />
        <path d="M24 144 L96 144 Q104 190 60 196 Q16 190 24 144 Z" fill="#c39a4a" stroke={L} strokeWidth={4} />
        <path d="M34 156 Q60 166 86 156" stroke="#e3c27a" strokeWidth={4} fill="none" />
      </svg>
    </div>
  );
};

// ── the rules sheet pinned on the wall (small version for the room shot)
export const WallNote: React.FC<{ w: number; tilt?: number }> = ({ w, tilt = 2 }) => (
  <div style={{ width: w, height: w * 1.3, background: "#efe4c8", transform: `rotate(${tilt}deg)`, boxShadow: "0 8px 18px rgba(0,0,0,.45)", position: "relative",
    border: `2px solid #b9aa86` }}>
    <div style={{ position: "absolute", left: "50%", top: -6, width: 16, height: 16, marginLeft: -8, borderRadius: 8, background: "#c0392b", border: `2px solid ${L}` }} />
    {new Array(7).fill(0).map((_, i) => (
      <div key={i} style={{ position: "absolute", left: w * 0.12, right: w * 0.12, top: w * (0.2 + i * 0.14), height: 3, background: "#8b7f66", opacity: 0.6 }} />
    ))}
  </div>
);

// ── the big rules sheet (close-up). reveal[i] = 0..1 how much of rule i is written; scribble = 0..1 rule 5 scratched out
export const RULES = [
  "فانوس باید از غروب تا سحر روشن بماند. همیشه.",
  "بعد از ساعت ۳ صبح، هرگز جواب بی‌سیم را نده.",
  "هیچ‌کس شب‌ها به جزیره نمی‌آید. هیچ‌کس.",
  "تا چراغ ۹۹ پله است. اگر ۱۰۰ تا شمردی، برگرد پایین.",
  "هرگز وقتی ............... بیرون نرو.",
];
export const RulesSheet: React.FC<{ reveal: number[]; scribble: number }> = ({ reveal, scribble }) => (
  <div style={{ position: "absolute", left: 120, top: 260, width: 840, height: 1100, background: "linear-gradient(180deg,#f3e9cf,#e6d9b6)",
    boxShadow: "0 30px 60px rgba(0,0,0,.6)", transform: "rotate(-1.2deg)", border: "2px solid #c2b28c", direction: "rtl" }}>
    {/* torn corner */}
    <div style={{ position: "absolute", left: -2, bottom: -2, width: 120, height: 120, background: "#3a2a1e", clipPath: "polygon(0 100%, 0 30%, 30% 55%, 45% 40%, 70% 70%, 100% 100%)" }} />
    {/* margin line + ruled lines */}
    <div style={{ position: "absolute", right: 90, top: 0, bottom: 0, width: 3, background: "#d9867a", opacity: 0.7 }} />
    {new Array(16).fill(0).map((_, i) => (
      <div key={i} style={{ position: "absolute", left: 30, right: 30, top: 190 + i * 56, height: 2, background: "#9fb6c9", opacity: 0.45 }} />
    ))}
    {/* brass pin */}
    <div style={{ position: "absolute", left: "50%", top: -14, width: 34, height: 34, marginLeft: -17, borderRadius: 17, background: "radial-gradient(circle at 35% 35%, #ffe08a, #b07d1f)", border: `3px solid ${L}`, boxShadow: "0 6px 10px rgba(0,0,0,.5)" }} />
    <div style={{ position: "absolute", top: 70, width: "100%", textAlign: "center", fontFamily: FONT_NUM, fontSize: 64, color: "#2a2018" }}>قوانینِ نگهبان</div>
    <div style={{ position: "absolute", top: 200, right: 110, left: 60 }}>
      {RULES.map((r, i) => {
        const k = Math.max(0, Math.min(1, reveal[i] ?? 0));
        if (k <= 0) return <div key={i} style={{ height: 168 }} />;
        const shown = r.slice(0, Math.ceil(r.length * k));
        return (
          <div key={i} style={{ position: "relative", height: 168, fontFamily: FONT_TEXT, fontSize: 44, lineHeight: "56px", color: "#2b2620" }}>
            <span style={{ fontFamily: FONT_NUM, color: "#8a2b20", marginLeft: 14 }}>{fa(i + 1)}.</span>{shown}
            {i === 4 && scribble > 0 && (
              <svg width={680} height={120} style={{ position: "absolute", right: -10, top: -20, overflow: "visible" }}>
                <path d="M680 70 L640 30 L610 90 L570 25 L540 95 L500 30 L470 92 L430 28 L400 96 L360 30 L330 94 L290 26 L260 92 L220 30 L190 96 L150 28 L120 90 L80 32 L50 92 L10 50"
                  fill="none" stroke="#141414" strokeWidth={14} strokeLinejoin="round" strokeLinecap="round" pathLength={1}
                  strokeDasharray={`${scribble} 1`} />
              </svg>
            )}
          </div>
        );
      })}
    </div>
  </div>
);

// ── HUD (top), like the reference: night counter, big clock, place, two status chips
// shipsPop: 0..1 spring that starts when the counter goes up — the chip pops forward and glows (like the reference)
export const NightHud: React.FC<{ time: string; ampm: string; ships?: number; red?: boolean; label?: string; light?: string; lightOn?: boolean; shipsPop?: number; lost?: number; lostPop?: number }> = ({ time, ampm, ships = 0, red, label = "شب ۱ از ۷", light = "فانوس: روشن", lightOn = true, shipsPop = 1, lost = 0, lostPop = 1 }) => (
  <div style={{ position: "absolute", top: 90, right: 70, direction: "rtl", textAlign: "right" }}>
    <div style={{ fontFamily: FONT_NUM, fontSize: 26, color: "#ff5a4f" }}>● {label}</div>
    <div style={{ fontFamily: FONT_NUM, fontSize: 104, color: red ? "#ff5a4f" : "#f4ead5", lineHeight: 1.05, direction: "ltr", textAlign: "right" }}>
      <span style={{ fontSize: 40, marginRight: 10 }}>{ampm}</span>{fa(time)}
    </div>
    <div style={{ fontFamily: FONT_TEXT, fontSize: 24, color: "rgba(244,234,213,.6)", marginTop: 2 }}>صخره‌ی خاکستری · فانوس دریایی</div>
    <div style={{ display: "flex", gap: 10, marginTop: 12, justifyContent: "flex-start" }}>
      <div style={{ padding: "4px 14px", borderRadius: 8, border: `2px solid ${lightOn ? "#3fbf7f" : "rgba(244,234,213,.5)"}`, color: lightOn ? "#5dff9b" : "#f4ead5", fontFamily: FONT_NUM, fontSize: 24 }}>{lightOn ? "✓ " : ""}{light}</div>
      <div style={{ padding: "4px 14px", borderRadius: 8, border: `2px solid ${ships > 0 ? "#3fbf7f" : "rgba(244,234,213,.5)"}`, color: ships > 0 ? "#5dff9b" : "#f4ead5", fontFamily: FONT_NUM, fontSize: 24,
        transform: `scale(${1 + 0.35 * Math.sin(Math.min(1, shipsPop) * Math.PI)}) translateY(${-10 * Math.sin(Math.min(1, shipsPop) * Math.PI)}px)`, transformOrigin: "100% 0",
        background: `rgba(63,191,127,${0.35 * Math.sin(Math.min(1, shipsPop) * Math.PI)})`, boxShadow: ships > 0 ? `0 0 ${24 * Math.sin(Math.min(1, shipsPop) * Math.PI)}px #5dff9b` : "none" }}>
        {ships > 0 ? "✓ " : ""}نجات‌یافته: <span style={{ display: "inline-block", transform: `rotateX(${(1 - Math.min(1, shipsPop)) * 90}deg)` }}>{fa(ships)}</span></div>
      {lost > 0 && (
        <div style={{ padding: "4px 14px", borderRadius: 8, border: "2px solid #ff5a4f", color: "#ff7a6f", fontFamily: FONT_NUM, fontSize: 24,
          transform: `scale(${1 + 0.35 * Math.sin(Math.min(1, lostPop) * Math.PI)})`, transformOrigin: "100% 0", opacity: Math.min(1, lostPop * 3),
          background: `rgba(255,90,79,${0.3 * Math.sin(Math.min(1, lostPop) * Math.PI)})` }}>● غرق‌شده: {fa(lost)}</div>
      )}
    </div>
  </div>
);

// ── speaker / source label above the caption
export const SourceTag: React.FC<{ text: string; color?: string }> = ({ text, color = "#5dff9b" }) => (
  <div style={{ position: "absolute", top: 1490 - 64 - 58, width: "100%", textAlign: "center", fontFamily: FONT_NUM, fontSize: 30, color, direction: "rtl",
    textShadow: "0 2px 10px rgba(0,0,0,.9)" }}>{text}</div>
);

// ── ship's brass wall clock
export const ShipClock: React.FC<{ size: number; minutes: number; red?: boolean }> = ({ size, minutes, red }) => {
  const h = (minutes / 60) % 12;
  const ha = h * 30, ma = (minutes % 60) * 6;
  return (
    <svg width={size} height={size} viewBox="-120 -120 240 240">
      <circle r={116} fill="#b08a4a" stroke={L} strokeWidth={5} />
      <circle r={100} fill="#f2ead6" stroke={L} strokeWidth={4} />
      {new Array(60).fill(0).map((_, i) => (
        <line key={i} x1={0} y1={-92} x2={0} y2={i % 5 === 0 ? -78 : -86} stroke="#2a2018" strokeWidth={i % 5 === 0 ? 4 : 1.6} transform={`rotate(${i * 6})`} />
      ))}
      {[12, 3, 6, 9].map((n, i) => (
        <text key={n} x={[0, 62, 0, -62][i]} y={[-56, 10, 74, 10][i]} textAnchor="middle" fontFamily={FONT_NUM} fontSize={22} fill="#2a2018">{fa(n)}</text>
      ))}
      <line x1={0} y1={10} x2={0} y2={-52} stroke="#2a2018" strokeWidth={8} strokeLinecap="round" transform={`rotate(${ha})`} />
      <line x1={0} y1={14} x2={0} y2={-80} stroke={red ? "#c0392b" : "#2a2018"} strokeWidth={5} strokeLinecap="round" transform={`rotate(${ma})`} />
      <circle r={7} fill="#2a2018" />
    </svg>
  );
};

// ── the poll card at the end
export const PollCard: React.FC<{ k: number }> = ({ k }) => {
  const { t } = useT();
  const pulse = 1 + 0.03 * Math.sin(t * 5);
  return (
    <div style={{ position: "absolute", left: 110, right: 110, top: 560, transform: `scale(${0.85 + 0.15 * k})`, opacity: k, direction: "rtl" }}>
      <div style={{ background: "#f3ece0", borderRadius: 26, padding: "40px 40px 30px", boxShadow: "0 30px 70px rgba(0,0,0,.6)", textAlign: "center" }}>
        <div style={{ fontFamily: FONT_NUM, fontSize: 36, color: "#c0392b" }}>تماس ساعت ۳:۰۰ بامداد شروع شد.</div>
        <div style={{ fontFamily: FONT_NUM, fontSize: 76, color: "#141414", margin: "10px 0 30px" }}>جواب میدی؟</div>
        <div style={{ display: "flex", gap: 22, justifyContent: "center" }}>
          <div style={{ flex: 1, padding: "20px 0", borderRadius: 16, background: "#2e9e5b", color: "white", fontFamily: FONT_NUM, fontSize: 46, transform: `scale(${pulse})` }}>جواب بده</div>
          <div style={{ flex: 1, padding: "20px 0", borderRadius: 16, background: "#d64533", color: "white", fontFamily: FONT_NUM, fontSize: 46, transform: `scale(${2 - pulse})` }}>ساکت بمون</div>
        </div>
        <div style={{ fontFamily: FONT_TEXT, fontSize: 26, color: "#7d766a", marginTop: 26 }}>انتخابت رو کامنت کن · اکثریت تصمیم می‌گیره بعدش چی میشه</div>
      </div>
    </div>
  );
};

export const fadeIO = (t: number, a: number, b: number, d = 0.15) => interpolate(t, [a - d, a + d, b - d, b + d], [0, 1, 1, 0], clamp);
export { AbsoluteFill };
