import React from 'react';
import { definePlayground, z } from '@numlab/playground';
import PidView from './pid-view.client';

// ─── Types ───────────────────────────────────────────────────────────────────

type PlantOrder = 'first' | 'second';
type PidPreset = 'underdamped' | 'overdamped' | 'critical' | 'unstable';

type PidState = {
  Kp: number;
  Ki: number;
  Kd: number;
  setpoint: number;
  plantOrder: PlantOrder;
  plantTau: number;   // time constant for 1st order
  plantWn: number;    // natural freq for 2nd order
  plantZeta: number;  // damping ratio for 2nd order
};

type PidResult = {
  // Pre-computed response metrics from initial simulation
  overshoot: number;     // %
  riseTime: number;      // seconds (10%→90%)
  settlingTime: number;  // seconds (±2% band)
  steadyStateError: number;
};

// ─── Helpers ─────────────────────────────────────────────────────────────────

function simulatePid(
  Kp: number, Ki: number, Kd: number,
  setpoint: number,
  plantOrder: PlantOrder,
  plantTau: number,
  plantWn: number,
  plantZeta: number,
  T = 10,
  dt = 0.02,
): { t: number; y: number; u: number; e: number }[] {
  const steps = Math.ceil(T / dt);
  const result: { t: number; y: number; u: number; e: number }[] = [];

  // Plant state
  let y = 0;       // output
  let dy = 0;      // first derivative (for 2nd order)
  let integral = 0;
  let prevError = 0;

  for (let i = 0; i <= steps; i++) {
    const t = i * dt;
    const e = setpoint - y;
    integral += e * dt;
    const derivative = (e - prevError) / dt;
    const u = Kp * e + Ki * integral + Kd * derivative;
    prevError = e;

    // Plant update
    if (plantOrder === 'first') {
      // First-order: dy/dt = (u - y) / tau
      const dydtNext = (u - y) / plantTau;
      y += dydtNext * dt;
    } else {
      // Second-order: d²y/dt² + 2ζωn·dy/dt + ωn²·y = ωn²·u
      const ddy = plantWn * plantWn * (u - y) - 2 * plantZeta * plantWn * dy;
      dy += ddy * dt;
      y += dy * dt;
    }

    result.push({ t, y, u: Math.max(-100, Math.min(100, u)), e });
  }
  return result;
}

function computeMetrics(
  data: { t: number; y: number }[],
  setpoint: number,
): Pick<PidResult, 'overshoot' | 'riseTime' | 'settlingTime' | 'steadyStateError'> {
  if (!data.length || setpoint === 0) {
    return { overshoot: 0, riseTime: 0, settlingTime: 0, steadyStateError: 0 };
  }
  const yFinal = data[data.length - 1].y;
  const yMax = Math.max(...data.map((d) => d.y));
  const overshoot = yMax > setpoint ? ((yMax - setpoint) / setpoint) * 100 : 0;

  // Rise time: 10% to 90%
  const y10 = setpoint * 0.1;
  const y90 = setpoint * 0.9;
  const t10 = data.find((d) => d.y >= y10)?.t ?? 0;
  const t90 = data.find((d) => d.y >= y90)?.t ?? 0;
  const riseTime = t90 - t10;

  // Settling time: last time outside ±2%
  const band = setpoint * 0.02;
  let settlingTime = data[data.length - 1].t;
  for (let i = data.length - 1; i >= 0; i--) {
    if (Math.abs(data[i].y - setpoint) > band) {
      settlingTime = data[i].t;
      break;
    }
  }

  return {
    overshoot: parseFloat(overshoot.toFixed(2)),
    riseTime: parseFloat(riseTime.toFixed(3)),
    settlingTime: parseFloat(settlingTime.toFixed(3)),
    steadyStateError: parseFloat(Math.abs(setpoint - yFinal).toFixed(4)),
  };
}

// ─── Playground definition ────────────────────────────────────────────────────

