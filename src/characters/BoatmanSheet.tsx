import React from "react";
import { AbsoluteFill } from "remotion";
import { FONT_NUM } from "../fonts";
import { Hero } from "./Hero";

// three options for the old boatman: long beard + curly / straight / bald (same body as the hero, boatman's colours)
export const BOATMAN_COLORS = { jacket: "#c95b2c", jacketShade: "#a8471e", rib: "#8a3a18", shirt: "#2a3a4a", skin: "#d9a679", skinShade: "#b98458", jeans: "#2b3340", jeansShade: "#20262f", shoe: "#3a2a1e", sole: "#24180f" };
const OPTS = [
  { hair: "curly" as const, label: "۱ · موی فر" },
  { hair: "straight" as const, label: "۲ · موی صاف" },
  { hair: "bald" as const, label: "۳ · کچل" },
];
export const BoatmanSheet: React.FC = () => (
  <AbsoluteFill style={{ background: "linear-gradient(180deg,#e9e1d0,#cfc4ae)" }}>
    {OPTS.map((o, i) => (
      <div key={o.hair} style={{ position: "absolute", left: 40 + i * 720, top: 40, width: 680 }}>
        <div style={{ textAlign: "center", fontFamily: FONT_NUM, fontSize: 54, color: "#2a2016", direction: "rtl" }}>{o.label}</div>
        <div style={{ display: "flex", alignItems: "flex-end", justifyContent: "center", gap: 10, marginTop: 10 }}>
          <Hero width={300} expression="happy" look={{ x: 0.3, y: 0 }} colors={BOATMAN_COLORS} elder={{ hair: o.hair }} />
          <div style={{ width: 360, height: 460, borderRadius: 30, background: "#f6f0e4", overflow: "hidden", boxShadow: "0 10px 30px rgba(0,0,0,.2)", marginBottom: 120 }}>
            <Hero width={360} headOnly expression="happy" look={{ x: 0.3, y: 0 }} colors={BOATMAN_COLORS} elder={{ hair: o.hair }} />
          </div>
        </div>
      </div>
    ))}
  </AbsoluteFill>
);
