# Ploy-Audit-3: Engineering + Financial Domains
# Date: 2026-04-24

## Pattern: inline style={{ marginTop }} in view files
- Engineering views: pid-view, heat-diffusion-view, logic-gates-view, newton-second-view
- Financial views: black-scholes-view, dca-view, risk-return-view, bond-duration-view, monte-carlo-view
- Fix: replaced with .mt-8/.mt-12/.mt-16 utility classes added to CSS files
- Root cause: authors used quick inline for zone-label separation instead of class

## Pattern: button vert padding < 6px
- Found: padding: 4px/5px/7px on chips, preset-btns, toggle-btns, period-btns
- Scale violations: 5px, 7px not valid; 4px valid in spacing scale but violates Mim rule B (min 6px vert)
- Fix: all bumped to 6px vert (preserving horizontal)
- Note: 4px is valid for internal card gap (label→value), NOT for button padding

## Pattern: logic-grid-picker gap: 4px
- Button group gap too tight
- Fix: gap 4px → 6px, cell size 28x24 → 30x28 (more breathing room)

## Pattern: border-radius off-scale
- rr-inline-input: border-radius: 4px → 6px (scale starts at 6)
- mc-hist-swatch: border-radius: 2px → 4px (swatch exception but 2 not in scale)

## Pattern: shm-spring-wrap padding: 8px
- Panel padding too small (min 12px per Mim rule D)
- Fix: 8px → 12px

## Pattern: shm-param gap: 2px, pid-metric gap: 3px
- Odd values not in 4px scale
- Fix: both → 4px

## Financial disclaimer: VERIFIED PRESENT
All 10 financial playgrounds have disclaimer text.
compound-interest.playground.tsx (inline render) ✓
amortization, npv-irr, efficient-frontier, option-payoff, black-scholes, dca, risk-return, bond-duration, monte-carlo ✓

## tabular-nums: VERIFIED PRESENT
All numeric display elements in financial domain use font-variant-numeric: tabular-nums.

## Files modified:
- components/playground/engineering-playgrounds.css
- components/playground/financial-playgrounds.css
- content/control/pid-view.client.tsx
- content/thermal/heat-diffusion-view.client.tsx
- content/digital/logic-gates-view.client.tsx
- content/mechanics/newton-second-view.client.tsx
- content/finance/black-scholes-view.client.tsx
- content/finance/dca-view.client.tsx
- content/finance/risk-return-view.client.tsx
- content/finance/bond-duration-view.client.tsx
- content/finance/monte-carlo-view.client.tsx
