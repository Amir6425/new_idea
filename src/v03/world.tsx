import React from "react";
import { AbsoluteFill, random } from "remotion";
import { useT } from "../v02/ui";

// Shared, code-drawn pieces for the lighthouse story (v03): sky, sea, rain, a new lighthouse, the boat, the dock.
export const L = "#14161c";

// ── rain: thin diagonal streaks, seeded, two depths
export const Rain: React.FC<{ n?: number; opacity?: number; angle?: number }> = ({ n = 170, opacity = 0.55, angle = 12 }) => {
  const { t } = useT();
  return (
    <AbsoluteFill style={{ pointerEvents: "none" }}>
      <svg width={1080} height={1920}>
        {new Array(n).fill(0).map((_, i) => {
          const d = random(`rd${i}`);
          const speed = 1500 + d * 1500;
          const len = 30 + d * 50;
          const x0 = random(`rx${i}`) * 1300 - 110;
          const y = ((random(`ry${i}`) * 2200 + t * speed) % 2200) - 140;
          const x = x0 - (y * Math.tan((angle * Math.PI) / 180));
          return (
            <line key={i} x1={x} y1={y} x2={x - len * Math.sin((angle * Math.PI) / 180)} y2={y + len}
              stroke="#c9d6f0" strokeWidth={1 + d * 1.6} strokeLinecap="round" opacity={opacity * (0.35 + d * 0.65)} />
          );
        })}
      </svg>
    </AbsoluteFill>
  );
};

// ── night sky with moon, halo and drifting clouds
export const Sky: React.FC<{ horizon: number; moon?: [number, number] }> = ({ horizon, moon = [820, 260] }) => {
  const { t } = useT();
  return (
    <svg width={1080} height={horizon + 4} style={{ position: "absolute", left: 0, top: 0 }}>
      <defs>
        <linearGradient id="skyG" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#0a1024" /><stop offset="0.7" stopColor="#18233f" /><stop offset="1" stopColor="#26304c" />
        </linearGradient>
        <radialGradient id="moonHalo"><stop offset="0" stopColor="#e8e4cf" stopOpacity="0.35" /><stop offset="1" stopColor="#e8e4cf" stopOpacity="0" /></radialGradient>
      </defs>
      <rect width={1080} height={horizon + 4} fill="url(#skyG)" />
      {new Array(40).fill(0).map((_, i) => (
        <circle key={i} cx={random(`st${i}`) * 1080} cy={random(`sy${i}`) * horizon * 0.6} r={0.8 + random(`ss${i}`) * 1.3} fill="#dfe6ff"
          opacity={0.25 + 0.25 * Math.sin(t * 2 + i)} />
      ))}
      <circle cx={moon[0]} cy={moon[1]} r={170} fill="url(#moonHalo)" />
      <circle cx={moon[0]} cy={moon[1]} r={54} fill="#e9e5d0" />
      <circle cx={moon[0] - 16} cy={moon[1] - 10} r={10} fill="#d3cdb3" /><circle cx={moon[0] + 14} cy={moon[1] + 16} r={7} fill="#d3cdb3" />
      <circle cx={moon[0] + 20} cy={moon[1] - 18} r={5} fill="#d3cdb3" />
      {[0, 1, 2, 3].map((i) => {
        const w = 360 + i * 60;
        const x = ((random(`cx${i}`) * 1400 + t * (10 + i * 6)) % 1600) - 300;
        const y = 120 + i * 120 + random(`cy${i}`) * 60;
        return (
          <g key={i} opacity={0.5 - i * 0.07} transform={`translate(${x} ${y})`}>
            <ellipse cx={0} cy={0} rx={w / 2} ry={34} fill="#2b3554" />
            <ellipse cx={-w / 6} cy={-24} rx={w / 4} ry={34} fill="#2b3554" />
            <ellipse cx={w / 6} cy={-14} rx={w / 5} ry={28} fill="#2b3554" />
          </g>
        );
      })}
    </svg>
  );
};

// ── sea: gradient water with moving wave lines and moon glitter
export const Sea: React.FC<{ horizon: number; glitterX?: number }> = ({ horizon, glitterX = 820 }) => {
  const { t } = useT();
  const h = 1920 - horizon;
  return (
    <svg width={1080} height={h} style={{ position: "absolute", left: 0, top: horizon }}>
      <defs>
        <linearGradient id="seaG" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#1d2a44" /><stop offset="1" stopColor="#0a1120" /></linearGradient>
      </defs>
      <rect width={1080} height={h} fill="url(#seaG)" />
      {new Array(26).fill(0).map((_, i) => {
        const y = Math.pow(i / 26, 1.7) * h;
        const amp = 3 + (i / 26) * 14;
        const ph = t * (1.2 + i * 0.05) + i;
        const pts = new Array(13).fill(0).map((__, k) => `${k * 90},${y + Math.sin(ph + k * 0.9) * amp}`).join(" ");
        return <polyline key={i} points={pts} fill="none" stroke="#3a4b6e" strokeWidth={1 + (i / 26) * 3} opacity={0.5} />;
      })}
      {new Array(18).fill(0).map((_, i) => {
        const y = 10 + i * 22;
        const w = 30 + random(`gw${i}`) * 70;
        return <rect key={i} x={glitterX - w / 2 + Math.sin(t * 3 + i) * 18} y={y} width={w} height={3} rx={1.5} fill="#e9e5d0" opacity={0.18 + 0.12 * Math.sin(t * 5 + i)} />;
      })}
    </svg>
  );
};

