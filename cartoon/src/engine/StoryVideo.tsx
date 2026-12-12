import React from "react";
import { Audio } from "@remotion/media";
import { AbsoluteFill, Sequence, interpolate, random, spring, staticFile, useCurrentFrame, useVideoConfig } from "remotion";
import { fontFamily } from "../cartoon/font";
import { Confetti } from "../cartoon/Scenery";
import { OUTLINE, clamp, mix, starPath } from "../cartoon/shared";
import { BouncyTitle } from "../cartoon/Text";
import { Burst, Shadow } from "../cartoon/Veggie";
import { ChristmasTree } from "./chars-winter";
import { CHARACTERS } from "./registry";
import { Rain, SceneBack, SceneKind } from "./scenes";

/* ---------- spec ---------- */

export type Act = "idle" | "jump" | "wave" | "shiver" | "sad" | "hop" | "look" | "dig" | "fly" | "flylook" | "sleep" | "yawn" | "sway" | "rest";
type StarAt = "tree" | "away" | "sammy" | string;

export type StoryLine = {
  who: string;
  text: string;
  file?: string;
  ms?: number;
  gain?: number;
  acts?: Record<string, Act>;
  star?: StarAt;
  sfx?: "wind" | "sparkle" | "dig" | "magic";
  lightup?: boolean;
  count?: boolean;
  countAt?: number[];
  pauseAfter?: number;
  pops?: [string, string][];
  popAt?: number[];
  prop?: { kind: "icicle" | "wrapper" | "snowstar" | "cup" | "plate" | "crumbs" | "puddle" | "flowers" | "bottle" | "map" | "shells" | "chest" | "pearl"; n?: number; x?: number; on?: string };
  shortEnd?: boolean;
  lullaby?: boolean;
  rain?: "on" | "off";
  lyrics?: [number, string][];
  voices?: string[];
  glow?: string;
};

export type StoryShot = { stage: Record<string, number>; stageP?: Record<string, [number, "f" | "b"]>; wind?: boolean; pile?: number; pond?: boolean; title?: boolean; dark?: boolean; lines: StoryLine[] };

export type CastMember = { kind?: string; name: string; voice: string; color: string; h?: number; about?: string; emoji?: string };

export type StorySpec = {
  slug: string;
  id: string;
  title: { landscape: string[]; portrait: string[] };
  scene: SceneKind;
  music: string;
  cast: Record<string, CastMember>;
  shots: StoryShot[];
  durationFrames?: number;
};

export type Envelopes = Record<string, number[]>;

/* ---------- timeline (mirrors tools/story.py) ---------- */

export const FPS = 30;
const f = (ms: number) => Math.round((ms / 1000) * FPS);
const INTRO_MS = 1500;
const SHOT_LEAD_MS = 2200;
const GAP_MS = 900;
const OUTRO_MS = 6000;
const SHORT_OUTRO_MS = 5000;
const WALK = 34;

type TLine = StoryLine & { from: number; to: number; shot: number };
type TShot = StoryShot & { from: number; to: number; tl: TLine[] };

export const storyTimeline = (spec: StorySpec) => {
  let at = f(INTRO_MS) - f(SHOT_LEAD_MS);
  const shots: TShot[] = spec.shots.map((sh, si) => {
    const from = at;
    at += f(SHOT_LEAD_MS);
    const tl: TLine[] = sh.lines.map((l) => {
      const a = at;
      at += f(l.ms ?? 2000) + f(GAP_MS + (l.pauseAfter ?? 0));
      return { ...l, from: a, to: a + f(l.ms ?? 2000), shot: si };
    });
    return { ...sh, from, to: at, tl };
  });
  const lines = shots.flatMap((s) => s.tl);
  const sl = lines.find((l) => l.shortEnd);
  return { shots, lines, end: at + f(OUTRO_MS), outroAt: at, shortLineEnd: sl ? sl.to : at, shortEnd: sl ? sl.to + f(SHORT_OUTRO_MS) : at + f(OUTRO_MS) };
};

/* ---------- layout ---------- */

type Pos = { x: number; y: number; size: number; on: boolean };

const layoutShot = (spec: StorySpec, shot: StoryShot, wide: boolean): Record<string, Pos> => {
  const keys = Object.keys(shot.stage).sort((a, b) => shot.stage[a] - shot.stage[b]);
  const out: Record<string, Pos> = {};
  const sizeOf = (k: string) => {
    const c = spec.cast[k];
    const kind = c.kind ?? "penguin";
    return (c.h ?? 360) / (CHARACTERS[kind]?.height ?? 360);
  };
  if (wide) {
    const crowd = keys.length >= 7 ? 0.84 : 1;
    for (const k of keys) out[k] = { x: 80 + shot.stage[k] * 1760, y: 880, size: sizeOf(k) * crowd, on: true };
    return out;
  }
  const n = keys.length;
  if (shot.stageP) {
    for (const k of keys) {
      const [x, row] = shot.stageP[k] ?? [shot.stage[k], "f"];
      out[k] = row === "f" ? { x: x * 1080, y: 1610, size: sizeOf(k) * 0.86, on: true } : { x: x * 1080, y: 1300, size: sizeOf(k) * 0.74, on: true };
    }
    return out;
  }
  if (n <= 3) {
    keys.forEach((k, i) => (out[k] = { x: ((i + 0.5) * 1080) / n, y: 1600, size: sizeOf(k) * 1.2, on: true }));
    return out;
  }
  // two rows, alternating so left/right order is kept
  const front = keys.filter((_, i) => i % 2 === 0);
  const back = keys.filter((_, i) => i % 2 === 1);
  front.forEach((k, i) => (out[k] = { x: ((i + 0.5) * 1080) / front.length, y: 1610, size: sizeOf(k) * 0.86, on: true }));
  back.forEach((k, i) => (out[k] = { x: ((i + 0.5) * 1080) / back.length, y: 1300, size: sizeOf(k) * 0.74, on: true }));
  return out;
};

/** Where a character is at a frame: walks between shot positions, enters/exits from the nearest side. */
const usePositions = (spec: StorySpec, shots: TShot[], wide: boolean) => {
  const W = wide ? 1920 : 1080;
  const layouts = shots.map((s) => layoutShot(spec, s, wide));
  return (key: string, frame: number): (Pos & { walking: number }) | null => {
    let si = shots.findIndex((s) => frame >= s.from && frame < s.to);
    if (si < 0) si = frame < shots[0].from ? 0 : shots.length - 1;
    const cur = layouts[si][key];
    const prevL = si > 0 ? layouts[si - 1][key] : undefined;
    const off = (p: Pos | undefined, toward?: Pos): Pos => {
      const ref = p ?? toward;
      const side = ref && ref.x > W / 2 ? W + 260 : -260;
      return { x: side, y: ref?.y ?? (wide ? 880 : 1600), size: ref?.size ?? 1, on: false };
    };
    const target = cur ?? off(prevL);
    const start = prevL ?? off(undefined, cur);
    if (!cur && !prevL) return null;
    const local = frame - shots[si].from;
    const t = si === 0 && !prevL ? interpolate(frame, [f(INTRO_MS) - 40, f(INTRO_MS) - 40 + WALK], [0, 1], clamp) : interpolate(local, [0, WALK], [0, 1], clamp);
    const e = t < 0.5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2;
    const moving = Math.abs(target.x - start.x) > 2 && t > 0 && t < 1;
    if (!cur && t >= 1) return null;
    return {
      x: mix(start.x, target.x, e),
      y: mix(start.y, target.y, e),
      size: mix(start.size, target.size, e),
      on: !!cur,
      walking: moving ? 1 : 0,
    };
  };
};

/* ---------- character acting ---------- */

