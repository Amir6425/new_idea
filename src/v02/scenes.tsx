import React from "react";
import { AbsoluteFill, interpolate, random, spring } from "remotion";
import { FONT_LATIN, FONT_NUM } from "../fonts";
import { Duffel, Hero, HeroHead, Expression } from "../characters/Hero";
import { at, clamp, NameTag, useT, Vignette } from "./ui";

const L = "#1E1A16";
const shake = (t: number, a: number, p: number, seed: string) => {
  const d = t - a;
  if (d < 0 || d > 0.6) return { x: 0, y: 0 };
  const k = p * Math.exp(-d * 8);
  const i = Math.floor(d * 60);
  return { x: (random(`${seed}x${i}`) - 0.5) * 2 * k, y: (random(`${seed}y${i}`) - 0.5) * 2 * k };
};
const blinkAt = (t: number, times: number[]) =>
  Math.max(0, ...times.map((b) => interpolate(t, [b, b + 0.06, b + 0.14], [0, 1, 0], clamp)));

const Bill: React.FC<{ x: number; y: number; r?: number; w?: number }> = ({ x, y, r = 0, w = 70 }) => (
  <g transform={`translate(${x} ${y}) rotate(${r})`}>
    <rect x={-w / 2} y={-w * 0.22} width={w} height={w * 0.44} rx={3} fill="#9fc79a" stroke="#3d6b45" strokeWidth={2.5} />
    <circle r={w * 0.11} fill="#5f8f66" />
  </g>
);

