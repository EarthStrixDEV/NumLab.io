'use client';

import React, { useState, useCallback } from 'react';
import type { RenderContext } from '@numlab/playground';

// ─── Types ───────────────────────────────────────────────────────────────────

type GateType = 'AND' | 'OR' | 'NOT' | 'NAND' | 'NOR' | 'XOR';

type Wire = {
  id: string;
  fromGate: string;
  toGate: string;
  toPort: number;
};

type Gate = {
  id: string;
  type: GateType;
  x: number;
  y: number;
};

type LogicState = {
  inputA: boolean;
  inputB: boolean;
  inputC: boolean;
  inputD: boolean;
  numInputs: 2 | 3 | 4;
  gates: Gate[];
  wires: Wire[];
};

type LogicResult = {
  output: boolean;
  gateOutputs: Record<string, boolean>;
  truthTable: { inputs: boolean[]; output: boolean }[];
};

// ─── Palette gates ────────────────────────────────────────────────────────────

const GATE_PALETTE: GateType[] = ['AND', 'OR', 'NOT', 'NAND', 'NOR', 'XOR'];

// ─── Preset circuits ──────────────────────────────────────────────────────────

type CircuitPreset = {
  label: string;
  gates: Gate[];
  wires: Wire[];
};

const PRESETS: CircuitPreset[] = [
  {
    label: 'Half Adder',
    gates: [
      { id: 'xor1', type: 'XOR', x: 2, y: 0 },
      { id: 'and1', type: 'AND', x: 2, y: 2 },
    ],
    wires: [
      { id: 'w1', fromGate: 'input-A', toGate: 'xor1', toPort: 0 },
      { id: 'w2', fromGate: 'input-B', toGate: 'xor1', toPort: 1 },
      { id: 'w3', fromGate: 'input-A', toGate: 'and1', toPort: 0 },
      { id: 'w4', fromGate: 'input-B', toGate: 'and1', toPort: 1 },
    ],
  },
  {
    label: 'AND-NOT',
    gates: [
      { id: 'and1', type: 'AND', x: 1, y: 1 },
      { id: 'not1', type: 'NOT', x: 3, y: 1 },
    ],
    wires: [
      { id: 'w1', fromGate: 'input-A', toGate: 'and1', toPort: 0 },
      { id: 'w2', fromGate: 'input-B', toGate: 'and1', toPort: 1 },
      { id: 'w3', fromGate: 'and1', toGate: 'not1', toPort: 0 },
      { id: 'w4', fromGate: 'not1', toGate: 'output', toPort: 0 },
    ],
  },
  {
    label: 'XOR from NAND',
    gates: [
      { id: 'n1', type: 'NAND', x: 1, y: 1 },
      { id: 'n2', type: 'NAND', x: 2, y: 0 },
      { id: 'n3', type: 'NAND', x: 2, y: 2 },
      { id: 'n4', type: 'NAND', x: 3, y: 1 },
    ],
    wires: [
      { id: 'w1', fromGate: 'input-A', toGate: 'n1', toPort: 0 },
      { id: 'w2', fromGate: 'input-B', toGate: 'n1', toPort: 1 },
      { id: 'w3', fromGate: 'input-A', toGate: 'n2', toPort: 0 },
      { id: 'w4', fromGate: 'n1', toGate: 'n2', toPort: 1 },
      { id: 'w5', fromGate: 'n1', toGate: 'n3', toPort: 0 },
      { id: 'w6', fromGate: 'input-B', toGate: 'n3', toPort: 1 },
      { id: 'w7', fromGate: 'n2', toGate: 'n4', toPort: 0 },
      { id: 'w8', fromGate: 'n3', toGate: 'n4', toPort: 1 },
      { id: 'w9', fromGate: 'n4', toGate: 'output', toPort: 0 },
    ],
  },
];

// ─── Gate SVG shapes ─────────────────────────────────────────────────────────

function GateShape({ type, active }: { type: GateType; active: boolean }) {
  const color = active ? 'var(--sage)' : 'var(--text-tertiary)';
  const bg = active ? 'var(--sage-bg)' : 'var(--surface-2)';

  return (
    <svg width={56} height={36} viewBox="0 0 56 36" aria-label={type} className="gate-shape-svg">
      <rect x={2} y={2} width={52} height={32} rx={6} fill={bg} stroke={color} strokeWidth={1.5} />
      <text x={28} y={23} textAnchor="middle" fill={color} fontSize={11} fontFamily="var(--font-mono, monospace)" fontWeight={600}>
        {type}
      </text>
    </svg>
  );
}

// ─── Workbench grid ───────────────────────────────────────────────────────────

