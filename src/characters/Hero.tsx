import React from "react";

// The story's main character ("you"), drawn entirely in SVG so every part can move:
// eyes blink, brows/mouth change with the expression, arms rotate at shoulder and elbow, pupils look around.
// Inspired by concept #1 (young Iranian man, olive bomber jacket, short hair, black cap) — flat comic style.

export type Expression = "neutral" | "shocked" | "smug" | "worried" | "happy";

export const HERO_COLORS = {
  line: "#1E1A16",
  skin: "#C68A5C",
  skinShade: "#A66C43",
  hair: "#1A1613",
  jacket: "#66733A",
  jacketShade: "#4E5A2B",
  rib: "#3B4320",
  shirt: "#17171A",
  jeans: "#2E3239",
  jeansShade: "#23262C",
  shoe: "#F1ECE0",
  sole: "#CFC6B4",
  cap: "#222226",
  capShade: "#111113",
};

type ArmPose = { shoulder: number; elbow: number }; // degrees; 0 = hanging straight down
export type HeroProps = {
  expression?: Expression;
  blink?: number; // 0 open … 1 closed
  look?: { x: number; y: number }; // pupil offset −1…1
  armL?: ArmPose; // character's right arm (viewer's left)
  armR?: ArmPose;
  talk?: number; // 0…1 mouth opening while speaking
  sweat?: number; // 0…1 opacity of sweat drop
  flush?: number; // 0…1 red face (straining)
  bag?: boolean; // duffel bag strap over shoulder
  carry?: boolean; // a duffel bag in each hand
  step?: number; // −1…1 leg lift (walking / climbing)
  colors?: Partial<typeof HERO_COLORS>; // other characters: same design, different palette
  style?: React.CSSProperties;
  width?: number;
  headOnly?: boolean;
  elder?: { hair: "curly" | "straight" | "bald"; hairColor?: string; beardColor?: string; beardShade?: string }; // old man: grey hair style + long beard, no cap
};

const C = HERO_COLORS;
// per-character palette (same design, different clothes/skin) — read by the head and arms
const ColorCtx = React.createContext<typeof HERO_COLORS>(HERO_COLORS);
const S = { stroke: C.line, strokeWidth: 5, strokeLinejoin: "round" as const, strokeLinecap: "round" as const };

const FACES: Record<Expression, { bl: number; br: number; by: number; eye: number; pupil: number; mouth: string }> = {
  neutral: { bl: 4, br: -4, by: 0, eye: 9, pupil: 5.5, mouth: "line" },
  shocked: { bl: -14, br: 14, by: -12, eye: 13, pupil: 4, mouth: "o" },
  smug: { bl: 10, br: -16, by: 2, eye: 5.5, pupil: 5.5, mouth: "smirk" },
  worried: { bl: -16, br: 16, by: -4, eye: 9, pupil: 5, mouth: "wavy" },
  happy: { bl: -4, br: 4, by: -4, eye: 7, pupil: 5.5, mouth: "smile" },
};

const Mouth: React.FC<{ kind: string; talk: number }> = ({ kind, talk }) => {
  const open = 4 + talk * 14;
  if (kind === "o" || talk > 0.05)
    return (
      <ellipse cx={201} cy={232} rx={kind === "o" ? 11 : 12} ry={kind === "o" ? 14 : open / 2 + 2} fill="#5A1F1A" {...S} strokeWidth={4} />
    );
  if (kind === "smirk") return <path d="M186 232 Q204 236 220 224" fill="none" {...S} strokeWidth={4.5} />;
  if (kind === "wavy") return <path d="M184 234 Q192 228 200 234 Q208 240 218 232" fill="none" {...S} strokeWidth={4.5} />;
  if (kind === "smile") return <path d="M184 228 Q201 246 220 228 Q201 238 184 228 Z" fill="#5A1F1A" {...S} strokeWidth={4} />;
  return <path d="M188 232 Q201 234 214 231" fill="none" {...S} strokeWidth={4.5} />;
};

