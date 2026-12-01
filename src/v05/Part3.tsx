import React from "react";
import { AbsoluteFill, Audio, Easing, interpolate, random, Sequence, spring, staticFile, useVideoConfig } from "remotion";
import { FONT_NUM, FONT_TEXT } from "../fonts";
import { Expression, Hero } from "../characters/Hero";
import { BareCtx, Captions, clamp, Grain, useT, Vignette, Word } from "../v02/ui";
import { Beam, DockPlanks, L, Lighthouse, Rain, Sea, Sky } from "../v03/world";
import { NightHud, OilLamp, Porthole, Radio, RULES, RulesSheet, SourceTag, StoneWall, WallNote } from "../v03/interior";
import { JournalPage } from "../v04/objects";
import { Shot, ShotDoor, ShotLens, ShotRadio, ShotStairs } from "../v04/Part2";
import timing from "./timing.json";

// v05 · the lighthouse, part 3 — Persian remake of the part-3 reference, shot for shot:
// door at night (face in the porthole, he knocks a while longer, then gone) → morning: handprints on the glass →
// noon: you tell the boatman (radio) → Ahmad's journal → the lighthouse in the rain → 99 steps → lens lights at dusk →
// 11:50, can't sleep → the rules sheet held up to the lamp: rule 5 shows through → 3:20 the radio switches on by itself:
// your own voice → the boatman answers → "nobody is coming" → rule 2 → poll.
type W = Word & { sp?: string; red?: boolean };
type Grp = { name: string; sp: string; t0: number; t1: number };
const RED = new Set(["دستاش", "شیشه", "خودته.", "هیچ‌کس", "دنبالت", "نمیاد."]);
const WORDS = (timing.words as W[]).map((w) => ({ ...w, red: RED.has(w.w) }));
const CHUNKS = (timing.chunks as W[][]).map((c) => c.map((w) => ({ ...w, red: RED.has(w.w) })));
const GROUPS = timing.groups as Grp[];
export const P3_TOTAL = timing.total as number;
export const P3_FRAMES = Math.ceil(P3_TOTAL * 30);
export const P3_POLL = (timing.groups as Grp[]).find((x) => x.name === "poll")!.t0 - 0.15; // poll card: no watermark on it
const g = (n: string) => GROUPS.find((x) => x.name === n)!;
const at = (w: string, n = 0) => WORDS.filter((x) => x.w === w)[n].t;
const cutAfter = (n: string) => {
  const i = GROUPS.findIndex((x) => x.name === n);
  return Math.min(GROUPS[i].t1 + 0.55, GROUPS[i + 1].t0 - 0.15);
};
const blinkAt = (t: number, times: number[]) => Math.max(0, ...times.map((b) => interpolate(t, [b, b + 0.06, b + 0.14], [0, 1, 0], clamp)));
const fa = (s: string | number) => String(s).replace(/\d/g, (d) => "۰۱۲۳۴۵۶۷۸۹"[+d]);