// ── the lighthouse (new design): whitewashed stone tower, teal band, iron gallery, glowing lantern, copper-green dome,
//    small stone keeper's cottage, on a wet rocky island. Origin = tower base centre. Height ≈ 760.
export const Lighthouse: React.FC<{ glow?: number }> = ({ glow = 1 }) => (
  <g>
    {/* rocks */}
    <path d="M-330 40 Q-300 -20 -220 -10 Q-170 -40 -100 -20 Q-20 -46 60 -24 Q140 -40 210 -14 Q300 -24 340 30 Q320 70 0 80 Q-300 74 -330 40 Z" fill="#20242c" stroke={L} strokeWidth={4} />
    <path d="M-250 -6 Q-200 -26 -140 -14 M30 -30 Q90 -38 150 -20 M200 -12 Q260 -18 300 10" stroke="#3a404c" strokeWidth={5} fill="none" strokeLinecap="round" />
    <path d="M-320 50 Q-160 66 0 62 Q170 66 330 44" stroke="#c7d3e8" strokeWidth={4} fill="none" opacity={0.5} strokeDasharray="20 14" />
    {/* keeper's cottage */}
    <g transform="translate(-210 -10)">
      <rect x={-70} y={-110} width={150} height={110} fill="#b9b2a2" stroke={L} strokeWidth={4} />
      <path d="M-82 -108 L5 -175 L92 -108 Z" fill="#7a3b2e" stroke={L} strokeWidth={4} />
      <rect x={40} y={-190} width={20} height={44} fill="#8e877a" stroke={L} strokeWidth={3} />
      <rect x={-46} y={-78} width={38} height={36} fill="#ffcf7a" stroke={L} strokeWidth={3} opacity={0.9} />
      <path d="M-27 -78 L-27 -42 M-46 -60 L-8 -60" stroke={L} strokeWidth={2.5} />
      <rect x={18} y={-62} width={34} height={62} fill="#4b3324" stroke={L} strokeWidth={3} />
    </g>
    {/* tower */}
    <defs>
      <linearGradient id="towerG" x1="0" y1="0" x2="1" y2="0">
        <stop offset="0" stopColor="#f2ede2" /><stop offset="0.55" stopColor="#e1dacb" /><stop offset="1" stopColor="#a9a293" />
      </linearGradient>
      <radialGradient id="lampG"><stop offset="0" stopColor="#fffbe6" /><stop offset="0.5" stopColor="#ffd56a" /><stop offset="1" stopColor="#ffb13b" stopOpacity="0" /></radialGradient>
    </defs>
    <path d="M-120 0 L-78 -560 L78 -560 L120 0 Z" fill="url(#towerG)" stroke={L} strokeWidth={5} />
    {new Array(18).fill(0).map((_, i) => {
      const y = -i * 31;
      const hw = 120 - (42 * i * 31) / 560;
      return <line key={i} x1={-hw + 4} y1={y} x2={hw - 4} y2={y} stroke="#b9b1a0" strokeWidth={1.5} opacity={0.6} />;
    })}
    <path d="M-86 -470 L-82 -510 L82 -510 L86 -470 Z" fill="#2f5d62" stroke={L} strokeWidth={4} />
    {[-160, -330].map((y, i) => (
      <g key={i}>
        <path d={`M-14 ${y} L-14 ${y - 34} Q0 ${y - 50} 14 ${y - 34} L14 ${y} Z`} fill="#ffcf7a" stroke={L} strokeWidth={3} opacity={0.85} />
      </g>
    ))}
    <path d="M-22 0 L-22 -58 Q0 -80 22 -58 L22 0 Z" fill="#4b3324" stroke={L} strokeWidth={3} />
    {/* gallery */}
    <rect x={-110} y={-574} width={220} height={16} rx={3} fill="#22262e" stroke={L} strokeWidth={3} />
    {new Array(11).fill(0).map((_, i) => <rect key={i} x={-104 + i * 20.4} y={-612} width={4} height={40} fill="#22262e" />)}
    <rect x={-108} y={-616} width={216} height={6} rx={3} fill="#22262e" />
    {/* lantern room */}
    <circle cx={0} cy={-640} r={110 * glow} fill="url(#lampG)" opacity={0.9 * glow} />
    <rect x={-58} y={-690} width={116} height={92} fill="#ffe9a6" stroke={L} strokeWidth={5} />
    <rect x={-58} y={-690} width={116} height={92} fill="#fff6d6" opacity={0.5 * glow} />
    {[-29, 0, 29].map((x) => <line key={x} x1={x} y1={-690} x2={x} y2={-598} stroke={L} strokeWidth={4} />)}
    <circle cx={0} cy={-644} r={16} fill="#fffef4" />
    {/* dome */}
    <path d="M-70 -690 Q-66 -760 0 -770 Q66 -760 70 -690 Z" fill="#3f7f6e" stroke={L} strokeWidth={5} />
    <path d="M-30 -700 Q-26 -748 0 -756" stroke="#6fb3a0" strokeWidth={5} fill="none" strokeLinecap="round" />
    <circle cx={0} cy={-780} r={10} fill="#3f7f6e" stroke={L} strokeWidth={3} />
    <line x1={0} y1={-790} x2={0} y2={-830} stroke={L} strokeWidth={4} />
  </g>
);

