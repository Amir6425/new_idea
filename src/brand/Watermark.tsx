import React from "react";
import { AbsoluteFill, interpolate, useCurrentFrame, useVideoConfig } from "remotion";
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

// the faint guard mark: barely visible, slowly moves to a new spot every ~12 s so a crop or blur-out can't remove it
const SPOTS: [number, number][] = [[620, 420], [120, 760], [600, 1080], [180, 300], [560, 1300], [140, 980]];
export const GuardMark: React.FC<{ opacity?: number }> = ({ opacity = 0.08 }) => {
  const f = useCurrentFrame();
  const { fps } = useVideoConfig();
  const per = 12 * fps;
  const i = Math.floor(f / per) % SPOTS.length;
  const k = (f % per) / per;
  const fade = interpolate(k, [0, 0.06, 0.94, 1], [0, 1, 1, 0]);
  const [x, y] = SPOTS[i];
  return (
    <AbsoluteFill style={{ pointerEvents: "none" }}>
      <div style={{ position: "absolute", left: x, top: y, opacity: opacity * fade, fontFamily: FONT_LATIN, fontSize: 34, color: "#ffffff", transform: "rotate(-12deg)", direction: "ltr" }}>Raze.Dastan</div>
    </AbsoluteFill>
  );
};

// both layers together — drop this on top of any video
export const Brand: React.FC = () => (
  <>
    <GuardMark />
    <Watermark />
  </>
);
