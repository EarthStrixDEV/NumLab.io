# DL Phase 2 — howToPlay + presets completed

Date: 2026-04-24

## Pattern established

- `howToPlay` and `presets` always placed AFTER `render:` and BEFORE `explain:` in definePlayground config
- `Preset<TState>.state` must use the FULL state shape (not just changed fields) when the state has non-optional fields — e.g. paint-train has `weights`, `initSeed`, `epoch`, `isTraining` that all need to be present
- Exception: types where all fields have defaults and schema won't fail — Partial<TState> is fine but full state is safer

## Icon mapping used
- `click` — button presses, toggle, chip selection
- `slide` — range input sliders
- `drag` — canvas/image drag interactions
- `type` — text input (sentence, custom kernel values)
- `hover` — tooltip/hover reveal interactions
- `observe` — readout panels, histograms, heatmaps

## Microcopy pattern
- Imperative present tense: "Click a function chip", "Slide the dropout rate"
- action: what the learner DOES (≤10 words)
- effect: what CHANGES as a result (≤15 words)
- notice: factual, no hedging language, ≤20 words per bullet

## Files edited
- content/dl/activation.playground.tsx — 5 presets (relu/sigmoid/tanh/gelu/leaky_relu)
- content/dl/paint-train.playground.tsx — 3 presets with full state incl. initWeights()
- content/dl/convolution.playground.tsx — 5 presets (references KERNEL_PRESETS const)
- content/dl/attention.playground.tsx — 3 presets (matches PRESET_SENTENCES)
- content/dl/backprop.playground.tsx — 3 presets (default/zero/random)
- content/dl/neuron.playground.tsx — 4 presets (diagonal/horizontal/relu/tanh)
- content/dl/dropout.playground.tsx — 4 presets (0%/20%/50%/inference)
- content/dl/batch-norm.playground.tsx — 4 presets (off/on/shifted/near-constant)
- content/dl/embedding.playground.tsx — 3 presets (matches preset enum)
- content/dl/loss-landscape.playground.tsx — 4 presets (bowl/saddle/ravine/multimodal)

## paint-train preset state note
paint-train presets must call initWeights(hiddenSize, seed) inline since weights depend on hiddenSize.
Used initWeights(4,42), initWeights(2,42), initWeights(6,99) for the 3 presets.
initWeights is exported from the file so it's accessible within the same module scope.