export const HeroHead: React.FC<HeroProps> = ({ expression = "neutral", blink = 0, look = { x: 0, y: 0 }, talk = 0, sweat = 0, flush = 0, elder }) => {
  const C = React.useContext(ColorCtx);
  const f = FACES[expression];
  const ry = Math.max(0.6, f.eye * (1 - blink));
  const px = look.x * 5;
  const py = look.y * 3;
  return (
    <g>
      {/* ears */}
      <ellipse cx={143} cy={172} rx={12} ry={20} fill={C.skin} {...S} />
      <ellipse cx={258} cy={172} rx={12} ry={20} fill={C.skinShade} {...S} />
      {/* neck */}
      <path d="M180 240 L180 300 L222 300 L222 240 Z" fill={C.skinShade} {...S} />
      {/* face */}
      <path d="M146 130 Q146 78 200 76 Q256 78 256 132 L256 178 Q256 232 222 256 Q200 270 178 256 Q144 232 144 178 Z" fill={C.skin} {...S} />
      {/* face shade (right side) */}
      <path d="M232 92 Q256 104 256 140 L256 178 Q256 230 222 256 Q238 220 240 178 Q242 130 232 92 Z" fill={C.skinShade} opacity={0.75} />
      {flush > 0 && (
        <path d="M146 130 Q146 78 200 76 Q256 78 256 132 L256 178 Q256 232 222 256 Q200 270 178 256 Q144 232 144 178 Z" fill="#e0342c" opacity={0.42 * flush} />
      )}
      {!elder && (<>
      {/* stubble */}
      <path d="M150 192 Q152 238 180 256 Q200 268 222 256 Q250 238 252 192 Q246 226 226 240 Q200 250 176 240 Q156 226 150 192 Z" fill="#000" opacity={0.16} />
      <path d="M180 214 Q201 206 222 214 L222 246 Q201 256 180 246 Z" fill="#000" opacity={0.1} />
      {/* short hair: sideburns + nape under the cap */}
      <path d="M144 112 L144 182 Q148 162 158 150 L160 112 Z" fill={C.hair} {...S} strokeWidth={4} />
      <path d="M258 112 L258 182 Q254 162 244 150 L242 112 Z" fill={C.hair} {...S} strokeWidth={4} />
      {/* black baseball cap */}
      <path d="M142 120 Q140 60 201 54 Q262 60 260 120 Z" fill={C.cap} {...S} />
      <path d="M232 62 Q260 74 260 120 L238 120 Q240 86 232 62 Z" fill={C.capShade} opacity={0.8} />
      <path d="M201 56 L201 116 M170 64 Q162 88 164 116 M232 64 Q240 88 238 116" fill="none" stroke={C.capShade} strokeWidth={3} />
      <circle cx={201} cy={56} r={6} fill={C.capShade} {...S} strokeWidth={3} />
      <path d="M154 96 Q176 88 198 90" fill="none" stroke="#55555c" strokeWidth={5} strokeLinecap="round" opacity={0.7} />
      {/* brim */}
      <path d="M150 114 Q201 102 252 114 Q266 128 246 138 Q201 128 156 138 Q136 128 150 114 Z" fill={C.capShade} {...S} />
      <path d="M160 132 Q201 122 242 132" fill="none" stroke="#00000040" strokeWidth={4} />
      </>)}
      {elder && (() => {
        const H = elder.hairColor ?? "#d8d4cc", HS = "#b9b4aa";
        return (
          <g>
            {/* forehead wrinkles */}
            {[104, 116].map((y, i) => <path key={y} d={`M${172 + i * 4} ${y} Q201 ${y - 5} ${230 - i * 4} ${y}`} fill="none" stroke={C.skinShade} strokeWidth={3.5} strokeLinecap="round" />)}
            {elder.hair === "bald" && (
              <g>
                <path d="M152 112 Q126 122 128 148 Q122 170 134 186 Q130 200 148 206 Q142 186 146 166 Q144 136 152 112 Z" fill={H} {...S} strokeWidth={4} />
                <path d="M250 112 Q276 122 274 148 Q280 170 268 186 Q272 200 254 206 Q260 186 256 166 Q258 136 250 112 Z" fill={H} {...S} strokeWidth={4} />
                <path d="M134 150 q6 -6 10 2 M268 150 q-6 -6 -10 2" fill="none" stroke={HS} strokeWidth={3} />
                <ellipse cx={180} cy={92} rx={16} ry={7} fill="#fff" opacity={0.35} />
              </g>
            )}
            {elder.hair === "straight" && (
              <g>
                <path d="M138 196 L138 116 Q138 66 201 62 Q264 66 264 116 L264 196 L252 196 L250 128 Q236 100 201 100 Q166 100 152 128 L150 196 Z" fill={H} {...S} />
                <path d="M201 64 Q192 84 168 104 M201 64 Q214 86 236 102" fill="none" stroke={HS} strokeWidth={3.5} />
                {[146, 256].map((x) => <path key={x} d={`M${x} 130 L${x} 192`} stroke={HS} strokeWidth={3} />)}
              </g>
            )}
            {elder.hair === "curly" && (
              <g>
                {[[150, 120], [146, 150], [150, 178], [162, 92], [184, 74], [210, 70], [234, 80], [252, 98], [256, 128], [258, 158], [254, 184]].map(([x, y], i) => (
                  <circle key={i} cx={x} cy={y} r={i > 2 && i < 8 ? 22 : 17} fill={H} {...S} strokeWidth={4} />
                ))}
                <path d="M152 112 Q176 84 201 88 Q228 84 250 112 Q228 100 201 102 Q174 100 152 112 Z" fill={H} />
                {[[176, 80], [204, 74], [228, 84], [150, 140], [254, 140]].map(([x, y], i) => <path key={`c${i}`} d={`M${x - 7} ${y} q7 -8 14 0`} fill="none" stroke={HS} strokeWidth={3} />)}
              </g>
            )}
          </g>
        );
      })()}
      {/* eyes */}
      {[176, 226].map((cx, i) => (
        <g key={cx}>
          <ellipse cx={cx} cy={162} rx={13} ry={ry} fill="#F7F1E6" {...S} strokeWidth={3.5} />
          {ry > 2 && <circle cx={cx + px + (expression === "smug" ? 4 : 0)} cy={162 + py} r={Math.min(f.pupil, ry)} fill={C.line} />}
          {ry > 2 && <circle cx={cx + px + 2} cy={160 + py} r={1.6} fill="#fff" />}
          {/* heavy upper lid for smug / tired look */}
          {expression === "smug" && ry > 2 && <path d={`M${cx - 14} ${162 - ry + 1} L${cx + 14} ${162 - ry + 1}`} {...S} strokeWidth={5} />}
          {i === 0 ? null : null}
        </g>
      ))}
      {/* brows */}
      <rect x={158} y={136 + f.by} width={36} height={elder ? 12 : 10} rx={5} fill={elder ? (elder.hairColor ?? "#d8d4cc") : C.hair} stroke={elder ? C.line : undefined} strokeWidth={elder ? 2.5 : 0} transform={`rotate(${f.bl} 176 ${141 + f.by})`} />
      <rect x={208} y={136 + f.by} width={36} height={elder ? 12 : 10} rx={5} fill={elder ? (elder.hairColor ?? "#d8d4cc") : C.hair} stroke={elder ? C.line : undefined} strokeWidth={elder ? 2.5 : 0} transform={`rotate(${f.br} 226 ${141 + f.by})`} />
      {/* nose */}
      <path d="M204 158 Q200 186 192 198 Q200 206 212 200" fill="none" {...S} strokeWidth={4} />
      <Mouth kind={f.mouth} talk={talk} />
      {elder && (() => {
        const B = elder.beardColor ?? "#ecebe6", BS = elder.beardShade ?? "#c9c5bc";
        return (
          <g>
            {/* long beard (with a gap for the mouth) down over the chest */}
            <path fillRule="evenodd" d="M146 176 Q144 250 168 300 Q186 350 201 372 Q216 350 234 300 Q258 250 256 176 Q250 210 232 214 Q201 206 170 214 Q152 210 146 176 Z M201 220 m-24 12 a24 15 0 1 0 48 0 a24 15 0 1 0 -48 0 Z" fill={B} {...S} />
            <path d="M232 214 Q252 230 248 260 Q238 310 214 350 Q232 300 236 254 Q236 228 232 214 Z" fill={BS} opacity={0.8} />
            {[[178, 262, 186, 318], [201, 270, 201, 340], [224, 262, 216, 318], [164, 230, 172, 270], [238, 230, 230, 270]].map(([x1, y1, x2, y2], i) => (
              <path key={i} d={`M${x1} ${y1} Q${(x1 + x2) / 2 + 4} ${(y1 + y2) / 2} ${x2} ${y2}`} fill="none" stroke={BS} strokeWidth={3.5} strokeLinecap="round" />
            ))}
            {/* moustache */}
            <path d="M166 222 Q184 204 201 214 Q218 204 236 222 Q222 230 201 222 Q180 230 166 222 Z" fill={B} {...S} strokeWidth={4} />
          </g>
        );
      })()}
      {/* sweat */}
      {sweat > 0 && (
        <path d="M254 120 Q264 136 262 144 Q258 152 250 148 Q244 142 254 120 Z" fill="#9BD8F2" opacity={sweat} {...S} strokeWidth={3} />
      )}
    </g>
  );
};