const actsAt = (shots: TShot[], key: string, frame: number): { act: Act; since: number } => {
  const si = shots.findIndex((s) => frame >= s.from && frame < s.to);
  const shot = shots[si < 0 ? shots.length - 1 : si];
  let act: Act = "idle";
  let since = shot.from;
  for (const l of shot.tl) {
    if (l.from > frame) break;
    const a = l.acts?.[key];
    if (a && a !== act) {
      act = a;
      since = l.from;
    }
  }
  return { act, since };
};

const FLY = (wide: boolean) => (wide ? 330 : 380);

const Actor: React.FC<{
  k: string;
  spec: StorySpec;
  shots: TShot[];
  lines: TLine[];
  pos: (k: string, fr: number) => (Pos & { walking: number }) | null;
  env: Envelopes;
  phase: number;
  wide: boolean;
  lit: number;
  noMarker?: boolean;
  grey?: number;
  cry?: number;
}> = ({ k, spec, shots, lines, pos, env, phase, wide, lit, noMarker, grey = 0, cry = 0 }) => {
  const frame = useCurrentFrame();
  const p = pos(k, frame);
  if (!p) return null;
  const c = spec.cast[k];
  const kind = c.kind ?? "penguin";
  const entry = CHARACTERS[kind];
  if (!entry) return null;
  const { C } = entry;
  const t = frame + phase * 17;

  // talking: real loudness of the line this character is saying
  const line = lines.find((l) => frame >= l.from && frame < l.to && (l.who === k || l.who === "all"));
  const lvl = line && line.file ? (env[line.file]?.[frame - line.from] ?? 0) : 0;
  const talking = line ? 1 : 0;

  const { act, since } = actsAt(shots, k, frame);
  const w = interpolate(frame - since, [0, 8], [0, 1], clamp);
  const s = p.size;

  let dy = 0;
  let dx = 0;
  let rot = Math.sin(t * 0.07) * 2.5;
  let armL = 22 - Math.sin(t * 0.1 + 1) * 8;
  let armR = -22 + Math.sin(t * 0.1) * 8;
  let squash = 0;

  // walking: little hops
  if (p.walking) {
    const ph = (frame * Math.PI) / 7;
    dy -= Math.abs(Math.sin(ph)) * 34;
    rot += Math.sin(ph) * 6;
    armL = 40 + Math.sin(ph) * 20;
    armR = -40 + Math.sin(ph) * 20;
  }

  const fly = FLY(wide);
  switch (act) {
    case "jump": {
      const ph = ((frame - since) % 22) / 22;
      dy -= Math.sin(ph * Math.PI) * 90 * w;
      squash = ph < 0.12 ? 1 - ph / 0.12 : 0;
      armL = mix(armL, 150, w);
      armR = mix(armR, -150, w);
      break;
    }
    case "hop": {
      const ph = ((frame - since) % 18) / 18;
      dy -= Math.sin(ph * Math.PI) * 120 * w;
      squash = ph < 0.15 ? 1 - ph / 0.15 : 0;
      armL = mix(armL, 70, w);
      armR = mix(armR, -70, w);
      break;
    }
    case "wave":
      armR = mix(armR, -150 + Math.sin(frame * 0.5) * 28, w);
      armL = mix(armL, 30, w);
      rot += Math.sin(frame * 0.12) * 3 * w;
      break;
    case "shiver":
      dx += Math.sin(frame * 2.1) * 5 * w;
      armL = mix(armL, 60, w);
      armR = mix(armR, -60, w);
      rot += 7 * w; // lean against the wind
      break;
    case "sad":
      rot += -4 * w;
      armL = mix(armL, 8, w);
      armR = mix(armR, -8, w);
      dy += 6 * w;
      break;
    case "look":
      rot += Math.sin((frame - since) * 0.09) * 10 * w;
      armR = mix(armR, -155, w);
      break;
    case "dig": {
      const ph = Math.sin((frame - since) * 0.55);
      armL = mix(armL, 40 + ph * 50, w);
      armR = mix(armR, -40 + ph * 50, w);
      rot += (10 + ph * 5) * w;
      dy += Math.abs(ph) * 8 * w;
      break;
    }
    case "sleep":
    case "rest": {
      const b = Math.sin((frame - since) * 0.07);
      rot += (act === "sleep" ? -9 : -3) * w + b * 1.5 * w;
      armL = mix(armL, 12, w);
      armR = mix(armR, -12, w);
      dy += (act === "sleep" ? 10 : 3) * w;
      break;
    }
    case "yawn": {
      const ph = interpolate(frame - since, [0, 25, 70], [0, 1, 0.4], clamp);
      armL = mix(armL, 165, ph * w);
      armR = mix(armR, -165, ph * w);
      dy -= 8 * ph;
      break;
    }
    case "sway":
      rot += Math.sin((frame - since) * 0.08 + phase) * 8 * w;
      armL = mix(armL, 50 + Math.sin(frame * 0.08) * 15, w);
      armR = mix(armR, -50 + Math.sin(frame * 0.08) * 15, w);
      break;
    case "fly":
    case "flylook":
      break;
  }

  // flying: rise up, bob, come back down when the act changes
  const flyState = (fr: number) => {
    const a = actsAt(shots, k, fr);
    return a.act === "fly" || a.act === "flylook";
  };
  const flyingNow = flyState(frame);
  // find how long we've been (not) flying for a smooth rise/fall
  let up = 0;
  if (flyingNow) up = interpolate(frame - since, [0, 26], [0, 1], clamp);
  else {
    // landing: was flying until `since`?
    const wasFlying = since > 0 && flyState(since - 1);
    up = wasFlying ? interpolate(frame - since, [0, 26], [1, 0], clamp) : 0;
  }
  const upE = up * up * (3 - 2 * up);
  dy -= upE * fly + upE * Math.sin(frame * 0.12) * 14;
  if (up > 0) {
    armL = mix(armL, 110 + Math.sin(frame * 0.3) * 20, upE);
    armR = mix(armR, -110 - Math.sin(frame * 0.3) * 20, upE);
    rot += upE * Math.sin(frame * 0.08) * 6;
    if (act === "flylook") rot += Math.sin((frame - since) * 0.08) * 12;
  }

  // gestures while talking
  if (talking && act === "idle" && !p.walking) {
    armR = mix(armR, -60 + Math.sin(frame * 0.18) * 35, 0.8);
    rot += Math.sin(frame * 0.2) * 2;
  }

  const asleep = (act === "sleep" || act === "rest") && !talking;
  const breathe = asleep ? Math.sin((frame - since) * 0.07) * 1.6 : Math.sin(t * 0.15);
  const sy = (1 + breathe * 0.025) * (1 - 0.14 * squash) * (1 + lvl * 0.04);
  const sx = (1 - breathe * 0.02) * (1 + 0.12 * squash);
  const yawnOpen = act === "yawn" ? interpolate(frame - since, [0, 20, 60, 80], [0.2, 1, 1, 0.3], clamp) : 0;
  const mouth = talking ? Math.max(0.12 + 0.88 * lvl, yawnOpen * 0.7) : act === "yawn" ? yawnOpen : asleep ? 0.06 : act === "jump" || act === "hop" ? 0.55 : act === "sad" ? 0.05 : 0.15;
  const cyc = (frame + phase * 29) % 95;
  const blink = cyc < 6 ? interpolate(cyc, [0, 3, 6], [1, 0.08, 1]) : 1;
  const shut = asleep ? interpolate(frame - since, [0, 12], [1, 0.06], clamp) : act === "yawn" ? 0.35 + 0.65 * (1 - yawnOpen) : 1;
  const pose = { blink: Math.min(blink, shut), mouth, armL, armR, t };

  const x = p.x + dx;
  const y = p.y + dy * s;
  return (
    <>
      <Shadow x={p.x} y={p.y} enterAt={-100} danceAt={0} phase={0} size={s * 0.9 * (1 - upE * 0.5)} />
      {kind === "tree" && lit > 0 ? <TreeGlow x={x} y={y} s={s} lit={lit} /> : null}
      <g transform={`translate(${x} ${y}) rotate(${rot}) scale(${sx * s} ${sy * s})`} style={grey > 0 ? { filter: `brightness(${1 - 0.28 * grey}) saturate(${1 - 0.5 * grey})` } : undefined}>
        {kind === "tree" ? <ChristmasTree {...pose} noStar /> : <C {...pose} />}
      </g>
      {cry > 0
        ? [-1, 1].flatMap((side) =>
            [0, 1].map((j) => {
              const ph = ((frame / 26 + j / 2 + (side > 0 ? 0.25 : 0)) % 1);
              return (
                <path key={`${side}${j}`} d="M 0 -14 Q 9 0 0 6 Q -9 0 0 -14 Z" fill="#7fd0ff" stroke={OUTLINE} strokeWidth={3}
                  opacity={cry * interpolate(ph, [0, 0.1, 0.8, 1], [0, 1, 1, 0])}
                  transform={`translate(${x + (side * 30 - 45) * s} ${y - entry.height * s * 0.5 + ph * 90 * s}) scale(${s * 1.6})`} />
              );
            }),
          )
        : null}
      {act === "sleep" && !talking && frame - since > 20 ? <Zzz x={x + 60 * s} y={y - entry.height * s} s={s} from={since + 20} /> : null}
      {talking && !noMarker ? <TalkMarker x={x} y={y - (entry.height + 40) * s} color={c.color} /> : null}
    </>
  );
};

