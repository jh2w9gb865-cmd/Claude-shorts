import React from "react";
import { AbsoluteFill, random, useCurrentFrame, useVideoConfig } from "remotion";
import { LANDSCAPE, PORTRAIT } from "../cartoon/layout";
import { Clouds, Hills, HillColors, SKIES, Sun } from "../cartoon/Scenery";
import { OUTLINE as O, SW, starPath } from "../cartoon/shared";

/** Scenes added for the second song batch. */
export type Scene2Kind = "city" | "jungle" | "garden" | "space" | "stage" | "disco" | "party" | "kitchen" | "construction" | "autumn" | "beach";
export const SCENES2: Scene2Kind[] = ["city", "jungle", "garden", "space", "stage", "disco", "party", "kitchen", "construction", "autumn", "beach"];

const useBase = () => {
  const { width, height } = useVideoConfig();
  const wide = width > height;
  return { width, height, wide, L: wide ? LANDSCAPE : PORTRAIT, ground: wide ? 700 : 1230 };
};

const Full: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const { width, height } = useVideoConfig();
  return (
    <svg width={width} height={height} style={{ position: "absolute", inset: 0, overflow: "visible" }}>
      {children}
    </svg>
  );
};

const f = (color: string, w = SW) => ({ fill: color, stroke: O, strokeWidth: w, strokeLinejoin: "round" as const });

/* ---------- shared bits ---------- */

const Stars: React.FC<{ count?: number; top?: number }> = ({ count = 50, top = 0.6 }) => {
  const frame = useCurrentFrame();
  const { width, height } = useVideoConfig();
  return (
    <Full>
      {Array.from({ length: count }).map((_, i) => {
        const x = random(`s2x${i}`) * width;
        const y = random(`s2y${i}`) * height * top;
        const s = 0.5 + 0.5 * Math.abs(Math.sin(frame * 0.05 + i * 1.7));
        return <path key={i} d={starPath(x, y, 12 * s + 4, 5 * s + 2, 4)} fill="#fff6a8" opacity={0.45 + 0.55 * s} />;
      })}
    </Full>
  );
};

const FallingLeaves: React.FC<{ count?: number }> = ({ count = 22 }) => {
  const frame = useCurrentFrame();
  const { width, height } = useVideoConfig();
  const colors = ["#ff8a1f", "#ffb703", "#e8452c", "#c8641e"];
  return (
    <Full>
      {Array.from({ length: count }).map((_, i) => {
        const v = 2 + random(`fl${i}`) * 2.5;
        const y = ((random(`fy${i}`) * (height + 100) + frame * v) % (height + 100)) - 50;
        const x = random(`fx${i}`) * width + Math.sin(frame * 0.04 + i) * 70;
        return (
          <g key={i} transform={`translate(${x} ${y}) rotate(${Math.sin(frame * 0.06 + i) * 60 + i * 30}) scale(${0.8 + random(`fs${i}`) * 0.7})`}>
            <path d="M 0 -22 C 20 -12 20 12 0 24 C -20 12 -20 -12 0 -22 Z" fill={colors[i % 4]} stroke={O} strokeWidth={4} />
            <path d="M 0 -18 L 0 22" stroke={O} strokeWidth={3} />
          </g>
        );
      })}
    </Full>
  );
};

const Tree: React.FC<{ x: number; y: number; s: number; crown: string[] }> = ({ x, y, s, crown }) => (
  <g transform={`translate(${x} ${y}) scale(${s})`}>
    <path d="M -24 0 L -18 -170 L 18 -170 L 24 0 Z" {...f("#8a5a2b")} />
    {[
      [-70, -200, 80],
      [60, -210, 85],
      [0, -270, 95],
      [-10, -180, 80],
    ].map(([cx, cy, r], i) => (
      <circle key={i} cx={cx} cy={cy} r={r + SW / 2} fill={O} />
    ))}
    {[
      [-70, -200, 80],
      [60, -210, 85],
      [0, -270, 95],
      [-10, -180, 80],
    ].map(([cx, cy, r], i) => (
      <circle key={`c${i}`} cx={cx} cy={cy} r={r - SW / 2} fill={crown[i % crown.length]} />
    ))}
  </g>
);

/* ---------- city ---------- */