// ═════════════ Scene A — motel room, four bags on the bed
export const SceneRoom: React.FC = () => {
  const { t, f, fps } = useT();
  const tTen = at("ده"), tIn = at("توی"), tFour = at("چهار\u00a0تا"), tBed = at("روی");
  const push = interpolate(t, [0, 6], [1.0, 1.05]);
  // character acting
  let expr: Expression = "neutral";
  if (t >= tTen) expr = "shocked";
  if (t >= tBed) expr = "smug";
  const up = spring({ frame: f - Math.round(tTen * fps), fps, config: { damping: 12 } }) - spring({ frame: f - Math.round(tIn * fps), fps, config: { damping: 14 } });
  const hips = spring({ frame: f - Math.round(tBed * fps), fps, config: { damping: 14 } });
  const shoulder = 10 + up * 140 + hips * 30;
  const elbow = up * 30 - hips * 80;
  const look = t < tTen ? { x: -1, y: 0.7 } : t < tIn ? { x: 0, y: 0 } : t < tBed ? { x: -1, y: 0.8 } : { x: -0.6, y: 0.3 };
  const bagX = [190, 310, 430, 550];
  return (
    <AbsoluteFill style={{ background: "#2a1a14", overflow: "hidden" }}>
      <AbsoluteFill style={{ transform: `scale(${push})`, transformOrigin: "40% 55%" }}>
        <svg width={1080} height={1920} viewBox="0 0 1080 1920">
          <defs>
            <pattern id="panel" width="64" height="40" patternUnits="userSpaceOnUse">
              <rect width="64" height="40" fill="#5b3a29" />
              <rect width="3" height="40" fill="#3a2419" />
              <rect x="30" width="1.5" height="40" fill="#6a4632" />
            </pattern>
            <pattern id="carpet" width="22" height="22" patternUnits="userSpaceOnUse">
              <rect width="22" height="22" fill="#4a3226" />
              <circle cx="5" cy="6" r="1.6" fill="#5c4031" /><circle cx="15" cy="16" r="1.3" fill="#3c281e" />
            </pattern>
            <pattern id="floral" width="70" height="60" patternUnits="userSpaceOnUse">
              <rect width="70" height="60" fill="#c7a777" />
              <circle cx="16" cy="16" r="9" fill="#c9686a" /><circle cx="16" cy="16" r="3.5" fill="#f1d38d" />
              <circle cx="50" cy="42" r="8" fill="#7f9c7a" /><circle cx="50" cy="42" r="3" fill="#e6c27c" />
              <path d="M28 30 q8 -8 14 0" stroke="#6d8a5f" strokeWidth="3" fill="none" />
            </pattern>
            <radialGradient id="pinkGlow" cx="50%" cy="50%" r="50%">
              <stop offset="0" stopColor="#ff4fb0" stopOpacity="0.75" /><stop offset="1" stopColor="#ff4fb0" stopOpacity="0" />
            </radialGradient>
            <radialGradient id="lampGlow" cx="50%" cy="50%" r="50%">
              <stop offset="0" stopColor="#ffc46b" stopOpacity="0.8" /><stop offset="1" stopColor="#ffc46b" stopOpacity="0" />
            </radialGradient>
          </defs>
          {/* wall + floor */}
          <rect width={1080} height={1190} fill="url(#panel)" />
          <rect y={1170} width={1080} height={26} fill="#2c1a12" />
          <rect y={1190} width={1080} height={730} fill="url(#carpet)" />
          {/* door */}
          <rect x={40} y={380} width={240} height={800} fill="#6b4630" stroke={L} strokeWidth={6} />
          <rect x={70} y={420} width={180} height={300} fill="none" stroke="#4b2f20" strokeWidth={6} />
          <rect x={70} y={760} width={180} height={370} fill="none" stroke="#4b2f20" strokeWidth={6} />
          <circle cx={248} cy={800} r={11} fill="#c9a650" stroke={L} strokeWidth={4} />
          <rect x={130} y={455} width={60} height={34} rx={4} fill="#c9a650" />
          <text x={160} y={482} textAnchor="middle" fontFamily={FONT_LATIN} fontSize={26} fill="#3a2419">14</text>
          {/* window with pink neon through blinds */}
          <ellipse cx={520} cy={520} rx={420} ry={330} fill="url(#pinkGlow)" />
          <rect x={340} y={330} width={360} height={380} fill="#ff6cc0" stroke="#2a1810" strokeWidth={14} />
          {new Array(14).fill(0).map((_, i) => (
            <rect key={i} x={347} y={338 + i * 26.5} width={346} height={15} fill="#b8337e" opacity={0.9} />
          ))}
          {/* AC unit */}
          <rect x={410} y={740} width={220} height={100} rx={6} fill="#d8cfbd" stroke={L} strokeWidth={5} />
          {new Array(9).fill(0).map((_, i) => <rect key={i} x={425 + i * 22} y={755} width={10} height={70} fill="#b7ad99" />)}
          {/* dresser + TV + lamp (right) */}
          <rect x={790} y={900} width={290} height={280} fill="#6a4430" stroke={L} strokeWidth={6} />
          <rect x={810} y={930} width={250} height={100} fill="none" stroke="#4b2f20" strokeWidth={5} />
          <rect x={830} y={720} width={200} height={180} rx={16} fill="#2c2a2a" stroke={L} strokeWidth={6} />
          <rect x={850} y={738} width={160} height={130} rx={10} fill="#5c6a6a" />
          <ellipse cx={760} cy={850} rx={260} ry={200} fill="url(#lampGlow)" />
          <g transform="translate(-10 -250) scale(1.16)">
          {/* bed: headboard, side, top (floral), pillows */}
          <rect x={20} y={1060} width={70} height={420} rx={14} fill="#5a3522" stroke={L} strokeWidth={6} />
          <path d="M60 1240 L720 1240 L760 1340 L60 1340 Z" fill="url(#floral)" stroke={L} strokeWidth={6} />
          <path d="M60 1340 L760 1340 L760 1470 L60 1470 Z" fill="#a8885d" stroke={L} strokeWidth={6} />
          <path d="M60 1340 L760 1340 L760 1470 L60 1470 Z" fill="url(#floral)" opacity={0.55} />
          <rect x={60} y={1470} width={700} height={20} fill="#2a1a12" />
          <ellipse cx={150} cy={1250} rx={80} ry={36} fill="#efe6d2" stroke={L} strokeWidth={5} />
          {/* pink light falling on the bed */}
          <path d="M340 710 L700 710 L800 1340 L200 1340 Z" fill="#ff4fb0" opacity={0.12} />
          {/* bills on the bed and floor */}
          {[[700, 1300, 20], [180, 1320, -30], [760, 1660, 12], [560, 1700, -18], [330, 1640, 40]].map(([x, y, r], i) => <Bill key={i} x={x} y={y} r={r} />)}
          {/* the four duffel bags — highlighted one by one on "چهار تا ساک" */}
          {bagX.map((x, i) => {
            const a = tFour + i * 0.26;
            const g = interpolate(t, [a, a + 0.12, a + 0.7], [0, 1, 0.35], clamp);
            const pop = t > a ? 1 + 0.08 * Math.exp(-(t - a) * 9) : 1;
            return (
              <g key={i} transform={`translate(${x} ${1232}) scale(${pop * 1.2})`}>
                <ellipse cx={0} cy={66} rx={74} ry={14} fill="#000" opacity={0.35} />
                <g style={{ filter: g > 0.01 ? `drop-shadow(0 0 ${18 * g}px #5dff9b)` : undefined }}><Duffel hue={[140, 25, 210, 0][i]} /></g>
                {t > a && (
                  <g opacity={Math.min(1, g * 2)} transform="translate(0 -78)">
                    <circle r={24} fill="#22b866" stroke={L} strokeWidth={4} />
                    <text y={11} textAnchor="middle" fontFamily={FONT_NUM} fontSize={32} fill="#fff">{["۱", "۲", "۳", "۴"][i]}</text>
                  </g>
                )}
              </g>
            );
          })}
          </g>
          {/* shadow under the character */}
          <ellipse cx={880} cy={1650} rx={150} ry={28} fill="#000" opacity={0.35} />
        </svg>
        {/* the character */}
        <div style={{ position: "absolute", left: 730, top: 720 }}>
          <Hero width={340} expression={expr} blink={blinkAt(t, [0.9, 3.6, 5.3])} look={look}
            armL={{ shoulder, elbow }} armR={{ shoulder, elbow }} />
        </div>
        <NameTag text="تو" x={850} y={630} at={0.25} />
      </AbsoluteFill>
      <Vignette s={0.75} />
    </AbsoluteFill>
  );
};