const Zzz: React.FC<{ x: number; y: number; s: number; from: number }> = ({ x, y, s, from }) => {
  const frame = useCurrentFrame();
  return (
    <g>
      {[0, 1, 2].map((i) => {
        const ph = (((frame - from) / 75 + i / 3) % 1 + 1) % 1;
        const sz = (34 + ph * 40) * Math.max(0.8, s);
        return (
          <text key={i} x={x + ph * 90 + Math.sin(ph * 6 + i) * 12} y={y - ph * 170} fontSize={sz} fontFamily={fontFamily} fontWeight={900}
            fill="#cfe3ff" stroke={OUTLINE} strokeWidth={sz * 0.12} paintOrder="stroke" opacity={interpolate(ph, [0, 0.15, 0.8, 1], [0, 1, 1, 0])}>
            Z
          </text>
        );
      })}
    </g>
  );
};

const Notes: React.FC<{ from: number; to: number; width: number; y: number }> = ({ from, to, width, y }) => {
  const frame = useCurrentFrame();
  if (frame < from || frame > to + 40) return null;
  const fade = interpolate(frame, [from, from + 15, to, to + 40], [0, 1, 1, 0], clamp);
  const cols = ["#ff4f9a", "#ffc300", "#2fa8ff", "#3ec43e", "#b06bff"];
  return (
    <g opacity={fade}>
      {Array.from({ length: 10 }).map((_, i) => {
        const ph = (((frame - from) / 120 + i / 10) % 1 + 1) % 1;
        const nx = (0.08 + 0.84 * ((i * 0.37) % 1)) * width + Math.sin(frame * 0.05 + i) * 30;
        const ny = y - ph * 420;
        return (
          <text key={i} x={nx} y={ny} fontSize={70} fill={cols[i % 5]} stroke={OUTLINE} strokeWidth={6} paintOrder="stroke"
            opacity={interpolate(ph, [0, 0.1, 0.85, 1], [0, 1, 1, 0])} transform={`rotate(${Math.sin(frame * 0.07 + i) * 15} ${nx} ${ny})`}>
            {i % 2 ? "♪" : "♫"}
          </text>
        );
      })}
    </g>
  );
};

const TalkMarker: React.FC<{ x: number; y: number; color: string }> = ({ x, y, color }) => {
  const frame = useCurrentFrame();
  const b = Math.sin(frame * 0.25) * 6;
  return (
    <g transform={`translate(${x} ${y + b})`}>
      <path d="M -16 -20 L 16 -20 L 0 0 Z" fill={color} stroke={OUTLINE} strokeWidth={5} strokeLinejoin="round" />
    </g>
  );
};

const TreeGlow: React.FC<{ x: number; y: number; s: number; lit: number }> = ({ x, y, s, lit }) => {
  const frame = useCurrentFrame();
  return (
    <g opacity={lit}>
      <defs>
        <radialGradient id="treeglow">
          <stop offset="0%" stopColor="#fff3a0" stopOpacity={0.9} />
          <stop offset="100%" stopColor="#fff3a0" stopOpacity={0} />
        </radialGradient>
      </defs>
      <ellipse cx={x} cy={y - 230 * s} rx={(330 + Math.sin(frame * 0.1) * 15) * s} ry={330 * s} fill="url(#treeglow)" />
    </g>
  );
};

/* ---------- the star ---------- */

const anchors = (pos: (k: string, fr: number) => (Pos & { walking: number }) | null, spec: StorySpec, wide: boolean) => (where: StarAt, fr: number) => {
  if (where === "away") return { x: wide ? 2150 : 1300, y: wide ? 80 : 500, hidden: true };
  const key = where === "tree" ? Object.keys(spec.cast).find((k) => spec.cast[k].kind === "tree") ?? "" : where;
  const p = pos(key, fr);
  if (!p) return { x: -300, y: 0, hidden: true };
  const kind = spec.cast[key].kind ?? "penguin";
  const h = CHARACTERS[kind]?.height ?? 300;
  // top of the head (tree: its own star spot; snowman: on the hat)
  const top = kind === "tree" ? 440 : kind === "snowman" ? 505 : h + 55;
  return { x: p.x, y: p.y - top * p.size, hidden: false };
};

const StarProp: React.FC<{ lines: TLine[]; at: (w: StarAt, fr: number) => { x: number; y: number; hidden: boolean }; lightAt: number; wide: boolean; pos: (k: string, fr: number) => (Pos & { walking: number }) | null }> = ({
  lines,
  at,
  lightAt,
  wide,
}) => {
  const frame = useCurrentFrame();
  // star state changes, in order
  const changes = lines.filter((l) => l.star).map((l) => ({ from: l.from, where: l.star as StarAt }));
  if (!changes.length || frame < changes[0].from - 200) {
    // before any instruction the star sits on the tree
  }
  let idx = -1;
  for (let i = 0; i < changes.length; i++) if (changes[i].from <= frame) idx = i;
  const curW: StarAt = idx >= 0 ? changes[idx].where : "tree";
  const prevW: StarAt = idx > 0 ? changes[idx - 1].where : "tree";
  const since = idx >= 0 ? changes[idx].from : 0;
  const away = curW === "away";
  const dur = away ? 70 : 30;
  // the star blows away a moment into the line
  const startAt = since + (away ? 24 : 0);
  const t = prevW === "away" ? 1 : interpolate(frame, [startAt, startAt + dur], [0, 1], clamp);
  const a = at(prevW, Math.min(frame, startAt));
  const b = at(curW, frame);
  const e = t * t * (3 - 2 * t);
  let x = mix(a.x, b.x, e);
  let y = mix(a.y, b.y, e) - Math.sin(e * Math.PI) * (away ? 160 : 120);
  if (away) {
    x += Math.sin(t * 14) * 20 * t;
    y += Math.cos(t * 11) * 25 * t;
  }
  if (curW === "away" && t >= 1) return null;
  if (b.hidden && !away && t >= 1) return null;
  const spin = away ? t * 900 : Math.sin(frame * 0.1) * 12 + (t > 0 && t < 1 ? e * 360 : 0);
  const lit = interpolate(frame, [lightAt, lightAt + 20], [0, 1], clamp);
  const s = (wide ? 1.15 : 1.25) * (1 + lit * 0.35 + lit * Math.sin(frame * 0.2) * 0.06);
  const rays = 12;
  return (
    <g transform={`translate(${x} ${y})`}>
      <circle r={70 * s + lit * 60} fill="#fff6b0" opacity={0.35 + 0.25 * Math.sin(frame * 0.15) + lit * 0.3} />
      {lit > 0
        ? Array.from({ length: rays }).map((_, i) => {
            const ang = (i / rays) * Math.PI * 2 + frame * 0.02;
            const r1 = 70 * s;
            const r2 = (150 + Math.sin(frame * 0.2 + i) * 30) * s;
            return (
              <line
                key={i}
                x1={Math.cos(ang) * r1}
                y1={Math.sin(ang) * r1}
                x2={Math.cos(ang) * r2}
                y2={Math.sin(ang) * r2}
                stroke="#ffe066"
                strokeWidth={10}
                strokeLinecap="round"
                opacity={lit * 0.85}
              />
            );
          })
        : null}
      <g transform={`rotate(${spin}) scale(${s})`}>
        <path d={starPath(0, 0, 38, 17)} fill="#ffd60a" stroke={OUTLINE} strokeWidth={6} strokeLinejoin="round" />
        <path d={starPath(-4, -4, 18, 8)} fill="#fff6b0" opacity={0.8} />
      </g>
    </g>
  );
};