const City: React.FC = () => {
  const { width, height, wide, L } = useBase();
  const frame = useCurrentFrame();
  const road = wide ? 760 : 1290;
  const cols = ["#ff8fb1", "#8fd0ff", "#ffd36b", "#b39dff", "#7fe0a8", "#ffb07a"];
  const n = wide ? 9 : 6;
  const bw = width / n;
  return (
    <AbsoluteFill style={{ background: SKIES.day }}>
      <Sun x={wide ? 1780 : 940} y={wide ? 150 : 420} />
      <Clouds clouds={L.clouds} />
      <Full>
        {Array.from({ length: n }).map((_, i) => {
          const h = (wide ? 260 : 420) + random(`bh${i}`) * (wide ? 220 : 340);
          const x = i * bw + 8;
          const w = bw - 16;
          const rows = Math.floor((h - 40) / 70);
          return (
            <g key={i}>
              <rect x={x} y={road - 40 - h} width={w} height={h + 40} rx={10} {...f(cols[i % cols.length], 6)} />
              {Array.from({ length: rows }).map((_, r) =>
                [0.22, 0.62].map((fx, k) => (
                  <rect
                    key={`${r}${k}`}
                    x={x + w * fx}
                    y={road - h + r * 70}
                    width={w * 0.2}
                    height={40}
                    rx={6}
                    fill={(r + k + i) % 3 ? "#fff7d6" : "#ffe27a"}
                    stroke={O}
                    strokeWidth={4}
                  />
                )),
              )}
            </g>
          );
        })}
        <rect x={-10} y={road - 40} width={width + 20} height={44} {...f("#d9d2e9", 6)} />
        <rect x={-10} y={road} width={width + 20} height={height - road + 10} {...f("#5b5470", 6)} />
        {Array.from({ length: Math.ceil(width / 160) + 2 }).map((_, i) => (
          <rect key={i} x={((i * 160 - frame * 4) % (width + 160)) - 80} y={road + (height - road) * 0.42} width={90} height={16} rx={8} fill="#ffe27a" />
        ))}
      </Full>
    </AbsoluteFill>
  );
};

/* ---------- jungle ---------- */

const Vines: React.FC = () => {
  const frame = useCurrentFrame();
  const { width, wide } = useBase();
  const xs = wide ? [140, 520, 1400, 1780] : [90, 420, 760, 1000];
  return (
    <Full>
      {xs.map((x, i) => {
        const len = (wide ? 260 : 420) + (i % 2) * 120;
        const sw = Math.sin(frame * 0.04 + i) * 14;
        return (
          <g key={i}>
            <path d={`M ${x} -10 Q ${x + sw} ${len / 2} ${x + sw * 1.5} ${len}`} stroke="#2e8b3a" strokeWidth={12} fill="none" strokeLinecap="round" />
            {[0.3, 0.55, 0.8].map((t, k) => (
              <ellipse key={k} cx={x + sw * t * 1.5 + (k % 2 ? 18 : -18)} cy={len * t} rx={22} ry={11} transform={`rotate(${k % 2 ? 30 : -30} ${x + sw * t * 1.5 + (k % 2 ? 18 : -18)} ${len * t})`} {...f("#46c33a", 4)} />
            ))}
          </g>
        );
      })}
      <path d={`M -10 -10 L ${width + 10} -10 L ${width + 10} 40 Q ${width * 0.5} 90 -10 40 Z`} {...f("#2e9e4a", 6)} />
    </Full>
  );
};

const BigLeaf: React.FC<{ x: number; y: number; r: number; s: number; flip?: boolean }> = ({ x, y, r, s, flip }) => {
  const frame = useCurrentFrame();
  return (
    <g transform={`translate(${x} ${y}) rotate(${r + Math.sin(frame * 0.03 + x) * 3}) scale(${flip ? -s : s} ${s})`}>
      <path d="M 0 0 C 60 -60 160 -80 260 -40 C 180 10 80 30 0 0 Z" {...f("#2fae4a", 6)} />
      <path d="M 0 0 Q 130 -30 250 -40" stroke="#1f7a32" strokeWidth={6} fill="none" />
    </g>
  );
};

