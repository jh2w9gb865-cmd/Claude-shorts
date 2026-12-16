import React from "react";
import { Cheeks, Eye, Mouth, Wing } from "../characters/Animals";
import { Face, FurArm, Legs, O, Pose, Puff, SW, StickArm, fill } from "./kit";
import { starPath } from "../cartoon/shared";

/* Characters for the second song batch. Feet at y = 0, up is negative. */

const Arms: React.FC<{ p: Pose; x: number; y: number; len?: number; color?: string }> = ({ p, x, y, len, color }) => (
  <>
    <StickArm x={-x} y={y} angle={p.armL} side={-1} len={len} color={color} />
    <StickArm x={x} y={y} angle={p.armR} side={1} len={len} color={color} />
  </>
);

const Wheel: React.FC<{ x: number; y: number; r: number; t: number }> = ({ x, y, r, t }) => (
  <g transform={`translate(${x} ${y}) rotate(${t * 6})`}>
    <circle r={r} {...fill("#3a2a4f")} />
    <circle r={r * 0.45} {...fill("#d9d2e9")} strokeWidth={5} />
    <path d={`M ${-r * 0.45} 0 L ${r * 0.45} 0 M 0 ${-r * 0.45} L 0 ${r * 0.45}`} stroke={O} strokeWidth={4} />
  </g>
);

const Brows: React.FC<{ y: number; dx: number; tilt: number; w?: number }> = ({ y, dx, tilt, w = 18 }) => (
  <>
    {[-1, 1].map((s) => (
      <path key={s} d={`M ${s * dx - w} ${y + s * tilt} L ${s * dx + w} ${y - s * tilt}`} stroke={O} strokeWidth={7} strokeLinecap="round" />
    ))}
  </>
);

/* ---------- vehicles ---------- */

export const Car: React.FC<Pose> = (p) => (
  <g>
    <Arms p={p} x={150} y={-130} len={70} />
    <path d="M -170 -40 L -170 -120 Q -170 -150 -140 -152 L -90 -156 L -50 -230 Q -40 -246 -20 -246 L 80 -246 Q 100 -246 110 -230 L 150 -156 Q 180 -150 180 -120 L 180 -40 Z" {...fill("#ff3b3b")} />
    <path d="M -36 -222 L 70 -222 L 104 -158 L -66 -158 Z" {...fill("#bdeaff")} strokeWidth={5} />
    <path d="M 18 -222 L 18 -158" stroke={O} strokeWidth={5} />
    <rect x={160} y={-120} width={26} height={22} rx={6} {...fill("#ffe27a")} strokeWidth={4} />
    <rect x={-180} y={-74} width={40} height={18} rx={6} {...fill("#ffffff")} strokeWidth={4} />
    <Wheel x={-100} y={-40} r={44} t={p.t} />
    <Wheel x={110} y={-40} r={44} t={p.t} />
    <Face p={p} y={-118} dx={34} r={15} mouthY={-74} w={20} />
  </g>
);

export const Bus: React.FC<Pose> = (p) => (
  <g>
    <Arms p={p} x={190} y={-170} len={70} />
    <rect x={-190} y={-320} width={380} height={270} rx={34} {...fill("#ffc300")} />
    {[-140, -60, 20, 100].map((x) => (
      <rect key={x} x={x} y={-292} width={62} height={60} rx={10} {...fill("#bdeaff")} strokeWidth={5} />
    ))}
    <rect x={-190} y={-200} width={380} height={18} fill={O} />
    <rect x={-190} y={-120} width={380} height={14} fill={O} opacity={0.6} />
    <rect x={170} y={-110} width={26} height={22} rx={6} {...fill("#ffffff")} strokeWidth={4} />
    <Wheel x={-110} y={-48} r={46} t={p.t} />
    <Wheel x={110} y={-48} r={46} t={p.t} />
    <Face p={p} y={-150} dx={40} r={16} mouthY={-100} w={22} />
  </g>
);

export const FireTruck: React.FC<Pose> = (p) => {
  const on = Math.floor(p.t / 6) % 2;
  return (
    <g>
      <Arms p={p} x={190} y={-150} len={70} />
      <path d="M -190 -50 L -190 -230 L 60 -230 L 60 -300 Q 60 -320 80 -320 L 150 -320 Q 190 -320 190 -280 L 190 -50 Z" {...fill("#e8262b")} />
      <rect x={84} y={-300} width={80} height={60} rx={10} {...fill("#bdeaff")} strokeWidth={5} />
      <g transform={`rotate(-8 -170 -250)`}>
        <rect x={-180} y={-262} width={240} height={26} fill="none" stroke="#d9d2e9" strokeWidth={8} />
        {[-150, -110, -70, -30, 10, 50].map((x) => (
          <path key={x} d={`M ${x} -262 L ${x} -236`} stroke="#d9d2e9" strokeWidth={7} />
        ))}
      </g>
      <rect x={90} y={-346} width={40} height={26} rx={8} {...fill(on ? "#2fa8ff" : "#ff3b3b")} strokeWidth={5} />
      {on ? <circle cx={110} cy={-333} r={34} fill="#2fa8ff" opacity={0.3} /> : <circle cx={110} cy={-333} r={34} fill="#ff3b3b" opacity={0.3} />}
      <rect x={-190} y={-140} width={380} height={14} fill="#ffffff" />
      <Wheel x={-110} y={-48} r={46} t={p.t} />
      <Wheel x={110} y={-48} r={46} t={p.t} />
      <Face p={p} y={-190} dx={40} r={16} mouthY={-90} w={22} />
    </g>
  );
};

export const Train: React.FC<Pose> = (p) => (
  <g>
    {[0, 1, 2].map((i) => {
      const k = ((p.t * 0.6 + i * 20) % 60) / 60;
      return <circle key={i} cx={-110 - k * 60} cy={-380 - k * 160} r={20 + k * 30} fill="#ffffff" stroke={O} strokeWidth={4} opacity={1 - k} />;
    })}
    <Arms p={p} x={180} y={-160} len={70} />
    <rect x={-140} y={-360} width={60} height={90} {...fill("#3a2a4f")} />
    <rect x={-156} y={-380} width={92} height={28} rx={8} {...fill("#3a2a4f")} />
    <rect x={-180} y={-290} width={240} height={220} rx={24} {...fill("#2fa8ff")} />
    <rect x={40} y={-360} width={140} height={290} rx={20} {...fill("#ff3b3b")} />
    <rect x={64} y={-330} width={92} height={70} rx={12} {...fill("#bdeaff")} strokeWidth={5} />
    <path d="M 40 -372 L 190 -372 L 190 -350 L 30 -350 Z" {...fill("#3a2a4f")} />
    <path d="M -190 -70 L -230 -20 L -170 -20 Z" {...fill("#ffd60a")} />
    <Wheel x={-120} y={-48} r={44} t={p.t} />
    <Wheel x={-20} y={-48} r={44} t={p.t} />
    <Wheel x={110} y={-56} r={52} t={p.t} />
    <Face p={p} y={-210} dx={36} r={16} mouthY={-150} w={22} />
  </g>
);

export const Airplane: React.FC<Pose> = (p) => (
  <g transform={`translate(0 ${-60 + Math.sin(p.t * 0.12) * 16}) rotate(${Math.sin(p.t * 0.08) * 4})`}>
    <path d="M -40 -180 L -150 -280 L -100 -290 L 40 -190 Z" {...fill("#2fa8ff")} />
    <path d="M -180 -190 L -240 -290 L -200 -300 L -140 -200 Z" {...fill("#ff3b3b")} />
    <path d="M -220 -170 Q -220 -230 -150 -230 L 140 -230 Q 230 -220 240 -160 Q 230 -100 140 -96 L -150 -96 Q -220 -100 -220 -170 Z" {...fill("#ffffff")} />
    {[-120, -60, 0].map((x) => (
      <circle key={x} cx={x} cy={-190} r={16} {...fill("#bdeaff")} strokeWidth={4} />
    ))}
    <path d="M -40 -140 L -120 -20 L -70 -16 L 50 -130 Z" {...fill("#2fa8ff")} />
    <g transform={`translate(244 -162)`}>
      <circle r={10} fill={O} />
      <ellipse rx={10} ry={60 * Math.abs(Math.sin(p.t * 0.9))} fill="#d9d2e9" stroke={O} strokeWidth={4} />
    </g>
    <StickArm x={60} y={-110} angle={p.armR} side={1} len={60} />
    <StickArm x={-170} y={-110} angle={p.armL} side={-1} len={60} />
    <Cheeks y={-130} dx={110} r={14} />
    <Eye x={120} y={-180} r={14} blink={p.blink} />
    <Eye x={175} y={-180} r={14} blink={p.blink} />
    <g transform="translate(150 -126)">
      <Mouth y={0} w={18} open={p.mouth} />
    </g>
  </g>
);

export const TrafficLight: React.FC<Pose> = (p) => {
  const phase = Math.floor(p.t / 45) % 3;
  const lamps = ["#ff3b3b", "#ffc300", "#3ec43e"];
  return (
    <g>
      <rect x={-60} y={-20} width={120} height={20} rx={8} {...fill("#5b5470")} />
      <rect x={-14} y={-150} width={28} height={140} {...fill("#5b5470")} />
      <Arms p={p} x={86} y={-300} len={70} />
      <rect x={-86} y={-480} width={172} height={340} rx={40} {...fill("#3a2a4f")} />
      {lamps.map((c, i) => (
        <g key={i}>
          {i === phase ? <circle cx={0} cy={-420 + i * 100} r={56} fill={c} opacity={0.35} /> : null}
          <circle cx={0} cy={-420 + i * 100} r={38} {...fill(i === phase ? c : "#6b5a7f")} strokeWidth={5} />
        </g>
      ))}
      <g transform={`translate(0 ${-420 + phase * 100})`}>
        <Eye x={-14} y={-6} r={9} blink={p.blink} />
        <Eye x={14} y={-6} r={9} blink={p.blink} />
        <Mouth y={16} w={10} open={p.mouth * 0.7} />
      </g>
    </g>
  );
};