// ── the keeper's room (same room as parts 1–2). Extras: hold = holding the rules sheet up to the lamp; noteOn = sheet on the wall
export const Room: React.FC<{
  expr?: Expression; reach?: number; level?: number; day?: boolean; dim?: number; push?: [number, number, number, number]; origin?: string;
  look?: { x: number; y: number }; hold?: number; noteOn?: boolean; sweat?: number;
}> = ({ expr = "neutral", reach = 0, level = 0, day, dim = 0, push = [0, 1, 1, 1], origin = "40% 55%", look, hold = 0, noteOn = true, sweat = 0 }) => {
  const { t } = useT();
  const sc = interpolate(t, [push[0], push[1]], [push[2], push[3]], { ...clamp, easing: Easing.inOut(Easing.quad) });
  return (
    <AbsoluteFill style={{ background: "#141217", overflow: "hidden" }}>
      <AbsoluteFill style={{ transform: `scale(${sc})`, transformOrigin: origin, filter: dim ? `brightness(${1 - dim})` : undefined }}>
        <StoneWall lx={day ? 230 : 760} ly={day ? 560 : 1000} warm={day ? 0.8 : 1} />
        {day && <AbsoluteFill style={{ background: "radial-gradient(circle at 21% 29%, rgba(190,225,255,.35), transparent 55%)" }} />}
        <Porthole x={230} y={560} r={130} day={day} />
        {noteOn && <div style={{ position: "absolute", left: 770, top: 380 }}><WallNote w={170} /></div>}
        <div style={{ position: "absolute", left: 360, top: 600 }}>
          <Hero width={360} expression={expr} sweat={sweat} blink={blinkAt(t, [1.0, 9.6, 19.5, 48.6, 59.4, 85.2])}
            look={look ?? (hold > 0.3 ? { x: 1, y: -0.2 } : reach > 0.1 ? { x: -1, y: 0.4 } : { x: 0, y: 0.2 })}
            armL={{ shoulder: 10 + reach * 55, elbow: reach * 30 }} armR={{ shoulder: 12 + hold * 105, elbow: -hold * 35 }} />
        </div>
        <svg width={1080} height={1920} style={{ position: "absolute", inset: 0 }}>
          <rect x={-20} y={1240} width={1120} height={50} fill="#7a4e2c" stroke={L} strokeWidth={5} />
          <rect x={-20} y={1288} width={1120} height={640} fill="#4a2e1b" stroke={L} strokeWidth={5} />
          {[0, 1, 2, 3].map((i) => <line key={i} x1={-20} y1={1340 + i * 70} x2={1100} y2={1340 + i * 70} stroke="#3a2414" strokeWidth={3} />)}
          <path d="M380 1236 L540 1222 L700 1236 L700 1250 L380 1250 Z" fill="#efe6d0" stroke={L} strokeWidth={4} />
        </svg>
        <div style={{ position: "absolute", left: 70, top: 1010 }}><Radio w={300} level={level} /></div>
        {!day && <div style={{ position: "absolute", left: 850, top: 1030 }}><OilLamp w={110} /></div>}
        {/* the rules sheet held up next to the lamp: light shines through it */}
        {hold > 0 && (
          <div style={{ position: "absolute", left: 770, top: 760 + (1 - hold) * 120, width: 150, height: 210, opacity: Math.min(1, hold * 1.5), transform: "rotate(4deg)",
            background: "linear-gradient(180deg,#fff6d8,#ffe2a0)", border: "2px solid #c2b28c", boxShadow: `0 0 ${60 * hold}px rgba(255,210,120,.8)` }}>
            {new Array(7).fill(0).map((_, i) => <div key={i} style={{ position: "absolute", left: 14, right: 14, top: 40 + i * 22, height: 3, background: "#8a7a5a", opacity: 0.55 }} />)}
          </div>
        )}
      </AbsoluteFill>
      {dim > 0 && <AbsoluteFill style={{ background: "radial-gradient(circle at 85% 62%, rgba(255,200,110,.12), transparent 40%)" }} />}
      <Vignette s={day ? 0.5 : 0.75} />
    </AbsoluteFill>
  );
};