// ═════════════ Scene B — peeking through the blinds; police lights on "الان"
export const SceneBlinds: React.FC = () => {
  const { t } = useT();
  const tNow = at("الان");
  const tHard = at("قسمت");
  const push = interpolate(t, [5.6, 9.4], [1.0, 1.1]);
  const sh = shake(t, tNow, 26, "now");
  const expr: Expression = t >= tNow ? "shocked" : "worried";
  const lookX = t < tNow ? Math.sin((t - 5.6) * 3.2) * 0.9 : 0;
  const police = t >= tNow ? interpolate(t, [tNow, tNow + 0.12], [0, 1], clamp) : 0;
  const redOn = Math.floor((t - tNow) * 6) % 2 === 0;
  const dim = interpolate(t, [tHard, tHard + 0.5], [1, 0.7], clamp);
  // slats with a pulled-open gap around the eyes
  const eyeY = 1080;
  const slats = new Array(28).fill(0).map((_, i) => {
    const y0 = -20 + i * 72;
    const d = y0 + 29 - eyeY;
    const near = Math.exp(-((d / 170) ** 2));
    const sign = d < 0 ? -1 : 1;
    const amp = 150 * near;
    const pts = new Array(23).fill(0).map((__, k) => {
      const x = -20 + k * 50;
      const off = sign * amp * Math.exp(-(((x - 540) / 300) ** 2));
      return [x, y0 + off] as const;
    });
    const top = pts.map(([x, y]) => `${x},${y}`).join(" ");
    const bot = [...pts].reverse().map(([x, y]) => `${x},${y + 56}`).join(" ");
    return <polygon key={i} points={`${top} ${bot}`} fill="url(#slat)" stroke="#6f6656" strokeWidth={3} />;
  });
  return (
    <AbsoluteFill style={{ background: "#120d14", overflow: "hidden" }}>
      <AbsoluteFill style={{ transform: `scale(${push}) translate(${sh.x}px,${sh.y}px)`, transformOrigin: "50% 56%" }}>
        {/* the face behind the blinds */}
        <AbsoluteFill style={{ background: "radial-gradient(circle at 50% 55%, #3a2a2f, #0e0a10 70%)" }} />
        <div style={{ position: "absolute", left: -10, top: 250, filter: `brightness(${dim})` }}>
          <svg viewBox="110 20 190 260" width={1100}>
            <HeroHead expression={expr} look={{ x: lookX, y: 0 }} sweat={1} blink={blinkAt(t, [6.4, 7.6])} />
          </svg>
        </div>
        {/* blinds */}
        {/* fingers pulling the lower slat down (drawn behind the slats, fingertips peek over the edge) */}
        {[455, 560].map((x, i) => (
          <div key={i} style={{ position: "absolute", left: x, top: 1105, width: 70, height: 170, borderRadius: 35, background: "#C68A5C",
            border: `5px solid ${L}`, transform: `rotate(${i ? 8 : -8}deg)` }}>
            <div style={{ position: "absolute", left: 14, top: 10, width: 34, height: 28, borderRadius: 12, background: "#e2b08a" }} />
          </div>
        ))}
        <svg width={1080} height={1920} style={{ position: "absolute", inset: 0 }}>
          <defs>
            <linearGradient id="slat" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0" stopColor="#cfc3a8" /><stop offset="0.5" stopColor="#b9ad92" /><stop offset="1" stopColor="#8d826b" />
            </linearGradient>
          </defs>
          {slats}
        </svg>
        {/* cool night light from outside */}
        <AbsoluteFill style={{ background: "linear-gradient(180deg, rgba(80,110,255,.12), transparent 60%)", mixBlendMode: "screen" }} />
        {police > 0 && (
          <AbsoluteFill style={{ mixBlendMode: "screen", opacity: police,
            background: redOn ? "radial-gradient(circle at 15% 40%, rgba(255,30,50,.75), transparent 60%)" : "radial-gradient(circle at 85% 40%, rgba(40,90,255,.75), transparent 60%)" }} />
        )}
      </AbsoluteFill>
      <AbsoluteFill style={{ background: "white", opacity: interpolate(t, [tNow, tNow + 0.02, tNow + 0.2], [0, 0.5, 0], clamp) }} />
      <Vignette s={0.85} />
    </AbsoluteFill>
  );
};