/* ---------- props & effects ---------- */

const SnowPile: React.FC<{ x: number; y: number; s: number; digFrom: number; digTo: number }> = ({ x, y, s, digFrom, digTo }) => {
  const frame = useCurrentFrame();
  const digging = frame >= digFrom && frame < digTo;
  return (
    <g transform={`translate(${x} ${y}) scale(${s})`}>
      <path d="M -170 0 Q -150 -150 -40 -170 Q 60 -200 120 -120 Q 175 -60 170 0 Z" fill="#ffffff" stroke={OUTLINE} strokeWidth={7} strokeLinejoin="round" />
      <path d="M -110 -110 Q -60 -150 0 -150" stroke="#cfeaff" strokeWidth={14} fill="none" strokeLinecap="round" />
      {digging
        ? Array.from({ length: 10 }).map((_, i) => {
            const ph = ((frame - digFrom + i * 5) % 24) / 24;
            const dir = random(`d${i}`) > 0.5 ? 1 : -1;
            return <circle key={i} cx={dir * ph * (120 + random(`r${i}`) * 90)} cy={-150 - Math.sin(ph * Math.PI) * 170} r={14 + random(`s${i}`) * 10} fill="#ffffff" stroke={OUTLINE} strokeWidth={4} opacity={1 - ph} />;
          })
        : null}
    </g>
  );
};

const Pond: React.FC<{ x: number; y: number; w: number }> = ({ x, y, w }) => {
  const frame = useCurrentFrame();
  return (
    <g>
      <ellipse cx={x} cy={y} rx={w} ry={w * 0.2} fill="#a9e2ff" stroke={OUTLINE} strokeWidth={7} />
      <ellipse cx={x - w * 0.2} cy={y - w * 0.05} rx={w * 0.45} ry={w * 0.06} fill="#ffffff" opacity={0.6 + 0.2 * Math.sin(frame * 0.1)} />
    </g>
  );
};

const Wind: React.FC = () => {
  const frame = useCurrentFrame();
  const { width, height } = useVideoConfig();
  return (
    <svg width={width} height={height} style={{ position: "absolute", inset: 0 }}>
      {Array.from({ length: 16 }).map((_, i) => {
        const v = 28 + random(`wv${i}`) * 22;
        const y = random(`wy${i}`) * height * 0.8 + Math.sin(frame * 0.1 + i) * 20;
        const x = ((random(`wx${i}`) * (width + 600) + frame * v) % (width + 600)) - 300;
        const len = 120 + random(`wl${i}`) * 160;
        return <path key={i} d={`M ${x} ${y} q ${len / 2} -18 ${len} 0`} stroke="#ffffff" strokeWidth={7} strokeLinecap="round" fill="none" opacity={0.75} />;
      })}
      {Array.from({ length: 70 }).map((_, i) => {
        const v = 22 + random(`fv${i}`) * 18;
        const x = ((random(`fx${i}`) * (width + 200) + frame * v) % (width + 200)) - 100;
        const y = ((random(`fy${i}`) * height + frame * 4) % height);
        return <circle key={`f${i}`} cx={x} cy={y} r={5 + random(`fr${i}`) * 7} fill="#ffffff" />;
      })}
    </svg>
  );
};

const Sparkles: React.FC<{ x: number; y: number; spread: number }> = ({ x, y, spread }) => {
  const frame = useCurrentFrame();
  return (
    <g>
      {Array.from({ length: 22 }).map((_, i) => {
        const ph = ((frame + i * 13) % 50) / 50;
        const px = x + (random(`spx${i}`) - 0.5) * spread;
        const py = y + (random(`spy${i}`) - 0.5) * spread * 0.9;
        const r = 10 + random(`spr${i}`) * 14;
        const sc = Math.sin(ph * Math.PI);
        return <path key={i} d={starPath(px, py, r * sc, r * sc * 0.4, 4)} fill={["#ffd60a", "#ffffff", "#ff9bd2", "#9be7ff"][i % 4]} opacity={sc} />;
      })}
    </g>
  );
};

const CountPop: React.FC<{ at: number[]; wide: boolean; labels?: [string, string][] }> = ({ at, wide, labels }) => {
  const frame = useCurrentFrame();
  const { fps, width } = useVideoConfig();
  const i = at.reduce((acc, a, j) => (frame >= a ? j : acc), -1);
  if (i < 0 || frame > at[at.length - 1] + 40) return null;
  const local = frame - at[i];
  const pop = spring({ frame: local, fps, config: { damping: 8, stiffness: 220 } });
  const colors = ["#ff3b3b", "#2fa8ff", "#3ec43e"];
  const text = labels ? labels[i][0] : String(i + 1);
  const color = labels ? labels[i][1] : colors[i % 3];
  const size = (wide ? 230 : 260) * (text.length > 2 ? 0.72 : 1);
  return (
    <div style={{ position: "absolute", left: 0, width, top: wide ? 40 : 560, display: "flex", justifyContent: "center", fontFamily, fontWeight: 900 }}>
      <span style={{ position: "relative", fontSize: size, lineHeight: 1, scale: `${pop}`, display: "inline-block" }}>
        <span style={{ position: "absolute", color: OUTLINE, WebkitTextStroke: `${size * 0.2}px ${OUTLINE}`, translate: "0 10px" }}>{text}</span>
        <span style={{ position: "absolute", color: "#fff", WebkitTextStroke: `${size * 0.14}px #fff` }}>{text}</span>
        <span style={{ position: "relative", color }}>{text}</span>
      </span>
    </div>
  );
};

const Cookie: React.FC<{ x: number; y: number; r: number }> = ({ x, y, r }) => (
  <g transform={`translate(${x} ${y})`}>
    <circle r={r} fill="#d98a3a" stroke={OUTLINE} strokeWidth={5} />
    <circle r={r * 0.78} fill="#e9a457" />
    {[[-0.35, -0.3], [0.3, -0.15], [-0.1, 0.35], [0.38, 0.32], [-0.45, 0.15]].map(([a, b], i) => (
      <circle key={i} cx={a * r} cy={b * r} r={r * 0.13} fill="#5a3418" />
    ))}
  </g>
);