// ── morning: the same door from inside, daylight, white-washed brick; handprints on the outside of the porthole glass
const Handprint: React.FC<{ x: number; y: number; s: number; r: number; flip?: boolean }> = ({ x, y, s, r, flip }) => (
  <g transform={`translate(${x} ${y}) rotate(${r}) scale(${flip ? -s : s} ${s})`} opacity={0.62} style={{ filter: "blur(1.2px)" }}>
    <ellipse cx={0} cy={0} rx={30} ry={34} fill="#f4f7fb" />
    {[[-26, -44, -18], [-10, -58, -6], [8, -60, 4], [24, -52, 14]].map(([fx, fy, a], i) => (
      <ellipse key={i} cx={fx} cy={fy} rx={7.5} ry={22} fill="#f4f7fb" transform={`rotate(${a} ${fx} ${fy})`} />
    ))}
    <ellipse cx={-36} cy={-4} rx={7} ry={20} fill="#f4f7fb" transform="rotate(-45 -36 -4)" />
  </g>
);
const ShotDoorDay: React.FC<{ from: number; closeAt: number }> = ({ from, closeAt }) => {
  const { t } = useT();
  const close = t >= closeAt;
  const sc = close ? interpolate(t, [closeAt, closeAt + 3], [1.55, 1.7], clamp) : interpolate(t, [from, closeAt], [1, 1.12], clamp);
  return (
    <AbsoluteFill style={{ background: "#e9e6de", overflow: "hidden" }}>
      <AbsoluteFill style={{ transform: `scale(${sc})`, transformOrigin: "42% 51%" }}>
        <svg width={1080} height={1920} style={{ position: "absolute", inset: 0 }}>
          <rect width={1080} height={1920} fill="#dcd8cf" />
          {new Array(28).fill(0).map((_, r) => new Array(8).fill(0).map((__, c) => (
            <rect key={`${r}-${c}`} x={c * 146 - (r % 2) * 73 + 3} y={r * 72 + 3} width={140} height={66} rx={5} fill="#efece5" opacity={0.85 + random(`dw${r}-${c}`) * 0.15} />
          )))}
          <path d="M200 1600 L200 700 Q200 520 450 520 Q700 520 700 700 L700 1600 Z" fill="#8a5a34" stroke={L} strokeWidth={8} />
          {[290, 380, 470, 560, 650].map((x) => <line key={x} x1={x} y1={560} x2={x} y2={1600} stroke="#6b4426" strokeWidth={5} />)}
          {[760, 1380].map((y) => <g key={y}><rect x={204} y={y} width={492} height={30} fill="#3a3a40" />{[240, 330, 420, 510, 600, 670].map((x) => <circle key={x} cx={x} cy={y + 15} r={6} fill="#77777e" />)}</g>)}
          <circle cx={450} cy={980} r={150} fill="#5a3e28" stroke={L} strokeWidth={6} />
          <circle cx={450} cy={980} r={128} fill="#b9cfe2" stroke={L} strokeWidth={5} />
          <circle cx={450} cy={980} r={128} fill="url(#skyg)" />
          <defs><radialGradient id="skyg" cx="0.4" cy="0.35"><stop offset="0" stopColor="#f2f7fc" /><stop offset="1" stopColor="#9ab4cc" /></radialGradient></defs>
          {/* handprints, pressed on the outside of the glass */}
          <clipPath id="ph"><circle cx={450} cy={980} r={124} /></clipPath>
          <g clipPath="url(#ph)">
            <Handprint x={395} y={985} s={1.15} r={-12} />
            <Handprint x={508} y={970} s={1.15} r={14} flip />
            <path d="M380 1020 L376 1100 M520 1005 L524 1090" stroke="#f4f7fb" strokeWidth={5} opacity={0.35} />
          </g>
          <rect x={436} y={852} width={28} height={256} fill="#3a3a40" />
          <rect x={322} y={966} width={256} height={28} fill="#3a3a40" />
          <circle cx={450} cy={980} r={140} fill="none" stroke="#b08a4a" strokeWidth={14} />
          <rect x={620} y={1120} width={30} height={70} rx={8} fill="#3a3a40" />
          <rect x={-20} y={1600} width={1120} height={340} fill="#bdb6a8" />
        </svg>
        <AbsoluteFill style={{ background: "radial-gradient(circle at 42% 50%, rgba(255,255,255,.18), transparent 50%)" }} />
      </AbsoluteFill>
      <Vignette s={0.35} />
      {/* darker top & bottom so the HUD and captions stay readable on the white wall */}
      <AbsoluteFill style={{ background: "linear-gradient(180deg, rgba(10,10,14,.55) 0%, rgba(10,10,14,0) 22%, rgba(10,10,14,0) 68%, rgba(10,10,14,.6) 90%)" }} />
    </AbsoluteFill>
  );
};

