import type { CSSProperties } from 'react';
import { LENS_ON_DARK as COLORS } from './utils';

const SIZE = 560;
const C = SIZE / 2;
const VENN_R = 124;
const OFFSET = 70; // distance of each circle centre from the core
const ANGLES = [-90, 30, 150]; // legal (top), financial (bottom right), tax (bottom left)
const RING_R = 233;
const RING_TEXT = 'ZHUOJIAN · DALIAN · LEGAL × FINANCE × TAX · 38°55′N 121°37′E · ';
const TICKS = Array.from({ length: 72 }, (_, i) => i * 5);

const toRad = (deg: number) => (deg * Math.PI) / 180;
const round = (n: number) => Math.round(n * 100) / 100;
const polar = (deg: number, r: number) => ({
  x: round(C + r * Math.cos(toRad(deg))),
  y: round(C + r * Math.sin(toRad(deg))),
});

interface Props {
  pillars: string[];
  pillarsAlt: string[];
  center: string;
  centerAlt: string;
  label: string;
}

/**
 * Hero visual: three disciplines drift in, overlap, and keep "breathing"
 * around a shared core, inside a slowly turning dial. Pure SVG + CSS.
 */
export default function IntegrationDiagram({
  pillars,
  pillarsAlt,
  center,
  centerAlt,
  label,
}: Props) {
  return (
    <svg
      viewBox={`0 0 ${SIZE} ${SIZE}`}
      role="img"
      aria-label={label}
      className="h-auto w-full select-none overflow-visible"
    >
      <defs>
        {COLORS.map((color, i) => (
          <radialGradient key={color} id={`zj-venn-${i}`}>
            <stop offset="0%" stopColor={color} stopOpacity="0.42" />
            <stop offset="65%" stopColor={color} stopOpacity="0.14" />
            <stop offset="100%" stopColor={color} stopOpacity="0.05" />
          </radialGradient>
        ))}
        <radialGradient id="zj-core-glow">
          <stop offset="0%" stopColor="#dfeef6" stopOpacity="0.9" />
          <stop offset="100%" stopColor="#dfeef6" stopOpacity="0" />
        </radialGradient>
        <path
          id="zj-ring-path"
          d={`M ${C - RING_R} ${C} a ${RING_R} ${RING_R} 0 1 1 ${RING_R * 2} 0 a ${RING_R} ${RING_R} 0 1 1 ${-RING_R * 2} 0`}
        />
      </defs>

      {/* Dial: tick marks and a ring of coordinates */}
      <g className="svg-rotate" style={{ '--dur': '200s' } as CSSProperties}>
        <circle cx={C} cy={C} r={258} fill="none" stroke="rgb(255 255 255 / 0.08)" />
        {TICKS.map(angle => {
          const major = angle % 30 === 0;
          const from = polar(angle, major ? 245 : 251);
          const to = polar(angle, 258);
          return (
            <line
              key={angle}
              x1={from.x}
              y1={from.y}
              x2={to.x}
              y2={to.y}
              stroke={major ? 'rgb(175 206 221 / 0.6)' : 'rgb(255 255 255 / 0.16)'}
              strokeWidth={major ? 1.5 : 1}
            />
          );
        })}
        <text className="font-mono" fontSize="10" letterSpacing="3" fill="rgb(175 206 221 / 0.5)">
          <textPath
            href="#zj-ring-path"
            textLength={Math.floor(2 * Math.PI * RING_R) - 10}
            lengthAdjust="spacing"
          >
            {RING_TEXT.repeat(2)}
          </textPath>
        </text>
      </g>

      {/* Orbit: three nodes streaming into the core */}
      <g
        className="svg-rotate"
        style={{ '--dur': '70s', animationDirection: 'reverse' } as CSSProperties}
      >
        <circle
          cx={C}
          cy={C}
          r={204}
          fill="none"
          stroke="rgb(175 206 221 / 0.2)"
          strokeDasharray="2 7"
        />
        {ANGLES.map((angle, i) => {
          const node = polar(angle + 60, 204);
          return (
            <g key={angle}>
              <line
                x1={C}
                y1={C}
                x2={node.x}
                y2={node.y}
                stroke={COLORS[i]}
                strokeOpacity="0.4"
                strokeDasharray="3 11"
                className="svg-flow"
              />
              <circle cx={node.x} cy={node.y} r="11" fill={COLORS[i]} fillOpacity="0.14" />
              <circle cx={node.x} cy={node.y} r="3.5" fill={COLORS[i]} />
            </g>
          );
        })}
      </g>

      {/* The three disciplines */}
      {ANGLES.map((angle, i) => {
        const circle = polar(angle, OFFSET);
        const text = polar(angle, OFFSET + 64);
        const dx = Math.cos(toRad(angle));
        const dy = Math.sin(toRad(angle));
        const motion = {
          '--ax': `${round(dx * 90)}px`,
          '--ay': `${round(dy * 90)}px`,
          '--dx': `${round(-dx * 9)}px`,
          '--dy': `${round(-dy * 9)}px`,
          '--bd': `${2.2 + i * 1.3}s`,
        } as CSSProperties;
        return (
          <g key={angle} className="venn" style={motion}>
            <circle
              cx={circle.x}
              cy={circle.y}
              r={VENN_R}
              fill={`url(#zj-venn-${i})`}
              stroke={COLORS[i]}
              strokeOpacity="0.5"
              style={{ mixBlendMode: 'screen' }}
            />
            <text
              x={text.x}
              y={text.y + 4}
              textAnchor="middle"
              className="heading"
              fontSize={pillars[i].length > 4 ? 24 : 28}
              fill="#ffffff"
            >
              {pillars[i]}
            </text>
            <text
              x={text.x}
              y={text.y + 24}
              textAnchor="middle"
              className="font-mono"
              fontSize="9"
              letterSpacing="2.6"
              fill="rgb(205 228 239 / 0.65)"
            >
              {pillarsAlt[i]}
            </text>
          </g>
        );
      })}

      {/* Core: where the three meet */}
      <g className="svg-pop">
        <circle cx={C} cy={C} r="78" fill="url(#zj-core-glow)" opacity="0.3" />
        <circle
          cx={C}
          cy={C}
          r="41"
          fill="none"
          stroke="#dfeef6"
          strokeOpacity="0.8"
          className="svg-halo"
        />
        <circle cx={C} cy={C} r="41" fill="#f2f8fb" />
        <text
          x={C}
          y={C + 3}
          textAnchor="middle"
          className="heading"
          fontSize={center.length > 4 ? 16 : 20}
          fill="#153154"
        >
          {center}
        </text>
        <text
          x={C}
          y={C + 19}
          textAnchor="middle"
          className="font-mono"
          fontSize="7"
          letterSpacing="1.6"
          fill="#446d8d"
        >
          {centerAlt}
        </text>
      </g>
    </svg>
  );
}
