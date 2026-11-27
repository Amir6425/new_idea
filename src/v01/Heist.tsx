import { getLength, getPointAtLength as gp, getTangentAtLength as gt } from "@remotion/paths";

const getPointAtLength = (d: string, l: number) => gp(d, l) ?? { x: 0, y: 0 };
const getTangentAtLength = (d: string, l: number) => gt(d, l) ?? { x: 1, y: 0 };
import React from "react";
import {
  AbsoluteFill,
  Audio,
  Easing,
  interpolate,
  random,
  Sequence,
  spring,
  staticFile,
  useCurrentFrame,
  useVideoConfig,
} from "remotion";
import { FONT_LATIN as FONT_NUM } from "../fonts";
import { BEAT, CHUNKS } from "./words";

export const heistSchema = {
  yellow: "#FFD23F",
  cream: "#F4EAD5",
  money: "#5DFF9B",
  neon: "#FF3D8B",
  captionSize: 58,
  captionY: 1430, // centre of the caption line (bottom of the frame, above Instagram's caption area)
};
type Props = typeof heistSchema;

const clamp = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;
const useT = () => {
  const f = useCurrentFrame();
  const { fps } = useVideoConfig();
  return { f, fps, t: f / fps, s: (sec: number) => Math.round(sec * fps) };
};

// decaying camera shake that starts at `at` (seconds)
const shake = (t: number, at: number, power: number, seed: string) => {
  const d = t - at;
  if (d < 0 || d > 0.5) return { x: 0, y: 0 };
  const k = power * Math.exp(-d * 9);
  const i = Math.floor(d * 60);
  return { x: (random(`${seed}x${i}`) - 0.5) * 2 * k, y: (random(`${seed}y${i}`) - 0.5) * 2 * k };
};

// ───────────────────────── shared pieces
const Bill: React.FC<{ w?: number; style?: React.CSSProperties }> = ({ w = 150, style }) => (
  <div
    style={{
      width: w, height: w * 0.43, borderRadius: w * 0.04,
      background: "linear-gradient(135deg,#9fc79a 0%,#6f9f72 50%,#8db98a 100%)",
      boxShadow: "0 6px 16px rgba(0,0,0,.45)", position: "relative", ...style,
    }}
  >
    <div style={{ position: "absolute", inset: w * 0.035, border: `${Math.max(1, w * 0.012)}px solid #3d6b45`, borderRadius: w * 0.02 }} />
    <div style={{ position: "absolute", left: "50%", top: "50%", width: w * 0.24, height: w * 0.24, marginLeft: -w * 0.12,
      marginTop: -w * 0.12, borderRadius: "50%", background: "#4f7f56", opacity: 0.8 }} />
    <div style={{ position: "absolute", left: w * 0.08, top: w * 0.06, fontFamily: FONT_NUM, fontSize: w * 0.11, color: "#2f5a37" }}>100</div>
    <div style={{ position: "absolute", right: w * 0.08, bottom: w * 0.05, fontFamily: FONT_NUM, fontSize: w * 0.11, color: "#2f5a37" }}>100</div>
  </div>
);

const Grain: React.FC = () => {
  const { f } = useT();
  return (
    <AbsoluteFill style={{ mixBlendMode: "overlay", opacity: 0.22, pointerEvents: "none" }}>
      <svg width="100%" height="100%">
        <filter id="grain">
          <feTurbulence type="fractalNoise" baseFrequency="0.85" numOctaves="2" seed={f % 12} />
        </filter>
        <rect width="100%" height="100%" filter="url(#grain)" />
      </svg>
    </AbsoluteFill>
  );
};

const Vignette: React.FC<{ strength?: number }> = ({ strength = 0.75 }) => (
  <AbsoluteFill style={{ background: `radial-gradient(ellipse at 50% 45%, transparent 35%, rgba(0,0,0,${strength}) 100%)` }} />
);

const Flash: React.FC<{ at: number; color?: string; peak?: number }> = ({ at, color = "white", peak = 0.7 }) => {
  const { t } = useT();
  const o = interpolate(t, [at - 0.01, at, at + 0.22], [0, peak, 0], clamp);
  return <AbsoluteFill style={{ background: color, opacity: o }} />;
};

