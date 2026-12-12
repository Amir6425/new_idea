import React from "react";
import { AbsoluteFill, Img, staticFile } from "remotion";
import { FONT_LATIN, FONT_NUM, FONT_TEXT } from "../fonts";
import { KeyholeMark } from "../brand/Watermark";

// TikTok cover for each lighthouse episode: a frame from the episode + series name, episode number, hook.
// Text sits inside the centre 3:4 area (y 240–1680) so the profile grid crop keeps it.
// In `hook`, *word* is drawn red.
export type CoverProps = { img: string; ep: string; hook: string; zoom?: number; ox?: number; oy?: number; ty?: number };

const Hook: React.FC<{ text: string }> = ({ text }) => (
  <>
    {text.split(/(\*[^*]+\*)/).map((p, i) =>
      p.startsWith("*") ? (
        <span key={i} style={{ color: "#ff4a3d" }}>{p.slice(1, -1)}</span>
      ) : (
        <span key={i}>{p}</span>
      ),
    )}
  </>
);

export const TikTokCover: React.FC<CoverProps> = ({ img, ep, hook, zoom = 1.08, ox = 50, oy = 40, ty = 0 }) => (
  <AbsoluteFill style={{ background: "#07090f", overflow: "hidden" }}>
    <Img
      src={staticFile(img)}
      style={{ position: "absolute", inset: 0, width: "100%", height: "100%", objectFit: "cover", transform: `translateY(${ty}px) scale(${zoom})`, transformOrigin: `${ox}% ${oy}%` }}
    />
    {/* hide the HUD / burned caption, darken for text */}
    <AbsoluteFill style={{ background: "linear-gradient(180deg, rgba(5,7,12,.75) 0%, rgba(5,7,12,0) 16%, rgba(5,7,12,0) 48%, rgba(5,7,12,.86) 66%, rgba(5,7,12,.97) 100%)" }} />
    <AbsoluteFill style={{ background: "radial-gradient(ellipse at 50% 40%, rgba(0,0,0,0) 45%, rgba(0,0,0,.45) 100%)" }} />

    <div style={{ position: "absolute", left: 60, right: 60, top: 1150, direction: "rtl", textAlign: "center", color: "#fff" }}>
      <div style={{ display: "inline-block", fontFamily: FONT_TEXT, fontSize: 50, padding: "8px 34px", borderRadius: 50, background: "rgba(244,234,213,.14)", border: "2px solid rgba(244,234,213,.45)", color: "#F4EAD5" }}>
        فانوس دریایی
      </div>
      <div style={{ fontFamily: FONT_NUM, fontSize: 170, lineHeight: 1.15, color: "#FFD23F", textShadow: "0 6px 30px rgba(0,0,0,.8)", marginTop: 6 }}>{ep}</div>
      <div style={{ fontFamily: FONT_NUM, fontSize: 64, lineHeight: 1.35, textShadow: "0 4px 18px rgba(0,0,0,.9)" }}>
        <Hook text={hook} />
      </div>
    </div>

    <div style={{ position: "absolute", left: 0, right: 0, top: 1630, display: "flex", justifyContent: "center", alignItems: "center", gap: 12, opacity: 0.85 }}>
      <KeyholeMark h={44} />
      <span style={{ fontFamily: FONT_LATIN, fontSize: 34, color: "#F4EAD5" }}>Raze.Dastan</span>
    </div>
  </AbsoluteFill>
);

export const COVERS: (CoverProps & { id: string })[] = [
  { id: "1", img: "tiktok/f1.png", ep: "قسمت ۱", hook: "*هیچ‌وقت* جواب بی‌سیم رو نده", zoom: 1.05, oy: 30 },
  { id: "2", img: "tiktok/f2.png", ep: "قسمت ۲", hook: "یکی در می‌زنه… با صدای *احمد*", zoom: 1.05, oy: 35 },
  { id: "3", img: "tiktok/f3.png", ep: "قسمت ۳", hook: "صدای قایقران بود… ولی *خودش نبود*", zoom: 1.15, oy: 45 },
  { id: "4", img: "tiktok/f4.png", ep: "قسمت ۴", hook: "یه چیزی داره از فانوس *بالا میاد*", zoom: 1.05, oy: 30, ty: -120 },
  { id: "5", img: "tiktok/f5.png", ep: "قسمت ۵", hook: "اگه شمردی *۱۰۰*… برگرد پایین", zoom: 1.0, oy: 30 },
  { id: "6", img: "tiktok/f6.png", ep: "قسمت ۶", hook: "دو تا بوق… ولی *نصفه‌شب*", zoom: 1.05, oy: 30 },
  { id: "7", img: "tiktok/f7.png", ep: "قسمت آخر", hook: "فقط باید تا *اولین نور* دووم بیاره", zoom: 1.05, oy: 30, ty: -330 },
  { id: "T", img: "tiktok/f8.png", ep: "هفت شب", hook: "داستان رو از *قسمت اول* ببین", zoom: 1.0, oy: 30 },
];