const Prop: React.FC<{ kind: string; x: number; y: number; s: number; from: number; n?: number }> = ({ kind, x, y, s, from, n = 5 }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const pop = spring({ frame: frame - from, fps, config: { damping: 9, stiffness: 160 } });
  if (frame < from) return null;
  const glint = Math.abs(Math.sin(frame * 0.15));
  return (
    <g transform={`translate(${x} ${y}) scale(${s * pop})`}>
      {kind === "icicle" ? (
        <>
          <path d="M -34 -6 L 0 -120 L 34 -6 Z" fill="#bfefff" stroke={OUTLINE} strokeWidth={6} strokeLinejoin="round" />
          <path d="M -8 -20 L 0 -95 L 6 -20 Z" fill="#ffffff" opacity={0.8} />
          <circle cx={4} cy={-2} r={7} fill="#7fd6ff" stroke={OUTLINE} strokeWidth={4} />
        </>
      ) : kind === "wrapper" ? (
        <>
          <path d="M -70 -60 L -30 -40 L -30 -20 L -70 0 Z" fill="#ff3b3b" stroke={OUTLINE} strokeWidth={6} strokeLinejoin="round" />
          <path d="M 70 -60 L 30 -40 L 30 -20 L 70 0 Z" fill="#ff3b3b" stroke={OUTLINE} strokeWidth={6} strokeLinejoin="round" />
          <ellipse cx={0} cy={-30} rx={36} ry={24} fill="#ff5d5d" stroke={OUTLINE} strokeWidth={6} />
          <path d="M -18 -40 Q 0 -48 16 -40" stroke="#ffffff" strokeWidth={6} fill="none" strokeLinecap="round" />
        </>
      ) : kind === "plate" ? (
        <>
          <rect x={-14} y={-150} width={28} height={150} fill="#8a5a2b" stroke={OUTLINE} strokeWidth={6} />
          <ellipse cx={0} cy={-150} rx={150} ry={30} fill="#ff4f4f" stroke={OUTLINE} strokeWidth={6} />
          <ellipse cx={0} cy={-162} rx={110} ry={22} fill="#ffffff" stroke={OUTLINE} strokeWidth={6} />
          <ellipse cx={0} cy={-164} rx={80} ry={14} fill="#eef6ff" />
          {[[-55, -180], [0, -184], [55, -180], [-28, -208], [28, -208]].slice(0, n).map(([cx, cy], i) => {
            const pp = interpolate(frame - from - i * 4, [0, 8], [0, 1], clamp);
            return (
              <g key={i} transform={`translate(${cx} ${cy}) scale(${pp})`}>
                <Cookie x={0} y={0} r={30} />
              </g>
            );
          })}
          {n === 0 ? <text x={0} y={-215} textAnchor="middle" fontSize={70} fontFamily={fontFamily} fontWeight={900} fill="#ffc300" stroke={OUTLINE} strokeWidth={8} paintOrder="stroke">?</text> : null}
        </>
      ) : kind === "crumbs" ? (
        <>
          {Array.from({ length: 9 }).map((_, i) => {
            const pp = interpolate(frame - from - i * 3, [0, 8], [0, 1], clamp);
            const cx = i * 70;
            const cy = Math.sin(i * 1.7) * 12;
            const tw = 0.5 + 0.5 * Math.abs(Math.sin(frame * 0.12 + i));
            return (
              <g key={i} transform={`translate(${cx} ${cy}) scale(${pp})`}>
                <circle r={13 - (i % 3) * 2} fill="#d98a3a" stroke={OUTLINE} strokeWidth={4} />
                <path d={starPath(14, -16, 10 * tw, 4 * tw, 4)} fill="#ffffff" />
              </g>
            );
          })}
        </>
      ) : kind === "bottle" ? (
        <g transform={`translate(0 ${-60 + Math.sin(frame * 0.08) * 10}) rotate(${-20 + Math.sin(frame * 0.05) * 8})`}>
          <rect x={-34} y={-70} width={68} height={100} rx={24} fill="#bff3e6" fillOpacity={0.85} stroke={OUTLINE} strokeWidth={6} />
          <rect x={-14} y={-100} width={28} height={34} rx={6} fill="#bff3e6" stroke={OUTLINE} strokeWidth={6} />
          <rect x={-16} y={-116} width={32} height={18} rx={5} fill="#a0632e" stroke={OUTLINE} strokeWidth={5} />
          <rect x={-18} y={-40} width={36} height={52} rx={6} fill="#fff1c9" stroke={OUTLINE} strokeWidth={4} />
          <path d="M -24 -60 L -24 10" stroke="#ffffff" strokeWidth={6} strokeLinecap="round" opacity={0.8} />
        </g>
      ) : kind === "map" ? (
        <g transform={`translate(0 ${-150 + Math.sin(frame * 0.07) * 8})`}>
          <path d="M -150 -90 L 150 -90 L 150 90 L -150 90 Z" fill="#fff1c9" stroke={OUTLINE} strokeWidth={6} strokeLinejoin="round" />
          <rect x={-170} y={-104} width={30} height={208} rx={15} fill="#e9c98a" stroke={OUTLINE} strokeWidth={6} />
          <rect x={140} y={-104} width={30} height={208} rx={15} fill="#e9c98a" stroke={OUTLINE} strokeWidth={6} />
          <path d="M -110 50 Q -60 -40 0 20 T 90 -40" stroke="#a0632e" strokeWidth={6} fill="none" strokeDasharray="14 12" strokeLinecap="round" />
          <circle cx={-110} cy={50} r={12} fill="#2fa8ff" stroke={OUTLINE} strokeWidth={4} />
          <path d="M 72 -60 L 108 -22 M 108 -60 L 72 -22" stroke="#ff3b3b" strokeWidth={13} strokeLinecap="round" />
          <path d={starPath(118, -78, 16 * glint, 6 * glint, 4)} fill="#ffffff" />
        </g>
      ) : kind === "shells" ? (
        <>
          {[0, 1, 2].map((i) => {
            const pp = interpolate(frame - from - i * 8, [0, 10], [0, 1], clamp);
            return (
              <g key={i} transform={`translate(${(i - 1) * 85} ${i === 1 ? -14 : 0}) scale(${pp})`}>
                <path d="M -32 0 Q -36 -44 0 -52 Q 36 -44 32 0 Z" fill="#ff9ec0" stroke={OUTLINE} strokeWidth={5} strokeLinejoin="round" />
                <path d="M 0 -50 L 0 -2 M -16 -44 L -10 -2 M 16 -44 L 10 -2" stroke="#e0628f" strokeWidth={4} strokeLinecap="round" />
                <rect x={-12} y={-6} width={24} height={10} rx={4} fill="#ff9ec0" stroke={OUTLINE} strokeWidth={4} />
              </g>
            );
          })}
        </>
      ) : kind === "chest" ? (
        <>
          {n > 0 ? <circle cx={0} cy={-110} r={150 + Math.sin(frame * 0.1) * 12} fill="#fff3a0" opacity={0.35} /> : null}
          <rect x={-100} y={-110} width={200} height={110} rx={12} fill="#b5702f" stroke={OUTLINE} strokeWidth={7} />
          <rect x={-100} y={-80} width={200} height={18} fill="#ffc300" stroke={OUTLINE} strokeWidth={5} />
          <rect x={-18} y={-92} width={36} height={40} rx={6} fill="#ffc300" stroke={OUTLINE} strokeWidth={5} />
          {n > 0 ? (
            <>
              <path d="M -100 -112 L -86 -205 L 86 -205 L 100 -112 Z" fill="#8a5222" stroke={OUTLINE} strokeWidth={7} strokeLinejoin="round" />
              <rect x={-100} y={-118} width={200} height={14} fill="#5a3418" />
              {[-54, -18, 18, 54].map((px, i) => (
                <g key={i}>
                  <circle cx={px} cy={-122 - (i % 2) * 10} r={22} fill="#f7f3ff" stroke={OUTLINE} strokeWidth={5} />
                  <circle cx={px - 7} cy={-130 - (i % 2) * 10} r={7} fill="#ffffff" />
                </g>
              ))}
              <path d={starPath(-70, -190, 18 * glint, 7 * glint, 4)} fill="#ffffff" />
              <path d={starPath(80, -170, 14 * (1 - glint), 5 * (1 - glint), 4)} fill="#ffffff" />
            </>
          ) : (
            <path d="M -100 -110 Q 0 -190 100 -110 Z" fill="#a0632e" stroke={OUTLINE} strokeWidth={7} strokeLinejoin="round" />
          )}
        </>
      ) : kind === "pearl" ? (
        <>
          <circle cx={0} cy={-40} r={60} fill="#fff3a0" opacity={0.3 + 0.2 * glint} />
          <circle cx={0} cy={-40} r={30} fill="#f7f3ff" stroke={OUTLINE} strokeWidth={5} />
          <circle cx={-9} cy={-50} r={9} fill="#ffffff" />
          <path d={starPath(28, -70, 14 * glint, 5 * glint, 4)} fill="#ffffff" />
        </>
      ) : kind === "puddle" ? (
        <>
          <ellipse cx={0} cy={0} rx={120} ry={26} fill="#5cc2ff" stroke={OUTLINE} strokeWidth={5} />
          <ellipse cx={-30} cy={-6} rx={40} ry={7} fill="#bfe9ff" />
          {[0, 1].map((i) => {
            const ph = ((frame / 28 + i / 2) % 1);
            return <ellipse key={i} cx={10} cy={0} rx={20 + ph * 90} ry={5 + ph * 18} fill="none" stroke="#ffffff" strokeWidth={4} opacity={1 - ph} />;
          })}
        </>
      ) : kind === "flowers" ? (
        <>
          {[0, 1, 2, 3, 4, 5].map((i) => {
            const g = interpolate(frame - from - i * 6, [0, 18], [0, 1], clamp);
            const cols = ["#ff4f9a", "#ffc300", "#9b5cff", "#ff3b3b", "#2fa8ff", "#ff8a1f"];
            const fx = i * 150;
            const hgt = (70 + (i % 2) * 25) * g;
            const sway = Math.sin(frame * 0.06 + i) * 6;
            return (
              <g key={i} transform={`translate(${fx} 0)`}>
                <path d={`M 0 0 Q ${sway} ${-hgt / 2} ${sway} ${-hgt}`} stroke="#2e9e5a" strokeWidth={8} fill="none" />
                <ellipse cx={-14} cy={-hgt * 0.45} rx={14} ry={7} fill="#3ec43e" stroke={OUTLINE} strokeWidth={3} transform={`rotate(-30 -14 ${-hgt * 0.45})`} />
                <g transform={`translate(${sway} ${-hgt}) scale(${g})`}>
                  {[0, 72, 144, 216, 288].map((a) => (
                    <circle key={a} cx={Math.cos((a * Math.PI) / 180) * 18} cy={Math.sin((a * Math.PI) / 180) * 18} r={15} fill={cols[i]} stroke={OUTLINE} strokeWidth={4} />
                  ))}
                  <circle r={12} fill="#ffe14d" stroke={OUTLINE} strokeWidth={4} />
                </g>
              </g>
            );
          })}
        </>
      ) : kind === "cup" ? (
        <>
          {[0, 1, 2].map((i) => {
            const ph = ((frame / 50 + i / 3) % 1);
            return <path key={i} d={`M ${-18 + i * 18} ${-80 - ph * 70} q 12 -15 0 -30 q -12 -15 0 -30`} stroke="#ffffff" strokeWidth={7} fill="none" strokeLinecap="round" opacity={0.85 * Math.sin(ph * Math.PI)} />;
          })}
          <path d="M 40 -60 q 38 0 34 26 q -4 22 -36 20" stroke={OUTLINE} strokeWidth={14} fill="none" />
          <path d="M 40 -60 q 38 0 34 26 q -4 22 -36 20" stroke="#ffd36b" strokeWidth={6} fill="none" />
          <path d="M -46 -80 L 46 -80 L 38 0 L -38 0 Z" fill="#ffd36b" stroke={OUTLINE} strokeWidth={6} strokeLinejoin="round" />
          <ellipse cx={0} cy={-80} rx={46} ry={12} fill="#fffaf0" stroke={OUTLINE} strokeWidth={5} />
          <circle cx={-12} cy={-40} r={10} fill="#ff4f9a" />
          <circle cx={14} cy={-30} r={8} fill="#ff4f9a" />
        </>
      ) : (
        <>
          <circle r={55} fill="#e8f8ff" opacity={0.5 + 0.3 * glint} />
          <path d={starPath(0, 0, 40, 18)} fill="#ffffff" stroke="#5fb8e8" strokeWidth={6} strokeLinejoin="round" />
          <path d={starPath(0, 0, 16, 7)} fill="#cfeeff" />
        </>
      )}
      {kind === "icicle" || kind === "wrapper" ? <path d={starPath(kind === "icicle" ? 26 : 40, kind === "icicle" ? -100 : -66, 18 * glint, 6 * glint, 4)} fill="#ffffff" /> : null}
    </g>
  );
};