// ───────────────────────── scene A: "You just stole $10 million."
const SceneMoney: React.FC<Props> = ({ yellow }) => {
  const { t, fps, f } = useT();
  const p = interpolate(t, [BEAT.tenStart, BEAT.millionLock], [0, 1], { ...clamp, easing: Easing.bezier(0.3, 0, 0.2, 1) });
  const value = Math.round(p * 10_000_000);
  const lock = spring({ frame: f - Math.round(BEAT.millionLock * fps), fps, config: { damping: 9, stiffness: 180 } });
  const punch = t >= BEAT.millionLock ? 1 + 0.12 * (1 - lock) : 1;
  const intro = spring({ frame: f - 2, fps, config: { damping: 14 } });
  const alarm = t > BEAT.stole ? 0.25 + 0.25 * Math.sin((t - BEAT.stole) * Math.PI * 4) : 0;
  const sh = shake(t, BEAT.millionLock, 18, "lock");
  const push = interpolate(t, [0, 2.6], [1, 1.12]);
  const speed = interpolate(t, [0, BEAT.tenStart, BEAT.millionLock], [0.6, 1, 3.2], clamp);

  return (
    <AbsoluteFill style={{ background: "radial-gradient(ellipse at 50% 40%, #0f2a1b 0%, #050b08 70%)", overflow: "hidden" }}>
      {/* red alarm glow from the top */}
      <AbsoluteFill style={{ background: "radial-gradient(ellipse at 50% -10%, rgba(255,40,40,.9), transparent 55%)", opacity: alarm }} />
      <AbsoluteFill style={{ transform: `scale(${push}) translate(${sh.x}px,${sh.y}px)` }}>
        {/* falling bills, back layer blurred */}
        {new Array(46).fill(0).map((_, i) => {
          const depth = random(`d${i}`);
          const x = random(`x${i}`) * 1180 - 50;
          const fall = (random(`o${i}`) * 2400 + t * (500 + depth * 700) * speed) % 2400;
          const rot = random(`r${i}`) * 360 + t * (random(`rs${i}`) - 0.5) * 300;
          const w = 90 + depth * 120;
          return (
            <div key={i} style={{ position: "absolute", left: x, top: fall - 300, transform: `rotate(${rot}deg) rotateX(${rot * 1.3}deg)`,
              filter: `blur(${(1 - depth) * 5}px)`, opacity: 0.25 + depth * 0.6 }}>
              <Bill w={w} />
            </div>
          );
        })}
        {/* the counter */}
        <AbsoluteFill style={{ justifyContent: "center", alignItems: "center", paddingBottom: 260 }}>
          <div style={{ transform: `scale(${intro * punch})`, textAlign: "center" }}>
            <div style={{ fontFamily: FONT_NUM, fontSize: 168, color: t >= BEAT.millionLock ? yellow : "#EDE3C8", letterSpacing: -2,
              textShadow: `0 0 ${t >= BEAT.millionLock ? 60 : 25}px rgba(255,210,63,.55), 0 10px 30px rgba(0,0,0,.8)`,
              fontVariantNumeric: "tabular-nums", direction: "ltr" }}>
              ${value.toLocaleString("en-US")}
            </div>
          </div>
        </AbsoluteFill>
      </AbsoluteFill>
      <Flash at={BEAT.millionLock} color="#fff6d0" peak={0.55} />
      <Vignette />
    </AbsoluteFill>
  );
};

// ───────────────────────── scene B/C: motel room, four bags, lights die, NOW
const Duffel: React.FC<{ hue: number }> = ({ hue }) => (
  <div style={{ position: "relative", width: 200, height: 118 }}>
    {/* handles */}
    <div style={{ position: "absolute", left: 52, top: -34, width: 96, height: 60, border: "9px solid #111a14", borderBottom: "none",
      borderRadius: "50px 50px 0 0" }} />
    {/* money peeking out */}
    {[-34, -8, 20].map((r, i) => (
      <div key={i} style={{ position: "absolute", left: 40 + i * 38, top: -14, transform: `rotate(${r}deg)` }}><Bill w={64} /></div>
    ))}
    <div style={{ position: "absolute", inset: 0, borderRadius: "70px / 50px",
      background: `linear-gradient(180deg, hsl(${hue},22%,24%) 0%, hsl(${hue},24%,13%) 100%)`,
      boxShadow: "inset 0 -14px 24px rgba(0,0,0,.5), inset 0 8px 14px rgba(255,255,255,.08)" }} />
    {/* zipper */}
    <div style={{ position: "absolute", left: 22, right: 22, top: 18, height: 6, borderRadius: 3, background: "#b8a77a", opacity: 0.8 }} />
    <div style={{ position: "absolute", left: 30, right: 30, bottom: 26, height: 4, borderRadius: 2, background: "rgba(0,0,0,.45)" }} />
  </div>
);

