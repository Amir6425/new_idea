import React from "react";
import { AbsoluteFill, Audio, Easing, Img, interpolate, Sequence, spring, staticFile, useVideoConfig } from "remotion";
import { FONT_LATIN, FONT_NUM, FONT_TEXT } from "../fonts";
import { Hero } from "../characters/Hero";
import { BareCtx, Captions, clamp, Grain, useT, Vignette, Word } from "../v02/ui";
import { Beam, Lighthouse, Rain, Sea, Sky } from "../v03/world";
import { SourceTag } from "../v03/interior";
import { LighthousePart1 } from "../v03/Part1";
import { LighthousePart2 } from "../v04/Part2";
import { LighthousePart3 } from "../v05/Part3";
import { Brand } from "../brand/Watermark";
import timing from "./timing.json";

// Teaser for the lighthouse series (eps 1–3), ≤ 40 s, cinematic-trailer style.
// Voices are cut from the episodes' final tracks; the pictures are the episodes' own scenes (rendered "bare": no audio/captions/HUD),
// re-timed so each rule is heard over its own scene: boatman → rule 1 (the light) → rule 2 (the radio, the woman) →
// rule 3 (the old man at the door) → pull back from the lighthouse to open sea → episode list, cursor clicks part 1 → black.
type W = Word & { sp?: string };
const CHUNKS = timing.chunks as W[][];
const CLIPS = timing.clips as { name: string; sp: string; t0: number; t1: number }[];
const CUES = timing.cues;
export const TEASER_FRAMES = Math.round(CUES.total * 30);

// a window of an episode, played from `src` seconds, placed at teaser time `at` for `dur` seconds (crossfaded)
const Clip: React.FC<{ Comp: React.FC; src: number; at: number; dur: number; xf?: number; children?: (node: React.ReactNode) => React.ReactNode }> = ({ Comp, src, at, dur, xf = 0.12, children }) => {
  const { t } = useT();
  const { fps } = useVideoConfig();
  if (t < at - xf || t > at + dur + xf) return null;
  const o = interpolate(t, [at - xf, at + xf, at + dur - xf, at + dur + xf], [0, 1, 1, 0], clamp);
  const inner = (
    <Sequence from={Math.round((at - src) * fps)} layout="none">
      <Comp />
    </Sequence>
  );
  return <AbsoluteFill style={{ opacity: o }}>{children ? children(inner) : inner}</AbsoluteFill>;
};

// pull back from the keeper on the lighthouse gallery out to the open sea
const PullBack: React.FC<{ from: number }> = ({ from }) => {
  const { t } = useT();
  const k = interpolate(t, [from, from + 3.2], [0, 1], { ...clamp, easing: Easing.out(Easing.cubic) });
  const sc = interpolate(k, [0, 1], [3.6, 0.92]);
  const flash = interpolate(t, [from, from + 0.06, from + 0.25, from + 0.32, from + 0.5], [0.9, 0.2, 0.05, 0.4, 0], clamp);
  return (
    <AbsoluteFill style={{ background: "#070b18", overflow: "hidden" }}>
      <AbsoluteFill style={{ transform: `scale(${sc})`, transformOrigin: "52% 30%" }}>
        <Sky horizon={1200} moon={[200, 260]} />
        <Sea horizon={1200} glitterX={200} />
        <Beam x={540} y={570} period={4.5} len={1900} opacity={0.35} />
        <svg width={1080} height={1920} style={{ position: "absolute", inset: 0 }}>
          <g transform="translate(540 1250) scale(1.15)"><Lighthouse /></g>
        </svg>
        <div style={{ position: "absolute", left: 572, top: 503 }}><Hero width={34} expression="worried" look={{ x: 1, y: 0 }} /></div>
      </AbsoluteFill>
      <Rain n={200} opacity={0.5} />
      <AbsoluteFill style={{ background: "#dfe8ff", opacity: flash }} />
      <Vignette s={0.8} />
    </AbsoluteFill>
  );
};