/* ---------- jungle ---------- */

export const Lion: React.FC<Pose> = (p) => (
  <g>
    <Legs dx={34} shoe="#c8782a" />
    <FurArm x={-76} y={-150} angle={p.armL} color="#ffc04d" />
    <FurArm x={76} y={-150} angle={p.armR} color="#ffc04d" />
    <path d={`M 70 -60 Q 150 -60 ${150 + Math.sin(p.t * 0.15) * 10} -140`} stroke={O} strokeWidth={10} fill="none" strokeLinecap="round" />
    <circle cx={150 + Math.sin(p.t * 0.15) * 10} cy={-146} r={16} fill="#a5521a" stroke={O} strokeWidth={5} />
    <ellipse cx={0} cy={-120} rx={78} ry={90} {...fill("#ffc04d")} />
    <ellipse cx={0} cy={-104} rx={46} ry={60} fill="#ffe2a0" />
    <Puff
      color="#c8641e"
      circles={Array.from({ length: 12 }).map((_, i) => {
        const a = (i / 12) * Math.PI * 2;
        return [Math.cos(a) * 92, -280 + Math.sin(a) * 92, 44] as [number, number, number];
      })}
    />
    <circle cx={0} cy={-280} r={88} {...fill("#ffc04d")} />
    {[-1, 1].map((s) => (
      <circle key={s} cx={s * 64} cy={-350} r={22} {...fill("#ffc04d")} strokeWidth={5} />
    ))}
    <ellipse cx={0} cy={-246} rx={44} ry={30} fill="#ffe2a0" />
    <path d="M -14 -266 L 14 -266 L 0 -250 Z" fill={O} />
    <Cheeks y={-244} dx={58} />
    <Eye x={-32} y={-300} r={15} blink={p.blink} />
    <Eye x={32} y={-300} r={15} blink={p.blink} />
    <Mouth y={-232} w={20} open={p.mouth} />
  </g>
);

export const Elephant: React.FC<Pose> = (p) => (
  <g>
    <Legs dx={40} shoe="#8a7fb0" />
    <FurArm x={-84} y={-160} angle={p.armL} color="#a9a0d0" w={34} />
    <FurArm x={84} y={-160} angle={p.armR} color="#a9a0d0" w={34} />
    <ellipse cx={0} cy={-130} rx={92} ry={100} {...fill("#a9a0d0")} />
    {[-1, 1].map((s) => (
      <g key={s} transform={`rotate(${s * Math.sin(p.t * 0.1) * 6} ${s * 70} -300)`}>
        <ellipse cx={s * 120} cy={-290} rx={78} ry={92} {...fill("#a9a0d0")} />
        <ellipse cx={s * 124} cy={-290} rx={50} ry={64} fill="#ffb3c7" />
      </g>
    ))}
    <circle cx={0} cy={-300} r={96} {...fill("#a9a0d0")} />
    <path d={`M -22 -260 Q -26 -180 ${-10 + Math.sin(p.t * 0.1) * 30} -140 Q ${20 + Math.sin(p.t * 0.1) * 30} -120 ${22 + Math.sin(p.t * 0.1) * 30} -150 Q 22 -190 22 -260 Z`} {...fill("#a9a0d0")} />
    <Cheeks y={-262} dx={64} />
    <Eye x={-36} y={-318} r={15} blink={p.blink} />
    <Eye x={36} y={-318} r={15} blink={p.blink} />
    <g transform="translate(-52 -230)">
      <Mouth y={0} w={14} open={p.mouth} />
    </g>
  </g>
);

export const Monkey: React.FC<Pose> = (p) => (
  <g>
    <path d={`M 50 -60 Q 160 -40 ${140 + Math.sin(p.t * 0.12) * 14} -180 Q 120 -220 90 -200`} stroke="#8a5a2b" strokeWidth={18} fill="none" strokeLinecap="round" />
    <Legs dx={30} shoe="#ffd0a0" />
    <FurArm x={-66} y={-150} angle={p.armL} color="#8a5a2b" len={82} tip="#ffd0a0" />
    <FurArm x={66} y={-150} angle={p.armR} color="#8a5a2b" len={82} tip="#ffd0a0" />
    <ellipse cx={0} cy={-110} rx={64} ry={76} {...fill("#8a5a2b")} />
    <ellipse cx={0} cy={-100} rx={40} ry={52} fill="#ffd0a0" />
    {[-1, 1].map((s) => (
      <g key={s}>
        <circle cx={s * 96} cy={-262} r={34} {...fill("#8a5a2b")} />
        <circle cx={s * 96} cy={-262} r={18} fill="#ffd0a0" />
      </g>
    ))}
    <circle cx={0} cy={-262} r={82} {...fill("#8a5a2b")} />
    <path d="M -60 -260 Q -60 -320 0 -300 Q 60 -320 60 -260 Q 70 -190 0 -196 Q -70 -190 -60 -260 Z" fill="#ffd0a0" stroke={O} strokeWidth={5} />
    <Cheeks y={-224} dx={44} r={12} />
    <Eye x={-26} y={-268} r={14} blink={p.blink} />
    <Eye x={26} y={-268} r={14} blink={p.blink} />
    <Mouth y={-222} w={18} open={p.mouth} />
  </g>
);

export const Giraffe: React.FC<Pose> = (p) => {
  const spots: [number, number, number][] = [
    [-40, -120, 18],
    [30, -150, 16],
    [10, -90, 14],
    [-6, -250, 12],
    [12, -320, 10],
  ];
  return (
    <g>
      <Legs dx={34} shoe="#8a5a2b" />
      <FurArm x={-64} y={-140} angle={p.armL} color="#ffc94d" tip="#8a5a2b" />
      <FurArm x={64} y={-140} angle={p.armR} color="#ffc94d" tip="#8a5a2b" />
      <ellipse cx={0} cy={-120} rx={70} ry={82} {...fill("#ffc94d")} />
      <path d="M -26 -180 L -30 -380 L 30 -380 L 26 -180 Z" {...fill("#ffc94d")} />
      <path d={`M 26 -370 Q 50 -280 26 -190`} stroke="#c8641e" strokeWidth={14} fill="none" strokeLinecap="round" />
      {spots.map(([x, y, r], i) => (
        <circle key={i} cx={x} cy={y} r={r} fill="#d98a2b" />
      ))}
      {[-1, 1].map((s) => (
        <g key={s}>
          <path d={`M ${s * 22} -470 L ${s * 26} -510`} stroke={O} strokeWidth={10} strokeLinecap="round" />
          <circle cx={s * 26} cy={-514} r={12} {...fill("#c8641e")} strokeWidth={4} />
          <ellipse cx={s * 74} cy={-458} rx={28} ry={13} transform={`rotate(${s * 20} ${s * 74} -458)`} {...fill("#ffc94d")} strokeWidth={5} />
        </g>
      ))}
      <ellipse cx={0} cy={-430} rx={66} ry={62} {...fill("#ffc94d")} />
      <ellipse cx={0} cy={-394} rx={48} ry={30} fill="#ffe2a0" />
      {[-1, 1].map((s) => (
        <ellipse key={`n${s}`} cx={s * 16} cy={-402} rx={5} ry={7} fill="#8a5a2b" />
      ))}
      <Eye x={-26} y={-444} r={13} blink={p.blink} />
      <Eye x={26} y={-444} r={13} blink={p.blink} />
      <Mouth y={-380} w={16} open={p.mouth} />
    </g>
  );
};

export const Zebra: React.FC<Pose> = (p) => (
  <g>
    <Legs dx={34} shoe={O} />
    <FurArm x={-66} y={-160} angle={p.armL} color="#ffffff" tip={O} />
    <FurArm x={66} y={-160} angle={p.armR} color="#ffffff" tip={O} />
    <ellipse cx={0} cy={-136} rx={72} ry={88} {...fill("#ffffff")} />
    {[-170, -130, -90].map((y) => (
      <path key={y} d={`M -66 ${y} Q -20 ${y + 12} -30 ${y + 30} M 66 ${y} Q 20 ${y + 12} 30 ${y + 30}`} stroke={O} strokeWidth={12} fill="none" strokeLinecap="round" />
    ))}
    <path d={`M -10 -400 Q ${-60 + Math.sin(p.t * 0.15) * 6} -340 -54 -240 L -14 -250 Z`} {...fill(O)} />
    <ellipse cx={0} cy={-300} rx={64} ry={84} {...fill("#ffffff")} />
    {[-340, -310].map((y) => (
      <path key={y} d={`M -60 ${y} Q -40 ${y + 6} -34 ${y + 22} M 60 ${y} Q 40 ${y + 6} 34 ${y + 22}`} stroke={O} strokeWidth={10} fill="none" strokeLinecap="round" />
    ))}
    {[-1, 1].map((s) => (
      <path key={s} d={`M ${s * 24} -372 L ${s * 44} -420 L ${s * 52} -366 Z`} {...fill("#ffffff")} />
    ))}
    <ellipse cx={0} cy={-248} rx={52} ry={38} fill="#5b5470" stroke={O} strokeWidth={5} />
    {[-1, 1].map((s) => (
      <ellipse key={`n${s}`} cx={s * 18} cy={-256} rx={6} ry={8} fill={O} />
    ))}
    <Eye x={-28} y={-318} r={14} blink={p.blink} />
    <Eye x={28} y={-318} r={14} blink={p.blink} />
    <Mouth y={-232} w={16} open={p.mouth} />
  </g>
);

/* ---------- bugs & garden ---------- */