const Jungle: React.FC = () => {
  const { width, height, wide, L } = useBase();
  const colors: HillColors = { back: "#3fae52", backShine: "#5cc96c", front: "#2e9443", frontShine: "#46b358" };
  return (
    <AbsoluteFill style={{ background: "linear-gradient(180deg, #8de3ff 0%, #b9f0c8 60%, #7fd88f 100%)" }}>
      <Full>
        {(wide ? [100, 330, 1600, 1830] : [80, 980]).map((x, i) => (
          <g key={i} transform={`translate(${x} ${wide ? 720 : 1250})`}>
            <path d="M -16 0 Q -6 -200 12 -380 L 30 -380 Q 14 -200 20 0 Z" {...f("#a0682c", 6)} />
            {[0, 60, 120, 180, 240, 300].map((a) => (
              <path key={a} d="M 20 -380 C 70 -420 140 -400 170 -350 C 120 -370 70 -370 20 -380 Z" transform={`rotate(${a - 90} 20 -380)`} {...f("#35b54d", 5)} />
            ))}
          </g>
        ))}
      </Full>
      <Hills back={L.backHill} front={L.frontHill} colors={colors} flowers={false} />
      <Full>
        <BigLeaf x={-40} y={wide ? 1060 : 1880} r={-40} s={wide ? 1.1 : 1.3} />
        <BigLeaf x={width + 40} y={wide ? 1060 : 1880} r={40} s={wide ? 1.1 : 1.3} flip />
        <BigLeaf x={-30} y={wide ? 760 : 1320} r={-15} s={0.8} />
        <BigLeaf x={width + 30} y={wide ? 760 : 1320} r={15} s={0.8} flip />
        {[0.2, 0.5, 0.8].map((fx, i) => (
          <g key={i} transform={`translate(${width * fx} ${height * (wide ? 0.97 : 0.985)})`}>
            {[-30, 0, 30].map((a) => (
              <path key={a} d="M 0 0 Q 10 -50 0 -90" transform={`rotate(${a})`} stroke="#1f7a32" strokeWidth={10} fill="none" strokeLinecap="round" />
            ))}
          </g>
        ))}
      </Full>
      <Vines />
    </AbsoluteFill>
  );
};

/* ---------- garden ---------- */

const Tulip: React.FC<{ x: number; y: number; c: string; s: number; i: number }> = ({ x, y, c, s, i }) => {
  const frame = useCurrentFrame();
  return (
    <g transform={`translate(${x} ${y}) scale(${s}) rotate(${Math.sin(frame * 0.05 + i) * 4})`}>
      <path d="M 0 0 L 0 -150" stroke="#2a9a2a" strokeWidth={12} strokeLinecap="round" />
      <path d="M 0 -50 C 40 -70 60 -110 50 -130 C 20 -110 4 -80 0 -50 Z" {...f("#46c33a", 5)} />
      <path d="M -44 -200 L -44 -150 Q 0 -110 44 -150 L 44 -200 L 22 -175 L 0 -205 L -22 -175 Z" {...f(c, 6)} />
    </g>
  );
};

const Garden: React.FC = () => {
  const { width, height, wide, L, ground } = useBase();
  const frame = useCurrentFrame();
  const picket = Math.ceil(width / 80) + 1;
  const fy = ground + 20;
  const cols = ["#ff4f9a", "#ffd60a", "#8e5bff", "#ff8a1f", "#ff3b3b"];
  return (
    <AbsoluteFill style={{ background: SKIES.day }}>
      <Sun x={wide ? 1760 : 920} y={wide ? 170 : 460} />
      <Clouds clouds={L.clouds} />
      <Full>
        {Array.from({ length: picket }).map((_, i) => (
          <path key={i} d={`M ${i * 80 + 12} ${fy} L ${i * 80 + 12} ${fy - 150} l 24 -26 l 24 26 L ${i * 80 + 60} ${fy} Z`} {...f("#ffffff", 5)} />
        ))}
        <rect x={-10} y={fy - 120} width={width + 20} height={18} {...f("#ffffff", 5)} />
        {Array.from({ length: wide ? 9 : 6 }).map((_, i) => (
          <Tulip key={i} x={60 + i * (width / (wide ? 9 : 6))} y={fy} c={cols[i % 5]} s={0.9 + (i % 3) * 0.12} i={i} />
        ))}
        <rect x={-10} y={fy - 4} width={width + 20} height={height - fy + 14} {...f("#8b5a33", 6)} />
        {Array.from({ length: 4 }).map((_, r) => (
          <path key={r} d={`M -10 ${fy + (r + 1) * ((height - fy) / 5)} Q ${width / 2} ${fy + (r + 1) * ((height - fy) / 5) - 18} ${width + 10} ${fy + (r + 1) * ((height - fy) / 5)}`} stroke="#6e4426" strokeWidth={10} fill="none" />
        ))}
        {Array.from({ length: wide ? 14 : 9 }).map((_, i) => {
          const x = (i + 0.5) * (width / (wide ? 14 : 9));
          const y = fy + ((i % 4) + 1) * ((height - fy) / 5) - 10;
          return (
            <g key={`sp${i}`} transform={`translate(${x} ${y}) rotate(${Math.sin(frame * 0.06 + i) * 6})`}>
              <path d="M 0 0 L 0 -26" stroke="#2a9a2a" strokeWidth={6} strokeLinecap="round" />
              <ellipse cx={-12} cy={-28} rx={13} ry={7} {...f("#5ad14a", 3)} />
              <ellipse cx={12} cy={-28} rx={13} ry={7} {...f("#5ad14a", 3)} />
            </g>
          );
        })}
      </Full>
    </AbsoluteFill>
  );
};

