# HowToPlay + Presets Pattern (Engineering Playgrounds)

## Type signatures (packages/numlab/playground/index.ts)

```ts
type HowToPlay = {
  intro?: string;         // 1–2 sentences
  steps: HowToPlayStep[]; // 3–5 steps
  notice?: string[];      // ARRAY of strings, not a single string
};

type HowToPlayStep = {
  action: string;   // imperative phrase — what the learner does
  effect: string;   // what changes as a result
  icon?: HowToPlayIcon; // 'drag'|'click'|'hover'|'type'|'slide'|'observe'
};

type Preset<TState> = {
  label: string;
  description?: string;
  state: Partial<TState>; // only fields that differ from initialState
};
```

## Critical: notice is string[], not string

Wrong: `notice: "After 5τ..."` — TypeScript error
Right: `notice: ["After 5τ...", "Another note."]`

## Placement rule

Always insert AFTER `render:` and BEFORE `explain:`. Never before render.

## Preset state completeness

For playgrounds with enum types in state (e.g. GateType in logic-gates),
use `'AND' as GateType` cast when constructing inline gate objects in presets,
since TypeScript cannot infer the enum from a plain string literal inside Partial<>.

## logic-gates preset complexity

The logic-gates playground has complex nested state (gates[] + wires[]).
Presets must include BOTH arrays (gates and wires) even as Partial<LogicState>
because they are co-dependent — mismatched wires pointing to non-existent gate IDs
will silently produce wrong truth tables.

## Files edited (Phase 2 Engineering)
- content/circuits/ohms-law.playground.tsx       — 3 presets (LED, Phone charger, House appliance)
- content/circuits/rc-charge.playground.tsx      — 3 presets (Slow, Fast, Discharge)
- content/mechanics/projectile.playground.tsx    — 4 presets (Earth 45, Moon, Mars, Shallow 30)
- content/mechanics/newton-second.playground.tsx — 4 presets (No friction, With friction, Heavy box, Light puck)
- content/mechanics/shm.playground.tsx           — 4 presets (Undamped, Underdamped, Critical, Overdamped)
- content/structures/beam-bending.playground.tsx — 4 presets (Simply supported, Cantilever, Fixed-fixed, Point load at tip)
- content/signals/sampling.playground.tsx        — 3 presets (Above Nyquist, At Nyquist, Aliased)
- content/control/pid.playground.tsx             — 4 presets (Underdamped, Critical, Overdamped, Unstable)
- content/thermal/heat-diffusion.playground.tsx  — 3 presets (Copper, Steel, Wood)
- content/digital/logic-gates.playground.tsx     — 3 presets (Half Adder, AND-NOT, XOR from NAND)