const Antennae: React.FC<{ y: number; dx: number; t: number; c?: string }> = ({ y, dx, t, c = O }) => (
  <>
    {[-1, 1].map((s) => (
      <g key={s}>
        <path d={`M ${s * dx * 0.4} ${y} Q ${s * dx} ${y - 60} ${s * dx + Math.sin(t * 0.2) * 8} ${y - 90}`} stroke={O} strokeWidth={6} fill="none" strokeLinecap="round" />
        <circle cx={s * dx + Math.sin(t * 0.2) * 8} cy={y - 94} r={12} {...fill(c)} strokeWidth={4} />
      </g>
    ))}
  </>
);

export const Bee: React.FC<Pose> = (p) => (
  <g transform={`translate(0 ${-50 + Math.sin(p.t * 0.15) * 14})`}>
    {[-1, 1].map((s) => (
      <ellipse key={s} cx={s * 60} cy={-250} rx={50} ry={70} transform={`rotate(${s * (30 + Math.sin(p.t * 1.1) * 18)} ${s * 20} -200)`} fill="#e6f8ff" fillOpacity={0.85} stroke={O} strokeWidth={5} />
    ))}
    <path d="M 0 -50 L 0 -20" stroke={O} strokeWidth={8} />
    <Arms p={p} x={90} y={-150} len={60} />
    <ellipse cx={0} cy={-150} rx={100} ry={104} {...fill("#ffd60a")} />
    <path d="M -96 -120 Q 0 -96 96 -120 L 92 -90 Q 0 -66 -92 -90 Z M -80 -70 Q 0 -50 80 -70 L 60 -54 Q 0 -40 -60 -54 Z" fill={O} />
    <Antennae y={-240} dx={46} t={p.t} />
    <Face p={p} y={-188} dx={34} r={16} mouthY={-144} w={20} />
  </g>
);

export const Butterfly: React.FC<Pose> = (p) => {
  const flap = 0.75 + 0.25 * Math.sin(p.t * 0.6);
  return (
    <g transform={`translate(0 ${-60 + Math.sin(p.t * 0.12) * 18})`}>
      {[-1, 1].map((s) => (
        <g key={s} transform={`scale(${s * flap} 1)`}>
          <path d="M 10 -200 C 80 -330 190 -300 170 -210 C 160 -170 90 -160 10 -180 Z" {...fill("#ff4f9a")} />
          <path d="M 10 -170 C 90 -170 160 -140 130 -80 C 100 -40 40 -80 10 -140 Z" {...fill("#8e5bff")} />
          <circle cx={110} cy={-240} r={22} fill="#ffd60a" stroke={O} strokeWidth={4} />
          <circle cx={84} cy={-110} r={14} fill="#ffffff" stroke={O} strokeWidth={4} />
        </g>
      ))}
      <Arms p={p} x={26} y={-170} len={56} />
      <rect x={-24} y={-200} width={48} height={150} rx={24} {...fill("#3a2a4f")} />
      <Antennae y={-260} dx={30} t={p.t} c="#ff4f9a" />
      <circle cx={0} cy={-240} r={46} {...fill("#3a2a4f")} />
      <Eye x={-18} y={-246} r={11} blink={p.blink} />
      <Eye x={18} y={-246} r={11} blink={p.blink} />
      <Cheeks y={-222} dx={30} r={9} />
      <Mouth y={-216} w={12} open={p.mouth} />
    </g>
  );
};

export const Ant: React.FC<Pose> = (p) => (
  <g>
    {[-1, 1].map((s) =>
      [0, 1].map((k) => <path key={`${s}${k}`} d={`M ${s * 20 + k * 40 - 20} -70 L ${s * 50 + k * 40 - 20} -10`} stroke={O} strokeWidth={9} strokeLinecap="round" />),
    )}
    <Legs dx={30} shoe="#ff3b3b" />
    <Arms p={p} x={50} y={-170} len={64} />
    <ellipse cx={-50} cy={-80} rx={70} ry={58} {...fill("#e8452c")} />
    <ellipse cx={30} cy={-150} rx={44} ry={44} {...fill("#e8452c")} />
    <Antennae y={-300} dx={44} t={p.t} c="#e8452c" />
    <circle cx={0} cy={-250} r={76} {...fill("#e8452c")} />
    <Face p={p} y={-262} dx={28} r={15} mouthY={-214} w={18} />
  </g>
);

export const Caterpillar: React.FC<Pose> = (p) => {
  const cols = ["#7be06a", "#46c33a"];
  return (
    <g>
      {[4, 3, 2, 1].map((i) => {
        const x = 150 - i * 50 + 60;
        const y = -60 - Math.max(0, Math.sin(p.t * 0.2 - i * 0.8)) * 24;
        return (
          <g key={i}>
            <path d={`M ${x} ${y + 40} L ${x} ${y + 58}`} stroke={O} strokeWidth={8} strokeLinecap="round" />
            <circle cx={x} cy={y} r={50} {...fill(cols[i % 2])} />
          </g>
        );
      })}
      <Arms p={p} x={60} y={-150} len={58} />
      <circle cx={0} cy={-110} r={70} {...fill("#46c33a")} />
      <Legs dx={24} shoe="#ff8a1f" />
      <Antennae y={-300} dx={44} t={p.t} c="#ff8a1f" />
      <circle cx={0} cy={-240} r={80} {...fill("#7be06a")} />
      <Face p={p} y={-254} dx={30} r={16} mouthY={-204} w={20} />
    </g>
  );
};

export const Flower: React.FC<Pose> = (p) => (
  <g>
    <path d="M 0 0 L 0 -220" stroke="#2a9a2a" strokeWidth={16} strokeLinecap="round" />
    <g transform={`rotate(${p.armL * 0.25} 0 -110)`}>
      <path d="M 0 -110 C -40 -150 -110 -140 -130 -110 C -100 -80 -40 -80 0 -110 Z" {...fill("#46c33a")} />
    </g>
    <g transform={`rotate(${p.armR * 0.25} 0 -150)`}>
      <path d="M 0 -150 C 40 -190 110 -180 130 -150 C 100 -120 40 -120 0 -150 Z" {...fill("#46c33a")} />
    </g>
    <g transform={`rotate(${Math.sin(p.t * 0.04) * 20} 0 -300)`}>
      {Array.from({ length: 8 }).map((_, i) => (
        <ellipse key={i} cx={0} cy={-300 - 78} rx={34} ry={56} transform={`rotate(${i * 45} 0 -300)`} {...fill(i % 2 ? "#ff4f9a" : "#ff7ab8")} />
      ))}
    </g>
    <circle cx={0} cy={-300} r={74} {...fill("#ffd60a")} />
    <Face p={p} y={-316} dx={28} r={15} mouthY={-270} w={18} />
  </g>
);

export const Worm: React.FC<Pose> = (p) => {
  const w = Math.sin(p.t * 0.15);
  return (
    <g>
      <ellipse cx={0} cy={-8} rx={110} ry={22} {...fill("#8b5a33")} />
      <path d={`M -60 -10 C -60 -120 ${40 + w * 30} -130 ${30 + w * 20} -250`} stroke={O} strokeWidth={74} fill="none" strokeLinecap="round" />
      <path d={`M -60 -10 C -60 -120 ${40 + w * 30} -130 ${30 + w * 20} -250`} stroke="#ff9ec0" strokeWidth={62} fill="none" strokeLinecap="round" />
      {[0.3, 0.45, 0.6].map((k) => (
        <circle key={k} cx={-60 + k * 120 + w * 10} cy={-30 - k * 200} r={4} fill="#ff6f91" />
      ))}
      <g transform={`translate(${30 + w * 20} -250)`}>
        <StickArm x={-40} y={20} angle={p.armL} side={-1} len={56} />
        <StickArm x={40} y={20} angle={p.armR} side={1} len={56} />
        <circle r={58} {...fill("#ff9ec0")} />
        <Face p={p} y={-10} dx={22} r={13} mouthY={26} w={16} />
      </g>
    </g>
  );
};

export const Leaf: React.FC<Pose> = (p) => (
  <g>
    <Legs dx={30} top={-60} shoe="#8a5a2b" />
    <Arms p={p} x={120} y={-200} />
    <path d="M 0 -70 C -90 -90 -150 -170 -140 -280 C -110 -260 -90 -300 -60 -330 C -40 -320 -20 -380 0 -420 C 20 -380 40 -320 60 -330 C 90 -300 110 -260 140 -280 C 150 -170 90 -90 0 -70 Z" {...fill("#ff8a1f")} />
    <path d="M 0 -80 L 0 -380 M 0 -200 L -80 -270 M 0 -200 L 80 -270 M 0 -130 L -70 -170 M 0 -130 L 70 -170" stroke="#c8641e" strokeWidth={7} strokeLinecap="round" fill="none" />
    <path d="M 0 -70 L 0 -40" stroke="#8a5a2b" strokeWidth={12} strokeLinecap="round" />
    <Face p={p} y={-230} dx={36} r={16} mouthY={-176} w={20} />
  </g>
);

/* ---------- space ---------- */

export const Rocket: React.FC<Pose> = (p) => {
  const fl = 1 + Math.sin(p.t * 1.3) * 0.15;
  return (
    <g>
      <path d={`M -40 -60 Q 0 ${-60 + 120 * fl} 40 -60 Z`} fill="#ffd60a" stroke={O} strokeWidth={5} />
      <path d={`M -22 -60 Q 0 ${-60 + 70 * fl} 22 -60 Z`} fill="#ff8a1f" />
      {[-1, 1].map((s) => (
        <path key={s} d={`M ${s * 60} -170 L ${s * 120} -60 L ${s * 60} -70 Z`} {...fill("#ff3b3b")} />
      ))}
      <Arms p={p} x={70} y={-230} len={66} />
      <path d="M 0 -480 C 90 -400 80 -200 64 -70 L -64 -70 C -80 -200 -90 -400 0 -480 Z" {...fill("#ffffff")} />
      <path d="M 0 -480 C 40 -446 58 -414 64 -390 L -64 -390 C -58 -414 -40 -446 0 -480 Z" {...fill("#ff3b3b")} />
      <rect x={-64} y={-96} width={128} height={26} {...fill("#ff3b3b")} strokeWidth={5} />
      <circle cx={0} cy={-300} r={56} {...fill("#bdeaff")} />
      <Eye x={-20} y={-310} r={13} blink={p.blink} />
      <Eye x={20} y={-310} r={13} blink={p.blink} />
      <Mouth y={-278} w={14} open={p.mouth} />
      <Cheeks y={-200} dx={30} r={10} />
    </g>
  );
};