// ── Ahmad's journal, 7 Mehr: the lines are written as they're read
const ShotJournal3: React.FC = () => {
  const { t } = useT();
  const j = g("journal"), rd = g("read");
  const lineAt = (w: string, dur: number, n = 0) => interpolate(t, [at(w, n) - 0.05, at(w, n) + dur], [0, 1], clamp);
  const lines = [{ text: "۷ مهر." }, { text: "نمی‌تونه از نور فانوس رد بشه." }, { text: "یا باید فانوس خاموش بشه،" }, { text: "یا در باز باشه که بیاد داخل." }, { text: "هر دو رو امتحان می‌کنه.", red: true }];
  const k = [interpolate(t, [j.t0, j.t0 + 0.6], [0, 1], clamp), lineAt("نمی‌تونه", 2.0), lineAt("یا", 1.6, 0), lineAt("یا", 1.7, 1), lineAt("هر", 1.2)];
  const push = interpolate(t, [j.t0 - 0.3, rd.t1 + 0.5], [1.0, 1.14], clamp);
  return (
    <AbsoluteFill style={{ background: "#2a1d14", overflow: "hidden" }}>
      <AbsoluteFill style={{ background: "radial-gradient(ellipse at 50% 40%, #4a3322, #120c08 80%)" }} />
      <AbsoluteFill style={{ transform: `scale(${push})`, transformOrigin: "50% 35%" }}>
        <JournalPage year="۱۴۰۵" header="احمد · دفتر نگهبان" lines={lines} k={k} tilt={-0.8} />
      </AbsoluteFill>
      <Vignette s={0.6} />
    </AbsoluteFill>
  );
};

// ── the lighthouse on its rock, rain, dusk falling (fades in from black, like the reference)
export const ShotExterior: React.FC<{ from: number }> = ({ from }) => {
  const { t } = useT();
  const black = interpolate(t, [from, from + 0.7], [1, 0], clamp);
  const push = interpolate(t, [from, from + 2.5], [1, 1.05], clamp);
  return (
    <AbsoluteFill style={{ background: "#0a1024", overflow: "hidden" }}>
      <AbsoluteFill style={{ transform: `scale(${push})`, transformOrigin: "60% 50%" }}>
        <Sky horizon={1040} moon={[780, 300]} />
        <Sea horizon={1040} glitterX={780} />
        <Beam x={600} y={464} period={6.5} opacity={0.2} />
        <svg width={1080} height={1920} style={{ position: "absolute", inset: 0 }}>
          <g transform="translate(600 1110)"><Lighthouse /></g>
          <DockPlanks pts={[[620, 1920], [1060, 1920], [700, 1150], [640, 1150]]} n={22} />
        </svg>
      </AbsoluteFill>
      <Rain />
      <AbsoluteFill style={{ background: "black", opacity: black }} />
      <Vignette s={0.7} />
    </AbsoluteFill>
  );
};

// ── the rules sheet on the wall, close (he takes it down)
const ShotNoteWall: React.FC<{ from: number }> = ({ from }) => {
  const { t } = useT();
  const off = interpolate(t, [from + 0.55, from + 1.15], [0, 1], { ...clamp, easing: Easing.in(Easing.quad) });
  return (
    <AbsoluteFill style={{ background: "#141217", overflow: "hidden" }}>
      <AbsoluteFill style={{ transform: "scale(2.6)", transformOrigin: "79% 25%" }}>
        <StoneWall lx={760} ly={1000} warm={1} />
        <div style={{ position: "absolute", left: 770, top: 380 + off * 260, transform: `rotate(${off * 10}deg)`, opacity: 1 - off * 0.3 }}><WallNote w={170} /></div>
        <div style={{ position: "absolute", left: 848, top: 376, width: 8, height: 8, borderRadius: 4, background: "#c0392b" }} />
      </AbsoluteFill>
      <Vignette s={0.75} />
    </AbsoluteFill>
  );
};