/* ---------- space ---------- */

const Planet: React.FC<{ x: number; y: number; r: number; c: string; ring?: string; band?: string }> = ({ x, y, r, c, ring, band }) => {
  const frame = useCurrentFrame();
  return (
    <g transform={`translate(${x} ${y + Math.sin(frame * 0.02 + x) * 8})`}>
      {ring ? <ellipse rx={r * 1.8} ry={r * 0.42} fill="none" stroke={O} strokeWidth={r * 0.22 + 8} transform="rotate(-15)" /> : null}
      {ring ? <ellipse rx={r * 1.8} ry={r * 0.42} fill="none" stroke={ring} strokeWidth={r * 0.22} transform="rotate(-15)" /> : null}
      <circle r={r} {...f(c, 6)} />
      {band ? <path d={`M ${-r * 0.95} ${-r * 0.2} Q 0 ${r * 0.05} ${r * 0.95} ${-r * 0.2}`} stroke={band} strokeWidth={r * 0.18} fill="none" /> : null}
      <circle cx={-r * 0.35} cy={-r * 0.35} r={r * 0.18} fill="#ffffff" opacity={0.45} />
      {ring ? <path d={`M ${-r * 1.8} ${r * 0.1} Q 0 ${r * 0.9} ${r * 1.8} ${-r * 0.5}`} transform="rotate(-8)" stroke={ring} strokeWidth={r * 0.22} fill="none" opacity={0} /> : null}
    </g>
  );
};

const Space: React.FC = () => {
  const { width, height, wide, ground } = useBase();
  const frame = useCurrentFrame();
  const g = ground + 40;
  return (
    <AbsoluteFill style={{ background: "linear-gradient(180deg, #0b0f3a 0%, #23185e 55%, #4b2a8a 100%)" }}>
      <Stars count={80} top={0.75} />
      <Full>
        <Planet x={wide ? 260 : 210} y={wide ? 200 : 520} r={wide ? 80 : 90} c="#ff9f43" ring="#ffd36b" />
        <Planet x={wide ? 1700 : 880} y={wide ? 160 : 330} r={wide ? 55 : 60} c="#5ad1ff" band="#2fa8ff" />
        <Planet x={wide ? 1120 : 760} y={wide ? 110 : 860} r={30} c="#ff6fa5" />
        {(() => {
          const t = (frame % 150) / 150;
          const sx = width * (1.1 - t * 1.3);
          const sy = height * (0.08 + t * 0.25);
          return (
            <g opacity={t < 0.8 ? 1 : (1 - t) * 5}>
              <path d={`M ${sx} ${sy} l 160 -60`} stroke="#fff6a8" strokeWidth={8} strokeLinecap="round" opacity={0.6} />
              <path d={starPath(sx, sy, 22, 9, 5)} fill="#fff6a8" stroke={O} strokeWidth={4} />
            </g>
          );
        })()}
        <path d={`M -20 ${g} Q ${width * 0.3} ${g - 60} ${width * 0.6} ${g - 10} T ${width + 20} ${g - 30} L ${width + 20} ${height + 20} L -20 ${height + 20} Z`} {...f("#b8b2d6")} />
        {[
          [0.12, 0.25, 60],
          [0.45, 0.55, 40],
          [0.78, 0.3, 70],
          [0.3, 0.8, 50],
          [0.88, 0.75, 45],
        ].map(([fx, fy, r], i) => (
          <ellipse key={i} cx={width * fx} cy={g + (height - g) * fy} rx={r} ry={r * 0.4} fill="#9890bd" stroke={O} strokeWidth={5} />
        ))}
      </Full>
    </AbsoluteFill>
  );
};

/* ---------- stage / disco / party ---------- */