/* ---------- captions ---------- */

const Caption: React.FC<{ lines: TLine[]; spec: StorySpec; wide: boolean }> = ({ lines, spec, wide }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  let l = lines.find((x) => frame >= x.from - 4 && frame < x.to + 8);
  if (!l) return null;
  let sing = false;
  if (l.lyrics) {
    // karaoke: one lyric line at a time
    const base = l.from;
    const ly = l.lyrics.map(([ms, t], j) => {
      const a = base + Math.round((ms / 1000) * 30);
      const nx = j + 1 < l!.lyrics!.length ? base + Math.round((l!.lyrics![j + 1][0] / 1000) * 30) : l!.to;
      return { ...l!, from: a, to: Math.min(nx - 2, a + 105), text: t };
    });
    const cur = ly.find((x) => frame >= x.from - 4 && frame < x.to + 8);
    if (!cur) return null;
    l = cur;
    sing = true;
  }
  const who = sing ? { name: "♪ Sing along! ♪", color: "#ff4f9a" } : l.who === "all" ? { name: "Everyone", color: "#ff8a1f" } : spec.cast[l.who];
  const narrator = l.who === "narrator";
  const pop = spring({ frame: frame - l.from + 4, fps, config: { damping: 14, stiffness: 220 } });
  const out = interpolate(frame, [l.to + 2, l.to + 8], [1, 0], clamp);
  const box = wide ? { left: 150, width: 1620, top: 905, minHeight: 150 } : { left: 40, width: 1000, top: 1655, minHeight: 200 };
  const words = l.text.split(" ");
  const prog = interpolate(frame, [l.from, l.to - 4], [0, words.length], clamp);
  const long = l.text.length > 130;
  const fs = long ? (wide ? 40 : 42) : l.text.length > 90 ? 46 : 52;
  if (long && wide) box.top -= 40;
  return (
    <div style={{ position: "absolute", ...box, opacity: out, scale: `${interpolate(pop, [0, 1], [0.9, 1])}`, fontFamily, fontWeight: 900 }}>
      <div
        style={{
          background: narrator ? "#fffdf4" : "#ffffff",
          border: `7px solid ${OUTLINE}`,
          borderRadius: 44,
          boxShadow: `0 10px 0 rgba(43,26,61,0.25), inset 0 -10px 0 ${who.color}22`,
          padding: wide ? "26px 48px 22px" : "38px 36px 26px",
          minHeight: box.minHeight - 60,
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          textAlign: "center",
          fontSize: fs,
          lineHeight: 1.18,
          textWrap: "balance",
          fontStyle: narrator ? "normal" : "normal",
        }}
      >
        <span>
          {words.map((wd, i) => (
            <span key={i} style={{ color: i < prog ? (narrator ? OUTLINE : who.color) : "rgba(43,26,61,0.35)" }}>
              {wd}
              {i < words.length - 1 ? " " : ""}
            </span>
          ))}
        </span>
      </div>
      {!narrator ? (
        <div
          style={{
            position: "absolute",
            left: 46,
            top: -34,
            background: who.color,
            color: "#fff",
            border: `6px solid ${OUTLINE}`,
            borderRadius: 30,
            padding: "4px 26px",
            fontSize: wide ? 34 : 36,
          }}
        >
          {who.name}
        </div>
      ) : null}
    </div>
  );
};

