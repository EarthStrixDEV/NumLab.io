'use client';

import React, { useEffect, useRef, useMemo } from 'react';

// ─── Types ───────────────────────────────────────────────────────────────────

export interface TrajectoryProps {
  initialSpeed: number;   // m/s
  angleDeg: number;       // 0-90
  gravity?: number;       // m/s² (default 9.81)
  dragCoeff?: number;     // 0 = no drag
  width?: number;
  height?: number;
  playing?: boolean;
  onTick?: (t: number, x: number, y: number, vx: number, vy: number) => void;
  showVelocityArrows?: boolean;
}

interface TrajectoryPoint {
  t: number;
  x: number;
  y: number;
  vx: number;
  vy: number;
}

// ─── Pure physics helpers ─────────────────────────────────────────────────────

function computeTrajectoryPoints(
  v0: number,
  angleDeg: number,
  g: number,
  drag: number,
  steps = 240
): TrajectoryPoint[] {
  const angle = (angleDeg * Math.PI) / 180;
  const vx0 = v0 * Math.cos(angle);
  const vy0 = v0 * Math.sin(angle);

  if (drag === 0) {
    // Analytic solution
    const tFlight = vy0 > 0 ? (2 * vy0) / g : 0.001;
    const pts: TrajectoryPoint[] = [];
    for (let i = 0; i <= steps; i++) {
      const t = (i / steps) * tFlight;
      const x = vx0 * t;
      const y = vy0 * t - 0.5 * g * t * t;
      const vx = vx0;
      const vy = vy0 - g * t;
      pts.push({ t, x, y: Math.max(0, y), vx, vy });
    }
    return pts;
  }

  // Numerical (Euler) with drag
  const dt = 0.016;
  let x = 0, y = 0, vx = vx0, vy = vy0, t = 0;
  const pts: TrajectoryPoint[] = [{ t, x, y, vx, vy }];
  let maxIter = 5000;
  while (y >= 0 && maxIter-- > 0) {
    const speed = Math.sqrt(vx * vx + vy * vy);
    const ax = -drag * speed * vx;
    const ay = -g - drag * speed * vy;
    vx += ax * dt;
    vy += ay * dt;
    x += vx * dt;
    y += vy * dt;
    t += dt;
    if (y < 0) { y = 0; }
    pts.push({ t, x, y, vx, vy });
    if (y === 0 && t > 0.1) break;
  }
  return pts;
}

// ─── Component ───────────────────────────────────────────────────────────────