function LogicWorkbench({
  gates,
  wires,
  gateOutputs,
  inputValues,
  onAddGate,
  onRemoveGate,
  onAddWire,
  onRemoveWire,
}: {
  gates: Gate[];
  wires: Wire[];
  gateOutputs: Record<string, boolean>;
  inputValues: Record<string, boolean>;
  onAddGate: (type: GateType, x: number, y: number) => void;
  onRemoveGate: (id: string) => void;
  onAddWire: (from: string, to: string, port: number) => void;
  onRemoveWire: (id: string) => void;
}) {
  const COLS = 6;
  const ROWS = 4;
  const CELL_W = 80;
  const CELL_H = 60;
  const W = COLS * CELL_W + 80;
  const H = ROWS * CELL_H + 20;

  const [pendingFrom, setPendingFrom] = useState<string | null>(null);
  const [draggingGate, setDraggingGate] = useState<string | null>(null);

  // Input positions (left column)
  const inputIds = ['input-A', 'input-B', 'input-C', 'input-D'];
  const inputY = [H * 0.2, H * 0.4, H * 0.6, H * 0.8];

  function getNodePos(nodeId: string): { x: number; y: number } {
    if (nodeId.startsWith('input-')) {
      const idx = inputIds.indexOf(nodeId);
      return { x: 40, y: inputY[idx] ?? H / 2 };
    }
    if (nodeId === 'output') {
      return { x: W - 40, y: H / 2 };
    }
    const gate = gates.find((g) => g.id === nodeId);
    if (!gate) return { x: 0, y: 0 };
    return {
      x: 80 + gate.x * CELL_W + CELL_W / 2,
      y: gate.y * CELL_H + CELL_H / 2,
    };
  }

  return (
    <svg
      width={W}
      height={H}
      className="logic-workbench-svg"
      role="img"
      aria-label="Logic gate circuit diagram"
      style={{ overflow: 'visible' }}
    >
      {/* Grid cells (drop zones) */}
      {Array.from({ length: ROWS }, (_, row) =>
        Array.from({ length: COLS }, (_, col) => {
          const cellX = 80 + col * CELL_W;
          const cellY = row * CELL_H;
          const hasGate = gates.some((g) => g.x === col && g.y === row);
          return (
            <rect
              key={`${col}-${row}`}
              x={cellX + 4}
              y={cellY + 4}
              width={CELL_W - 8}
              height={CELL_H - 8}
              rx={8}
              className={`logic-cell${hasGate ? ' occupied' : ''}`}
            />
          );
        }),
      )}

      {/* Wires */}
      {wires.map((wire) => {
        const from = getNodePos(wire.fromGate);
        const to = getNodePos(wire.toGate);
        const isActive = gateOutputs[wire.fromGate] ?? false;
        const midX = (from.x + to.x) / 2;
        return (
          <g key={wire.id}>
            <path
              d={`M ${from.x} ${from.y} C ${midX} ${from.y} ${midX} ${to.y} ${to.x} ${to.y}`}
              fill="none"
              stroke={isActive ? 'var(--sage)' : 'var(--border-strong)'}
              strokeWidth={2}
              className="logic-wire"
            />
            {/* Click to remove */}
            <path
              d={`M ${from.x} ${from.y} C ${midX} ${from.y} ${midX} ${to.y} ${to.x} ${to.y}`}
              fill="none"
              stroke="transparent"
              strokeWidth={12}
              style={{ cursor: 'pointer' }}
              onClick={() => onRemoveWire(wire.id)}
            />
          </g>
        );
      })}

      {/* Input nodes */}
      {inputIds.slice(0, 4).map((id, i) => {
        const active = inputValues[id] ?? false;
        const pos = { x: 40, y: inputY[i] };
        return (
          <g
            key={id}
            style={{ cursor: 'pointer' }}
            onClick={() => {
              if (pendingFrom) {
                onAddWire(pendingFrom, id, 0);
                setPendingFrom(null);
              } else {
                setPendingFrom(id);
              }
            }}
          >
            <circle cx={pos.x} cy={pos.y} r={12} className={`logic-input-node${active ? ' active' : ''}`} />
            <text x={pos.x} y={pos.y + 4} textAnchor="middle" className="logic-node-label">
              {id.replace('input-', '')}
            </text>
            {pendingFrom === id && (
              <circle cx={pos.x} cy={pos.y} r={16} className="logic-pending-ring" />
            )}
          </g>
        );
      })}

      {/* Output node */}
      <g style={{ cursor: 'pointer' }} onClick={() => {
        if (pendingFrom) {
          onAddWire(pendingFrom, 'output', 0);
          setPendingFrom(null);
        }
      }}>
        <circle
          cx={W - 40}
          cy={H / 2}
          r={14}
          className={`logic-output-node${(gateOutputs['output'] ?? false) ? ' active' : ''}`}
        />
        <text x={W - 40} y={H / 2 - 20} textAnchor="middle" className="logic-node-label">out</text>
        <text x={W - 40} y={H / 2 + 4} textAnchor="middle" className="logic-output-val">
          {(gateOutputs['output'] ?? false) ? '1' : '0'}
        </text>
      </g>

      {/* Gates */}
      {gates.map((gate) => {
        const pos = getNodePos(gate.id);
        const active = gateOutputs[gate.id] ?? false;
        const gW = 52;
        const gH = 32;

        return (
          <g
            key={gate.id}
            style={{ cursor: 'pointer' }}
            onClick={() => {
              if (pendingFrom) {
                onAddWire(pendingFrom, gate.id, 0);
                setPendingFrom(null);
              } else {
                setPendingFrom(gate.id);
              }
            }}
            onDoubleClick={() => onRemoveGate(gate.id)}
          >
            <rect
              x={pos.x - gW / 2}
              y={pos.y - gH / 2}
              width={gW}
              height={gH}
              rx={6}
              className={`logic-gate-rect${active ? ' active' : ''}`}
            />
            <text x={pos.x} y={pos.y + 4} textAnchor="middle" className={`logic-gate-label${active ? ' active' : ''}`}>
              {gate.type}
            </text>
            {pendingFrom === gate.id && (
              <rect
                x={pos.x - gW / 2 - 4}
                y={pos.y - gH / 2 - 4}
                width={gW + 8}
                height={gH + 8}
                rx={8}
                className="logic-pending-ring-rect"
              />
            )}
          </g>
        );
      })}

      {/* Pending connection indicator */}
      {pendingFrom && (
        <text x={W / 2} y={H - 4} textAnchor="middle" className="logic-hint-text">
          click another node to connect — click same to cancel
        </text>
      )}
    </svg>
  );
}