export const MoonBuddy: React.FC<Pose> = (p) => (
  <g>
    <Legs dx={34} top={-60} shoe="#8e5bff" />
    <Arms p={p} x={130} y={-170} />
    <circle cx={0} cy={-200} r={140} {...fill("#fff1a8")} />
    <circle cx={-70} cy={-270} r={22} fill="#f4dc80" />
    <circle cx={80} cy={-130} r={16} fill="#f4dc80" />
    <circle cx={60} cy={-290} r={12} fill="#f4dc80" />
    <Face p={p} y={-210} dx={42} r={17} mouthY={-150} w={22} />
  </g>
);

export const Saturn: React.FC<Pose> = (p) => (
  <g transform={`translate(0 ${Math.sin(p.t * 0.1) * 10})`}>
    <Legs dx={34} top={-80} shoe="#ffd36b" />
    <Arms p={p} x={120} y={-190} />
    <path d="M -230 -200 Q 0 -260 230 -200" stroke={O} strokeWidth={42} fill="none" strokeLinecap="round" transform="rotate(-10 0 -200)" />
    <path d="M -230 -200 Q 0 -260 230 -200" stroke="#ffd36b" strokeWidth={30} fill="none" strokeLinecap="round" transform="rotate(-10 0 -200)" />
    <circle cx={0} cy={-200} r={124} {...fill("#ff9f43")} />
    <path d="M -118 -170 Q 0 -140 118 -170" stroke="#ffc27a" strokeWidth={16} fill="none" />
    <path d="M -230 -200 Q 0 -120 230 -200" stroke={O} strokeWidth={42} fill="none" strokeLinecap="round" transform="rotate(-10 0 -200)" />
    <path d="M -230 -200 Q 0 -120 230 -200" stroke="#ffd36b" strokeWidth={30} fill="none" strokeLinecap="round" transform="rotate(-10 0 -200)" />
    <Face p={p} y={-250} dx={38} r={16} mouthY={-205} w={18} />
  </g>
);

export const Alien: React.FC<Pose> = (p) => (
  <g>
    <Legs dx={30} top={-60} shoe="#8e5bff" />
    <FurArm x={-70} y={-150} angle={p.armL} color="#7be06a" len={70} w={22} />
    <FurArm x={70} y={-150} angle={p.armR} color="#7be06a" len={70} w={22} />
    <ellipse cx={0} cy={-120} rx={70} ry={76} {...fill("#7be06a")} />
    <Antennae y={-330} dx={56} t={p.t} c="#ffd60a" />
    <ellipse cx={0} cy={-270} rx={110} ry={90} {...fill("#7be06a")} />
    <Eye x={-48} y={-286} r={18} blink={p.blink} />
    <Eye x={0} y={-310} r={20} blink={p.blink} />
    <Eye x={48} y={-286} r={18} blink={p.blink} />
    <Cheeks y={-240} dx={64} r={13} />
    <Mouth y={-226} w={22} open={p.mouth} />
  </g>
);

/* ---------- instruments ---------- */

export const Drum: React.FC<Pose> = (p) => (
  <g>
    <Legs dx={40} top={-60} shoe="#2fa8ff" />
    {[-1, 1].map((s) => (
      <g key={s} transform={`translate(${s * 140} -180) rotate(${s > 0 ? p.armR : p.armL})`}>
        <path d={`M 0 0 Q ${s * 10} 40 0 80`} stroke={O} strokeWidth={10} fill="none" strokeLinecap="round" />
        <circle cx={0} cy={90} r={17} fill="#fff" stroke={O} strokeWidth={5} />
        <path d={`M 0 90 L ${-s * 40} 170`} stroke="#c8783a" strokeWidth={14} strokeLinecap="round" />
        <circle cx={-s * 42} cy={174} r={14} {...fill("#ffffff")} strokeWidth={4} />
      </g>
    ))}
    <path d="M -140 -300 L -140 -80 Q 0 -30 140 -80 L 140 -300 Z" {...fill("#ff3b3b")} />
    {[-110, -60, 0, 60, 110].map((x, i) => (
      <path key={x} d={`M ${x} -290 L ${x + (i % 2 ? -30 : 30)} -70`} stroke="#ffd60a" strokeWidth={8} />
    ))}
    <ellipse cx={0} cy={-300} rx={140} ry={46} {...fill("#fff7e6")} />
    <path d="M -140 -100 Q 0 -50 140 -100" stroke="#ffffff" strokeWidth={14} fill="none" />
    <Face p={p} y={-210} dx={40} r={16} mouthY={-160} w={20} cheeks />
  </g>
);

export const Guitar: React.FC<Pose> = (p) => (
  <g transform={`rotate(${Math.sin(p.t * 0.1) * 4} 0 -150)`}>
    <Legs dx={34} top={-40} shoe="#8e5bff" />
    <Arms p={p} x={110} y={-170} />
    <rect x={-20} y={-500} width={40} height={250} {...fill("#8a5a2b")} />
    {[-460, -420, -380, -340, -300].map((y) => (
      <path key={y} d={`M -20 ${y} L 20 ${y}`} stroke="#ffd36b" strokeWidth={4} />
    ))}
    <rect x={-36} y={-560} width={72} height={70} rx={14} {...fill("#5a3216")} />
    {[-1, 1].map((s) => [0, 1].map((k) => <circle key={`${s}${k}`} cx={s * 46} cy={-540 + k * 30} r={9} {...fill("#ffd36b")} strokeWidth={3} />))}
    <path d="M 0 -280 C 80 -300 120 -250 100 -200 C 90 -170 130 -140 130 -100 C 130 -20 60 -10 0 -10 C -60 -10 -130 -20 -130 -100 C -130 -140 -90 -170 -100 -200 C -120 -250 -80 -300 0 -280 Z" {...fill("#ff8a1f")} />
    <circle cx={0} cy={-150} r={34} fill="#5a3216" stroke={O} strokeWidth={5} />
    {[-8, -3, 3, 8].map((x) => (
      <path key={x} d={`M ${x} -490 L ${x} -60`} stroke="#ffffff" strokeWidth={2} />
    ))}
    <rect x={-40} y={-80} width={80} height={16} rx={4} fill="#5a3216" />
    <Cheeks y={-196} dx={70} r={12} />
    <Eye x={-50} y={-226} r={13} blink={p.blink} />
    <Eye x={50} y={-226} r={13} blink={p.blink} />
    <g transform="translate(0 -96)">
      <Mouth y={0} w={16} open={p.mouth} />
    </g>
  </g>
);

export const Trumpet: React.FC<Pose> = (p) => (
  <g>
    <Legs dx={30} top={-60} shoe="#ff3b3b" />
    <Arms p={p} x={70} y={-190} />
    <rect x={-46} y={-300} width={92} height={250} rx={44} {...fill("#ffc300")} />
    {[-24, 0, 24].map((x) => (
      <g key={x}>
        <rect x={x - 7} y={-330} width={14} height={40} {...fill("#ffe27a")} strokeWidth={4} />
        <circle cx={x} cy={-336} r={11} {...fill("#ffffff")} strokeWidth={4} />
      </g>
    ))}
    <path d="M -46 -110 Q -80 -110 -80 -150 Q -80 -190 -46 -190" stroke={O} strokeWidth={24} fill="none" />
    <path d="M -46 -110 Q -80 -110 -80 -150 Q -80 -190 -46 -190" stroke="#ffc300" strokeWidth={14} fill="none" />
    <g transform={`translate(0 -420) scale(${1 + p.mouth * 0.06})`}>
      <path d="M -30 80 L -110 -40 Q 0 -90 110 -40 L 30 80 Z" {...fill("#ffc300")} />
      <ellipse cx={0} cy={-40} rx={110} ry={44} {...fill("#ffe27a")} />
      <ellipse cx={0} cy={-36} rx={70} ry={24} fill="#c88f00" />
    </g>
    <Face p={p} y={-230} dx={22} r={13} mouthY={-178} w={16} />
  </g>
);

export const Piano: React.FC<Pose> = (p) => (
  <g>
    <Legs dx={110} top={-40} shoe="#3a2a4f" legW={14} />
    <Arms p={p} x={170} y={-200} />
    <rect x={-170} y={-380} width={340} height={340} rx={24} {...fill("#3a2a4f")} />
    <rect x={-150} y={-360} width={300} height={150} rx={16} fill="#5b4a75" />
    <rect x={-190} y={-200} width={380} height={80} rx={12} {...fill("#ffffff")} />
    {Array.from({ length: 11 }).map((_, i) => (
      <path key={i} d={`M ${-190 + (i + 1) * (380 / 12)} -200 L ${-190 + (i + 1) * (380 / 12)} -120`} stroke={O} strokeWidth={4} />
    ))}
    {[0, 1, 3, 4, 5, 7, 8, 10].map((i) => (
      <rect key={`b${i}`} x={-190 + (i + 1) * (380 / 12) - 10} y={-200} width={20} height={46} fill={O} />
    ))}
    {[0, 1, 2].map((i) => {
      const k = ((p.t * 0.5 + i * 20) % 60) / 60;
      return <path key={`n${i}`} d={`M ${-120 + i * 110 + Math.sin(k * 6) * 10} ${-400 - k * 120} m -12 0 a 12 10 0 1 0 24 0 a 12 10 0 1 0 -24 0 m 24 0 l 0 -50 l 24 10`} fill="#ff4f9a" stroke={O} strokeWidth={4} opacity={1 - k} />;
    })}
    <Face p={p} y={-300} dx={50} r={17} mouthY={-240} w={22} />
  </g>
);