const SceneMotel: React.FC<Props> = ({ neon }) => {
  const { t, f, fps } = useT();
  // neon flickers until the word "motel", then holds
  const flick = t < BEAT.motelWord ? (random(`n${Math.floor(f / 2)}`) > 0.55 ? 1 : 0.15) : 0.92 + 0.08 * Math.sin(f * 1.7);
  const lamp = interpolate(t, [BEAT.hardPart, BEAT.hardPart + 0.5], [1, 0.12], clamp);
  const zoom = interpolate(t, [BEAT.motelCut, BEAT.hardPart, BEAT.now], [1, 1.07, 1.22], clamp);
  const beat = t > BEAT.starts && t < BEAT.now ? 1 + 0.02 * Math.max(0, Math.sin((t - BEAT.starts) * Math.PI * 4.5)) : 1;
  const sh = [...BEAT.bags.map((b, i) => shake(t, b, 9, `b${i}`)), shake(t, BEAT.now, 34, "now")].reduce(
    (a, b) => ({ x: a.x + b.x, y: a.y + b.y }), { x: 0, y: 0 });
  const police = t >= BEAT.now ? interpolate(t, [BEAT.now, BEAT.now + 0.15], [0, 1], clamp) : 0;
  const redOn = Math.floor((t - BEAT.now) * 6) % 2 === 0;
  const sweep = (t - BEAT.now) * 260;

  return (
    <AbsoluteFill style={{ background: "#0b0810", overflow: "hidden" }}>
      <AbsoluteFill style={{ transform: `scale(${zoom * beat}) translate(${sh.x}px,${sh.y}px)`, transformOrigin: "50% 62%" }}>
        {/* wall */}
        <AbsoluteFill style={{ background: "linear-gradient(180deg,#24162b 0%,#160e1b 55%,#0c0910 100%)" }} />
        {/* wallpaper stripes */}
        <AbsoluteFill style={{ backgroundImage: "repeating-linear-gradient(90deg, rgba(255,255,255,.025) 0 2px, transparent 2px 70px)" }} />
        {/* window with blinds + neon outside */}
        <div style={{ position: "absolute", left: 190, top: 210, width: 700, height: 430, background: "#07050a",
          border: "14px solid #2b1d26", boxShadow: `0 0 ${120 * flick}px rgba(255,61,139,${0.35 * flick})`, overflow: "hidden" }}>
          <AbsoluteFill style={{ justifyContent: "center", alignItems: "center", flexDirection: "column" }}>
            <div style={{ fontFamily: FONT_NUM, fontSize: 150, color: neon, opacity: flick, letterSpacing: 10, direction: "ltr",
              textShadow: `0 0 20px ${neon}, 0 0 60px ${neon}, 0 0 110px ${neon}` }}>MOTEL</div>
            <div style={{ fontFamily: FONT_NUM, fontSize: 46, color: "#4df0ff", opacity: 0.85, letterSpacing: 8, marginTop: -10,
              textShadow: "0 0 18px #4df0ff, 0 0 40px #4df0ff" }}>VACANCY</div>
          </AbsoluteFill>
          <AbsoluteFill style={{ backgroundImage: "repeating-linear-gradient(180deg, rgba(40,28,36,.55) 0 5px, transparent 5px 30px)" }} />
        </div>
        {/* neon spill on the wall */}
        <AbsoluteFill style={{ background: `radial-gradient(ellipse at 50% 22%, rgba(255,61,139,${0.28 * flick}), transparent 55%)` }} />
        {/* warm bedside lamp */}
        <AbsoluteFill style={{ background: "radial-gradient(circle at 8% 66%, rgba(255,170,80,.55), transparent 42%)", opacity: lamp }} />
        <div style={{ position: "absolute", left: 30, top: 1010, width: 120, height: 90, borderRadius: "10px 10px 40px 40px",
          background: "#f2c27a", opacity: 0.3 + 0.7 * lamp, boxShadow: `0 0 ${80 * lamp}px rgba(255,180,90,.9)` }} />
        {/* bed */}
        <div style={{ position: "absolute", left: 110, top: 830, width: 860, height: 300, borderRadius: "30px 30px 0 0",
          background: "linear-gradient(180deg,#4a2d1f,#2d1a12)", boxShadow: "inset 0 10px 30px rgba(0,0,0,.4)" }} />
        <div style={{ position: "absolute", left: 160, top: 960, width: 300, height: 110, borderRadius: 40, background: "#e9e1d3", opacity: 0.9 }} />
        <div style={{ position: "absolute", left: 620, top: 960, width: 300, height: 110, borderRadius: 40, background: "#e9e1d3", opacity: 0.9 }} />
        <div style={{ position: "absolute", left: 70, top: 1080, width: 940, height: 330, borderRadius: "36px 36px 18px 18px",
          background: "linear-gradient(180deg,#7a2236 0%,#4e1322 100%)", boxShadow: "0 30px 60px rgba(0,0,0,.6)" }} />
        <div style={{ position: "absolute", left: 70, top: 1080, width: 940, height: 26, borderRadius: "36px 36px 0 0", background: "#efe7d8" }} />
        {/* the four bags drop on "in / four / duffel / bags" */}
        {BEAT.bags.map((b, i) => {
          const s = spring({ frame: f - Math.round((b - 0.12) * fps), fps, config: { damping: 11, stiffness: 160 } });
          const y = interpolate(s, [0, 1], [-1300, 0]);
          const squash = t > b ? 1 + 0.08 * Math.exp(-(t - b) * 10) : 1;
          const x = [130, 335, 545, 750][i];
          const yy = [1035, 1065, 1045, 1070][i];
          return (
            <React.Fragment key={i}>
              <div style={{ position: "absolute", left: x + 10, top: yy + 105, width: 180, height: 26, borderRadius: "50%",
                background: "rgba(0,0,0,.5)", filter: "blur(8px)", opacity: s, transform: `scaleX(${0.4 + 0.6 * s})` }} />
              <div style={{ position: "absolute", left: x, top: yy + y, transform: `scale(${squash},${2 - squash}) rotate(${(i - 1.5) * 3}deg)`,
                transformOrigin: "50% 100%", opacity: t > b - 0.3 ? 1 : 0 }}>
                <Duffel hue={[140, 30, 210, 0][i]} />
              </div>
            </React.Fragment>
          );
        })}
      </AbsoluteFill>
      {/* lights die on "the hard part" */}
      <AbsoluteFill style={{ background: "black", opacity: interpolate(t, [BEAT.hardPart, BEAT.hardPart + 0.6], [0, 0.35], clamp) }} />
      <Vignette strength={interpolate(t, [BEAT.hardPart, BEAT.starts], [0.7, 0.95], clamp)} />
      {/* NOW: police lights */}
      {police > 0 && (
        <>
          <AbsoluteFill style={{ mixBlendMode: "screen", opacity: police * 0.85,
            background: redOn
              ? `conic-gradient(from ${sweep}deg at 0% 30%, rgba(255,30,40,.0), rgba(255,30,40,.85) 12%, rgba(255,30,40,0) 26%)`
              : `conic-gradient(from ${-sweep}deg at 100% 30%, rgba(40,90,255,0), rgba(40,90,255,.85) 12%, rgba(40,90,255,0) 26%)` }} />
          <AbsoluteFill style={{ background: redOn ? "rgba(255,0,30,.1)" : "rgba(0,60,255,.1)", opacity: police }} />
        </>
      )}
      <Flash at={BEAT.now} color="#ffffff" peak={0.55} />
    </AbsoluteFill>
  );
};

