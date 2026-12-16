import React from "react";
import { AbsoluteFill, useCurrentFrame } from "remotion";
import { CHARACTERS } from "./registry";

/** Dev-only contact sheet of every character (used to review drawings). */
export const CharacterSheet: React.FC<{ from?: string }> = ({ from }) => {
  const frame = useCurrentFrame();
  const all = Object.keys(CHARACTERS);
  const keys = from ? all.slice(all.indexOf(from)) : all;
  const cols = 9;
  return (
    <AbsoluteFill style={{ background: "#bfe9ff" }}>
      <svg width={2700} height={2400}>
        {keys.map((k, i) => {
          const { C, height } = CHARACTERS[k];
          const s = 230 / height;
          const x = 150 + (i % cols) * 300;
          const y = 290 + Math.floor(i / cols) * 300;
          return (
            <g key={k}>
              <g transform={`translate(${x} ${y}) scale(${s})`}>
                <C blink={1} mouth={0.5} armL={22} armR={-150} t={frame} />
                <path d="M -150 0 L 150 0" stroke="#ff0000" strokeWidth={3} />
              </g>
              <text x={x} y={y + 28} textAnchor="middle" fontSize={26} fontFamily="sans-serif" fill="#2b1a3d">{k}</text>
            </g>
          );
        })}
      </svg>
    </AbsoluteFill>
  );
};