export const Maracas: React.FC<Pose> = (p) => (
  <g transform={`rotate(${Math.sin(p.t * 0.5) * 8} 0 -60)`}>
    <Legs dx={22} top={-40} shoe="#3ec43e" />
    <rect x={-22} y={-170} width={44} height={140} rx={16} {...fill("#c8783a")} />
    <Arms p={p} x={110} y={-260} />
    <ellipse cx={0} cy={-290} rx={120} ry={140} {...fill("#ff4f9a")} />
    <path d="M -112 -250 Q 0 -210 112 -250 M -118 -310 Q 0 -280 118 -310" stroke="#ffd60a" strokeWidth={16} fill="none" />
    <path d="M -100 -350 Q 0 -340 100 -350" stroke="#3ec43e" strokeWidth={14} fill="none" />
    <Face p={p} y={-300} dx={38} r={16} mouthY={-246} w={20} />
  </g>
);

/* ---------- pets ---------- */

export const Puppy: React.FC<Pose> = (p) => (
  <g>
    <path d={`M 60 -90 Q 120 -110 ${120 + Math.sin(p.t * 0.6) * 20} -160`} stroke={O} strokeWidth={26} fill="none" strokeLinecap="round" />
    <path d={`M 60 -90 Q 120 -110 ${120 + Math.sin(p.t * 0.6) * 20} -160`} stroke="#d99a5b" strokeWidth={14} fill="none" strokeLinecap="round" />
    <Legs dx={32} shoe="#ffffff" />
    <FurArm x={-66} y={-150} angle={p.armL} color="#d99a5b" tip="#ffffff" />
    <FurArm x={66} y={-150} angle={p.armR} color="#d99a5b" tip="#ffffff" />
    <ellipse cx={0} cy={-120} rx={72} ry={84} {...fill("#d99a5b")} />
    <ellipse cx={0} cy={-104} rx={42} ry={56} fill="#fff1dc" />
    <circle cx={0} cy={-270} r={88} {...fill("#d99a5b")} />
    {[-1, 1].map((s) => (
      <path key={s} d={`M ${s * 60} -330 Q ${s * 140} ${-320 + Math.sin(p.t * 0.1) * 6} ${s * 104} -220 Q ${s * 80} -220 ${s * 70} -280 Z`} {...fill("#8a5a2b")} />
    ))}
    <ellipse cx={34} cy={-300} rx={30} ry={26} fill="#fff1dc" />
    <ellipse cx={0} cy={-232} rx={42} ry={32} fill="#fff1dc" stroke={O} strokeWidth={5} />
    <ellipse cx={0} cy={-250} rx={16} ry={11} fill={O} />
    <Cheeks y={-230} dx={60} />
    <Eye x={-34} y={-292} r={15} blink={p.blink} />
    <Eye x={34} y={-292} r={15} blink={p.blink} />
    <Mouth y={-226} w={18} open={p.mouth} />
    {p.mouth > 0.6 ? <ellipse cx={0} cy={-196} rx={12} ry={16} fill="#ff6f91" stroke={O} strokeWidth={4} /> : null}
  </g>
);

export const Kitten: React.FC<Pose> = (p) => (
  <g>
    <path d={`M 60 -70 Q 160 -60 ${130 + Math.sin(p.t * 0.12) * 20} -200`} stroke={O} strokeWidth={28} fill="none" strokeLinecap="round" />
    <path d={`M 60 -70 Q 160 -60 ${130 + Math.sin(p.t * 0.12) * 20} -200`} stroke="#ffa94d" strokeWidth={16} fill="none" strokeLinecap="round" />
    <Legs dx={30} shoe="#ffffff" />
    <FurArm x={-62} y={-140} angle={p.armL} color="#ffa94d" tip="#ffffff" />
    <FurArm x={62} y={-140} angle={p.armR} color="#ffa94d" tip="#ffffff" />
    <ellipse cx={0} cy={-114} rx={66} ry={80} {...fill("#ffa94d")} />
    <ellipse cx={0} cy={-100} rx={36} ry={52} fill="#fff1dc" />
    {[-1, 1].map((s) => (
      <g key={s}>
        <path d={`M ${s * 30} -320 L ${s * 74} -380 L ${s * 86} -290 Z`} {...fill("#ffa94d")} />
        <path d={`M ${s * 46} -320 L ${s * 72} -356 L ${s * 76} -306 Z`} fill="#ffb3c7" />
      </g>
    ))}
    <ellipse cx={0} cy={-260} rx={94} ry={80} {...fill("#ffa94d")} />
    <path d="M -20 -336 L -14 -306 M 0 -338 L 0 -304 M 20 -336 L 14 -306" stroke="#d9772b" strokeWidth={7} strokeLinecap="round" />
    {[-1, 1].map((s) => (
      <path key={`w${s}`} d={`M ${s * 40} -236 L ${s * 110} -250 M ${s * 40} -226 L ${s * 110} -222`} stroke={O} strokeWidth={4} strokeLinecap="round" />
    ))}
    <path d="M -10 -248 L 10 -248 L 0 -236 Z" fill="#ff6f91" stroke={O} strokeWidth={3} />
    <Cheeks y={-232} dx={60} r={13} />
    <Eye x={-34} y={-274} r={15} blink={p.blink} />
    <Eye x={34} y={-274} r={15} blink={p.blink} />
    <Mouth y={-222} w={16} open={p.mouth} />
  </g>
);

export const Hamster: React.FC<Pose> = (p) => (
  <g>
    <Legs dx={34} shoe="#ffb3c7" />
    <FurArm x={-96} y={-160} angle={p.armL} color="#f0b070" len={56} w={24} tip="#ffb3c7" />
    <FurArm x={96} y={-160} angle={p.armR} color="#f0b070" len={56} w={24} tip="#ffb3c7" />
    {[-1, 1].map((s) => (
      <g key={s}>
        <circle cx={s * 70} cy={-270} r={30} {...fill("#f0b070")} />
        <circle cx={s * 70} cy={-270} r={16} fill="#ffb3c7" />
      </g>
    ))}
    <ellipse cx={0} cy={-150} rx={116} ry={130} {...fill("#f0b070")} />
    <ellipse cx={0} cy={-110} rx={76} ry={80} fill="#fff1dc" />
    <ellipse cx={0} cy={-190} rx={20} ry={13} fill="#ff6f91" stroke={O} strokeWidth={4} />
    {[-1, 1].map((s) => (
      <ellipse key={`c${s}`} cx={s * 64} cy={-170} rx={30} ry={24} fill="#ffd0a0" />
    ))}
    <Cheeks y={-170} dx={64} r={18} />
    <Eye x={-40} y={-226} r={14} blink={p.blink} />
    <Eye x={40} y={-226} r={14} blink={p.blink} />
    <Mouth y={-162} w={14} open={p.mouth} />
  </g>
);

export const Parrot: React.FC<Pose> = (p) => (
  <g>
    <path d={`M -20 -60 L ${-40 + Math.sin(p.t * 0.1) * 6} 30 L 20 -60 Z`} {...fill("#2fa8ff")} />
    <path d={`M 0 -60 L ${10 + Math.sin(p.t * 0.1) * 6} 40 L 30 -60 Z`} {...fill("#ffd60a")} />
    <Legs dx={22} shoe="#ff8a1f" />
    <Wing x={-70} y={-200} angle={p.armL} side={-1} color="#2fa8ff" />
    <Wing x={70} y={-200} angle={p.armR} side={1} color="#2fa8ff" />
    <ellipse cx={0} cy={-150} rx={80} ry={100} {...fill("#3ec43e")} />
    <ellipse cx={0} cy={-120} rx={46} ry={60} fill="#ffd60a" />
    <path d="M -20 -380 Q 0 -430 30 -400 Q 10 -380 0 -360 Z" {...fill("#ff3b3b")} />
    <circle cx={0} cy={-290} r={82} {...fill("#ff3b3b")} />
    <ellipse cx={0} cy={-300} rx={56} ry={42} fill="#ffffff" />
    <Eye x={-26} y={-306} r={14} blink={p.blink} />
    <Eye x={26} y={-306} r={14} blink={p.blink} />
    <g transform={`translate(0 -262)`}>
      <path d={`M -26 -6 Q 0 -16 26 -6 Q 20 ${26 + p.mouth * 6} 0 ${40 + p.mouth * 6} Q -14 24 -26 -6 Z`} {...fill("#ffc300")} strokeWidth={5} />
      <path d={`M -16 ${14 + p.mouth * 14} Q 0 ${24 + p.mouth * 18} 14 ${14 + p.mouth * 14}`} stroke={O} strokeWidth={4} fill="none" />
    </g>
  </g>
);