// ═════════════ Scene C — parking lot, the money trail
export const SceneLot: React.FC = () => {
  const { t, f } = useT();
  const t0 = at("چون");
  const tTrail = at("رد");
  const prog = interpolate(t, [t0 - 0.3, t0 + 2.9], [0, 1], clamp);
  const ease = 1 - (1 - prog) ** 1.6;
  const hx = interpolate(ease, [0, 1], [300, 560]);
  const hy = interpolate(ease, [0, 1], [1000, 1180]);
  const hs = interpolate(ease, [0, 1], [0.55, 0.74]);
  const bob = Math.abs(Math.sin(f * 0.42)) * 10 * hs;
  const sway = Math.sin(f * 0.42) * 2.5;
  // bills dropped along the path
  const drops = [0.12, 0.3, 0.48, 0.66, 0.84].map((p, i) => ({
    p, x: interpolate(1 - (1 - p) ** 1.6, [0, 1], [330, 610]) + (random(`bx${i}`) - 0.5) * 80,
    y: interpolate(1 - (1 - p) ** 1.6, [0, 1], [1150, 1640]) + random(`by${i}`) * 30, r: random(`br${i}`) * 80 - 40,
  }));
  const trail = interpolate(t, [tTrail - 0.1, tTrail + 0.7], [0, 1], clamp);
  const push = interpolate(t, [9, 12.4], [1.05, 1.0]);
  return (
    <AbsoluteFill style={{ background: "#0b0f22", overflow: "hidden" }}>
      <AbsoluteFill style={{ transform: `scale(${push})` }}>
        <svg width={1080} height={1920}>
          <defs>
            <linearGradient id="sky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#090c1f" /><stop offset="1" stopColor="#2a1d45" /></linearGradient>
            <linearGradient id="lot" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#24202c" /><stop offset="1" stopColor="#121016" /></linearGradient>
          </defs>
          <rect width={1080} height={1150} fill="url(#sky)" />
          {new Array(30).fill(0).map((_, i) => <circle key={i} cx={random(`sx${i}`) * 1080} cy={random(`sy${i}`) * 420} r={1.4 + random(`sr${i}`) * 1.2} fill="#cfd6ff" opacity={0.5} />)}
          {/* motel building: two floors of doors */}
          <rect x={-20} y={540} width={1120} height={620} fill="#3a2e40" stroke={L} strokeWidth={6} />
          <rect x={-20} y={520} width={1120} height={40} fill="#5a3a3a" stroke={L} strokeWidth={6} />
          <rect x={-20} y={835} width={1120} height={26} fill="#2a2030" />
          {new Array(16).fill(0).map((_, i) => <rect key={i} x={-10 + i * 72} y={790} width={8} height={48} fill="#55465c" />)}
          <rect x={-20} y={786} width={1120} height={8} fill="#6b5a70" />
          {new Array(7).fill(0).map((_, i) => {
            const x = 30 + i * 150;
            const open = i === 2;
            return (
              <g key={i}>
                <rect x={x} y={610} width={80} height={170} fill="#6b4630" stroke={L} strokeWidth={4} />
                <circle cx={x + 120} cy={640} r={10} fill="#ffd27a" opacity={0.9} />
                <rect x={x} y={930} width={90} height={220} fill={open ? "#ffcf7d" : "#6b4630"} stroke={L} strokeWidth={5} />
                <text x={x + 45} y={915} textAnchor="middle" fontFamily={FONT_LATIN} fontSize={22} fill="#d9c9a0">{10 + i + 2}</text>
                <rect x={x + 108} y={960} width={30} height={60} fill="#20283d" stroke={L} strokeWidth={4} />
              </g>
            );
          })}
          {/* light spilling from the open door (room 14) */}
          <path d="M330 1150 L420 1150 L560 1500 L180 1500 Z" fill="#ffcf7d" opacity={0.16} />
          {/* asphalt */}
          <rect y={1150} width={1080} height={770} fill="url(#lot)" />
          {[0, 1, 2, 3, 4].map((i) => <path key={i} d={`M${120 + i * 230} 1160 L${-60 + i * 300} 1920`} stroke="#d9d4c4" strokeWidth={10} opacity={0.35} />)}
          {/* neon sign */}
          <rect x={900} y={300} width={22} height={860} fill="#2a2430" stroke={L} strokeWidth={5} />
          <rect x={720} y={250} width={330} height={210} rx={16} fill="#18121c" stroke={L} strokeWidth={6} />
          <text x={885} y={350} textAnchor="middle" fontFamily={FONT_LATIN} fontSize={84} fill="#ff4fa8"
            style={{ filter: "drop-shadow(0 0 10px #ff4fa8) drop-shadow(0 0 28px #ff4fa8)" }} opacity={0.9 + 0.1 * Math.sin(f * 1.3)}>MOTEL</text>
          <text x={885} y={420} textAnchor="middle" fontFamily={FONT_LATIN} fontSize={38} fill="#4df0ff" letterSpacing={6}
            style={{ filter: "drop-shadow(0 0 10px #4df0ff)" }}>VACANCY</text>
          {/* neon reflection on wet asphalt */}
          <rect x={790} y={1180} width={190} height={560} fill="#ff4fa8" opacity={0.12} style={{ filter: "blur(18px)" }} />
          {/* parked car */}
          <path d="M20 1330 Q30 1240 120 1230 L170 1180 Q200 1160 300 1165 L370 1230 Q430 1240 440 1330 Z" fill="#26324a" stroke={L} strokeWidth={6} />
          <path d="M180 1192 L290 1190 L340 1232 L150 1232 Z" fill="#8ea6c4" opacity={0.5} stroke={L} strokeWidth={4} />
          <circle cx={110} cy={1335} r={40} fill="#111" stroke={L} strokeWidth={6} /><circle cx={350} cy={1335} r={40} fill="#111" stroke={L} strokeWidth={6} />
          <rect x={420} y={1262} width={24} height={20} fill="#ff3030" style={{ filter: "drop-shadow(0 0 10px #ff3030)" }} />
          {/* trail of dropped bills */}
          {trail > 0 && (
            <polyline points={[[375, 1150], ...drops.map((d) => [d.x, d.y]), [hx, hy + 260 * hs]].map((p) => p.join(",")).join(" ")}
              fill="none" stroke="#5dff9b" strokeWidth={7} strokeDasharray="4 18" strokeLinecap="round" pathLength={1}
              style={{ strokeDasharray: `${trail} 1`, filter: "drop-shadow(0 0 8px #5dff9b)" }} opacity={0.9} />
          )}
          {drops.map((d, i) => (prog > d.p ? (
            <g key={i}>
              <Bill x={d.x} y={d.y} r={d.r} w={64} />
              {trail > (i + 1) / 6 && [0, 0.4].map((o, k) => {
                const ph = ((t - tTrail) * 1.6 + o) % 1;
                return <circle key={k} cx={d.x} cy={d.y} r={20 + ph * 60} fill="none" stroke="#ff4b4b" strokeWidth={4} opacity={1 - ph} />;
              })}
            </g>
          ) : null))}
          <ellipse cx={hx + 200 * hs} cy={hy + 900 * hs} rx={150 * hs} ry={24 * hs} fill="#000" opacity={0.4} />
        </svg>
        {/* the character walking with two bags */}
        <div style={{ position: "absolute", left: hx, top: hy - bob, transform: `rotate(${sway}deg)`, transformOrigin: "50% 100%" }}>
          <Hero width={400 * hs} expression="worried" look={{ x: 0.6, y: 0.4 }} carry sweat={0.8}
            armL={{ shoulder: 8, elbow: 0 }} armR={{ shoulder: 8, elbow: 0 }} blink={blinkAt(t, [10.2, 11.5])} />
        </div>
      </AbsoluteFill>
      <Vignette s={0.7} />
    </AbsoluteFill>
  );
};
