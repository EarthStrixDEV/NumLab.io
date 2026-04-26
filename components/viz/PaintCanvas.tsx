'use client';

import { useCallback, useEffect, useRef } from 'react';

// ─── Types ────────────────────────────────────────────────────────────────────

export interface PaintPoint {
  x: number;
  y: number;
  cls: 0 | 1;
}

export interface PaintCanvasProps {
  width?: number;
  height?: number;
  gridSize?: number;
  currentClass: 0 | 1;
  data: PaintPoint[];
  /** Decision boundary grid: array of {x,y,score} where score 0..1 (class-1 prob) */
  boundary?: { score: number }[][];
  onPaint: (x: number, y: number, cls: 0 | 1) => void;
  ariaLabel?: string;
}

const CLASS_COLORS: Record<0 | 1, string> = {
  0: 'var(--sky)',
  1: 'var(--peach)',
};

// ─── Component ───────────────────────────────────────────────────────────────

export default function PaintCanvas({
  width = 320,
  height = 320,
  gridSize = 20,
  currentClass,
  data,
  boundary,
  onPaint,
  ariaLabel = 'Paint canvas — click or drag to add data points',
}: PaintCanvasProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const isPainting = useRef(false);

  const draw = useCallback(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    ctx.clearRect(0, 0, width, height);

    // Background
    ctx.fillStyle = getComputedStyle(document.documentElement)
      .getPropertyValue('--bg').trim() || '#fafaf7';
    ctx.fillRect(0, 0, width, height);

    // Decision boundary background (if provided)
    if (boundary && boundary.length > 0) {
      const cols = boundary[0].length;
      const rows = boundary.length;
      const cellW = width / cols;
      const cellH = height / rows;
      for (let r = 0; r < rows; r++) {
        for (let c = 0; c < cols; c++) {
          const score = boundary[r][c].score;
          // sky-bg for class-0 region, peach-bg for class-1
          // interpolate between two bg colors
          if (score < 0.5) {
            ctx.fillStyle = `rgba(126, 182, 217, ${(0.5 - score) * 0.5})`;
          } else {
            ctx.fillStyle = `rgba(232, 168, 136, ${(score - 0.5) * 0.5})`;
          }
          ctx.fillRect(c * cellW, r * cellH, cellW + 1, cellH + 1);
        }
      }
    }

    // Grid lines (subtle)
    ctx.strokeStyle = 'rgba(28,28,26,0.05)';
    ctx.lineWidth = 1;
    for (let x = 0; x <= width; x += gridSize) {
      ctx.beginPath();
      ctx.moveTo(x, 0);
      ctx.lineTo(x, height);
      ctx.stroke();
    }
    for (let y = 0; y <= height; y += gridSize) {
      ctx.beginPath();
      ctx.moveTo(0, y);
      ctx.lineTo(width, y);
      ctx.stroke();
    }

    // Data points
    for (const pt of data) {
      const px = pt.x * width;
      const py = pt.y * height;
      const color = pt.cls === 0
        ? getComputedStyle(document.documentElement).getPropertyValue('--sky').trim() || '#7eb6d9'
        : getComputedStyle(document.documentElement).getPropertyValue('--peach').trim() || '#e8a888';
      ctx.beginPath();
      ctx.arc(px, py, 5, 0, Math.PI * 2);
      ctx.fillStyle = color;
      ctx.fill();
      ctx.strokeStyle = 'rgba(255,255,255,0.8)';
      ctx.lineWidth = 1.5;
      ctx.stroke();
    }
  }, [width, height, gridSize, data, boundary]);

  useEffect(() => {
    draw();
  }, [draw]);

  function getCanvasPos(e: React.MouseEvent | React.TouchEvent): { nx: number; ny: number } | null {
    const canvas = canvasRef.current;
    if (!canvas) return null;
    const rect = canvas.getBoundingClientRect();
    let cx: number, cy: number;
    if ('touches' in e) {
      if (!e.touches[0]) return null;
      cx = e.touches[0].clientX;
      cy = e.touches[0].clientY;
    } else {
      cx = (e as React.MouseEvent).clientX;
      cy = (e as React.MouseEvent).clientY;
    }
    const scaleX = width / rect.width;
    const scaleY = height / rect.height;
    const nx = Math.max(0, Math.min(1, ((cx - rect.left) * scaleX) / width));
    const ny = Math.max(0, Math.min(1, ((cy - rect.top) * scaleY) / height));
    return { nx, ny };
  }

  function handlePointerDown(e: React.MouseEvent) {
    isPainting.current = true;
    const pos = getCanvasPos(e);
    if (pos) onPaint(pos.nx, pos.ny, currentClass);
  }

  function handlePointerMove(e: React.MouseEvent) {
    if (!isPainting.current) return;
    const pos = getCanvasPos(e);
    if (pos) onPaint(pos.nx, pos.ny, currentClass);
  }

  function handlePointerUp() {
    isPainting.current = false;
  }

  return (
    <canvas
      ref={canvasRef}
      width={width}
      height={height}
      className="paint-canvas"
      aria-label={ariaLabel}
      role="img"
      style={{ cursor: 'crosshair', width: '100%', maxWidth: width, display: 'block' }}
      onMouseDown={handlePointerDown}
      onMouseMove={handlePointerMove}
      onMouseUp={handlePointerUp}
      onMouseLeave={handlePointerUp}
    />
  );
}
