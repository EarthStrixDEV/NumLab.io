# Finance Playgrounds — howToPlay + presets (Phase 2)

Date: 2026-04-24

## Pattern used

`howToPlay` and `presets` inserted **after `render:` and before `explain:`** in all 10 finance playground files.

## Key decisions

### HowToPlay structure
- `intro`: 1–2 calm, precise sentences — no hype, no "watch your money grow"
- `steps`: 3–4 steps using icon types: slide/click/type/observe/drag/hover
- `notice`: 2–3 bullet strings with factual callouts (rule-of-72, break-even formulas, etc.)

### Preset state — must match stateSchema exactly
- `risk-return.playground.tsx`: presets include full `assets` array with required fields: `id`, `label`, `risk`, `ret`
- `dca.playground.tsx`: preset field `preset` must be one of the `PricePreset` enum values: 'volatile' | 'trending' | 'crash-recovery'
- `option-payoff.playground.tsx`: preset field `strategy` must be one of the OptionStrategy enum values
- `monte-carlo.playground.tsx`: all 5 fields required: `initialValue`, `annualReturn`, `annualVol`, `years`, `seed`
- `bond-duration.playground.tsx`: coupon 0 is valid (zero-coupon preset) — schema allows `z.number().min(0)`

### Financial microcopy rules
- Use "observe", "note", "see" — never "watch your money grow!" or return superlatives
- Each playground has existing disclaimer ("For educational purposes only. Not financial advice.") — don't duplicate in howToPlay
- Presets have `description` explaining the scenario, not the outcome

## Files modified
- content/finance/compound-interest.playground.tsx
- content/finance/amortization.playground.tsx
- content/finance/npv-irr.playground.tsx
- content/finance/efficient-frontier.playground.tsx
- content/finance/option-payoff.playground.tsx
- content/finance/black-scholes.playground.tsx
- content/finance/dca.playground.tsx
- content/finance/risk-return.playground.tsx
- content/finance/bond-duration.playground.tsx
- content/finance/monte-carlo.playground.tsx