const Lights: React.FC<{ y: number }> = ({ y }) => {
  const frame = useCurrentFrame();
  const { width } = useVideoConfig();
  const n = Math.ceil(width / 70);
  const cols = ["#ff3b3b", "#ffd60a", "#3ec43e", "#2fa8ff", "#ff4f9a"];
  return (
    <>
      <path d={`M -10 ${y} Q ${width / 4} ${y + 50} ${width / 2} ${y} T ${width + 10} ${y}`} stroke={O} strokeWidth={5} fill="none" />
      {Array.from({ length: n }).map((_, i) => {
        const x = i * 70 + 30;
        const t = (x / width) * 2;
        const yy = y + Math.sin(t * Math.PI) * 25 * (t <= 1 ? 1 : 1) + 14;
        const on = (Math.floor(frame / 8) + i) % 3 !== 0;
        return <ellipse key={i} cx={x} cy={yy} rx={11} ry={16} fill={cols[i % 5]} stroke={O} strokeWidth={4} opacity={on ? 1 : 0.45} />;
      })}
    </>
  );
};

const Curtains: React.FC<{ color: string; shade: string }> = ({ color, shade }) => {
  const frame = useCurrentFrame();
  const { width, height, wide } = useBase();
  const cw = wide ? 230 : 170;
  return (
    <Full>
      {[-1, 1].map((s) => {
        const x0 = s < 0 ? 0 : width;
        const sw = Math.sin(frame * 0.03) * 6;
        return (
          <g key={s}>
            <path d={`M ${x0} -10 L ${x0 - s * -cw} -10 Q ${x0 + s * -cw * 0.4 + sw} ${height * 0.5} ${x0 + s * -cw * 0.55} ${height + 10} L ${x0} ${height + 10} Z`} {...f(color, 7)} />
            {[0.3, 0.6].map((k) => (
              <path key={k} d={`M ${x0 + s * -cw * k} 0 Q ${x0 + s * -cw * k * 0.7 + sw} ${height * 0.5} ${x0 + s * -cw * k * 0.9} ${height}`} stroke={shade} strokeWidth={10} fill="none" />
            ))}
          </g>
        );
      })}
      <path d={`M -10 -10 L ${width + 10} -10 L ${width + 10} 70 ${Array.from({ length: 8 })
        .map((_, i) => `Q ${width - (i + 0.5) * (width / 8)} 130 ${width - (i + 1) * (width / 8)} 70`)
        .join(" ")} L -10 -10 Z`} {...f(color, 7)} />
    </Full>
  );
};