export const Mouse: React.FC<Pose> = (p) => (
  <g>
    <path d={`M 50 -50 Q 130 -30 ${130 + Math.sin(p.t * 0.15) * 14} -110 Q 120 -160 90 -150`} stroke="#ff9ec0" strokeWidth={10} fill="none" strokeLinecap="round" />
    <Legs dx={24} shoe="#ff9ec0" />
    <FurArm x={-52} y={-120} angle={p.armL} color="#b9b2cc" len={54} w={20} tip="#ff9ec0" />
    <FurArm x={52} y={-120} angle={p.armR} color="#b9b2cc" len={54} w={20} tip="#ff9ec0" />
    <ellipse cx={0} cy={-90} rx={56} ry={66} {...fill("#b9b2cc")} />
    {[-1, 1].map((s) => (
      <g key={s}>
        <circle cx={s * 70} cy={-250} r={50} {...fill("#b9b2cc")} />
        <circle cx={s * 70} cy={-250} r={30} fill="#ffb3c7" />
      </g>
    ))}
    <ellipse cx={0} cy={-200} rx={70} ry={64} {...fill("#b9b2cc")} />
    <circle cx={0} cy={-172} r={11} fill="#ff6f91" stroke={O} strokeWidth={4} />
    {[-1, 1].map((s) => (
      <path key={`w${s}`} d={`M ${s * 20} -170 L ${s * 80} -180 M ${s * 20} -164 L ${s * 80} -156`} stroke={O} strokeWidth={3} strokeLinecap="round" />
    ))}
    <Cheeks y={-168} dx={44} r={11} />
    <Eye x={-24} y={-212} r={13} blink={p.blink} />
    <Eye x={24} y={-212} r={13} blink={p.blink} />
    <Mouth y={-152} w={12} open={p.mouth} />
  </g>
);

/* ---------- party ---------- */

export const Cake: React.FC<Pose> = (p) => (
  <g>
    <Legs dx={60} top={-40} shoe="#ff4f9a" />
    <Arms p={p} x={150} y={-150} />
    <rect x={-150} y={-190} width={300} height={150} rx={20} {...fill("#ffb3d1")} />
    <rect x={-110} y={-300} width={220} height={120} rx={18} {...fill("#fff1dc")} />
    <path d="M -110 -270 Q -90 -240 -70 -270 Q -50 -240 -30 -270 Q -10 -240 10 -270 Q 30 -240 50 -270 Q 70 -240 90 -270 Q 100 -250 110 -270 L 110 -300 L -110 -300 Z" fill="#ff4f9a" />
    <path d="M -150 -170 Q -120 -140 -90 -170 Q -60 -140 -30 -170 Q 0 -140 30 -170 Q 60 -140 90 -170 Q 120 -140 150 -170" stroke="#ffffff" strokeWidth={10} fill="none" />
    {[-60, 0, 60].map((x, i) => (
      <g key={x}>
        <rect x={x - 10} y={-370} width={20} height={70} rx={6} {...fill(["#2fa8ff", "#ffd60a", "#3ec43e"][i])} strokeWidth={4} />
        <path d={`M ${x} -376 Q ${x + 14 + Math.sin(p.t * 0.6 + i) * 4} -396 ${x} -420 Q ${x - 14} -396 ${x} -376 Z`} fill="#ff8a1f" stroke={O} strokeWidth={4} />
      </g>
    ))}
    <Face p={p} y={-130} dx={50} r={16} mouthY={-80} w={20} />
  </g>
);

export const Balloon: React.FC<Pose> = (p) => (
  <g transform={`translate(0 ${Math.sin(p.t * 0.1) * 14}) rotate(${Math.sin(p.t * 0.07) * 6} 0 -100)`}>
    <path d={`M 0 -110 Q ${Math.sin(p.t * 0.2) * 20} -60 0 0`} stroke={O} strokeWidth={5} fill="none" />
    <Arms p={p} x={110} y={-280} len={70} />
    <path d="M 0 -120 L -16 -96 L 16 -96 Z" {...fill("#ff3b3b")} strokeWidth={5} />
    <ellipse cx={0} cy={-290} rx={130} ry={160} {...fill("#ff3b3b")} />
    <ellipse cx={-60} cy={-360} rx={24} ry={42} fill="#ffffff" opacity={0.6} transform="rotate(20 -60 -360)" />
    <Face p={p} y={-300} dx={44} r={17} mouthY={-236} w={22} />
  </g>
);

export const Present: React.FC<Pose> = (p) => (
  <g>
    <Legs dx={60} top={-40} shoe="#3ec43e" />
    <Arms p={p} x={140} y={-160} />
    <rect x={-140} y={-280} width={280} height={240} rx={14} {...fill("#2fa8ff")} />
    <rect x={-26} y={-280} width={52} height={240} fill="#ffd60a" stroke={O} strokeWidth={5} />
    <rect x={-160} y={-320} width={320} height={60} rx={12} {...fill("#5ac8fa")} />
    <rect x={-26} y={-320} width={52} height={60} fill="#ffd60a" stroke={O} strokeWidth={5} />
    <g transform={`translate(0 -322) rotate(${Math.sin(p.t * 0.15) * 6})`}>
      <path d="M 0 0 C -80 -90 -140 -20 0 0 Z" {...fill("#ffd60a")} />
      <path d="M 0 0 C 80 -90 140 -20 0 0 Z" {...fill("#ffd60a")} />
      <circle r={18} {...fill("#ffc300")} strokeWidth={5} />
    </g>
    <Cheeks y={-150} dx={90} />
    <Eye x={-80} y={-200} r={15} blink={p.blink} />
    <Eye x={80} y={-200} r={15} blink={p.blink} />
    <g transform="translate(0 -110)">
      <Mouth y={0} w={18} open={p.mouth} />
    </g>
  </g>
);

/* ---------- breakfast ---------- */

export const Pancake: React.FC<Pose> = (p) => (
  <g>
    <Legs dx={60} top={-40} shoe="#ff3b3b" />
    <Arms p={p} x={160} y={-160} />
    {[0, 1, 2, 3].map((i) => (
      <ellipse key={i} cx={0} cy={-70 - i * 56} rx={170} ry={44} {...fill(i % 2 ? "#f2b45c" : "#e9a24a")} />
    ))}
    <path d="M -150 -260 Q -160 -200 -140 -170 Q -120 -200 -110 -240 Q -60 -200 -40 -240 Q 20 -190 40 -240 Q 90 -200 120 -240 Q 140 -190 150 -260 Z" fill="#a0521a" stroke={O} strokeWidth={5} />
    <ellipse cx={0} cy={-260} rx={160} ry={40} fill="#c46a22" stroke={O} strokeWidth={5} />
    <rect x={-40} y={-310} width={80} height={50} rx={8} {...fill("#ffe27a")} />
    <Face p={p} y={-150} dx={50} r={16} mouthY={-90} w={20} />
  </g>
);

export const Egg: React.FC<Pose> = (p) => (
  <g>
    <Legs dx={34} top={-50} shoe="#ffd60a" />
    <Arms p={p} x={110} y={-170} />
    <path d="M 0 -380 C 90 -380 130 -200 120 -130 C 110 -60 60 -40 0 -40 C -60 -40 -110 -60 -120 -130 C -130 -200 -90 -380 0 -380 Z" {...fill("#fffaf0")} />
    <ellipse cx={-50} cy={-280} rx={16} ry={30} fill="#ffffff" transform="rotate(20 -50 -280)" />
    <Face p={p} y={-200} dx={38} r={16} mouthY={-144} w={20} />
  </g>
);

export const Milk: React.FC<Pose> = (p) => (
  <g>
    <Legs dx={40} top={-40} shoe="#2fa8ff" />
    <Arms p={p} x={110} y={-180} />
    <path d="M -100 -40 L -100 -320 L -60 -400 L 60 -400 L 100 -320 L 100 -40 Z" {...fill("#ffffff")} />
    <path d="M -100 -320 L 100 -320" stroke={O} strokeWidth={6} />
    <rect x={-50} y={-430} width={100} height={34} {...fill("#ffffff")} strokeWidth={5} />
    <rect x={-100} y={-140} width={200} height={70} fill="#5ac8fa" stroke={O} strokeWidth={5} />
    <path d="M -100 -300 Q -50 -280 0 -300 Q 50 -320 100 -300" stroke="#5ac8fa" strokeWidth={14} fill="none" />
    <Face p={p} y={-240} dx={36} r={16} mouthY={-186} w={20} />
  </g>
);

export const Butter: React.FC<Pose> = (p) => (
  <g>
    <Legs dx={60} top={-50} shoe="#ff8a1f" />
    <Arms p={p} x={160} y={-140} />
    <ellipse cx={0} cy={-56} rx={190} ry={30} {...fill("#ffffff")} />
    <path d="M -150 -80 L -150 -220 L -110 -260 L 150 -260 L 150 -80 Z" {...fill("#ffe27a")} />
    <path d="M -150 -220 L 110 -220 L 150 -260 M 110 -220 L 110 -80" stroke={O} strokeWidth={5} fill="none" />
    <path d={`M -80 -260 Q -60 ${-230 + Math.sin(p.t * 0.1) * 6} -40 -260`} stroke="#ffd036" strokeWidth={10} fill="none" />
    <Face p={p} y={-176} dx={44} r={15} mouthY={-126} w={20} />
  </g>
);

/* ---------- construction ---------- */

const Tracks: React.FC<{ w: number; t: number }> = ({ w, t }) => (
  <g>
    <rect x={-w / 2} y={-80} width={w} height={80} rx={40} {...fill("#3a2a4f")} />
    {Array.from({ length: Math.floor(w / 50) }).map((_, i) => (
      <circle key={i} cx={-w / 2 + 40 + i * ((w - 80) / Math.max(1, Math.floor(w / 50) - 1))} cy={-40} r={22} {...fill("#9890bd")} strokeWidth={4} transform={`rotate(${t * 6} ${-w / 2 + 40 + i * ((w - 80) / Math.max(1, Math.floor(w / 50) - 1))} -40)`} />
    ))}
  </g>
);