// ───────────────────────── scene D: every dollar leaves a trail
const ROUTE = "M 150 1500 C 260 1300, 220 1180, 420 1100 S 640 1040, 610 880 S 520 640, 760 600 S 980 470, 900 300";
const STREETS = [
  "M 0 300 L 1080 360", "M 0 620 L 1080 560", "M 0 900 L 1080 960", "M 0 1180 L 1080 1120", "M 0 1460 L 1080 1500",
  "M 200 0 L 260 1920", "M 480 0 L 430 1920", "M 760 0 L 800 1920", "M 980 0 L 940 1920", "M 0 1700 L 1080 200",
];
const SceneTrail: React.FC<Props> = ({ money, yellow }) => {
  const { t, f, fps } = useT();
  const len = getLength(ROUTE);
  const prog = interpolate(t, [BEAT.trailCut + 0.1, BEAT.trailWord + 0.25], [0, 1], { ...clamp, easing: Easing.inOut(Easing.cubic) });
  const head = getPointAtLength(ROUTE, Math.max(1, prog * len));
  const tan = getTangentAtLength(ROUTE, Math.max(1, prog * len));
  const ang = (Math.atan2(tan.y, tan.x) * 180) / Math.PI;
  const dots = Math.floor((prog * len) / 26);
  const lock = spring({ frame: f - Math.round(BEAT.trailWord * fps), fps, config: { damping: 12 } });
  const cam = interpolate(t, [BEAT.trailCut, BEAT.end], [1.12, 1.0], clamp);
  const pings = [0.25, 0.5, 0.75];

  return (
    <AbsoluteFill style={{ background: "radial-gradient(ellipse at 50% 50%, #0b1a14 0%, #030806 80%)", overflow: "hidden" }}>
      <AbsoluteFill style={{ transform: `scale(${cam})` }}>
        <svg width={1080} height={1920} style={{ position: "absolute" }}>
          {STREETS.map((d, i) => <path key={i} d={d} stroke="#16362a" strokeWidth={i === 9 ? 26 : 16} fill="none" />)}
          {STREETS.map((d, i) => <path key={`c${i}`} d={d} stroke="#1f4a39" strokeWidth={2} strokeDasharray="18 22" fill="none" opacity={0.6} />)}
          {/* the trail */}
          {new Array(dots).fill(0).map((_, i) => {
            const p = getPointAtLength(ROUTE, i * 26);
            const age = (prog * len - i * 26) / len;
            return <circle key={i} cx={p.x} cy={p.y} r={7} fill={money} opacity={Math.max(0.25, 1 - age * 1.4)}
              style={{ filter: `drop-shadow(0 0 8px ${money})` }} />;
          })}
          {/* tracking pings once the head passes a point */}
          {pings.map((pp, i) => {
            if (prog < pp) return null;
            const p = getPointAtLength(ROUTE, pp * len);
            const passT = (prog - pp) * 3;
            return [0, 0.35].map((o, k) => {
              const r = ((passT + o) % 1) * 110;
              return <circle key={`${i}${k}`} cx={p.x} cy={p.y} r={r} fill="none" stroke="#ff4b4b" strokeWidth={4} opacity={1 - ((passT + o) % 1)} />;
            });
          })}
        </svg>
        {/* the dollar at the head of the trail */}
        <div style={{ position: "absolute", left: head.x - 75, top: head.y - 32, transform: `rotate(${ang}deg)`,
          filter: `drop-shadow(0 0 24px ${money})` }}>
          <Bill w={150} />
        </div>
        {/* crosshair locks on "trail" */}
        {t >= BEAT.trailWord - 0.05 && (
          <div style={{ position: "absolute", left: head.x - 130, top: head.y - 130, width: 260, height: 260,
            transform: `scale(${2.2 - 1.2 * lock}) rotate(${(1 - lock) * 90}deg)`, opacity: lock }}>
            {[0, 90, 180, 270].map((r) => (
              <div key={r} style={{ position: "absolute", inset: 0, transform: `rotate(${r}deg)` }}>
                <div style={{ position: "absolute", left: 0, top: 0, width: 60, height: 60, borderLeft: "7px solid #ff3b3b",
                  borderTop: "7px solid #ff3b3b" }} />
              </div>
            ))}
            <div style={{ position: "absolute", left: 120, top: 120, width: 20, height: 20, borderRadius: 10, background: yellow }} />
          </div>
        )}
      </AbsoluteFill>
      <Flash at={BEAT.trailWord} color="#ff3030" peak={0.25} />
      <Vignette />
    </AbsoluteFill>
  );
};

