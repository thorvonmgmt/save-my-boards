import React from "react";
import { type Branch } from "../data/chapters";

interface ChapterVisualProps {
  id: number;
  branch: Branch;
  marks: number;
  unit: string;
}

const BRANCH_PALETTES: Record<Branch, { bg: string; accent: string; soft: string }> = {
  Physical: {
    bg: "from-[#0B2B17] via-[#124224] to-[#1A5831]",
    accent: "#B8EB14",
    soft: "rgba(184, 235, 20, 0.16)",
  },
  Inorganic: {
    bg: "from-[#0D2E22] via-[#144735] to-[#1D6149]",
    accent: "#B8EB14",
    soft: "rgba(184, 235, 20, 0.16)",
  },
  Organic: {
    bg: "from-[#092414] via-[#133C22] to-[#205934]",
    accent: "#B8EB14",
    soft: "rgba(184, 235, 20, 0.16)",
  },
};

export const ChapterVisual: React.FC<ChapterVisualProps> = ({ id, branch, marks, unit }) => {
  const palette = BRANCH_PALETTES[branch];

  return (
    <div
      className={`relative h-44 w-full overflow-hidden rounded-2xl bg-gradient-to-br ${palette.bg} p-4 flex flex-col justify-between`}
    >
      {/* Subtle scientific grid */}
      <svg
        className="absolute inset-0 h-full w-full opacity-20"
        xmlns="http://www.w3.org/2000/svg"
      >
        <defs>
          <pattern id={`grid-${id}`} width="24" height="24" patternUnits="userSpaceOnUse">
            <path d="M 24 0 L 0 0 0 24" fill="none" stroke="#B8EB14" strokeWidth="0.5" />
          </pattern>
        </defs>
        <rect width="100%" height="100%" fill={`url(#grid-${id})`} />
      </svg>

      {/* Decorative chemical motif */}
      <svg
        viewBox="0 0 200 120"
        className="absolute -right-4 -bottom-3 h-36 w-48 opacity-30 pointer-events-none"
        fill="none"
      >
        {branch === "Organic" ? (
          <>
            <polygon
              points="100,18 128,34 128,66 100,82 72,66 72,34"
              stroke={palette.accent}
              strokeWidth="2.5"
            />
            <circle cx="100" cy="50" r="16" stroke={palette.accent} strokeWidth="2" strokeDasharray="4 3" />
            <line x1="128" y1="34" x2="156" y2="20" stroke={palette.accent} strokeWidth="2.5" />
            <line x1="72" y1="66" x2="46" y2="82" stroke={palette.accent} strokeWidth="2.5" />
            <circle cx="156" cy="20" r="5" fill={palette.accent} />
            <circle cx="46" cy="82" r="5" fill={palette.accent} />
          </>
        ) : branch === "Physical" ? (
          <>
            <path
              d="M20 90 Q 60 20, 100 60 T 180 30"
              stroke={palette.accent}
              strokeWidth="2.5"
              fill="none"
            />
            <circle cx="60" cy="45" r="5" fill={palette.accent} />
            <circle cx="100" cy="60" r="5" fill={palette.accent} />
            <circle cx="145" cy="44" r="5" fill={palette.accent} />
            <line x1="20" y1="95" x2="180" y2="95" stroke={palette.accent} strokeWidth="1.5" strokeDasharray="3 3" />
          </>
        ) : (
          <>
            <circle cx="105" cy="58" r="14" stroke={palette.accent} strokeWidth="2.5" />
            <circle cx="105" cy="58" r="34" stroke={palette.accent} strokeWidth="1.5" strokeDasharray="4 4" />
            <circle cx="105" cy="24" r="5" fill={palette.accent} />
            <circle cx="139" cy="58" r="5" fill={palette.accent} />
            <circle cx="105" cy="92" r="5" fill={palette.accent} />
            <circle cx="71" cy="58" r="5" fill={palette.accent} />
          </>
        )}
      </svg>

      {/* Top badges */}
      <div className="relative z-10 flex items-center justify-between">
        <span className="inline-flex items-center rounded-full bg-white/10 px-3 py-1 text-[11px] font-semibold uppercase tracking-wider text-white backdrop-blur-sm border border-white/15">
          {unit}
        </span>
        <span className="inline-flex items-center rounded-full bg-[#B8EB14] px-3 py-1 text-xs font-bold text-[#0B2B17]">
          {marks} Marks
        </span>
      </div>

      {/* Large Chapter Index */}
      <div className="relative z-10 flex items-end justify-between">
        <span className="font-display text-5xl font-extrabold leading-none text-white/90">
          {id.toString().padStart(2, "0")}
        </span>
      </div>
    </div>
  );
};