export const Digger: React.FC<Pose> = (p) => {
  const a = Math.sin(p.t * 0.06) * 12;
  return (
    <g>
      <Tracks w={300} t={p.t} />
      <rect x={-150} y={-160} width={260} height={90} rx={16} {...fill("#ffc300")} />
      <path d="M -120 -160 L -120 -330 L 40 -330 L 70 -160 Z" {...fill("#ffc300")} />
      <path d="M -96 -310 L 26 -310 L 46 -200 L -96 -200 Z" {...fill("#bdeaff")} strokeWidth={5} />
      <g transform={`translate(90 -200) rotate(${-30 + a})`}>
        <rect x={0} y={-24} width={200} height={48} rx={20} {...fill("#ffc300")} />
        <g transform={`translate(190 0) rotate(${70 - a * 2})`}>
          <rect x={-20} y={0} width={40} height={150} rx={16} {...fill("#ffc300")} />
          <path d="M -50 140 L 60 140 L 40 220 L -30 220 Z" {...fill("#5b5470")} />
        </g>
      </g>
      <StickArm x={-150} y={-120} angle={p.armL} side={-1} len={60} />
      <Eye x={-58} y={-270} r={15} blink={p.blink} />
      <Eye x={0} y={-270} r={15} blink={p.blink} />
      <g transform="translate(-30 -226)">
        <Mouth y={0} w={18} open={p.mouth} />
      </g>
      <Cheeks y={-230} dx={60} r={11} />
    </g>
  );
};

export const DumpTruck: React.FC<Pose> = (p) => {
  const tilt = Math.max(0, Math.sin(p.t * 0.04)) * 20;
  return (
    <g>
      <Arms p={p} x={200} y={-150} len={66} />
      <g transform={`rotate(${-tilt} -200 -130)`}>
        <path d="M -210 -130 L -200 -300 L 60 -300 L 60 -130 Z" {...fill("#ff8a1f")} />
        <path d="M -190 -300 Q -130 -370 -60 -320 Q 0 -360 50 -300 Z" {...fill("#a0682c")} />
        {[-150, -80, -10].map((x) => (
          <path key={x} d={`M ${x} -280 L ${x} -150`} stroke="#d86f10" strokeWidth={10} />
        ))}
      </g>
      <path d="M 70 -110 L 70 -300 L 160 -300 L 210 -200 L 210 -110 Z" {...fill("#ff8a1f")} />
      <path d="M 90 -280 L 150 -280 L 186 -210 L 90 -210 Z" {...fill("#bdeaff")} strokeWidth={5} />
      <rect x={-220} y={-140} width={440} height={50} rx={14} {...fill("#5b5470")} />
      <Wheel x={-140} y={-56} r={52} t={p.t} />
      <Wheel x={140} y={-56} r={52} t={p.t} />
      <Eye x={112} y={-250} r={12} blink={p.blink} />
      <Eye x={156} y={-250} r={12} blink={p.blink} />
      <g transform="translate(136 -168)">
        <Mouth y={0} w={18} open={p.mouth} />
      </g>
    </g>
  );
};

export const Bulldozer: React.FC<Pose> = (p) => (
  <g>
    <Tracks w={280} t={p.t} />
    <path d="M -130 -80 L -130 -170 L 110 -170 L 110 -80 Z" {...fill("#ffc300")} />
    <path d="M -100 -170 L -100 -320 L 60 -320 L 80 -170 Z" {...fill("#ffc300")} />
    <path d="M -80 -300 L 44 -300 L 60 -200 L -80 -200 Z" {...fill("#bdeaff")} strokeWidth={5} />
    <path d="M 130 -130 L 160 -130" stroke={O} strokeWidth={14} />
    <path d={`M 160 -10 Q 210 -100 160 -${200 + Math.sin(p.t * 0.08) * 10} L 200 -${200 + Math.sin(p.t * 0.08) * 10} Q 250 -100 200 -10 Z`} {...fill("#5b5470")} />
    <StickArm x={-130} y={-140} angle={p.armL} side={-1} len={60} />
    <StickArm x={110} y={-150} angle={p.armR} side={1} len={50} />
    <Eye x={-40} y={-264} r={15} blink={p.blink} />
    <Eye x={16} y={-264} r={15} blink={p.blink} />
    <g transform="translate(-12 -222)">
      <Mouth y={0} w={18} open={p.mouth} />
    </g>
    <Cheeks y={-226} dx={56} r={10} />
  </g>
);

export const Mixer: React.FC<Pose> = (p) => (
  <g>
    <Arms p={p} x={210} y={-150} len={66} />
    <rect x={-220} y={-140} width={440} height={50} rx={14} {...fill("#5b5470")} />
    <g transform="translate(-60 -230) rotate(-12)">
      <ellipse rx={160} ry={100} {...fill("#2fa8ff")} />
      {[0, 1, 2].map((i) => {
        const x = ((p.t * 4 + i * 110) % 330) - 165;
        return <path key={i} d={`M ${x} -96 Q ${x + 40} 0 ${x} 96`} stroke="#ffd60a" strokeWidth={22} fill="none" opacity={Math.abs(x) < 140 ? 1 : 0} />;
      })}
      <ellipse rx={160} ry={100} fill="none" stroke={O} strokeWidth={SW} />
    </g>
    <path d="M 110 -110 L 110 -300 L 190 -300 L 220 -200 L 220 -110 Z" {...fill("#e8262b")} />
    <path d="M 126 -280 L 180 -280 L 200 -210 L 126 -210 Z" {...fill("#bdeaff")} strokeWidth={5} />
    <Wheel x={-140} y={-56} r={50} t={p.t} />
    <Wheel x={150} y={-56} r={50} t={p.t} />
    <Eye x={142} y={-250} r={12} blink={p.blink} />
    <Eye x={182} y={-250} r={12} blink={p.blink} />
    <g transform="translate(164 -168)">
      <Mouth y={0} w={16} open={p.mouth} />
    </g>
  </g>
);

/* ---------- feelings ---------- */

type Mood = "happy" | "sad" | "angry" | "scared" | "silly" | "calm";

const makeFeeling = (color: string, mood: Mood): React.FC<Pose> => (p) => {
  const shake = mood === "scared" ? Math.sin(p.t * 1.4) * 4 : 0;
  const bounce = mood === "silly" ? Math.abs(Math.sin(p.t * 0.25)) * -16 : 0;
  return (
    <g transform={`translate(${shake} ${bounce})`}>
      <Legs dx={34} top={-60} shoe={color} />
      <Arms p={p} x={130} y={-170} />
      <circle cx={0} cy={-200} r={140} {...fill(color)} />
      <ellipse cx={-56} cy={-280} rx={26} ry={16} fill="#ffffff" opacity={0.5} transform="rotate(-30 -56 -280)" />
      {mood !== "angry" && mood !== "sad" ? <Cheeks y={-170} dx={84} r={18} /> : null}
      {mood === "silly" ? (
        <>
          <Eye x={-46} y={-230} r={20} blink={p.blink} />
          <path d="M 26 -232 Q 46 -250 66 -232" stroke={O} strokeWidth={7} fill="none" strokeLinecap="round" />
        </>
      ) : mood === "calm" ? (
        <>
          <path d="M -66 -228 Q -46 -212 -26 -228 M 26 -228 Q 46 -212 66 -228" stroke={O} strokeWidth={7} fill="none" strokeLinecap="round" />
        </>
      ) : (
        <>
          <Eye x={-46} y={-230} r={mood === "scared" ? 24 : 19} blink={p.blink} />
          <Eye x={46} y={-230} r={mood === "scared" ? 24 : 19} blink={p.blink} />
        </>
      )}
      {mood === "angry" ? <Brows y={-268} dx={46} tilt={-10} w={22} /> : null}
      {mood === "sad" ? <Brows y={-272} dx={46} tilt={9} w={20} /> : null}
      {mood === "scared" ? <Brows y={-282} dx={46} tilt={6} w={18} /> : null}
      {mood === "sad" ? (
        <>
          <path d={`M -30 ${-140 + p.mouth * 0} Q 0 ${-170 - p.mouth * 14} 30 -140`} stroke={O} strokeWidth={8} fill="none" strokeLinecap="round" />
          <path d={`M 64 -210 q 10 ${20 + (p.t % 40)} 0 ${36 + (p.t % 40)} q -10 -16 0 -${36 + (p.t % 40)}`} fill="#5ac8fa" stroke={O} strokeWidth={3} />
        </>
      ) : mood === "angry" ? (
        <rect x={-30} y={-160 - p.mouth * 6} width={60} height={14 + p.mouth * 18} rx={6} fill="#8b1e3f" stroke={O} strokeWidth={5} />
      ) : mood === "scared" ? (
        <ellipse cx={0} cy={-150} rx={18} ry={14 + p.mouth * 14} fill="#8b1e3f" stroke={O} strokeWidth={5} />
      ) : (
        <>
          <Mouth y={-160} w={30} open={Math.max(0.25, p.mouth)} />
          {mood === "silly" ? <ellipse cx={10} cy={-128} rx={16} ry={20} fill="#ff6f91" stroke={O} strokeWidth={4} /> : null}
        </>
      )}
      {mood === "angry" ? (
        <g opacity={0.8}>
          {[-1, 1].map((s) => (
            <path key={s} d={`M ${s * 110} -350 q ${s * 10} -20 ${s * 30} -10 M ${s * 120} -330 q ${s * 14} -10 ${s * 30} 4`} stroke="#ffffff" strokeWidth={8} fill="none" strokeLinecap="round" />
          ))}
        </g>
      ) : null}
    </g>
  );
};

export const FeelHappy = makeFeeling("#ffd60a", "happy");
export const FeelSad = makeFeeling("#5ac8fa", "sad");
export const FeelAngry = makeFeeling("#ff5a4a", "angry");
export const FeelScared = makeFeeling("#b18cff", "scared");
export const FeelSilly = makeFeeling("#7be06a", "silly");
export const FeelCalm = makeFeeling("#ffb3d1", "calm");

/* ---------- ice cream ---------- */

