import React from "react";
import { AbsoluteFill, interpolate, random, useCurrentFrame, useVideoConfig } from "remotion";
import { FONT_LATIN } from "../fonts";

// Raze.Dastan watermark — drawn in code from the page logo: a keyhole with a hatted figure standing in it.
// The keyhole is solid, the figure is cut out of it (with the little V of his shirt), so it works in one colour.
export const KeyholeMark: React.FC<{ h: number; color?: string }> = ({ h, color = "#F4EAD5" }) => {
  const id = React.useId().replace(/:/g, "");
  return (
    <svg width={(h * 100) / 130} height={h} viewBox="0 0 100 130">
      <defs>
        <mask id={`m${id}`}>
          {/* keyhole */}
          <circle cx={50} cy={38} r={30} fill="white" />
          <path d="M37 58 L63 58 L72 128 L28 128 Z" fill="white" />
          {/* the figure, cut out: hat, neck, coat */}
          <path d="M41.5 31 Q50 25 58.5 31 L59 42 L41 42 Z" fill="black" />
          <ellipse cx={50} cy={42.5} rx={14} ry={2.6} fill="black" />
          <path d="M45.5 44 L54.5 44 L55.5 52 L44.5 52 Z" fill="black" />
          <path d="M44.5 52 L55.5 52 L62 61 L64 128 L36 128 L38 61 Z" fill="black" />
          {/* shirt V */}
          <path d="M44.8 52 L55.2 52 L50 63 Z" fill="white" />
        </mask>
      </defs>
      <rect width={100} height={130} fill={color} mask={`url(#m${id})`} />
    </svg>
  );
};

// the visible mark: small, semi-transparent, left side just below the middle (clear of the app buttons, captions and HUD)
export const Watermark: React.FC<{ opacity?: number; x?: number; y?: number; size?: number }> = ({ opacity = 0.35, x = 40, y = 1180, size = 52 }) => (
  <div style={{ position: "absolute", left: x, top: y, display: "flex", alignItems: "center", gap: size * 0.2, opacity, pointerEvents: "none",
    filter: "drop-shadow(0 2px 6px rgba(0,0,0,.6))" }}>
    <KeyholeMark h={size} />
    <div style={{ fontFamily: FONT_LATIN, fontSize: size * 0.52, color: "#F4EAD5", letterSpacing: 0.5, direction: "ltr" }}>Raze.Dastan</div>
  </div>
);

// Two layers, on a 20 s cycle:
//  · logo + page name, top-left, 5 s on / 15 s off, always the same spot (skipped while something important is in that corner)
//  · page name alone, 5 s, every 20 s (halfway between the logo appearances), at a random safe spot —
//    never on the captions/speaker tag (bottom centre), the HUD (top right), the app buttons (right edge), faces or the poll card
export const CYCLE = 20, ON = 5, LOGO_AT = 1, NAME_AT = 11;
const NAME_SPOTS: [number, number][] = [[50, 520], [50, 760], [50, 1150], [60, 1290], [600, 1260], [420, 1290]];
const winAlpha = (t: number, start: number) => {
  const k = t - start;
  if (k < 0) return { i: -1, a: 0 };
  const i = Math.floor(k / CYCLE), p = k - i * CYCLE;
  return { i, a: interpolate(p, [0, 0.5, ON - 0.5, ON], [0, 1, 1, 0], { extrapolateLeft: "clamp", extrapolateRight: "clamp" }) };
};
export const Brand: React.FC<{ until?: number; hide?: [number, number][]; opacity?: number }> = ({ until = Infinity, hide = [], opacity = 0.32 }) => {
  const f = useCurrentFrame();
  const { fps } = useVideoConfig();
  const t = f / fps;
  if (t >= until) return null;
  const logo = winAlpha(t, LOGO_AT);
  const logoStart = LOGO_AT + logo.i * CYCLE;
  const logoHidden = hide.some(([a, b]) => logoStart < b && logoStart + ON > a);
  const name = winAlpha(t, NAME_AT);
  const nameStart = NAME_AT + name.i * CYCLE;
  const [nx, ny] = NAME_SPOTS[Math.floor(random(`spot${name.i}`) * NAME_SPOTS.length)];
  return (
    <AbsoluteFill style={{ pointerEvents: "none" }}>
      {logo.a > 0 && !logoHidden && <Watermark opacity={opacity * logo.a} x={50} y={200} size={52} />}
      {name.a > 0 && nameStart + ON <= until && (
        <div style={{ position: "absolute", left: nx, top: ny, opacity: opacity * name.a, fontFamily: FONT_LATIN, fontSize: 30, color: "#F4EAD5", direction: "ltr",
          filter: "drop-shadow(0 2px 6px rgba(0,0,0,.6))" }}>Raze.Dastan</div>
      )}
    </AbsoluteFill>
  );
};