export const Duffel: React.FC<{ hue?: number; money?: boolean }> = ({ hue = 140, money = true }) => (
  <g>
    <path d="M-34 -8 Q0 -46 34 -8" fill="none" stroke={C.line} strokeWidth={9} strokeLinecap="round" />
    {money && [-26, 0, 24].map((r, i) => (
      <g key={i} transform={`translate(${-34 + i * 30} ${-4}) rotate(${r})`}>
        <rect x={-16} y={-14} width={34} height={16} rx={2} fill="#9fc79a" stroke="#3d6b45" strokeWidth={2} />
      </g>
    ))}
    <rect x={-70} y={-6} width={140} height={78} rx={36} fill={`hsl(${hue},20%,20%)`} {...S} />
    <path d="M-58 40 Q0 60 58 40" fill="none" stroke="#00000055" strokeWidth={10} />
    <path d="M-52 6 L52 6" stroke="#b8a77a" strokeWidth={4} strokeLinecap="round" />
    <rect x={-66} y={14} width={14} height={44} rx={6} fill={`hsl(${hue},20%,14%)`} />
    <rect x={52} y={14} width={14} height={44} rx={6} fill={`hsl(${hue},20%,14%)`} />
  </g>
);

const Arm: React.FC<{ x: number; y: number; pose: ArmPose; side: 1 | -1; carry?: boolean }> = ({ x, y, pose, side, carry }) => {
  const C = React.useContext(ColorCtx);
  return (
  <g transform={`translate(${x} ${y}) rotate(${pose.shoulder * side})`}>
    <circle cx={0} cy={4} r={28} fill={C.jacket} {...S} />
    {/* upper sleeve */}
    <path d="M-26 -6 Q-32 60 -24 128 L22 128 Q28 60 24 -6 Z" fill={C.jacket} {...S} />
    <path d={side === 1 ? "M8 0 Q22 60 18 126 L22 128 Q28 60 24 -6 Z" : "M-8 0 Q-22 60 -18 126 L-24 128 Q-32 60 -26 -6 Z"} fill={C.jacketShade} opacity={0.8} />
    <g transform={`translate(0 122) rotate(${pose.elbow * side})`}>
      {/* forearm */}
      <path d="M-24 -6 Q-26 50 -20 104 L20 104 Q26 50 22 -6 Z" fill={C.jacket} {...S} />
      {/* cuff */}
      <path d="M-21 96 L21 96 L20 120 L-20 120 Z" fill={C.rib} {...S} strokeWidth={4} />
      {/* hand */}
      <path d="M-17 118 Q-22 150 -6 158 Q14 162 19 146 Q22 130 17 118 Z" fill={C.skin} {...S} />
      <path d="M-6 132 L-8 150 M4 134 L3 154" stroke={C.skinShade} strokeWidth={3} strokeLinecap="round" />
      {carry && <g transform={`translate(0 176) rotate(${-(pose.shoulder + pose.elbow) * side})`}><Duffel hue={side === 1 ? 140 : 20} /></g>}
    </g>
  </g>
);
};