// ── the rules sheet held against the lamp: light shines through — under the scribble, rule 5 can be read
const HIDDEN5 = "هرگز اجازه نده کسی از اون بیرون بیاد داخل.";
const ShotBacklit: React.FC<{ from: number; to: number }> = ({ from, to }) => {
  const { t } = useT();
  const light = interpolate(t, [from + 0.1, from + 1.4], [0, 1], { ...clamp, easing: Easing.inOut(Easing.quad) });
  const pan = interpolate(t, [from, from + 1.5], [0, 1], { ...clamp, easing: Easing.inOut(Easing.quad) });
  const fade = interpolate(t, [to - 0.9, to], [0, 1], clamp);
  return (
    <AbsoluteFill style={{ background: "#0d0b0a", overflow: "hidden" }}>
      <AbsoluteFill style={{ transform: `translateY(${interpolate(pan, [0, 1], [300, -470])}px) scale(1.55)`, transformOrigin: "50% 50%" }}>
        {/* lamp glow behind the paper */}
        <div style={{ position: "absolute", left: 240, top: 900, width: 600, height: 900, borderRadius: "50%", background: "radial-gradient(ellipse, rgba(255,190,80,.95), rgba(255,170,60,0) 70%)", opacity: 0.4 + 0.6 * light }} />
        <div style={{ position: "absolute", inset: 0, filter: `brightness(${1 + 0.25 * light}) sepia(${0.25 * light})` }}>
          <RulesSheet reveal={[1, 1, 1, 1, 0]} scribble={0} />
        </div>
        {/* rule 5 row (same place as on the sheet): the hidden text shows through under the scribble */}
        <div style={{ position: "absolute", left: 120, top: 260, width: 840, height: 1100, transform: "rotate(-1.2deg)", direction: "rtl" }}>
          <div style={{ position: "absolute", top: 200 + 4 * 168, right: 110, left: 60, height: 168, fontFamily: FONT_TEXT, fontSize: 44, lineHeight: "56px" }}>
            <span style={{ fontFamily: FONT_NUM, color: "#8a2b20", marginLeft: 14 }}>۵.</span>
            <span style={{ color: `rgba(43,38,32,${0.12 + 0.78 * light})` }}>{HIDDEN5}</span>
            <svg width={680} height={160} style={{ position: "absolute", right: -10, top: -20, overflow: "visible", opacity: 1 - 0.55 * light }}>
              <path d="M680 70 L640 30 L610 90 L570 25 L540 95 L500 30 L470 92 L430 28 L400 96 L360 30 L330 94 L290 26 L260 92 L220 30 L190 96 L150 28 L120 90 L80 32 L50 92 L10 50"
                fill="none" stroke="#141414" strokeWidth={14} strokeLinejoin="round" strokeLinecap="round" />
              <path d="M680 128 L640 88 L610 148 L570 83 L540 153 L500 88 L470 150 L430 86 L400 154 L360 88 L330 152 L290 84 L260 150 L220 88 L190 154 L150 86"
                fill="none" stroke="#141414" strokeWidth={14} strokeLinejoin="round" strokeLinecap="round" />
            </svg>
          </div>
        </div>
      </AbsoluteFill>
      <AbsoluteFill style={{ background: "radial-gradient(ellipse at 50% 85%, rgba(255,190,90,.25), transparent 60%)", opacity: light }} />
      <Vignette s={0.7} />
      <AbsoluteFill style={{ background: "black", opacity: fade }} />
    </AbsoluteFill>
  );
};

// ── rules sheet with the rule-2 banner (end, before the poll)
const ShotRule2: React.FC<{ from: number }> = ({ from }) => {
  const { t, f, fps } = useT();
  const s = spring({ frame: f - Math.round((from + 0.35) * fps), fps, config: { damping: 12 } });
  const pulse = 0.7 + 0.3 * Math.sin(t * 8);
  const push = interpolate(t, [from, from + 4], [1.12, 1.2], clamp);
  return (
    <AbsoluteFill style={{ background: "#2a1d14", overflow: "hidden" }}>
      <AbsoluteFill style={{ backgroundImage: "repeating-linear-gradient(90deg, #3b2818 0 120px, #332214 120px 124px, #402c1b 124px 244px, #2e1f12 244px 248px)" }} />
      <AbsoluteFill style={{ transform: `scale(${push})`, transformOrigin: "50% 60%" }}>
        <RulesSheet reveal={[1, 1, 1, 1, 1]} scribble={1} />
      </AbsoluteFill>
      <div style={{ position: "absolute", left: 120, right: 120, top: 250, padding: "14px 20px", borderRadius: 14, background: "rgba(40,10,10,.92)", border: "3px solid #ff5a4f",
        transform: `scale(${0.7 + 0.3 * s})`, opacity: s, direction: "rtl", textAlign: "center", boxShadow: `0 0 ${30 * pulse}px rgba(255,90,79,.5)` }}>
        <div style={{ fontFamily: FONT_NUM, fontSize: 34, color: "#ff5a4f" }}>قانون ۲</div>
        <div style={{ fontFamily: FONT_TEXT, fontSize: 32, color: "#f4ead5" }}>{RULES[1]}</div>
      </div>
      <Vignette s={0.6} />
    </AbsoluteFill>
  );
};