// episode list → the cursor clicks part 1 → it opens full screen → black
const EPS = [
  { title: "قسمت اول", dur: "۱:۲۶", img: "teaser/thumb1.png" },
  { title: "قسمت دوم", dur: "۱:۳۵", img: "teaser/thumb2.png" },
  { title: "قسمت سوم", dur: "۱:۳۷", img: "teaser/thumb3.png" },
];
const Cursor: React.FC<{ press: number }> = ({ press }) => (
  <svg width={70} height={90} viewBox="0 0 70 90" style={{ transform: `scale(${1 - 0.15 * press})`, transformOrigin: "8px 6px", filter: "drop-shadow(0 6px 10px rgba(0,0,0,.6))" }}>
    <path d="M6 4 L6 72 L22 58 L34 84 L46 78 L34 53 L56 53 Z" fill="white" stroke="#111" strokeWidth={4} strokeLinejoin="round" />
  </svg>
);
const Menu: React.FC<{ from: number }> = ({ from }) => {
  const { t, f, fps } = useT();
  const m = t - from;
  const row = { x: 90, w: 900, h: 270, y0: 560, gap: 320 };
  const thumb = { w: 380, h: 230 };
  // row 1 thumbnail rect (RTL: thumbnail on the right side of the card)
  const r1 = { x: row.x + row.w - thumb.w - 20, y: row.y0 + 20 };
  const clickAt = 2.0, openEnd = 2.85;
  const c = interpolate(m, [0.7, 1.8], [0, 1], { ...clamp, easing: Easing.inOut(Easing.cubic) });
  const cx = interpolate(c, [0, 1], [880, r1.x + thumb.w * 0.5]), cy = interpolate(c, [0, 1], [1700, r1.y + thumb.h * 0.55]);
  const press = interpolate(m, [clickAt - 0.05, clickAt, clickAt + 0.12], [0, 1, 0], clamp);
  const ripple = interpolate(m, [clickAt, clickAt + 0.45], [0, 1], clamp);
  const open = interpolate(m, [clickAt + 0.05, openEnd], [0, 1], { ...clamp, easing: Easing.inOut(Easing.cubic) });
  const rx = interpolate(open, [0, 1], [r1.x, 0]), ry = interpolate(open, [0, 1], [r1.y, 0]);
  const rw = interpolate(open, [0, 1], [thumb.w, 1080]), rh = interpolate(open, [0, 1], [thumb.h, 1920]);
  const play = spring({ frame: f - Math.round((from + openEnd) * fps), fps, config: { damping: 12 } });
  const title = interpolate(m, [0.1, 0.6], [0, 1], clamp);
  return (
    <AbsoluteFill style={{ background: "radial-gradient(ellipse at 50% 35%, #1a2034, #07080d 75%)" }}>
      <div style={{ position: "absolute", top: 330, width: "100%", textAlign: "center", direction: "rtl", opacity: title * (1 - open), transform: `translateY(${(1 - title) * 20}px)` }}>
        <div style={{ fontFamily: FONT_NUM, fontSize: 60, color: "#F4EAD5" }}>از قسمت اول شروع کن</div>
        <div style={{ fontFamily: FONT_TEXT, fontSize: 30, color: "rgba(244,234,213,.55)", marginTop: 8 }}>فانوس دریایی · هفت شب</div>
      </div>
      {EPS.map((e, i) => {
        const inK = spring({ frame: f - Math.round((from + 0.15 + i * 0.12) * fps), fps, config: { damping: 15 } });
        const hover = i === 0 ? interpolate(c, [0.75, 1], [0, 1], clamp) : 0;
        return (
          <div key={i} style={{ position: "absolute", left: row.x, top: row.y0 + i * row.gap, width: row.w, height: row.h, borderRadius: 26, direction: "rtl",
            background: i === 0 ? `rgba(255,210,63,${0.08 + 0.1 * hover})` : "rgba(255,255,255,.06)", border: `2px solid ${i === 0 && hover > 0 ? `rgba(255,210,63,${0.4 + 0.5 * hover})` : "rgba(255,255,255,.12)"}`,
            opacity: inK * (1 - open), transform: `translateX(${(1 - inK) * 120}px) scale(${1 + 0.02 * hover})` }}>
            <div style={{ position: "absolute", right: 20, top: 20, width: thumb.w, height: thumb.h, borderRadius: 16, overflow: "hidden", background: "#000" }}>
              <Img src={staticFile(e.img)} style={{ width: "100%", height: "100%", objectFit: "cover" }} />
              <div style={{ position: "absolute", left: 12, bottom: 10, padding: "2px 10px", borderRadius: 8, background: "rgba(0,0,0,.7)", color: "white", fontFamily: FONT_NUM, fontSize: 24 }}>{e.dur}</div>
            </div>
            <div style={{ position: "absolute", right: thumb.w + 60, top: 70, fontFamily: FONT_NUM, fontSize: 56, color: "#F4EAD5" }}>{e.title}</div>
            <div style={{ position: "absolute", right: thumb.w + 60, top: 150, width: 64, height: 64, borderRadius: 32, background: i === 0 ? "#FFD23F" : "rgba(255,255,255,.18)", display: "flex", alignItems: "center", justifyContent: "center" }}>
              <svg width={26} height={28} viewBox="0 0 26 28"><path d="M24 14 L2 2 L2 26 Z" fill={i === 0 ? "#1a1406" : "white"} /></svg>
            </div>
          </div>
        );
      })}
      {/* row 1 thumbnail growing to full screen */}
      {open > 0 && (
        <div style={{ position: "absolute", left: rx, top: ry, width: rw, height: rh, borderRadius: 16 * (1 - open), overflow: "hidden", background: "#000" }}>
          <Img src={staticFile(EPS[0].img)} style={{ width: "100%", height: "100%", objectFit: "cover", transform: `scale(${1 + 0.06 * Math.max(0, m - openEnd)})` }} />
          <div style={{ position: "absolute", left: "50%", top: "50%", width: 150, height: 150, marginLeft: -75, marginTop: -75, borderRadius: 75, background: "rgba(0,0,0,.45)",
            display: "flex", alignItems: "center", justifyContent: "center", opacity: play * interpolate(m, [openEnd + 0.3, openEnd + 0.6], [1, 0], clamp), transform: `scale(${0.6 + 0.4 * play})` }}>
            <svg width={60} height={66} viewBox="0 0 26 28"><path d="M24 14 L2 2 L2 26 Z" fill="white" /></svg>
          </div>
        </div>
      )}
      {open < 0.3 && (
        <div style={{ position: "absolute", left: cx, top: cy }}>
          {ripple > 0 && ripple < 1 && <div style={{ position: "absolute", left: 8 - 60 * ripple, top: 6 - 60 * ripple, width: 120 * ripple, height: 120 * ripple, borderRadius: "50%", border: "4px solid rgba(255,210,63,.9)", opacity: 1 - ripple }} />}
          <Cursor press={press} />
        </div>
      )}
    </AbsoluteFill>
  );
};