const Stage: React.FC<{ kind: "stage" | "disco" | "party" }> = ({ kind }) => {
  const frame = useCurrentFrame();
  const { width, height, wide, ground } = useBase();
  const floor = ground - 40;
  const bg =
    kind === "disco"
      ? "radial-gradient(ellipse at 50% 30%, #6a3fd1 0%, #2c1670 60%, #160b45 100%)"
      : kind === "party"
        ? "linear-gradient(180deg, #ffd1e6 0%, #ffe9a8 100%)"
        : "radial-gradient(ellipse at 50% 35%, #3a2a8a 0%, #1d1650 70%)";
  const beams = ["#fff6a8", "#ff9ec0", "#9fe3ff"];
  return (
    <AbsoluteFill style={{ background: bg }}>
      <Full>
        {kind === "party" ? (
          <>
            {Array.from({ length: wide ? 20 : 12 }).map((_, i) => (
              <circle key={i} cx={random(`pd${i}`) * width} cy={random(`pe${i}`) * floor * 0.9} r={10 + random(`pf${i}`) * 10} fill={["#ff4f9a", "#2fa8ff", "#ffd60a", "#3ec43e"][i % 4]} opacity={0.35} />
            ))}
            <Lights y={wide ? 40 : 120} />
            {(wide ? [180, 1740] : [140, 940]).map((x, i) => (
              <g key={i} transform={`translate(${x} ${(wide ? 330 : 700) + Math.sin(frame * 0.05 + i) * 14})`}>
                {[-50, 0, 50].map((dx, k) => (
                  <g key={k}>
                    <path d={`M ${dx} ${70 - Math.abs(dx) * 0.3} Q ${dx + 10} 160 ${dx * 0.5} 260`} stroke={O} strokeWidth={3} fill="none" />
                    <ellipse cx={dx} cy={-Math.abs(dx) * 0.3} rx={44} ry={56} {...f(["#ff4f9a", "#2fa8ff", "#ffd60a"][(k + i) % 3], 5)} />
                    <ellipse cx={dx - 14} cy={-Math.abs(dx) * 0.3 - 18} rx={9} ry={14} fill="#ffffff" opacity={0.6} />
                  </g>
                ))}
              </g>
            ))}
          </>
        ) : (
          <>
            {[0, 1, 2].map((i) => {
              const a = Math.sin(frame * 0.03 + i * 2) * 18;
              const x = width * (0.2 + i * 0.3);
              return <path key={i} d={`M ${x} -20 L ${x - 160} ${floor + 60} L ${x + 160} ${floor + 60} Z`} fill={beams[i]} opacity={0.16} transform={`rotate(${a} ${x} -20)`} />;
            })}
            {kind === "disco" ? (
              <g transform={`translate(${width / 2} ${wide ? 150 : 330}) rotate(${frame * 2})`}>
                <path d={`M 0 ${wide ? -160 : -340} L 0 -70`} stroke={O} strokeWidth={6} transform={`rotate(${-frame * 2})`} />
                <circle r={70} {...f("#c9d3ff", 6)} />
                {[-40, -14, 14, 40].map((y) => (
                  <path key={y} d={`M ${-Math.sqrt(4900 - y * y)} ${y} L ${Math.sqrt(4900 - y * y)} ${y}`} stroke="#8e9ad8" strokeWidth={4} />
                ))}
                {[-35, 0, 35].map((x) => (
                  <path key={x} d={`M ${x} -66 Q ${x * 1.4} 0 ${x} 66`} stroke="#8e9ad8" strokeWidth={4} fill="none" />
                ))}
                {Array.from({ length: 6 }).map((_, i) => (
                  <path key={i} d={starPath(Math.cos(i) * 30, Math.sin(i * 2) * 30, 10, 4, 4)} fill="#ffffff" opacity={(Math.floor(frame / 5) + i) % 2 ? 1 : 0.2} />
                ))}
              </g>
            ) : (
              <Lights y={wide ? 140 : 250} />
            )}
          </>
        )}
        <rect x={-10} y={floor} width={width + 20} height={height - floor + 10} {...f(kind === "party" ? "#ffb35c" : "#c8783a", 7)} />
        {kind === "disco"
          ? Array.from({ length: 8 }).map((_, r) =>
              Array.from({ length: Math.ceil(width / 160) + 1 }).map((_, c) => (
                <rect
                  key={`${r}-${c}`}
                  x={c * 160 - (r % 2) * 80}
                  y={floor + r * ((height - floor) / 8)}
                  width={160}
                  height={(height - floor) / 8}
                  fill={["#ff4f9a", "#2fa8ff", "#ffd60a", "#3ec43e", "#8e5bff"][(r * 3 + c + Math.floor(frame / 15)) % 5]}
                  opacity={0.55}
                />
              )),
            )
          : Array.from({ length: 6 }).map((_, i) => (
              <path key={i} d={`M -10 ${floor + (i + 1) * ((height - floor) / 7)} L ${width + 10} ${floor + (i + 1) * ((height - floor) / 7)}`} stroke={kind === "party" ? "#e8953a" : "#a35e28"} strokeWidth={5} />
            ))}
        <rect x={-10} y={floor - 10} width={width + 20} height={22} {...f(kind === "party" ? "#ffffff" : "#e8a45a", 6)} />
      </Full>
      {kind === "stage" ? <Curtains color="#e8262b" shade="#b81b20" /> : null}
    </AbsoluteFill>
  );
};

/* ---------- kitchen ---------- */