// ── poll card for part 3
const Poll3: React.FC<{ k: number }> = ({ k }) => {
  const { t } = useT();
  const pulse = 1 + 0.03 * Math.sin(t * 5);
  return (
    <>
      <div style={{ position: "absolute", left: 90, right: 90, top: 500, transform: `scale(${0.85 + 0.15 * k})`, opacity: k, direction: "rtl" }}>
        <div style={{ background: "#f3ece0", borderRadius: 26, padding: "40px 36px 30px", boxShadow: "0 30px 70px rgba(0,0,0,.6)", textAlign: "center" }}>
          <div style={{ fontFamily: FONT_NUM, fontSize: 36, color: "#c0392b" }}>{fa("3:20")} بامداد. داره از صدای خودت استفاده می‌کنه.</div>
          <div style={{ fontFamily: FONT_NUM, fontSize: 62, color: "#141414", margin: "12px 0 30px" }}>الان به قایقران خبر میدی؟</div>
          <div style={{ display: "flex", gap: 22, justifyContent: "center" }}>
            <div style={{ flex: 1, padding: "20px 0", borderRadius: 16, background: "#2e9e5b", color: "white", fontFamily: FONT_NUM, fontSize: 44, transform: `scale(${pulse})` }}>الان حرف بزن</div>
            <div style={{ flex: 1, padding: "20px 0", borderRadius: 16, background: "#d64533", color: "white", fontFamily: FONT_NUM, fontSize: 44, transform: `scale(${2 - pulse})` }}>تا ظهر صبر کن</div>
          </div>
          <div style={{ fontFamily: FONT_TEXT, fontSize: 26, color: "#7d766a", marginTop: 26 }}>انتخابت رو کامنت کن · اکثریت تصمیم می‌گیره بعدش چی میشه</div>
        </div>
      </div>
      <div style={{ position: "absolute", left: 0, right: 0, top: 1110, display: "flex", justifyContent: "center", opacity: interpolate(k, [0.6, 1], [0, 1], clamp) }}>
        <div style={{ padding: "16px 44px", borderRadius: 40, background: "#ffc928", color: "#1a1406", fontFamily: FONT_NUM, fontSize: 38, direction: "rtl", boxShadow: "0 10px 30px rgba(255,201,40,.35)" }}>
          فالو کن تا ببینی شب چهارم چی میشه
        </div>
      </div>
    </>
  );
};

const useLevel = (sp: string) => {
  const { t } = useT();
  const w = WORDS.find((x) => x.sp === sp && t >= x.t && t < x.end + 0.05);
  return w ? 0.55 + 0.45 * Math.abs(Math.sin(t * 23)) : 0;
};