// closing: the page's profile, like on a phone — the cursor taps «فالو»
const Profile: React.FC<{ from: number }> = ({ from }) => {
  const { t, f, fps } = useT();
  const inK = spring({ frame: f - Math.round(from * fps), fps, config: { damping: 16 } });
  const fl = CUES.follow;
  const c = interpolate(t, [fl - 1.5, fl - 0.2], [0, 1], { ...clamp, easing: Easing.inOut(Easing.cubic) });
  const btn = { x: 160, y: 880, w: 760, h: 100 };
  const away = interpolate(t, [fl + 0.35, fl + 0.9], [0, 1], { ...clamp, easing: Easing.inOut(Easing.quad) });
  const cx = interpolate(c, [0, 1], [900, btn.x + btn.w * 0.55]) + 90 * away, cy = interpolate(c, [0, 1], [1750, btn.y + btn.h * 0.45]) + 150 * away;
  const press = interpolate(t, [fl - 0.06, fl, fl + 0.14], [0, 1, 0], clamp);
  const done = t >= fl;
  const pop = spring({ frame: f - Math.round(fl * fps), fps, config: { damping: 10 } });
  const ripple = interpolate(t, [fl, fl + 0.5], [0, 1], clamp);
  const glow = 0.5 + 0.5 * Math.sin(t * 3);
  return (
    <AbsoluteFill style={{ background: "#0b0b0e", direction: "rtl", opacity: inK, transform: `translateY(${(1 - inK) * 60}px) scale(${0.96 + 0.04 * inK})` }}>
      {/* top bar */}
      <div style={{ position: "absolute", top: 110, left: 60, right: 60, height: 70, display: "flex", alignItems: "center", justifyContent: "center" }}>
        <div style={{ fontFamily: FONT_LATIN, fontSize: 44, color: "white", direction: "ltr" }}>Raze.Dastan</div>
        <svg width={36} height={36} viewBox="0 0 24 24" style={{ position: "absolute", left: 0 }}><path d="M15 4 L7 12 L15 20" stroke="white" strokeWidth={2.6} fill="none" strokeLinecap="round" /></svg>
      </div>
      {/* avatar with the logo, red-gold ring */}
      <div style={{ position: "absolute", left: 540 - 165, top: 260, width: 330, height: 330, borderRadius: "50%", padding: 9,
        background: "conic-gradient(from 200deg, #ffb347, #c0392b, #7a1010, #ffb347)", boxShadow: `0 0 ${40 + 30 * glow}px rgba(192,57,43,.45)` }}>
        <div style={{ width: "100%", height: "100%", borderRadius: "50%", border: "8px solid #0b0b0e", overflow: "hidden", boxSizing: "border-box", background: "#050505" }}>
          <Img src={staticFile("brand/logo.png")} style={{ width: "100%", height: "100%", objectFit: "cover", transform: "scale(1.25)" }} />
        </div>
      </div>
      <div style={{ position: "absolute", top: 625, width: "100%", textAlign: "center", fontFamily: FONT_NUM, fontSize: 58, color: "white" }}>رازِ داستان</div>
      <div style={{ position: "absolute", top: 712, width: "100%", textAlign: "center", fontFamily: FONT_LATIN, fontSize: 30, color: "rgba(255,255,255,.55)", direction: "ltr" }}>@Raze.Dastan</div>
      <div style={{ position: "absolute", top: 770, width: "100%", textAlign: "center", fontFamily: FONT_TEXT, fontSize: 32, color: "rgba(255,255,255,.85)" }}>داستان‌های رازآلود · قسمت به قسمت</div>
      {/* follow button */}
      <div style={{ position: "absolute", left: btn.x, top: btn.y, width: btn.w, height: btn.h, borderRadius: 20, display: "flex", alignItems: "center", justifyContent: "center",
        background: done ? "#2a2d36" : "#0095f6", transform: `scale(${(1 - 0.05 * press) * (done ? 0.94 + 0.06 * pop : 1)})`, boxShadow: done ? "none" : "0 10px 30px rgba(0,149,246,.35)",
        fontFamily: FONT_NUM, fontSize: 46, color: "white" }}>
        {done ? "فالو شد ✓" : "فالو"}
      </div>
      {/* posts: the three episodes */}
      {EPS.map((e, i) => (
        <div key={i} style={{ position: "absolute", top: 1040, right: 20 + i * 352, width: 344, height: 344, overflow: "hidden", background: "#000" }}>
          <Img src={staticFile(e.img)} style={{ width: "100%", height: "100%", objectFit: "cover" }} />
          <div style={{ position: "absolute", right: 12, bottom: 10, padding: "2px 12px", borderRadius: 8, background: "rgba(0,0,0,.65)", color: "white", fontFamily: FONT_NUM, fontSize: 26 }}>{e.title}</div>
        </div>
      ))}
      {t > fl - 1.6 && (
        <div style={{ position: "absolute", left: cx, top: cy, direction: "ltr" }}>
          {ripple > 0 && ripple < 1 && <div style={{ position: "absolute", left: 8 - 70 * ripple, top: 6 - 70 * ripple, width: 140 * ripple, height: 140 * ripple, borderRadius: "50%", border: "4px solid rgba(255,255,255,.9)", opacity: 1 - ripple }} />}
          <Cursor press={press} />
        </div>
      )}
      <AbsoluteFill style={{ background: "black", opacity: interpolate(t, [CUES.black - 0.5, CUES.black], [0, 1], clamp) }} />
    </AbsoluteFill>
  );
};