const makeCone = (scoop: string, drip: string, topping: "cherry" | "sprinkles" | "chips" | "none"): React.FC<Pose> => (p) => (
  <g>
    <Legs dx={28} top={-50} shoe="#c8783a" />
    <Arms p={p} x={90} y={-200} />
    <path d="M -90 -260 L 0 -40 L 90 -260 Z" {...fill("#f2b45c")} />
    {[-50, -10, 30].map((x) => (
      <path key={x} d={`M ${x} -260 L ${x + 50} -150 M ${x + 40} -260 L ${x - 10} -150`} stroke="#c8783a" strokeWidth={5} />
    ))}
    <path d="M -110 -260 Q -120 -330 -90 -380 Q -60 -460 0 -460 Q 60 -460 90 -380 Q 120 -330 110 -260 Q 90 -230 70 -256 Q 50 -220 30 -256 Q 0 -226 -30 -256 Q -50 -220 -70 -256 Q -90 -230 -110 -260 Z" {...fill(scoop)} />
    <path d={`M 60 -256 q 8 ${24 + Math.sin(p.t * 0.05) * 6} 0 ${34 + Math.sin(p.t * 0.05) * 6} q -8 -10 0 -${34 + Math.sin(p.t * 0.05) * 6}`} fill={drip} stroke={O} strokeWidth={3} />
    {topping === "cherry" ? (
      <g>
        <path d="M 0 -480 Q 10 -510 30 -520" stroke="#3ec43e" strokeWidth={6} fill="none" />
        <circle cx={0} cy={-470} r={22} {...fill("#e8262b")} strokeWidth={5} />
      </g>
    ) : null}
    {topping === "sprinkles"
      ? [[-60, -380], [-30, -420], [10, -440], [50, -400], [70, -340], [-70, -310], [20, -300], [-20, -360]].map(([x, y], i) => (
          <rect key={i} x={x} y={y} width={22} height={8} rx={4} fill={["#ff3b3b", "#2fa8ff", "#ffd60a", "#3ec43e", "#ffffff"][i % 5]} transform={`rotate(${i * 50} ${x} ${y})`} />
        ))
      : null}
    {topping === "chips"
      ? [[-60, -380], [-20, -420], [30, -430], [60, -370], [-60, -310], [40, -300]].map(([x, y], i) => <path key={i} d={`M ${x} ${y} l 8 -14 l 8 14 Z`} fill="#5a3216" />)
      : null}
    <Face p={p} y={-370} dx={34} r={15} mouthY={-318} w={18} />
  </g>
);

export const ConeStrawberry = makeCone("#ffb3d1", "#ff7ab8", "cherry");
export const ConeChocolate = makeCone("#a0682c", "#7a4a1c", "sprinkles");
export const ConeVanilla = makeCone("#fff6dc", "#ffe8a3", "sprinkles");
export const ConeMint = makeCone("#a8f0c8", "#7be0a8", "chips");
export const ConeBlueberry = makeCone("#9fc3ff", "#6f9cf0", "none");
export const ConeLemon = makeCone("#fff27a", "#ffd60a", "cherry");

/* ---------- winter clothes ---------- */

export const Hat: React.FC<Pose> = (p) => (
  <g>
    <Legs dx={40} top={-40} shoe="#2fa8ff" />
    <Arms p={p} x={140} y={-150} />
    <path d="M -140 -100 C -150 -300 150 -300 140 -100 Z" {...fill("#ff3b3b")} />
    {[-90, -30, 30, 90].map((x) => (
      <path key={x} d={`M ${x} -110 L ${x * 0.8} -250`} stroke="#d42228" strokeWidth={10} />
    ))}
    <rect x={-150} y={-120} width={300} height={80} rx={30} {...fill("#ffffff")} />
    <Puff color="#ffffff" circles={[[0, -300, 40], [-26, -290, 28], [26, -290, 28]]} />
    <Face p={p} y={-200} dx={44} r={15} mouthY={-150} w={18} cheeks />
  </g>
);

export const Mitten: React.FC<Pose> = (p) => (
  <g>
    <Legs dx={34} top={-40} shoe="#8e5bff" />
    <StickArm x={-110} y={-180} angle={p.armL} side={-1} />
    <g transform={`rotate(${p.armR * 0.15} 90 -260)`}>
      <path d="M 70 -170 C 150 -200 160 -280 120 -300 C 90 -310 80 -260 80 -240 Z" {...fill("#2fa8ff")} />
    </g>
    <path d="M -100 -100 L -110 -300 C -110 -400 100 -400 100 -300 L 100 -100 Z" {...fill("#2fa8ff")} />
    <rect x={-120} y={-120} width={240} height={80} rx={20} {...fill("#ffffff")} />
    {[-80, -40, 0, 40, 80].map((x) => (
      <path key={x} d={`M ${x} -110 L ${x} -50`} stroke="#d9d2e9" strokeWidth={8} />
    ))}
    <path d="M -80 -320 l 20 20 l 20 -20 l 20 20 l 20 -20 l 20 20 l 20 -20 l 20 20" stroke="#ffffff" strokeWidth={8} fill="none" />
    <Face p={p} y={-240} dx={40} r={15} mouthY={-180} w={18} />
  </g>
);

export const Boot: React.FC<Pose> = (p) => (
  <g>
    <Arms p={p} x={100} y={-260} />
    <path d="M -90 -380 L -90 -110 L -100 -40 L 170 -40 Q 180 -120 90 -140 L 90 -380 Z" {...fill("#ffc300")} />
    <rect x={-110} y={-50} width={300} height={40} rx={16} {...fill("#5b5470")} />
    <rect x={-110} y={-420} width={220} height={60} rx={24} {...fill("#ffffff")} />
    <Puff color="#ffffff" circles={[[-80, -400, 30], [-30, -410, 32], [30, -410, 32], [80, -400, 30]]} />
    <Face p={p} y={-270} dx={36} r={15} mouthY={-214} w={18} />
  </g>
);

export const Coat: React.FC<Pose> = (p) => (
  <g>
    <Legs dx={40} top={-40} shoe="#3a2a4f" />
    <FurArm x={-140} y={-310} angle={p.armL} color="#ff4f9a" len={120} w={56} tip="#ffffff" />
    <FurArm x={140} y={-310} angle={p.armR} color="#ff4f9a" len={120} w={56} tip="#ffffff" />
    <path d="M -140 -40 L -150 -320 Q -100 -380 -40 -380 L 40 -380 Q 100 -380 150 -320 L 140 -40 Z" {...fill("#ff4f9a")} />
    {[-110, -180, -250].map((y) => (
      <path key={y} d={`M -146 ${y} Q 0 ${y + 20} 146 ${y}`} stroke="#e03a85" strokeWidth={8} fill="none" />
    ))}
    <path d="M 0 -380 L 0 -40" stroke={O} strokeWidth={6} />
    <path d="M -80 -400 Q 0 -360 80 -400 L 60 -440 Q 0 -410 -60 -440 Z" {...fill("#ffffff")} />
    <Face p={p} y={-300} dx={50} r={15} mouthY={-246} w={18} />
  </g>
);

/* ---------- monsters ---------- */

const makeMonster = (body: string, eyes: 1 | 2 | 3, horns: boolean, fuzzy: boolean): React.FC<Pose> => (p) => {
  const ex = eyes === 1 ? [0] : eyes === 2 ? [-40, 40] : [-56, 0, 56];
  return (
    <g>
      <Legs dx={44} top={-50} shoe={body} legW={20} />
      <FurArm x={-110} y={-200} angle={p.armL} color={body} len={90} w={30} />
      <FurArm x={110} y={-200} angle={p.armR} color={body} len={90} w={30} />
      {horns
        ? [-1, 1].map((s) => <path key={s} d={`M ${s * 50} -330 Q ${s * 80} -400 ${s * 110} -410 Q ${s * 90} -370 ${s * 90} -320 Z`} {...fill("#fff1dc")} />)
        : null}
      {fuzzy ? (
        <Puff
          color={body}
          circles={Array.from({ length: 14 }).map((_, i) => {
            const a = (i / 14) * Math.PI * 2;
            return [Math.cos(a) * 110, -200 + Math.sin(a) * 140, 40] as [number, number, number];
          })}
        />
      ) : null}
      <ellipse cx={0} cy={-200} rx={130} ry={160} {...fill(body)} />
      <ellipse cx={0} cy={-150} rx={80} ry={90} fill="#ffffff" opacity={0.25} />
      {ex.map((x) => (
        <Eye key={x} x={x} y={-260} r={eyes === 1 ? 34 : 20} blink={p.blink} />
      ))}
      <g transform="translate(0 -170)">
        <path d={`M -54 0 Q 0 10 54 0 Q 0 ${16 + 60 * p.mouth} -54 0 Z`} fill="#8b1e3f" stroke={O} strokeWidth={6} strokeLinejoin="round" />
        <path d="M -30 2 L -22 16 L -14 4 M 14 4 L 22 16 L 30 2" fill="#ffffff" stroke={O} strokeWidth={3} />
      </g>
      <Cheeks y={-180} dx={86} r={16} />
    </g>
  );
};

export const MonsterPurple = makeMonster("#9b6bff", 1, true, false);
export const MonsterGreen = makeMonster("#5ad14a", 3, false, true);
export const MonsterBlue = makeMonster("#3fa9ff", 2, true, true);
export const MonsterOrange = makeMonster("#ff9a3c", 2, false, false);
export const MonsterPink = makeMonster("#ff6fb5", 3, true, false);

/* ---------- misc ---------- */

export const Star2: React.FC<Pose> = (p) => (
  <g>
    <Legs dx={34} top={-70} shoe="#ff8a1f" />
    <Arms p={p} x={130} y={-200} />
    <path d={starPath(0, -220, 170, 80, 5)} {...fill("#ffd60a")} />
    <Face p={p} y={-230} dx={34} r={15} mouthY={-180} w={18} />
  </g>
);
