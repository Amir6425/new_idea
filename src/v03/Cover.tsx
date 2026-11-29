import React from "react";
import { AbsoluteFill } from "remotion";
import { Hero } from "../characters/Hero";
import { Vignette } from "../v02/ui";
import { Beam, L, Lighthouse, Rain, Sea, Sky } from "./world";

// Post cover: the keeper (our character) standing on the rocks beside the lighthouse, night, rain, beam sweeping.
// Main subjects sit in the centre 1080×1350 so the feed crop keeps them.
export const LighthouseCover: React.FC = () => (
  <AbsoluteFill style={{ background: "#0a1024", overflow: "hidden" }}>
    <Sky horizon={1180} moon={[250, 330]} />
    <Sea horizon={1180} glitterX={250} />
    <Beam x={640} y={430} period={6.5} len={1700} opacity={0.38} />
    <svg width={1080} height={1920} style={{ position: "absolute", inset: 0 }}>
      {/* the lighthouse, large, on its rock */}
      <g transform="translate(640 1300) scale(1.12)"><Lighthouse /></g>
      {/* rocks in the foreground where he stands */}
      <path d="M-40 1640 Q80 1560 220 1580 Q330 1540 430 1590 Q560 1570 640 1620 L640 1960 L-40 1960 Z" fill="#1c2027" stroke={L} strokeWidth={5} />
      <path d="M60 1600 Q140 1580 210 1592 M300 1580 Q380 1566 440 1596" stroke="#353b47" strokeWidth={6} fill="none" strokeLinecap="round" />
      <path d="M-40 1700 Q300 1650 700 1700" stroke="#c7d3e8" strokeWidth={4} fill="none" opacity={0.35} strokeDasharray="22 16" />
    </svg>
    {/* warm lantern glow around him */}
    <div style={{ position: "absolute", left: 40, top: 1150, width: 560, height: 560, borderRadius: "50%", background: "radial-gradient(circle, rgba(255,200,110,.28), rgba(255,200,110,0) 65%)" }} />
    {/* the character, looking up at the lighthouse */}
    <div style={{ position: "absolute", left: 150, top: 980 }}>
      <Hero width={260} expression="worried" look={{ x: 1, y: -0.8 }} sweat={0.6} armL={{ shoulder: 10, elbow: 0 }} armR={{ shoulder: 16, elbow: -18 }} />
    </div>
    <Rain n={190} opacity={0.5} />
    <Vignette s={0.75} />
  </AbsoluteFill>
);