export default definePlayground<PidState, PidResult>({
  slug: 'control/pid',
  title: 'PID Controller',
  tagline: 'Tune P, I, D gains. Watch the system settle — or oscillate.',
  domain: 'engineering',
  tags: ['control', 'feedback'],
  featured: true,

  initialState: {
    Kp: 2.0,
    Ki: 0.5,
    Kd: 0.1,
    setpoint: 1.0,
    plantOrder: 'first',
    plantTau: 1.0,
    plantWn: 3.0,
    plantZeta: 0.5,
  },

  stateSchema: z.object({
    Kp: z.number().min(0).max(50),
    Ki: z.number().min(0).max(20),
    Kd: z.number().min(0).max(10),
    setpoint: z.number().min(0.1).max(5),
    plantOrder: z.enum(['first', 'second']),
    plantTau: z.number().min(0.1).max(5),
    plantWn: z.number().min(0.5).max(20),
    plantZeta: z.number().min(0).max(2),
  }),

  compute: ({ Kp, Ki, Kd, setpoint, plantOrder, plantTau, plantWn, plantZeta }): PidResult => {
    const data = simulatePid(Kp, Ki, Kd, setpoint, plantOrder, plantTau, plantWn, plantZeta);
    return computeMetrics(data, setpoint);
  },

  render: (ctx) => <PidView ctx={ctx} />,

  howToPlay: {
    intro: 'Tune three gains. The system responds — too little: lag. Too much: oscillate.',
    steps: [
      {
        action: 'Slide Kp (proportional gain)',
        effect: 'Higher Kp speeds up initial response but can cause overshoot and oscillation',
        icon: 'slide',
      },
      {
        action: 'Slide Ki (integral gain)',
        effect: 'Integral term accumulates error — eliminates steady-state offset over time',
        icon: 'slide',
      },
      {
        action: 'Slide Kd (derivative gain)',
        effect: 'Derivative damps the response — reduces overshoot at the cost of slower rise',
        icon: 'slide',
      },
      {
        action: 'Observe the response curve and metrics panel',
        effect: 'Overshoot, rise time, settling time, and steady-state error update in real time',
        icon: 'observe',
      },
    ],
    notice: [
      'Kp speeds up response. Ki eliminates steady-state error. Kd dampens oscillation.',
      'Increasing Ki too much causes integral windup — sustained oscillation.',
      'Start by tuning Kp alone, then add Ki to remove offset, then Kd to reduce overshoot.',
    ],
  },

  presets: [
    {
      label: 'Underdamped',
      description: 'High Kp — fast rise but noticeable overshoot',
      state: { Kp: 10, Ki: 0.5, Kd: 0.1, setpoint: 1.0, plantOrder: 'first', plantTau: 1.0, plantWn: 3.0, plantZeta: 0.5 },
    },
    {
      label: 'Critical',
      description: 'Balanced gains — fast response with minimal overshoot',
      state: { Kp: 2.0, Ki: 0.5, Kd: 0.8, setpoint: 1.0, plantOrder: 'first', plantTau: 1.0, plantWn: 3.0, plantZeta: 0.5 },
    },
    {
      label: 'Overdamped',
      description: 'Low Kp and high Kd — slow but smooth approach to setpoint',
      state: { Kp: 0.5, Ki: 0.1, Kd: 2.0, setpoint: 1.0, plantOrder: 'first', plantTau: 1.0, plantWn: 3.0, plantZeta: 0.5 },
    },
    {
      label: 'Unstable',
      description: 'Very high Kp with no damping — system oscillates without settling',
      state: { Kp: 30, Ki: 5, Kd: 0, setpoint: 1.0, plantOrder: 'first', plantTau: 1.0, plantWn: 3.0, plantZeta: 0.5 },
    },
  ],

  explain: [
    'A PID controller continuously computes an error e(t) = setpoint − output, then applies three corrective terms:',
    '\n\n',
    'P (Proportional): u_P = Kp·e — responds to current error. High Kp → fast response but may oscillate.',
    '\n',
    'I (Integral): u_I = Ki·∫e dt — eliminates steady-state error by accumulating past error. Too high → windup oscillation.',
    '\n',
    'D (Derivative): u_D = Kd·de/dt — anticipates future error by reacting to the rate of change. Adds damping.',
    '\n\n',
    'The plant model determines how output responds to control input. First-order systems have one exponential time constant. ',
    'Second-order systems add resonant behavior characterized by natural frequency ωn and damping ratio ζ.',
  ].join(''),

  codeCompanion: {
    language: 'python',
    source: [
      'import numpy as np',
      '',
      'Kp, Ki, Kd = 2.0, 0.5, 0.1',
      'setpoint, dt, T = 1.0, 0.02, 10',
      '',
      'y, integral, prev_e = 0, 0, 0',
      'tau = 1.0  # first-order plant time constant',
      'history = []',
      '',
      'for i in range(int(T / dt)):',
      '    e = setpoint - y',
      '    integral += e * dt',
      '    deriv = (e - prev_e) / dt',
      '    u = Kp * e + Ki * integral + Kd * deriv',
      '    y += (u - y) / tau * dt  # plant update',
      '    prev_e = e',
      '    history.append((i * dt, y))',
    ].join('\n'),
  },

  checkYourself: [
    {
      prompt: 'Which PID term eliminates steady-state error?',
      options: ['Integral (I)', 'Proportional (P)', 'Derivative (D)', 'None of them'],
      correct: 0,
    },
    {
      prompt: 'A system oscillates continuously. Which gain adjustment is most likely to fix it?',
      options: [
        'Increase Kd (derivative damping)',
        'Increase Ki',
        'Decrease Kd',
        'Increase Kp',
      ],
      correct: 0,
    },
    {
      prompt: 'What does "overshoot" mean in a step response?',
      options: [
        'The output exceeds the setpoint before settling',
        'The output never reaches the setpoint',
        'The rise time is too slow',
        'The integral term has wound up',
      ],
      correct: 0,
    },
  ],
});