export default function Trajectory({
  initialSpeed,
  angleDeg,
  gravity = 9.81,
  dragCoeff = 0,
  width = 560,
  height = 300,
  playing = false,
  onTick,
  showVelocityArrows = true,
}: TrajectoryProps) {
  const PAD = { left: 32, right: 16, top: 16, bottom: 32 };
  const innerW = width - PAD.left - PAD.right;
  const innerH = height - PAD.top - PAD.bottom;

  const animRef = useRef<number | null>(null);
  const timeRef = useRef(0);
  const startRef = useRef<number | null>(null);
  const playingRef = useRef(playing);
  playingRef.current = playing;

  const points = useMemo(
    () => computeTrajectoryPoints(initialSpeed, angleDeg, gravity, dragCoeff),
    [initialSpeed, angleDeg, gravity, dragCoeff]
  );

  const maxX = points.at(-1)?.x ?? 1;
  const maxY = Math.max(...points.map((p) => p.y), 1);

  const toSvgX = (x: number) => PAD.left + (x / maxX) * innerW;
  const toSvgY = (y: number) => PAD.top + (1 - y / maxY) * innerH;

  const pathD = points
    .map((p, i) => `${i === 0 ? 'M' : 'L'}${toSvgX(p.x).toFixed(1)},${toSvgY(p.y).toFixed(1)}`)
    .join(' ');

  const groundY = toSvgY(0);
  const totalFlightTime = points.at(-1)?.t ?? 0;
  const peakPoint = points.reduce((acc, p) => (p.y > acc.y ? p : acc), points[0]);
  const peakX = toSvgX(peakPoint.x);
  const peakY = toSvgY(peakPoint.y);
  const rangeX = toSvgX(maxX);

  // Current ball position ref (for animation)
  const ballRef = useRef<SVGCircleElement | null>(null);
  const vxArrowRef = useRef<SVGLineElement | null>(null);
  const vyArrowRef = useRef<SVGLineElement | null>(null);
  const vxArrowHeadRef = useRef<SVGPolygonElement | null>(null);
  const vyArrowHeadRef = useRef<SVGPolygonElement | null>(null);

  useEffect(() => {
    if (!playing) {
      if (animRef.current) cancelAnimationFrame(animRef.current);
      startRef.current = null;
      timeRef.current = 0;
      // Reset to start position
      const ball = ballRef.current;
      if (ball) {
        ball.setAttribute('cx', String(toSvgX(0)));
        ball.setAttribute('cy', String(toSvgY(0)));
        ball.style.opacity = '1';
      }
      return;
    }

    function step(ts: number) {
      if (!playingRef.current) return;
      if (startRef.current === null) startRef.current = ts;
      const elapsed = (ts - startRef.current) / 1000; // seconds

      const fraction = Math.min(elapsed / Math.max(totalFlightTime, 0.01), 1);
      const idx = Math.floor(fraction * (points.length - 1));
      const pt = points[Math.min(idx, points.length - 1)];

      const ball = ballRef.current;
      if (ball) {
        ball.setAttribute('cx', String(toSvgX(pt.x)));
        ball.setAttribute('cy', String(toSvgY(pt.y)));
      }

      if (showVelocityArrows) {
        const ARROW_SCALE = 4;
        const bx = toSvgX(pt.x);
        const by = toSvgY(pt.y);
        const vxLine = vxArrowRef.current;
        const vyLine = vyArrowRef.current;
        if (vxLine) {
          vxLine.setAttribute('x1', String(bx));
          vxLine.setAttribute('y1', String(by));
          vxLine.setAttribute('x2', String(bx + pt.vx * ARROW_SCALE));
          vxLine.setAttribute('y2', String(by));
        }
        if (vyLine) {
          vyLine.setAttribute('x1', String(bx));
          vyLine.setAttribute('y1', String(by));
          vyLine.setAttribute('x2', String(bx));
          vyLine.setAttribute('y2', String(by - pt.vy * ARROW_SCALE));
        }
      }

      onTick?.(pt.t, pt.x, pt.y, pt.vx, pt.vy);

      if (fraction < 1) {
        animRef.current = requestAnimationFrame(step);
      } else {
        startRef.current = null;
      }
    }

    animRef.current = requestAnimationFrame(step);
    return () => {
      if (animRef.current) cancelAnimationFrame(animRef.current);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [playing, points]);

  return (
    <svg
      width={width}
      height={height}
      role="img"
      aria-label={`Projectile trajectory. Speed ${initialSpeed} m/s, angle ${angleDeg}°. Max height ${peakPoint.y.toFixed(1)} m, range ${maxX.toFixed(1)} m`}
      className="trajectory-svg"
    >
      {/* ── Ground ─── */}
      <line
        x1={PAD.left}
        x2={PAD.left + innerW}
        y1={groundY}
        y2={groundY}
        className="trajectory-ground"
      />

      {/* ── Trajectory path ─── */}
      <path d={pathD} className="trajectory-path" />

      {/* ── Peak annotation ─── */}
      {peakPoint.y > 0.1 && (
        <g>
          <line
            x1={peakX}
            x2={peakX}
            y1={peakY - 8}
            y2={groundY}
            className="trajectory-annotation-line"
          />
          <text x={peakX + 4} y={peakY - 2} className="trajectory-annotation-text">
            h = {peakPoint.y.toFixed(1)} m
          </text>
        </g>
      )}

      {/* ── Range annotation ─── */}
      <text
        x={rangeX}
        y={groundY + 16}
        className="trajectory-annotation-text"
        textAnchor="end"
      >
        R = {maxX.toFixed(1)} m
      </text>

      {/* ── Ball (animated via ref) ─── */}
      <circle
        ref={ballRef}
        cx={toSvgX(0)}
        cy={toSvgY(0)}
        r={6}
        className="trajectory-ball"
      />

      {/* ── Velocity arrows (animated via ref) ─── */}
      {showVelocityArrows && (
        <>
          <defs>
            <marker id="vx-arrow" markerWidth={6} markerHeight={6} refX={3} refY={3} orient="auto">
              <path d="M 0 0 L 6 3 L 0 6 Z" fill="var(--sky)" />
            </marker>
            <marker id="vy-arrow" markerWidth={6} markerHeight={6} refX={3} refY={3} orient="auto">
              <path d="M 0 0 L 6 3 L 0 6 Z" fill="var(--peach)" />
            </marker>
          </defs>
          <line
            ref={vxArrowRef}
            x1={toSvgX(0)} y1={toSvgY(0)}
            x2={toSvgX(0)} y2={toSvgY(0)}
            className="trajectory-vx-arrow"
            markerEnd="url(#vx-arrow)"
          />
          <line
            ref={vyArrowRef}
            x1={toSvgX(0)} y1={toSvgY(0)}
            x2={toSvgX(0)} y2={toSvgY(0)}
            className="trajectory-vy-arrow"
            markerEnd="url(#vy-arrow)"
          />
        </>
      )}

      {/* ── Axis labels ─── */}
      <text
        x={PAD.left + innerW}
        y={groundY + 28}
        className="trajectory-axis-label"
        textAnchor="end"
      >
        x (m)
      </text>
    </svg>
  );
}