const Kitchen: React.FC = () => {
  const frame = useCurrentFrame();
  const { width, height, wide, ground } = useBase();
  const counter = ground - 30;
  const tile = 90;
  return (
    <AbsoluteFill style={{ background: "#fff4d6" }}>
      <Full>
        {Array.from({ length: Math.ceil(width / tile) + 1 }).map((_, c) =>
          Array.from({ length: Math.ceil(counter / tile) }).map((_, r) =>
            (r + c) % 2 ? <rect key={`${r}-${c}`} x={c * tile} y={r * tile} width={tile} height={tile} fill="#ffe3a3" /> : null,
          ),
        )}
        <g transform={`translate(${wide ? 1560 : 760} ${wide ? 120 : 330})`}>
          <rect x={-150} y={0} width={300} height={260} rx={16} {...f("#9fe3ff", 8)} />
          <path d="M 0 0 L 0 260 M -150 130 L 150 130" stroke={O} strokeWidth={8} />
          <circle cx={70} cy={70} r={34} fill="#ffd60a" stroke={O} strokeWidth={5} />
          <path d="M -170 -10 Q -80 60 0 -10 Q 80 60 170 -10 L 170 -30 L -170 -30 Z" {...f("#ff6f91", 6)} />
        </g>
        {(wide ? [260, 420] : [180, 340]).map((x, i) => (
          <g key={i} transform={`translate(${x} ${wide ? 60 : 200}) rotate(${Math.sin(frame * 0.05 + i) * 5})`}>
            <path d="M 0 -60 L 0 0" stroke={O} strokeWidth={6} />
            <circle cy={0} r={8} fill={O} />
            <rect x={-12} y={0} width={24} height={80} rx={10} {...f("#8a5a2b", 5)} />
            <circle cy={140} r={i ? 52 : 64} {...f(i ? "#ff8a1f" : "#5b5470", 6)} />
          </g>
        ))}
        <rect x={-10} y={counter} width={width + 20} height={height - counter + 10} {...f("#5ac8fa", 7)} />
        <rect x={-10} y={counter - 26} width={width + 20} height={40} {...f("#ffffff", 7)} />
        {Array.from({ length: wide ? 6 : 4 }).map((_, i) => {
          const w = width / (wide ? 6 : 4);
          return (
            <g key={i}>
              <rect x={i * w + 20} y={counter + 40} width={w - 40} height={height - counter - 60} rx={12} fill="none" stroke="#2f8fd1" strokeWidth={6} />
              <rect x={i * w + w / 2 - 30} y={counter + 70} width={60} height={14} rx={7} fill="#ffffff" stroke={O} strokeWidth={4} />
            </g>
          );
        })}
      </Full>
    </AbsoluteFill>
  );
};

/* ---------- construction ---------- */

const Construction: React.FC = () => {
  const { width, height, wide, L, ground } = useBase();
  const g = ground + 10;
  return (
    <AbsoluteFill style={{ background: SKIES.day }}>
      <Sun x={wide ? 1780 : 930} y={wide ? 160 : 450} />
      <Clouds clouds={L.clouds} />
      <Full>
        <g transform={`translate(${wide ? 1500 : 820} ${g})`}>
          <rect x={-14} y={-560} width={28} height={560} fill="#ffd60a" stroke={O} strokeWidth={6} />
          {Array.from({ length: 10 }).map((_, i) => (
            <path key={i} d={`M -14 ${-i * 56} L 14 ${-(i + 1) * 56}`} stroke={O} strokeWidth={4} />
          ))}
          <rect x={-300} y={-580} width={420} height={26} fill="#ffd60a" stroke={O} strokeWidth={6} />
          <path d="M -260 -554 L -260 -420" stroke={O} strokeWidth={4} />
          <rect x={-290} y={-420} width={60} height={40} fill="#ff8a1f" stroke={O} strokeWidth={5} />
        </g>
        <path d={`M ${wide ? 60 : 20} ${g} Q ${wide ? 230 : 160} ${g - 200} ${wide ? 420 : 320} ${g} Z`} {...f("#c98a4b", 6)} />
        <path d={`M -20 ${g} L ${width + 20} ${g} L ${width + 20} ${height + 20} L -20 ${height + 20} Z`} {...f("#e0a868", 6)} />
        {Array.from({ length: 18 }).map((_, i) => (
          <circle key={i} cx={random(`cp${i}`) * width} cy={g + 30 + random(`cq${i}`) * (height - g - 40)} r={6 + random(`cr${i}`) * 8} fill="#b07a42" />
        ))}
        {(wide ? [80, 1840] : [60, 1020]).map((x, i) => (
          <g key={`cone${i}`} transform={`translate(${x} ${g + 40})`}>
            <path d="M -40 0 L 0 -110 L 40 0 Z" {...f("#ff8a1f", 6)} />
            <path d="M -26 -40 L 26 -40 L 20 -60 L -20 -60 Z" fill="#ffffff" />
            <rect x={-54} y={-6} width={108} height={16} rx={6} {...f("#ff8a1f", 5)} />
          </g>
        ))}
        <g transform={`translate(${wide ? 960 : 540} ${g - 6})`}>
          {[-1, 1].map((s) => (
            <rect key={s} x={s * (wide ? 860 : 480) - 10} y={-60} width={20} height={60} fill="#5b5470" />
          ))}
        </g>
      </Full>
    </AbsoluteFill>
  );
};

/* ---------- autumn ---------- */

const AUTUMN_HILLS: HillColors = { back: "#e5a93b", backShine: "#f3c66a", front: "#c9862e", frontShine: "#e0a24a" };

