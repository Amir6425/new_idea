import React from "react";
import { AbsoluteFill } from "remotion";
import { LighthousePart3, P3_POLL } from "../v05/Part3";
import { LighthousePart2, P2_POLL } from "../v04/Part2";
import { Brand, KeyholeMark, Watermark } from "./Watermark";

// preview: part 3 with the watermark on top
export const BrandPreview: React.FC = () => (
  <AbsoluteFill>
    <LighthousePart3 />
    <Brand until={P3_POLL} />
  </AbsoluteFill>
);

// the mark alone, large, on dark and on light
export const MarkSheet: React.FC = () => (
  <AbsoluteFill style={{ flexDirection: "row" }}>
    <AbsoluteFill style={{ width: 540, background: "#111", alignItems: "center", justifyContent: "center" }}><KeyholeMark h={400} /></AbsoluteFill>
    <AbsoluteFill style={{ left: 540, width: 540, background: "#ddd", alignItems: "center", justifyContent: "center" }}><KeyholeMark h={400} color="#222" /></AbsoluteFill>
  </AbsoluteFill>
);

// part 2 (final cut) with the watermark
export const Ep2Branded: React.FC = () => (
  <AbsoluteFill>
    <LighthousePart2 />
    <Brand until={P2_POLL} />
  </AbsoluteFill>
);

// part 3 with the watermark: 5 s on / 10 s off
export const Ep3Branded: React.FC = () => (
  <AbsoluteFill>
    <LighthousePart3 />
    <Brand until={P3_POLL} cycle={15} />
  </AbsoluteFill>
);

// the watermark alone on a transparent canvas — exactly as it sits on a 1080×1920 video (keyhole 52 px + «Raze.Dastan»), full opacity
export const WatermarkPng: React.FC = () => (
  <AbsoluteFill style={{ background: "transparent" }}>
    <Watermark opacity={1} x={8} y={8} size={52} />
  </AbsoluteFill>
);
