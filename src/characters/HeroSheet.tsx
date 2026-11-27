import React from "react";
import { AbsoluteFill, interpolate, useCurrentFrame, useVideoConfig } from "remotion";
import { FONT_TEXT } from "../fonts";
import { Expression, Hero } from "./Hero";

const Label: React.FC<{ children: React.ReactNode }> = ({ children }) => (
  <div style={{ fontFamily: FONT_TEXT, fontSize: 30, color: "#4a4238", direction: "rtl", textAlign: "center", marginTop: 8 }}>{children}</div>
);

// Character sheet (still): poses + expressions
export const HeroSheet: React.FC = () => (
  <AbsoluteFill style={{ background: "#F3ECDD", flexDirection: "row", alignItems: "center", justifyContent: "space-around", padding: 40 }}>
    <div><Hero width={330} /><Label>ایستاده</Label></div>
    <div><Hero width={330} expression="shocked" armL={{ shoulder: 150, elbow: 30 }} armR={{ shoulder: 150, elbow: 30 }} /><Label>شوکه</Label></div>
    <div><Hero width={330} expression="worried" sweat={1} armL={{ shoulder: 175, elbow: 15 }} bag /><Label>نگران، دست روی سر</Label></div>
    <div><Hero width={330} expression="smug" look={{ x: 1, y: 0 }} armL={{ shoulder: 40, elbow: -80 }} armR={{ shoulder: 40, elbow: -80 }} /><Label>از خود راضی</Label></div>
    <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 10 }}>
      {(["neutral", "shocked", "smug", "worried", "happy"] as Expression[]).map((e) => (
        <div key={e} style={{ background: "#E9DFCB", borderRadius: 20, padding: 6 }}>
          <Hero headOnly width={150} expression={e} sweat={e === "worried" ? 1 : 0} look={e === "smug" ? { x: 1, y: 0 } : { x: 0, y: 0 }} />
        </div>
      ))}
    </div>
  </AbsoluteFill>
);

// Short animated preview: blink, look around, expression changes, arm gestures, talking
export const HeroPreview: React.FC = () => {
  const f = useCurrentFrame();
  const { fps } = useVideoConfig();
  const t = f / fps;
  const blinkAt = [0.9, 2.6, 4.1, 5.5];
  const blink = Math.max(...blinkAt.map((b) => interpolate(t, [b, b + 0.06, b + 0.14], [0, 1, 0], { extrapolateLeft: "clamp", extrapolateRight: "clamp" })));
  const expr: Expression = t < 1.5 ? "neutral" : t < 3 ? "shocked" : t < 4.5 ? "worried" : "smug";
  const k = (a: number, b: number, from: number, to: number) => interpolate(t, [a, b], [from, to], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const shoulder = t < 1.5 ? 10 : t < 3 ? k(1.5, 1.75, 10, 150) : t < 4.5 ? k(3, 3.3, 150, 160) : k(4.5, 4.8, 160, 25);
  const elbowL = t < 3 ? k(1.5, 1.75, 0, 30) : t < 4.5 ? k(3, 3.3, 30, 120) : k(4.5, 4.8, 120, -95);
  const shoulderR = t < 3 ? shoulder : t < 4.5 ? k(3, 3.3, 150, 10) : k(4.5, 4.8, 10, 25);
  const elbowR = t < 3 ? elbowL : t < 4.5 ? k(3, 3.3, 30, 0) : k(4.5, 4.8, 0, -95);
  const talk = t > 0.2 && t < 1.4 ? Math.abs(Math.sin(t * 18)) * 0.8 : 0;
  const bob = Math.sin(t * 2.2) * 6;
  return (
    <AbsoluteFill style={{ background: "radial-gradient(circle at 50% 40%, #F7F0E2, #E2D5BC)", justifyContent: "center", alignItems: "center" }}>
      <div style={{ transform: `translateY(${bob}px)` }}>
        <Hero width={620} expression={expr} blink={blink} talk={talk} sweat={expr === "worried" ? 1 : 0}
          look={{ x: expr === "smug" ? 1 : Math.sin(t * 1.3) * 0.6, y: 0 }}
          armL={{ shoulder, elbow: elbowL }} armR={{ shoulder: shoulderR, elbow: elbowR }} bag={expr === "worried"} />
      </div>
    </AbsoluteFill>
  );
};