// rotating light beam (screen-space), from (x, y)
export const Beam: React.FC<{ x: number; y: number; period?: number; len?: number; opacity?: number }> = ({ x, y, period = 6, len = 1600, opacity = 0.32 }) => {
  const { t } = useT();
  const a = (t / period) * Math.PI * 2;
  const side = Math.cos(a); // + = beam pointing right, − = left
  const visible = Math.abs(Math.sin(a)) * 0.5 + 0.5;
  const dir = side >= 0 ? 1 : -1;
  const spread = 0.12;
  const tip = (s: number) => [x + dir * len * Math.cos(s), y + len * Math.sin(s) * 0.12];
  const [x1, y1] = tip(-spread), [x2, y2] = tip(spread);
  return (
    <svg width={1080} height={1920} style={{ position: "absolute", inset: 0, mixBlendMode: "screen", pointerEvents: "none" }}>
      <defs>
        <linearGradient id={`beam${dir}`} x1={dir > 0 ? "0" : "1"} y1="0" x2={dir > 0 ? "1" : "0"} y2="0">
          <stop offset="0" stopColor="#fff2c2" stopOpacity="0.9" /><stop offset="1" stopColor="#fff2c2" stopOpacity="0" />
        </linearGradient>
      </defs>
      <polygon points={`${x},${y} ${x1},${y1 - 40} ${x2},${y2 + 40}`} fill={`url(#beam${dir})`} opacity={opacity * visible * Math.abs(side)} />
    </svg>
  );
};

// ── fishing boat (side view), origin = waterline centre. Faces left; dir=-1 mirrors.
export const Boat: React.FC<{ wave?: number }> = ({ wave = 0 }) => (
  <g transform={`rotate(${Math.sin(wave) * 3})`}>
    <path d="M-150 -10 L150 -10 L120 34 L-118 34 Z" fill="#1e2a40" stroke={L} strokeWidth={4} />
    <path d="M-140 4 L142 4" stroke="#b33a32" strokeWidth={7} />
    <rect x={-20} y={-74} width={110} height={64} fill="#dcd6c6" stroke={L} strokeWidth={4} />
    {[0, 1, 2].map((i) => <rect key={i} x={-8 + i * 32} y={-62} width={22} height={18} fill="#ffcf7a" stroke={L} strokeWidth={2} />)}
    <line x1={-70} y1={-10} x2={-70} y2={-150} stroke={L} strokeWidth={5} />
    <circle cx={-70} cy={-152} r={7} fill="#ffffff" />
    <circle cx={-70} cy={-120} r={8} fill="#3dff8a" style={{ filter: "drop-shadow(0 0 10px #3dff8a)" }} />
    {/* boatman */}
    <circle cx={-44} cy={-44} r={10} fill="#e8c9a6" stroke={L} strokeWidth={3} />
    <rect x={-52} y={-34} width={16} height={24} rx={4} fill="#c95b2c" stroke={L} strokeWidth={3} />
    <path d="M-56 -52 L-32 -52 L-36 -60 L-52 -60 Z" fill="#e2b13c" stroke={L} strokeWidth={2.5} />
  </g>
);

// ── wooden dock seen at an angle (foreground)
export const DockPlanks: React.FC<{ pts: [number, number][]; n?: number }> = ({ pts, n = 16 }) => {
  // pts: quad near-left, near-right, far-right, far-left
  const [a, b, c, d] = pts;
  const lerp = (p: number[], q: number[], k: number) => [p[0] + (q[0] - p[0]) * k, p[1] + (q[1] - p[1]) * k];
  return (
    <g>
      <polygon points={pts.map((p) => p.join(",")).join(" ")} fill="#6b4a32" stroke={L} strokeWidth={5} />
      {new Array(n).fill(0).map((_, i) => {
        const k = i / n;
        const p = lerp(a, d, k), q = lerp(b, c, k);
        return <line key={i} x1={p[0]} y1={p[1]} x2={q[0]} y2={q[1]} stroke="#4b3322" strokeWidth={3 - k * 2} />;
      })}
      <polygon points={`${a.join(",")} ${b.join(",")} ${b[0]},${b[1] + 40} ${a[0]},${a[1] + 40}`} fill="#4b3322" stroke={L} strokeWidth={4} />
    </g>
  );
};