const Autumn: React.FC = () => {
  const { wide, L } = useBase();
  return (
    <AbsoluteFill style={{ background: "linear-gradient(180deg, #8fd3ff 0%, #ffe2b0 100%)" }}>
      <Sun x={wide ? 1760 : 920} y={wide ? 170 : 460} />
      <Clouds clouds={L.clouds} />
      <Full>
        {(wide ? [[160, 730, 1], [420, 700, 0.8], [1520, 700, 0.85], [1800, 740, 1.05]] : [[110, 1260, 1], [960, 1240, 1]]).map(([x, y, s], i) => (
          <Tree key={i} x={x} y={y} s={s} crown={i % 2 ? ["#ff8a1f", "#e8452c", "#ffb703"] : ["#ffb703", "#ff8a1f", "#c8641e"]} />
        ))}
      </Full>
      <Hills back={L.backHill} front={L.frontHill} colors={AUTUMN_HILLS} flowers={false} />
      <FallingLeaves />
    </AbsoluteFill>
  );
};

/* ---------- beach ---------- */

const Beach: React.FC = () => {
  const frame = useCurrentFrame();
  const { width, height, wide, L, ground } = useBase();
  const sea = ground - (wide ? 160 : 250);
  const sand = ground + 10;
  return (
    <AbsoluteFill style={{ background: SKIES.day }}>
      <Sun x={wide ? 1760 : 920} y={wide ? 150 : 430} />
      <Clouds clouds={L.clouds} />
      <Full>
        <rect x={-10} y={sea} width={width + 20} height={sand - sea + 20} {...f("#2fb6f0", 6)} />
        {Array.from({ length: 4 }).map((_, r) => (
          <path
            key={r}
            d={Array.from({ length: Math.ceil(width / 120) + 2 })
              .map((_, i) => `${i ? "Q" : "M"} ${i * 120 - 60 + ((frame * (1 + r * 0.3)) % 120) - 120} ${sea + 30 + r * ((sand - sea) / 4) + (i % 2 ? -12 : 12)} ${i * 120 + ((frame * (1 + r * 0.3)) % 120) - 120} ${sea + 30 + r * ((sand - sea) / 4)}`)
              .join(" ")
              .replace(/^Q/, "M")}
            stroke="#ffffff"
            strokeWidth={6}
            fill="none"
            opacity={0.7}
          />
        ))}
        <path d={`M -20 ${sand} Q ${width * 0.5} ${sand - 40} ${width + 20} ${sand} L ${width + 20} ${height + 20} L -20 ${height + 20} Z`} {...f("#ffe08a", 6)} />
        <g transform={`translate(${wide ? 1700 : 930} ${sand + (wide ? 40 : 60)})`}>
          <path d="M 0 0 L 0 -260" stroke={O} strokeWidth={10} />
          <path d="M -170 -230 Q 0 -360 170 -230 Z" {...f("#ff4f9a", 6)} />
          <path d="M -170 -230 Q -100 -280 -56 -232 M -56 -232 Q 0 -300 56 -232 M 56 -232 Q 100 -280 170 -230" stroke={O} strokeWidth={5} fill="#ffffff" />
        </g>
        <g transform={`translate(${wide ? 230 : 130} ${sand + (wide ? 70 : 120)})`}>
          <path d="M -60 0 L -46 -70 L 46 -70 L 60 0 Z" {...f("#ff8a1f", 6)} />
          <path d="M -46 -70 L -56 -100 L -26 -84 L 0 -110 L 26 -84 L 56 -100 L 46 -70" {...f("#ff8a1f", 6)} />
        </g>
        {Array.from({ length: 8 }).map((_, i) => (
          <path key={i} d={starPath(random(`sh${i}`) * width, sand + 40 + random(`si${i}`) * (height - sand - 60), 14, 6, 5)} fill="#ff9ec0" stroke={O} strokeWidth={3} />
        ))}
      </Full>
    </AbsoluteFill>
  );
};

export const Scene2: React.FC<{ kind: Scene2Kind }> = ({ kind }) => {
  switch (kind) {
    case "city":
      return <City />;
    case "jungle":
      return <Jungle />;
    case "garden":
      return <Garden />;
    case "space":
      return <Space />;
    case "stage":
    case "disco":
    case "party":
      return <Stage kind={kind} />;
    case "kitchen":
      return <Kitchen />;
    case "construction":
      return <Construction />;
    case "autumn":
      return <Autumn />;
    case "beach":
      return <Beach />;
  }
};