export const LighthouseTeaser: React.FC = () => {
  const { t } = useT();
  const { fps } = useVideoConfig();
  const s = (x: number) => Math.round(x * fps);
  const tag = CLIPS.find((x) => x.sp !== "n" && t >= x.t0 - 0.1 && t < x.t1 + 0.3);
  const tagText = tag ? { b: "قایقران", w: "بی‌سیم · کانال ۱۶", o: "پشت در" }[tag.sp] : null;
  const fadeIn = interpolate(t, [0, 0.35], [0, 1], clamp);
  const duck = (fr: number) => {
    const tt = fr / fps;
    const v = CLIPS.some((x) => tt >= x.t0 - 0.15 && tt <= x.t1 + 0.25) ? 0.5 : 0.95;
    return v;
  };
  return (
    <AbsoluteFill style={{ background: "black" }}>
      <BareCtx.Provider value={true}>
        <AbsoluteFill style={{ opacity: fadeIn }}>
          {/* 1 · boatman — slow push onto the boy's face */}
          <Clip Comp={LighthousePart1} src={4.0} at={0} dur={5.8}>
            {(n) => <AbsoluteFill style={{ transform: `scale(${interpolate(t, [0.3, 5.8], [1, 1.8], { ...clamp, easing: Easing.inOut(Easing.quad) })})`, transformOrigin: "26% 61%" }}>{n}</AbsoluteFill>}
          </Clip>
        </AbsoluteFill>
        {/* 2 · rule 1: the light must burn — the lighthouse in the storm, the lens lights on «روشن» */}
        <Clip Comp={LighthousePart1} src={0.2} at={5.8} dur={2.14} />
        <Clip Comp={LighthousePart2} src={63.1} at={7.94} dur={2.35} />
        <Clip Comp={LighthousePart3} src={36.75} at={10.29} dur={1.31} />
        {/* 3 · rule 2: never answer the radio — the room at 3 a.m., the radio switches on, the woman */}
        <Clip Comp={LighthousePart2} src={0.3} at={11.6} dur={2.3} />
        <Clip Comp={LighthousePart2} src={3.955} at={13.9} dur={7.4} />
        {/* 4 · rule 3: nobody comes to the island — the face in the porthole, the knocking, the old man pleads */}
        <Clip Comp={LighthousePart3} src={0.0} at={21.3} dur={2.9} />
        <Clip Comp={LighthousePart2} src={69.23} at={24.2} dur={8.3} />
      </BareCtx.Provider>
      {/* 5 · pull back to open sea */}
      {t >= CUES.climax - 0.15 && t < CUES.menu + 0.15 && (
        <AbsoluteFill style={{ opacity: interpolate(t, [CUES.climax - 0.12, CUES.climax + 0.05, CUES.menu - 0.3, CUES.menu], [0, 1, 1, 0], clamp) }}><PullBack from={CUES.climax} /></AbsoluteFill>
      )}
      {/* 6 · episode list */}
      {t >= CUES.menu - 0.1 && t < CUES.profile + 0.5 && <AbsoluteFill style={{ opacity: interpolate(t, [CUES.menu - 0.1, CUES.menu + 0.2], [0, 1], clamp) }}><Menu from={CUES.menu} /></AbsoluteFill>}
      {/* 7 · the page: «برای دیدنِ همه‌ی قسمت‌ها، وارد پیجِ رازِ داستان شو.» → follow */}
      {t >= CUES.profile && <Profile from={CUES.profile} />}
      {t < CUES.menu && <Grain />}
      {tagText && <SourceTag text={tagText} />}
      <Captions chunks={CHUNKS} y={t >= CUES.profile ? 1640 : 1490} />
      <Brand until={CUES.menu} cycle={15} />

      <Audio src={staticFile("teaser/vo.wav")} volume={1.0} />
      <Audio src={staticFile("teaser/music.wav")} volume={duck} />
      <Audio src={staticFile("sfx/rain.wav")} loop volume={(fr) => interpolate(fr / fps, [0, 1, CUES.menu - 0.5, CUES.menu], [0.05, 0.12, 0.12, 0], clamp)} />
      <Sequence from={s(7.2)}><Audio src={staticFile("sfx/thunder.wav")} volume={0.55} /></Sequence>
      <Sequence from={s(16.55)}><Audio src={staticFile("sfx/squelch.wav")} volume={0.6} /></Sequence>
      <Sequence from={s(17.9)} durationInFrames={s(3.2)}><Audio src={staticFile("sfx/static2.wav")} volume={0.09} /></Sequence>
      {[23.65, 23.98].map((k) => <Sequence key={k} from={s(k)}><Audio src={staticFile("sfx/knock1.wav")} volume={0.8} /></Sequence>)}
      <Sequence from={s(24.8)}><Audio src={staticFile("sfx/knock3.wav")} volume={0.75} /></Sequence>
      <Sequence from={s(CUES.climax)}><Audio src={staticFile("sfx/thunder.wav")} volume={0.5} /></Sequence>
      <Sequence from={s(CUES.climax + 0.2)}><Audio src={staticFile("sfx/wind.wav")} volume={0.25} /></Sequence>
      <Sequence from={s(CUES.menu + 1.95)}><Audio src={staticFile("sfx/tick.wav")} volume={0.9} /></Sequence>
      <Sequence from={s(CUES.profile - 0.3)}><Audio src={staticFile("sfx/whoosh.wav")} volume={0.35} /></Sequence>
      <Sequence from={s(CUES.follow)}><Audio src={staticFile("sfx/tick.wav")} volume={0.9} /></Sequence>
    </AbsoluteFill>
  );
};

// a clean still of an episode (no captions/HUD) for the menu thumbnails
export const EpisodeStill: React.FC<{ ep: number; t: number }> = ({ ep, t }) => {
  const { fps } = useVideoConfig();
  const Comp = [LighthousePart1, LighthousePart2, LighthousePart3][ep - 1];
  return (
    <BareCtx.Provider value={true}>
      <Sequence from={-Math.round(t * fps)} layout="none"><Comp /></Sequence>
    </BareCtx.Provider>
  );
};