/* ---------- composition ---------- */

/** The Short stops at the line marked shortEnd: later lines and shots are dropped. */
const truncate = (spec: StorySpec): StorySpec => {
  const out: StoryShot[] = [];
  for (const sh of spec.shots) {
    const i = sh.lines.findIndex((l) => l.shortEnd);
    if (i >= 0) {
      out.push({ ...sh, lines: sh.lines.slice(0, i + 1) });
      return { ...spec, shots: out };
    }
    out.push(sh);
  }
  return spec;
};

export const StoryVideo: React.FC<{ spec: StorySpec; env: Envelopes; titleAlways?: boolean; short?: boolean; still?: boolean }> = ({ spec: full, env, titleAlways, short, still }) => {
  const spec = short ? truncate(full) : full;
  const frame = useCurrentFrame();
  const { width, height, durationInFrames, fps } = useVideoConfig();
  const wide = width > height;
  const { shots, lines, outroAt, shortLineEnd } = storyTimeline(spec);
  const titleEnd = shots[0].title ? shots[0].to : f(INTRO_MS) + 90;
  const pos = usePositions(spec, shots, wide);
  const at = anchors(pos, spec, wide);
  const keys = Object.keys(spec.cast).filter((k) => k !== "narrator");
  const lightLine = lines.find((l) => l.lightup);
  const lightAt = lightLine ? lightLine.from + 10 : 1e9;
  const lit = interpolate(frame, [lightAt, lightAt + 20], [0, 1], clamp);
  const si = Math.max(0, shots.findIndex((s) => frame >= s.from && frame < s.to));
  const shot = shots[si] ?? shots[shots.length - 1];
  const last = shots[shots.length - 1];
  const dusk = spec.scene === "snow" && !short ? interpolate(frame, [last.from, last.from + 60], [0, 0.42], clamp) * (1 - lit * 0.35) : 0;

  // music ducks under voices
  const ranges = lines.map((l) => [l.from, l.to] as const);
  const songRanges = lines.filter((l) => l.lyrics).map((l) => [l.from, l.to] as const);
  // rain: from a line marked rain "on" until one marked "off"
  const rainSpans: [number, number][] = [];
  for (const l of lines) {
    if (l.rain === "on") rainSpans.push([l.from + 15, 1e9]);
    if (l.rain === "off" && rainSpans.length) rainSpans[rainSpans.length - 1][1] = l.from + 40;
  }
  const rainAmt = rainSpans.reduce((m, [a, b]) => Math.max(m, interpolate(frame, [a, a + 30, b, b + 40], [0, 1, 1, 0], clamp)), 0);
  const hasSunActor = Object.values(spec.cast).some((c) => c.kind === "sun");
  // dark shots (a cave): merged spans, lifted by a glowing character and by the light-up moment
  const darkSpans: [number, number][] = [];
  for (const sh of shots) {
    if (!sh.dark) continue;
    const lastSpan = darkSpans[darkSpans.length - 1];
    if (lastSpan && Math.abs(lastSpan[1] - sh.from) < 2) lastSpan[1] = sh.to;
    else darkSpans.push([sh.from, sh.to]);
  }
  const darkAmt = darkSpans.reduce((m, [a, b]) => Math.max(m, interpolate(frame, [a - 6, a + 14, b - 10, b + 8], [0, 1, 1, 0], clamp)), 0) * (1 - 0.7 * lit);
  const glowLine = lines.find((l) => l.glow);
  const glowR = glowLine ? interpolate(frame, [glowLine.from + 15, glowLine.from + 55], [0, 1], clamp) : 0;
  const glowP = glowLine ? pos(glowLine.glow!, frame) : null;
  const musicVol = (fr: number) => {
    let d = 1e9;
    for (const [a, b] of ranges) d = Math.min(d, fr < a ? a - fr : fr > b ? fr - b : 0);
    const duck = interpolate(d, [0, 12], [0.12, 0.3], clamp);
    const sung = songRanges.reduce((m, [a, b]) => Math.min(m, interpolate(fr, [a - 20, a, b, b + 25], [1, 0, 0, 1], clamp)), 1);
    return sung * duck * interpolate(fr, [0, 15], [0, 1], clamp) * interpolate(fr, [durationInFrames - 45, durationInFrames], [1, 0], clamp);
  };

  const order = keys
    .map((k, i) => ({ k, i, p: pos(k, frame) }))
    .filter((x) => x.p)
    .sort((a, b) => (a.p!.y - b.p!.y) || (a.k === "twinkle" ? -1 : 0));

  const pileShot = shots.find((s) => s.pile !== undefined);
  const digLine = lines.find((l) => l.acts && Object.values(l.acts).includes("dig"));
  const pondShot = shots.find((s) => s.pond);

  const titleOut = titleAlways ? 1 : interpolate(frame, [titleEnd + 20, titleEnd + 35], [1, 0], clamp);
  const move = spring({ frame: frame - (titleAlways ? 70 : titleEnd - 15), fps, config: { damping: 14, stiffness: 90 } });
  const shortCard = short && frame >= shortLineEnd + 12;
  const cardPop = spring({ frame: frame - shortLineEnd - 12, fps, config: { damping: 10, stiffness: 120 } });
  // props: shown from their line to the end of that shot (a snow star stays on its owner)
  const UNDER = ["puddle", "flowers"];
  const mkProps = (under: boolean) => lines
    .filter((l) => l.prop && UNDER.includes(l.prop.kind) === under)
    .map((l, i) => {
      const pr = l.prop!;
      const sh = shots[l.shot];
      if (pr.kind === "snowstar") {
        if (frame < l.from + 20) return null;
        const a = at(pr.on ?? "sammy", frame);
        if (a.hidden) return null;
        return <Prop key={`pr${i}`} kind="snowstar" x={a.x} y={a.y} s={wide ? 1.1 : 1.2} from={l.from + 20} />;
      }
      const next = lines.find((m) => m.shot === l.shot && m.from > l.from && (m.prop?.kind === pr.kind || (m.prop?.x !== undefined && m.prop?.x === pr.x)));
      if (frame >= sh.to || (next && frame >= next.from + 15)) return null;
      if (pr.kind === "cup" || pr.kind === "pearl") {
        if (frame < l.from + 15) return null;
        const p = pos(pr.on ?? "polo", frame);
        if (!p) return null;
        return <Prop key={`pr${i}`} kind={pr.kind} x={p.x + 95 * p.size} y={p.y - 120 * p.size} s={p.size * (pr.kind === "pearl" ? 1.5 : 1.1)} from={l.from + 15} />;
      }
      const x = wide ? 80 + (pr.x ?? 0.85) * 1760 : (pr.x ?? 0.85) * 1080;
      const fromP = l.from + 15;
      return <Prop key={`pr${i}`} kind={pr.kind} n={pr.n} x={x} y={wide ? (pr.kind === "crumbs" ? 872 : 885) : pr.kind === "crumbs" ? 1680 : 1600} s={wide ? 1.1 : 1} from={fromP} />;
    });
  const propEls = mkProps(false);
  const underEls = mkProps(true);
  // gentle camera: slow push-in during each shot, soft light dip between shots
  const zoom = still ? 1 : 1 + 0.045 * interpolate(frame, [shot.from, shot.to], [0, 1], clamp) * (shot.title ? 0.5 : 1);
  const dip = still ? 0 : Math.max(0, ...shots.slice(1).map((s2) => interpolate(frame, [s2.from - 10, s2.from, s2.from + 14], [0, 0.85, 0], clamp)));
  const endPop = spring({ frame: frame - outroAt, fps, config: { damping: 10, stiffness: 120 } });

  return (
    <AbsoluteFill style={{ overflow: "hidden" }}>
      <Audio src={staticFile(spec.music)} volume={musicVol} />
      {lines.map((l, i) =>
        l.file ? (
          <Sequence key={`v${i}`} from={l.from} durationInFrames={l.to - l.from + 10}>
            <Audio src={staticFile(l.file)} volume={l.gain ?? 1} />
          </Sequence>
        ) : null,
      )}
      {lines.map((l, i) =>
        l.sfx ? (
          <Sequence key={`s${i}`} from={l.from + (l.sfx === "dig" ? 30 : 0)} durationInFrames={110}>
            <Audio src={staticFile(`stories/${spec.slug}/sfx-${l.sfx}.mp3`)} volume={l.sfx === "wind" ? 0.7 : 0.45} />
          </Sequence>
        ) : null,
      )}

      <AbsoluteFill style={{ transform: `scale(${zoom})`, transformOrigin: wide ? "50% 80%" : "50% 82%" }}>
      <SceneBack kind={spec.scene} noSun={hasSunActor} rainbowAt={(spec.scene === "meadow" || spec.scene === "farm") && lightLine ? lightAt : undefined} />
      {rainAmt > 0 ? <AbsoluteFill style={{ background: "linear-gradient(180deg, #5d6b8a 0%, #8f9bb5 60%, rgba(143,155,181,0) 100%)", opacity: rainAmt * 0.55 }} /> : null}
      <AbsoluteFill style={{ background: "linear-gradient(180deg, #1b2266 0%, #3a3590 60%, #6a55b8 100%)", opacity: dusk }} />
      {shot.wind ? <Wind /> : null}

      <svg width={width} height={height} style={{ position: "absolute", inset: 0, overflow: "visible" }}>
        {pondShot && frame >= pondShot.from && frame < pondShot.to ? <Pond x={wide ? 1560 : 880} y={wide ? 905 : 1625} w={wide ? 300 : 260} /> : null}
        {pileShot && frame >= pileShot.from && frame < pileShot.to ? (
          <SnowPile x={wide ? 80 + (pileShot.pile ?? 0.85) * 1760 : 1010} y={wide ? 885 : 1590} s={wide ? 1 : 0.75} digFrom={digLine?.from ?? 0} digTo={digLine?.to ?? 0} />
        ) : null}
        {underEls}
        {order.map(({ k, i }) => (
          <Actor key={k} k={k} spec={spec} shots={shots} lines={lines} pos={pos} env={env} phase={i + 1} wide={wide} lit={lit} noMarker={still} grey={spec.cast[k].kind === "cloud" ? rainAmt : 0} cry={spec.cast[k].kind === "cloud" && songRanges.length && frame < songRanges[0][0] ? rainAmt : 0} />
        ))}
        <StarProp lines={lines} at={at} lightAt={lightAt} wide={wide} pos={pos} />
        {propEls}
        {lines.filter((l) => l.lullaby).map((l, i) => <Notes key={`n${i}`} from={l.from} to={l.to} width={width} y={wide ? 700 : 1250} />)}
        {lit > 0 ? <Sparkles x={width / 2} y={wide ? 450 : 1000} spread={wide ? 1600 : 1000} /> : null}
        {keys.map((k) => {
          const p = pos(k, frame);
          if (!p) return null;
          // little burst when a character first walks on
          const firstShot = shots.findIndex((s) => s.stage[k] !== undefined);
          const enter = shots[firstShot].from;
          return frame - enter < 30 && frame >= enter ? <Burst key={`b${k}`} x={p.x} y={p.y - 150 * p.size} local={frame - enter - 20} /> : null;
        })}
      </svg>
      {darkAmt > 0 ? (
        <AbsoluteFill
          style={{
            background:
              glowP && glowR > 0
                ? `radial-gradient(circle at ${glowP.x}px ${glowP.y - 150 * glowP.size}px, rgba(255,240,180,0.18) 0px, rgba(8,18,48,0) ${170 * glowR}px, rgba(8,18,48,${0.5 * glowR}) ${520 * glowR + 60}px, rgba(8,18,48,0.88) ${900 * glowR + 160}px)`
                : "rgba(8,18,48,0.88)",
            opacity: darkAmt,
          }}
        />
      ) : null}
      </AbsoluteFill>
      <AbsoluteFill style={{ background: "radial-gradient(circle, rgba(255,255,255,0.0) 20%, rgba(235,245,255,1) 75%)", opacity: dip, pointerEvents: "none" }} />

      {rainAmt > 0 ? <AbsoluteFill style={{ opacity: rainAmt }}><Rain /></AbsoluteFill> : null}
      {lit > 0 ? <Confetti startAt={lightAt} count={wide ? 90 : 70} /> : null}
      {lines
        .filter((l) => l.count && l.countAt)
        .map((l, i) => (
          <CountPop key={i} at={(l.countAt ?? []).map((ms) => l.from + f(ms))} wide={wide} />
        ))}
      {lines
        .filter((l) => l.pops && l.popAt)
        .map((l, i) => (
          <CountPop key={`p${i}`} at={(l.popAt ?? []).map((ms) => l.from + f(ms))} wide={wide} labels={l.pops} />
        ))}
      {still ? null : <Caption lines={lines} spec={spec} wide={wide} />}

      {/* title: big at the start, then small at the top (portrait keeps it) */}
      {titleOut > 0 || !wide ? (
        <div
          style={{
            position: "absolute",
            left: 0,
            width,
            top: interpolate(move, [0, 1], wide ? [300, 40] : [620, 150]),
            display: "flex",
            justifyContent: "center",
            scale: `${interpolate(move, [0, 1], wide ? [1.15, titleAlways ? 1 : 0.8] : [1.1, 0.78]) * (wide ? titleOut : 1)}`,
            opacity: wide ? 1 : frame >= outroAt && !short ? 1 - endPop : 1,
          }}
        >
          <BouncyTitle lines={wide ? spec.title.landscape : spec.title.portrait} start={6} size={wide ? 120 : 118} />
        </div>
      ) : null}

      {frame >= outroAt && !short ? (
        <div style={{ position: "absolute", left: 0, width, top: wide ? 230 : 640, display: "flex", justifyContent: "center", scale: `${endPop}` }}>
          <BouncyTitle lines={["The End!"]} start={outroAt} size={wide ? 200 : 150} />
        </div>
      ) : null}
      {frame >= outroAt && !short ? <Confetti startAt={outroAt} count={wide ? 80 : 60} /> : null}
      {shortCard ? (
        <AbsoluteFill style={{ background: "rgba(43,26,61,0.35)", alignItems: "center", justifyContent: "center", flexDirection: "column", gap: 40 }}>
          <div style={{ scale: `${cardPop}` }}>
            <BouncyTitle lines={["What happens", "next?"]} start={shortLineEnd + 12} size={wide ? 150 : 130} />
          </div>
          <div
            style={{
              scale: `${cardPop}`,
              background: "#ff3b3b",
              color: "#fff",
              border: `8px solid ${OUTLINE}`,
              borderRadius: 60,
              padding: "18px 50px",
              fontFamily,
              fontWeight: 900,
              fontSize: wide ? 64 : 60,
              textAlign: "center",
            }}
          >
            ▶ Watch the full story!
          </div>
        </AbsoluteFill>
      ) : null}
    </AbsoluteFill>
  );
};