export const Hero: React.FC<HeroProps> = (props) => {
  const C = { ...HERO_COLORS, ...(props.colors ?? {}) };
  const { armL = { shoulder: 10, elbow: 0 }, armR = { shoulder: 10, elbow: 0 }, bag = false, carry = false, width = 400, style, headOnly, step = 0 } = props;
  if (headOnly)
    return (
      <ColorCtx.Provider value={C}>
        <svg viewBox="110 20 190 260" width={width} style={style}>
          <HeroHead {...props} />
        </svg>
      </ColorCtx.Provider>
    );
  return (
    <ColorCtx.Provider value={C}>
    <svg viewBox="0 -90 400 1000" width={width} style={{ overflow: "visible", ...style }}>
      <defs>
        <pattern id="heroDots" width="7" height="7" patternUnits="userSpaceOnUse">
          <circle cx="3.5" cy="3.5" r="1.4" fill="#000" opacity="0.35" />
        </pattern>
      </defs>
      {/* legs (step: −1…1 lifts the right / left leg — walking, climbing stairs) */}
      <g transform={`translate(0 ${-Math.max(0, step) * 70}) scale(1 ${1 - Math.max(0, step) * 0.08})`} style={{ transformOrigin: "160px 548px" }}>
        <path d="M126 548 L116 836 L194 836 L200 566 Z" fill={C.jeans} {...S} />
        <path d="M158 600 L154 820" stroke="#3b4048" strokeWidth={3} />
        <path d="M100 826 Q88 898 118 904 L200 904 Q210 860 196 826 Z" fill={C.shoe} {...S} />
        <path d="M94 888 L202 888" stroke={C.sole} strokeWidth={10} />
        <path d="M124 846 L172 862" stroke="#2c3e50" strokeWidth={7} strokeLinecap="round" />
      </g>
      <g transform={`translate(0 ${-Math.max(0, -step) * 70}) scale(1 ${1 - Math.max(0, -step) * 0.08})`} style={{ transformOrigin: "240px 548px" }}>
        <path d="M200 566 L206 836 L284 836 L276 548 Z" fill={C.jeans} {...S} />
        <path d="M248 560 L258 834 L284 836 L276 548 Z" fill={C.jeansShade} />
        <path d="M240 600 L246 820" stroke="#3b4048" strokeWidth={3} />
        <path d="M204 826 Q190 860 200 904 L282 904 Q312 898 300 826 Z" fill={C.shoe} {...S} />
        <path d="M198 888 L306 888" stroke={C.sole} strokeWidth={10} />
        <path d="M228 862 L276 846" stroke="#2c3e50" strokeWidth={7} strokeLinecap="round" />
      </g>
      {/* arm behind (character's left = viewer right) */}
      <Arm x={274} y={314} pose={armR} side={-1} carry={carry} />
      {/* torso: t-shirt + jacket */}
      <path d="M170 296 L232 296 L236 552 L166 552 Z" fill={C.shirt} {...S} />
      <path d="M122 304 Q160 286 180 292 L184 556 Q140 556 100 544 Z" fill={C.jacket} {...S} />
      <path d="M278 304 Q240 286 220 292 L216 556 Q260 556 300 544 Z" fill={C.jacket} {...S} />
      <path d="M248 300 Q276 310 280 330 L300 544 Q262 552 236 554 Q256 420 248 300 Z" fill={C.jacketShade} opacity={0.85} />
      <path d="M248 300 Q276 310 280 330 L300 544 Q262 552 236 554 Q256 420 248 300 Z" fill="url(#heroDots)" opacity={0.6} />
      {/* zipper edges */}
      <path d="M182 300 L186 552 M218 300 L214 552" stroke="#b8ad8a" strokeWidth={3} />
      {/* sleeve pocket */}
      <path d="M118 360 L146 356 L148 392 L120 396 Z" fill={C.jacketShade} {...S} strokeWidth={3.5} />
      {/* hem band */}
      <path d="M100 536 Q140 548 184 550 L184 580 Q140 578 98 566 Z" fill={C.rib} {...S} />
      <path d="M300 536 Q260 548 216 550 L216 580 Q260 578 302 566 Z" fill={C.rib} {...S} />
      {/* collar */}
      <path d="M160 290 Q200 318 240 290 L252 306 Q200 344 148 306 Z" fill={C.rib} {...S} />
      {bag && <path d="M150 296 L268 540" stroke="#20201c" strokeWidth={16} strokeLinecap="round" />}
      {/* head (bigger, cartoon proportions) */}
      <g transform="translate(200 268) scale(1.38) translate(-200 -268)">
        <HeroHead {...props} />
      </g>
      {/* arm in front (character's right = viewer left) */}
      <Arm x={126} y={314} pose={armL} side={1} carry={carry} />
    </svg>
    </ColorCtx.Provider>
  );
};
