import React from "react";
import { AbsoluteFill, random } from "remotion";
import { Hero } from "../characters/Hero";
import { Vignette } from "../v02/ui";

const L = "#14161c";

// Cover: three boys standing together in a misty forest at dusk, one holding a flashlight.
// Same character design for all three, different palettes. Subjects kept in the centre 1080×1350.
const Pine: React.FC<{ x: number; base: number; h: number; c: string; shade: string }> = ({ x, base, h, c, shade }) => {
  const w = h * 0.36;
  const tiers = 5;
  return (
    <g>
      <rect x={x - h * 0.02} y={base - h * 0.12} width={h * 0.04} height={h * 0.14} fill="#2a1d14" />
      {new Array(tiers).fill(0).map((_, i) => {
        const tw = w * (1 - i * 0.16), top = base - h * 0.12 - (i + 1) * (h * 0.85) / tiers - h * 0.06, bot = base - h * 0.1 - i * (h * 0.85) / tiers;
        return (
          <g key={i}>
            <path d={`M${x} ${top} L${x + tw / 2} ${bot} L${x - tw / 2} ${bot} Z`} fill={c} />
            <path d={`M${x} ${top} L${x + tw / 2} ${bot} L${x + tw * 0.1} ${bot} Z`} fill={shade} />
          </g>
        );
      })}
    </g>
  );
};

export const ForestCover: React.FC = () => (
  <AbsoluteFill style={{ background: "#0d1a1c", overflow: "hidden" }}>
    {/* dusk sky between the trees */}
    <AbsoluteFill style={{ background: "linear-gradient(180deg,#1b2a3e 0%,#3a4a5e 38%,#7a6a6a 55%,#2a3a36 70%,#101a18 100%)" }} />
    <svg width={1080} height={1920} style={{ position: "absolute", inset: 0 }}>
      <circle cx={760} cy={430} r={60} fill="#efe6cc" opacity={0.85} />
      <circle cx={760} cy={430} r={160} fill="#efe6cc" opacity={0.08} />
      {/* far trees (pale, in fog) */}
      {new Array(14).fill(0).map((_, i) => <Pine key={`f${i}`} x={-40 + i * 85 + random(`fx${i}`) * 40} base={1260} h={560 + random(`fh${i}`) * 220} c="#3d5552" shade="#33494a" />)}
      <rect y={1000} width={1080} height={420} fill="#9fb3b0" opacity={0.18} />
      {/* middle trees */}
      {new Array(9).fill(0).map((_, i) => <Pine key={`m${i}`} x={-60 + i * 140 + random(`mx${i}`) * 60} base={1380} h={760 + random(`mh${i}`) * 260} c="#24393a" shade="#1c2f30" />)}
      <rect y={1180} width={1080} height={300} fill="#b8c8c4" opacity={0.14} />
      {/* ground: path through the forest */}
      <path d="M-20 1400 Q540 1330 1100 1400 L1100 1940 L-20 1940 Z" fill="#1d2a24" />
      <path d="M380 1940 Q470 1600 520 1400 L600 1400 Q660 1600 760 1940 Z" fill="#3a3326" opacity={0.85} />
      {new Array(40).fill(0).map((_, i) => (
        <path key={`g${i}`} d={`M${random(`gx${i}`) * 1080} ${1420 + random(`gy${i}`) * 500} l4 -22 l4 22`} stroke="#2f4a38" strokeWidth={3} fill="none" />
      ))}
      {/* near trees framing left & right */}
      <Pine x={40} base={1960} h={1500} c="#122321" shade="#0e1c1b" />
      <Pine x={1060} base={1960} h={1600} c="#122321" shade="#0e1c1b" />
      {/* flashlight beam from the middle boy */}
      <path d="M640 1270 L360 1940 L860 1940 Z" fill="#fff4c8" opacity={0.14} />
    </svg>
    {/* the three boys */}
    <div style={{ position: "absolute", left: 230, top: 900 }}>
      <Hero width={230} expression="worried" look={{ x: 0.6, y: 0 }}
        colors={{ cap: "#2f5d8a", capShade: "#234769", jacket: "#8a3b2f", jacketShade: "#6d2c22", rib: "#4d1f18", skin: "#e0b08a", skinShade: "#c48f68" }} />
    </div>
    <div style={{ position: "absolute", left: 640, top: 900 }}>
      <Hero width={230} expression="shocked" look={{ x: -0.6, y: -0.3 }}
        colors={{ cap: "#3b6b3b", capShade: "#2c522c", jacket: "#3a4a6b", jacketShade: "#2c3852", rib: "#1f283c", skin: "#a8734a", skinShade: "#8a5c38", jeans: "#4a3a2a", jeansShade: "#3a2c1f" }} />
    </div>
    <div style={{ position: "absolute", left: 425, top: 860 }}>
      <Hero width={250} expression="neutral" look={{ x: 0.4, y: 0.3 }} armR={{ shoulder: 18, elbow: -62 }} />
      {/* flashlight in his hand */}
      <div style={{ position: "absolute", left: 150, top: 375, width: 46, height: 18, borderRadius: 6, background: "#2a2a2e", border: `3px solid ${L}`, transform: "rotate(30deg)" }} />
    </div>
    {/* drifting fog in front */}
    <AbsoluteFill style={{ background: "linear-gradient(180deg, transparent 62%, rgba(180,200,196,.18) 76%, transparent 92%)" }} />
    <Vignette s={0.75} />
  </AbsoluteFill>
);