export const LighthousePart3: React.FC = () => {
  const { t } = useT();
  const bare = React.useContext(BareCtx);
  const { fps } = useVideoConfig();
  const s = (x: number) => Math.round(x * fps);
  const lvB = useLevel("b"), lvY = useLevel("y");
  const lvRadio = Math.max(lvB, lvY);
  // ── cuts
  const A = cutAfter("gone"), B = cutAfter("morning"), Cn = cutAfter("noon"), D = cutAfter("moss"), E = cutAfter("read");
  const st = g("steps"), Fx = E + 1.9, Gs = g("dusk").t0 - 0.15, H = cutAfter("dusk");
  const M1 = g("midnight").t1 + 0.6, M2 = M1 + 1.3, M3 = M2 + 1.2, K = g("knew").t1 + 2.4;
  const R0 = g("radioOn").t0 - 0.3, R1 = cutAfter("radioOn"), R2 = cutAfter("you1"), R3 = cutAfter("yours"), R4 = cutAfter("moss2"), R5 = g("nobody").t1 + 0.6, P = g("poll").t0 - 0.15;
  const radioOnT = at("روشن");
  const lensOn = at("روشنه.");
  const goneT = at("رفت.");
  const knocks = [g("locked").t1 + 0.35, g("locked").t1 + 0.68, g("longer").t1 + 0.12, g("longer").t1 + 0.42];
  // ── HUD per section
  const hud = t < A ? { label: "شب ۲ از ۷", time: t < g("longer").t0 - 0.2 ? "1:30" : "1:34", ampm: "ق.ظ", light: "فانوس: روشن", on: true }
    : t < D ? { label: "روز ۳", time: t < B ? "7:10" : "12:00", ampm: t < B ? "ق.ظ" : "ظ", light: "فانوس: خاموش (روز)", on: false }
    : t < H ? { label: "شب ۳ از ۷", time: "6:40", ampm: "ب.ظ", light: t >= lensOn ? "فانوس: روشن" : "فانوس: خاموش", on: t >= lensOn }
    : t < R0 ? { label: "شب ۳ از ۷", time: "11:50", ampm: "ب.ظ", light: "فانوس: روشن", on: true }
    : { label: "شب ۳ از ۷", time: "3:20", ampm: "ق.ظ", light: "فانوس: روشن", on: true };
  const showHud = t < D || (t >= Gs && t < M1 + 0.2) || (t >= R0 && t < R5);
  const tag = GROUPS.find((x) => x.sp !== "n" && t >= x.t0 - 0.1 && t < x.t1 + 0.4);
  const tagText = tag ? { b: "قایقران · بی‌سیم", y: "بی‌سیم · کانال ۱۶" }[tag.sp] : null;
  return (
    <AbsoluteFill style={{ background: "black" }}>
      {/* 1 · night 2: the face in the porthole; it knocks a while longer, then it's gone */}
      <Shot from={-1} to={A}><ShotDoor knocks={knocks} walkFrom={-10} showFace={interpolate(t, [goneT - 0.1, goneT + 0.6], [1, 0], clamp)} /></Shot>
      {/* 2 · morning: handprints on the glass */}
      <Shot from={A} to={B}><ShotDoorDay from={A} closeAt={at("جای") - 0.1} /></Shot>
      {/* 3 · noon: you tell the boatman */}
      <Shot from={B} to={Cn}><Room day reach={interpolate(t, [B + 0.3, B + 1.2], [0, 1], clamp)} push={[B, Cn, 1, 1.06]} /></Shot>
      <Shot from={Cn} to={D}><ShotRadio level={lvB} on={1} /></Shot>
      {/* 4 · Ahmad's journal */}
      <Shot from={D} to={E}><ShotJournal3 /></Shot>
      {/* 5 · the lighthouse, then 99 steps */}
      <Shot from={E} to={Fx}><ShotExterior from={E} /></Shot>
      <Shot from={Fx} to={Gs}><ShotStairs from={Fx} to={Gs} climbEnd={st.t0 + 0.15} closeEnd={st.t1 + 0.15} /></Shot>
      {/* 6 · dusk: the light is on */}
      <Shot from={Gs} to={H}><ShotLens leverT={at("غروب،")} onT={lensOn} /></Shot>
      {/* 7 · ten to midnight, can't sleep → the sheet against the lamp: Ahmad knew */}
      <Shot from={H} to={M1}><Room expr="worried" look={{ x: 0.2, y: 0.3 }} push={[H, M1, 1, 1.08]} /></Shot>
      <Shot from={M1} to={M2}><ShotNoteWall from={M1} /></Shot>
      <Shot from={M2} to={M3}><Room expr="worried" noteOn={false} hold={interpolate(t, [M2, M2 + 0.6], [0, 1], { ...clamp, easing: Easing.out(Easing.quad) })} push={[M2, M3, 1.1, 1.22]} origin="70% 52%" /></Shot>
      <Shot from={M3} to={K}><ShotBacklit from={M3} to={K} /></Shot>
      {/* 8 · 3:20: the radio switches on by itself — your own voice */}
      <Shot from={R0} to={R1}><Room expr="worried" noteOn={false} dim={0.25} level={t >= radioOnT ? 0.4 + 0.3 * Math.abs(Math.sin(t * 9)) : 0} push={[R0, R1, 1, 1.07]} /></Shot>
      <Shot from={R1} to={R2}><ShotRadio level={lvRadio} on={1} /></Shot>
      <Shot from={R2} to={R3}><Room expr="shocked" noteOn={false} dim={0.25} sweat={0.6} push={[R2, R2 + 1.6, 1.15, 1.45]} origin="50% 40%" /></Shot>
      <Shot from={R3} to={R4}><ShotRadio level={lvRadio} on={1} /></Shot>
      {/* 9 · if that was the boatman… nobody is coming */}
      <Shot from={R4} to={R5}><Room expr="shocked" noteOn={false} dim={0.3} sweat={0.9} look={{ x: -0.6, y: 0.3 }} push={[R4, R5, 1.1, 1.4]} origin="50% 40%" /></Shot>
      <Shot from={R5} to={P}><ShotRule2 from={R5} /></Shot>
      {/* 10 · poll */}
      <Shot from={P} to={999}>
        <AbsoluteFill style={{ filter: "blur(10px) brightness(0.32)" }}><Room expr="shocked" noteOn={false} dim={0.3} /></AbsoluteFill>
        <Poll3 k={spring({ frame: Math.round((t - P) * fps), fps, config: { damping: 14 } })} />
      </Shot>
      <Grain />
      {!bare && showHud && <NightHud label={hud.label} time={hud.time} ampm={hud.ampm} light={hud.light} lightOn={hud.on} ships={1} />}
      {!bare && tagText && <SourceTag text={tagText} />}
      <Captions chunks={CHUNKS} y={t >= P ? 1420 : 1490} />

      {!bare && (<>
      <Audio src={staticFile("voice/v05_part3.wav")} />
      <Audio src={staticFile("sfx/rain.wav")} loop volume={(fr) => {
        const tt = fr / fps;
        const day = interpolate(tt, [A - 0.4, A + 0.4, D - 0.4, D + 0.4], [0, 1, 1, 0], clamp);
        const ext = interpolate(tt, [E - 0.3, E + 0.5, Fx - 0.3, Fx + 0.3], [0, 1, 1, 0], clamp);
        return 0.07 - 0.05 * day + 0.07 * ext;
      }} />
      <Audio src={staticFile("sfx/drone2.wav")} volume={0.12} loop />
      {knocks.map((k, i) => <Sequence key={i} from={s(k)}><Audio src={staticFile("sfx/knock1.wav")} volume={0.85} /></Sequence>)}
      <Sequence from={s(goneT + 0.2)}><Audio src={staticFile("sfx/wind.wav")} volume={0.18} /></Sequence>
      {GROUPS.filter((x) => x.sp === "b" || x.sp === "y").map((x, i) => (
        <React.Fragment key={i}>
          <Sequence from={s(x.t0 - 0.15)}><Audio src={staticFile("sfx/squelch.wav")} volume={0.45} /></Sequence>
          <Sequence from={s(x.t0 - 0.1)} durationInFrames={s(x.t1 - x.t0 + 0.3)}><Audio src={staticFile("sfx/static2.wav")} volume={0.08} /></Sequence>
          <Sequence from={s(x.t1 + 0.1)}><Audio src={staticFile("sfx/squelch.wav")} volume={0.35} /></Sequence>
        </React.Fragment>
      ))}
      <Sequence from={s(g("journal").t0 - 0.3)}><Audio src={staticFile("sfx/pen.wav")} volume={0.25} /></Sequence>
      <Sequence from={s(at("نمی‌تونه"))}><Audio src={staticFile("sfx/pen.wav")} volume={0.2} /></Sequence>
      {new Array(6).fill(0).map((_, i) => <Sequence key={i} from={s(Fx + 0.1 + i * ((st.t0 + 0.05 - Fx) / 5.5))}><Audio src={staticFile("sfx/step.wav")} volume={0.25} /></Sequence>)}
      <Sequence from={s(at("غروب،"))}><Audio src={staticFile("sfx/switch_clunk.wav")} volume={0.7} /></Sequence>
      <Sequence from={s(M1 + 0.5)}><Audio src={staticFile("sfx/riffle.wav")} volume={0.35} /></Sequence>
      <Sequence from={s(radioOnT - 0.05)}><Audio src={staticFile("sfx/squelch.wav")} volume={0.6} /></Sequence>
      <Sequence from={s(R2)}><Audio src={staticFile("sfx/impact.wav")} volume={0.28} /></Sequence>
      <Sequence from={s(R5)}><Audio src={staticFile("sfx/impact.wav")} volume={0.3} /></Sequence>
      </>)}
    </AbsoluteFill>
  );
};