// ─── Truth table ─────────────────────────────────────────────────────────────

function TruthTable({
  table,
  numInputs,
  currentInputs,
}: {
  table: { inputs: boolean[]; output: boolean }[];
  numInputs: number;
  currentInputs: boolean[];
}) {
  const headers = ['A', 'B', 'C', 'D'].slice(0, numInputs);

  return (
    <table className="logic-truth-table" aria-label="Truth table">
      <thead>
        <tr>
          {headers.map((h) => <th key={h} className="logic-tt-head">{h}</th>)}
          <th className="logic-tt-head out">OUT</th>
        </tr>
      </thead>
      <tbody>
        {table.map((row, i) => {
          const isActive = row.inputs.every((v, j) => v === currentInputs[j]);
          return (
            <tr key={i} className={`logic-tt-row${isActive ? ' active' : ''}`}>
              {row.inputs.map((v, j) => (
                <td key={j} className={`logic-tt-cell${v ? ' hi' : ' lo'}`}>
                  {v ? '1' : '0'}
                </td>
              ))}
              <td className={`logic-tt-cell out${row.output ? ' hi' : ' lo'}`}>
                {row.output ? '1' : '0'}
              </td>
            </tr>
          );
        })}
      </tbody>
    </table>
  );
}

// ─── View component ───────────────────────────────────────────────────────────