// ───────────────────────── captions: max 3 words, bottom, active word yellow / others cream
const Captions: React.FC<Props> = ({ yellow, cream, captionSize, captionY }) => {
  const { t, fps, f } = useT();
  const idx = CHUNKS.findIndex((c, i) => {
    const start = c[0].t - 0.06;
    const next = CHUNKS[i + 1];
    const stop = Math.min(next ? next[0].t - 0.06 : Infinity, c[c.length - 1].end + 0.55);
    return t >= start && t < stop;
  });
  if (idx < 0) return null;
  const chunk = CHUNKS[idx];
  const inF = f - Math.round((chunk[0].t - 0.06) * fps);
  const pop = spring({ frame: inF, fps, config: { damping: 14, stiffness: 220 } });
  return (
    <AbsoluteFill style={{ pointerEvents: "none" }}>
      <div style={{ position: "absolute", left: 80, right: 80, top: captionY - captionSize, height: captionSize * 2,
        display: "flex", justifyContent: "center", alignItems: "center", gap: captionSize * 0.4, direction: "ltr",
        transform: `translateY(${(1 - pop) * 26}px) scale(${0.9 + 0.1 * pop})`, opacity: pop }}>
        {chunk.map((w, i) => {
          const nextT = chunk[i + 1]?.t ?? Infinity;
          const active = t >= w.t - 0.03 && t < nextT - 0.03;
          const ws = spring({ frame: f - Math.round((w.t - 0.03) * fps), fps, config: { damping: 12, stiffness: 260 } });
          const scale = active ? 1 + 0.08 * ws : 1;
          return (
            <span key={i} style={{ fontFamily: FONT_NUM, fontSize: captionSize, lineHeight: 1, color: active ? yellow : cream,
              transform: `scale(${scale})`, display: "inline-block",
              textShadow: `0 4px 0 rgba(0,0,0,.55), 0 0 22px rgba(0,0,0,.85)${active ? `, 0 0 26px ${yellow}66` : ""}`,
              WebkitTextStroke: "1.5px rgba(0,0,0,.35)" }}>
              {w.w}
            </span>
          );
        })}
      </div>
    </AbsoluteFill>
  );
};

// ───────────────────────── whip-pan transition wrapper
const Whip: React.FC<{ from: number; dir?: 1 | -1; children: React.ReactNode }> = ({ from, dir = 1, children }) => {
  const { t } = useT();
  const k = interpolate(t, [from, from + 0.22], [1, 0], { ...clamp, easing: Easing.out(Easing.cubic) });
  return (
    <AbsoluteFill style={{ transform: `translateX(${dir * k * 1080}px)`, filter: k > 0.01 ? `blur(${k * 26}px)` : undefined }}>
      {children}
    </AbsoluteFill>
  );
};

export const Heist: React.FC<Props> = (props) => {
  const { fps } = useVideoConfig();
  const s = (x: number) => Math.round(x * fps);
  return (
    <AbsoluteFill style={{ background: "black" }}>
      <Sequence durationInFrames={s(BEAT.motelCut + 0.25)}><SceneMoney {...props} /></Sequence>
      <Sequence from={0} durationInFrames={s(BEAT.trailCut + 0.25)} layout="none">
        <Whip from={BEAT.motelCut}><SceneMotel {...props} /></Whip>
      </Sequence>
      <Whip from={BEAT.trailCut} dir={-1}><SceneTrail {...props} /></Whip>
      <Grain />
      <Captions {...props} />

      {/* sound */}
      <Audio src={staticFile("voice/v01_part1.wav")} />
      <Audio src={staticFile("sfx/drone.wav")} volume={0.45} />
      <Sequence from={s(BEAT.millionLock - 0.03)}><Audio src={staticFile("sfx/impact.wav")} volume={0.55} /></Sequence>
      <Sequence from={s(BEAT.motelCut - 0.2)}><Audio src={staticFile("sfx/whoosh.wav")} volume={0.5} /></Sequence>
      {BEAT.bags.map((b, i) => (
        <Sequence key={i} from={s(b - 0.02)}><Audio src={staticFile("sfx/thud.wav")} volume={0.5} /></Sequence>
      ))}
      <Sequence from={s(BEAT.now - 1.45)}><Audio src={staticFile("sfx/riser.wav")} volume={0.35} /></Sequence>
      <Sequence from={s(BEAT.now - 0.02)}><Audio src={staticFile("sfx/impact.wav")} volume={0.8} /></Sequence>
      <Sequence from={s(BEAT.now)}><Audio src={staticFile("sfx/siren.wav")} volume={0.25} /></Sequence>
      <Sequence from={s(BEAT.trailCut - 0.2)}><Audio src={staticFile("sfx/whoosh.wav")} volume={0.45} /></Sequence>
      <Sequence from={s(BEAT.trailWord)}><Audio src={staticFile("sfx/ping.wav")} volume={0.5} /></Sequence>
    </AbsoluteFill>
  );
};