export default function LogicGatesView({
  ctx,
}: {
  ctx: RenderContext<LogicState, LogicResult>;
}) {
  const { state, result, setState } = ctx;
  const { inputA, inputB, inputC, inputD, numInputs, gates, wires } = state;

  const inputValues: Record<string, boolean> = {
    'input-A': inputA,
    'input-B': inputB,
    'input-C': numInputs >= 3 ? inputC : false,
    'input-D': numInputs >= 4 ? inputD : false,
  };

  const [selectedGateType, setSelectedGateType] = useState<GateType>('AND');

  function addGateToGrid(type: GateType, x: number, y: number) {
    const id = `${type.toLowerCase()}-${Date.now()}`;
    setState((prev) => ({
      ...prev,
      gates: [...prev.gates, { id, type, x, y }],
    }));
  }

  function removeGate(id: string) {
    setState((prev) => ({
      ...prev,
      gates: prev.gates.filter((g) => g.id !== id),
      wires: prev.wires.filter((w) => w.fromGate !== id && w.toGate !== id),
    }));
  }

  function addWire(from: string, to: string, port: number) {
    if (from === to) return;
    const id = `w-${Date.now()}`;
    setState((prev) => ({
      ...prev,
      wires: [...prev.wires, { id, fromGate: from, toGate: to, toPort: port }],
    }));
  }

  function removeWire(id: string) {
    setState((prev) => ({ ...prev, wires: prev.wires.filter((w) => w.id !== id) }));
  }

  function loadPreset(preset: CircuitPreset) {
    setState((prev) => ({ ...prev, gates: preset.gates, wires: preset.wires }));
  }

  function clearAll() {
    setState((prev) => ({ ...prev, gates: [], wires: [] }));
  }

  const inputLabels = ['A', 'B', 'C', 'D'].slice(0, numInputs);
  const inputBoolean = [inputA, inputB, inputC, inputD].slice(0, numInputs);

  return (
    <div className="logic-layout">
      {/* ── Controls ─── */}
      <div className="logic-input-zone">
        <div className="zone-label">
          <span className="zone-dot sage" />
          input · switches
        </div>

        {/* Input toggles */}
        <div className="logic-input-toggles">
          {inputLabels.map((label, i) => {
            const keys = ['inputA', 'inputB', 'inputC', 'inputD'] as const;
            const vals = [inputA, inputB, inputC, inputD];
            return (
              <button
                key={label}
                type="button"
                role="switch"
                aria-checked={vals[i]}
                className={`logic-input-btn${vals[i] ? ' hi' : ' lo'}`}
                onClick={() => setState((prev) => ({ ...prev, [keys[i]]: !vals[i] }))}
              >
                <span className="logic-input-name">{label}</span>
                <span className="logic-input-state">{vals[i] ? '1' : '0'}</span>
              </button>
            );
          })}
        </div>

        {/* Number of inputs */}
        <div className="logic-num-inputs-row" role="radiogroup" aria-label="number of inputs">
          {([2, 3, 4] as const).map((n) => (
            <button
              key={n}
              type="button"
              role="radio"
              aria-checked={numInputs === n}
              className={`logic-chip${numInputs === n ? ' logic-chip-active' : ''}`}
              onClick={() => setState((prev) => ({ ...prev, numInputs: n }))}
            >
              {n} inputs
            </button>
          ))}
        </div>

        {/* Gate palette */}
        <div className="zone-label mt-16">
          <span className="zone-dot sage" />
          input · gate palette
        </div>
        <div className="logic-palette">
          {GATE_PALETTE.map((type) => (
            <button
              key={type}
              type="button"
              className={`logic-palette-btn${selectedGateType === type ? ' selected' : ''}`}
              onClick={() => setSelectedGateType(type)}
              title={`Select ${type} gate`}
            >
              {type}
            </button>
          ))}
        </div>

        {/* Grid position picker */}
        <div className="zone-label mt-12">place selected gate</div>
        <div className="logic-grid-picker">
          {Array.from({ length: 4 }, (_, row) =>
            Array.from({ length: 6 }, (_, col) => {
              const occupied = gates.some((g) => g.x === col && g.y === row);
              return (
                <button
                  key={`${col}-${row}`}
                  type="button"
                  className={`logic-grid-cell-btn${occupied ? ' occupied' : ''}`}
                  onClick={() => !occupied && addGateToGrid(selectedGateType, col, row)}
                  disabled={occupied}
                  aria-label={`Place gate at column ${col + 1} row ${row + 1}`}
                >
                  {occupied ? '·' : '+'}
                </button>
              );
            }),
          )}
        </div>

        {/* Presets and clear */}
        <div className="logic-preset-row">
          {PRESETS.map((p) => (
            <button
              key={p.label}
              type="button"
              className="logic-preset-btn"
              onClick={() => loadPreset(p)}
            >
              {p.label}
            </button>
          ))}
          <button type="button" className="logic-clear-btn" onClick={clearAll}>
            clear
          </button>
        </div>
      </div>

      {/* ── Workbench ─── */}
      <div className="logic-viz-zone">
        <div className="zone-label">
          <span className="zone-dot sage" />
          output · circuit
          <span className="logic-hint">double-click gate to remove · click wire to delete</span>
        </div>
        <div className="logic-workbench-wrap">
          <LogicWorkbench
            gates={gates}
            wires={wires}
            gateOutputs={{ ...result.gateOutputs, ...inputValues }}
            inputValues={inputValues}
            onAddGate={addGateToGrid}
            onRemoveGate={removeGate}
            onAddWire={addWire}
            onRemoveWire={removeWire}
          />
        </div>

        {/* Truth table */}
        <div className="zone-label mt-16">
          <span className="zone-dot sage" />
          output · truth table
        </div>
        <div className="logic-tt-wrap">
          <TruthTable
            table={result.truthTable}
            numInputs={numInputs}
            currentInputs={inputBoolean}
          />
        </div>
      </div>
    </div>
  );
}
