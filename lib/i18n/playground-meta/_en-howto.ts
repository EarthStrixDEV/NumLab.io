// AUTO-GENERATED — do not edit by hand.
// Run `tsx scripts/extract-howto.ts` to regenerate.
//
// Extracted from content/**/*.playground.tsx — howToPlay steps + notice + preset labels.
// Source-of-truth for translations: TH, ZH, KO, JA mirror this structure.

export interface HowToContentEntry {
  steps?: { action: string; effect: string }[];
  notice?: string[];
  presets?: { label: string; description?: string }[];
}

export const enHowToContent: Record<string, HowToContentEntry> = {
  "circuits/ohms-law": {
    "steps": [
      {
        "action": "Pick a solve-for chip (V, I, or R)",
        "effect": "That quantity becomes the computed output — the other two are your inputs"
      },
      {
        "action": "Adjust the two input sliders",
        "effect": "The locked quantity updates instantly with the Ohm's Law result"
      },
      {
        "action": "Watch the power readout",
        "effect": "Power dissipated updates as P = V × I = I²R = V²/R"
      }
    ],
    "notice": [
      "Power = VI = I²R = V²/R. Same law, three forms.",
      "Resistance cannot be negative — the slider is clamped at 0."
    ],
    "presets": [
      {
        "label": "LED circuit",
        "description": "Typical 3.3 V supply with a 330 Ω current-limiting resistor"
      },
      {
        "label": "Phone charger",
        "description": "5 V USB output into a 10 Ω load"
      },
      {
        "label": "House appliance",
        "description": "120 V mains with a 1200 Ω resistive load (120 W)"
      }
    ]
  },
  "circuits/rc-charge": {
    "steps": [
      {
        "action": "Slide R to change resistance",
        "effect": "Time constant τ = RC shifts — larger R means a slower charge curve"
      },
      {
        "action": "Slide C to change capacitance",
        "effect": "Larger C also increases τ, stretching the exponential further in time"
      },
      {
        "action": "Toggle the mode between charge and discharge",
        "effect": "Curve flips — discharge falls from V_s toward zero following the same τ"
      },
      {
        "action": "Observe the V_c(t) curve and τ readout",
        "effect": "Vertical marker shows exactly where 1τ, 2τ … 5τ fall on the timeline"
      }
    ],
    "notice": [
      "After one τ, the capacitor reaches ~63.2% of its final voltage.",
      "After 5τ the capacitor is considered fully charged (99.3%).",
      "Discharge is the mirror image — same τ, voltage falling instead of rising."
    ],
    "presets": [
      {
        "label": "Slow (big RC)",
        "description": "Large R and C produce a long time constant — watch the curve stretch"
      },
      {
        "label": "Fast (small RC)",
        "description": "Small R and C — capacitor charges almost instantly"
      },
      {
        "label": "Discharge mode",
        "description": "Start at V_s and decay exponentially toward zero"
      }
    ]
  },
  "complex/multiply": {
    "steps": [
      {
        "action": "Type new real and imaginary values for z1",
        "effect": "The z1 point moves on the plane and the product recalculates"
      },
      {
        "action": "Type new values for z2",
        "effect": "The product angle = arg(z1) + arg(z2) and magnitude = |z1| × |z2|"
      },
      {
        "action": "Toggle unit circle mode",
        "effect": "z2 is constrained to |z2| = 1, making it a pure rotation operator"
      },
      {
        "action": "Observe the polar form panel",
        "effect": "Watch how angles add and magnitudes multiply independently"
      }
    ],
    "notice": [
      "Multiplying by i (0, 1) rotates any complex number exactly 90° counter-clockwise",
      "When |z2| = 1, multiplication is pure rotation — magnitude of z1 is unchanged"
    ],
    "presets": [
      {
        "label": "Rotate by 90°",
        "description": "Multiply by i — pure quarter-turn rotation"
      },
      {
        "label": "Double magnitude",
        "description": "Scale by 2 without rotating"
      },
      {
        "label": "Conjugate multiply",
        "description": "z × z* gives a real number — |z|²"
      }
    ]
  },
  "control/pid": {
    "steps": [
      {
        "action": "Slide Kp (proportional gain)",
        "effect": "Higher Kp speeds up initial response but can cause overshoot and oscillation"
      },
      {
        "action": "Slide Ki (integral gain)",
        "effect": "Integral term accumulates error — eliminates steady-state offset over time"
      },
      {
        "action": "Slide Kd (derivative gain)",
        "effect": "Derivative damps the response — reduces overshoot at the cost of slower rise"
      },
      {
        "action": "Observe the response curve and metrics panel",
        "effect": "Overshoot, rise time, settling time, and steady-state error update in real time"
      }
    ],
    "notice": [
      "Kp speeds up response. Ki eliminates steady-state error. Kd dampens oscillation.",
      "Increasing Ki too much causes integral windup — sustained oscillation.",
      "Start by tuning Kp alone, then add Ki to remove offset, then Kd to reduce overshoot."
    ],
    "presets": [
      {
        "label": "Underdamped",
        "description": "High Kp — fast rise but noticeable overshoot"
      },
      {
        "label": "Critical",
        "description": "Balanced gains — fast response with minimal overshoot"
      },
      {
        "label": "Overdamped",
        "description": "Low Kp and high Kd — slow but smooth approach to setpoint"
      },
      {
        "label": "Unstable",
        "description": "Very high Kp with no damping — system oscillates without settling"
      }
    ]
  },
  "digital/logic-gates": {
    "steps": [
      {
        "action": "Click a gate type from the palette to place it on the canvas",
        "effect": "Gate appears in the grid, ready to receive connections"
      },
      {
        "action": "Click an output node, then an input node to wire gates together",
        "effect": "Wire draws between them — signal propagates through the circuit"
      },
      {
        "action": "Toggle the input switches (A, B, C)",
        "effect": "Gate outputs update immediately — active wires highlight"
      },
      {
        "action": "Observe the truth table panel",
        "effect": "All input combinations are evaluated — current row highlights as you toggle"
      }
    ],
    "notice": [
      "NAND and NOR are universal gates — either one alone can build any boolean circuit.",
      "XOR is useful for detecting difference: output is 1 only when inputs differ.",
      "The truth table has 2^N rows for N inputs."
    ],
    "presets": [
      {
        "label": "Half Adder",
        "description": "XOR for sum bit, AND for carry bit — the basis of binary addition"
      },
      {
        "label": "AND-NOT",
        "description": "AND gate followed by NOT — equivalent to NAND"
      },
      {
        "label": "XOR from NAND",
        "description": "XOR built entirely from four NAND gates — demonstrating universality"
      }
    ]
  },
  "dl/activation": {
    "steps": [
      {
        "action": "Click a function chip",
        "effect": "The plot updates to show the selected activation curve"
      },
      {
        "action": "Slide the x input",
        "effect": "Crosshair moves along the curve showing f(x) at that point"
      },
      {
        "action": "Toggle show f'(x)",
        "effect": "Dashed derivative curve appears on the same plot"
      },
      {
        "action": "Observe the readout panel",
        "effect": "f(x) and f'(x) values update in real time"
      }
    ],
    "notice": [
      "ReLU gradient is zero for all negative inputs — those neurons stop learning.",
      "Sigmoid and Tanh saturate near extremes, shrinking gradients toward zero.",
      "GELU is smooth everywhere, which benefits transformer-style architectures."
    ],
    "presets": [
      {
        "label": "ReLU",
        "description": "Most common activation in modern networks"
      },
      {
        "label": "Sigmoid",
        "description": "Squashes output to (0, 1) — useful for probabilities"
      },
      {
        "label": "Tanh",
        "description": "Zero-centered sigmoid variant — range (-1, 1)"
      },
      {
        "label": "GELU",
        "description": "Used in BERT and GPT — smooth gating with Gaussian CDF"
      },
      {
        "label": "Leaky ReLU",
        "description": "Small negative slope prevents dead neurons"
      }
    ]
  },
  "dl/attention": {
    "steps": [
      {
        "action": "Type a sentence in the input field",
        "effect": "Tokens are extracted and attention scores recompute"
      },
      {
        "action": "Click a token in the heatmap",
        "effect": "Row highlights to show what that token attends to"
      },
      {
        "action": "Switch between attention heads with the selector",
        "effect": "Each head reveals a different pattern across the sentence"
      },
      {
        "action": "Hover cells in the attention matrix",
        "effect": "Exact attention score shown for that query-key pair"
      }
    ],
    "notice": [
      "Different heads specialize — one may track position, another syntax.",
      "Rows sum to 1.0 because softmax converts raw scores to probabilities.",
      "Short sentences produce smaller matrices that are easier to interpret."
    ],
    "presets": [
      {
        "label": "The cat sat",
        "description": "Simple subject-verb sentence with clear structure"
      },
      {
        "label": "Coreference",
        "description": "Pronoun reference creates cross-token attention"
      },
      {
        "label": "Domain sentence",
        "description": "ML terminology triggers content-based attention"
      }
    ]
  },
  "dl/backprop": {
    "steps": [
      {
        "action": "Click Forward to run the forward pass",
        "effect": "Activations fill each node from input to output"
      },
      {
        "action": "Click Backward to run backpropagation",
        "effect": "Gradient values appear on each edge flowing right to left"
      },
      {
        "action": "Observe gradient labels on each weight edge",
        "effect": "See how chain rule multiplies local gradients layer by layer"
      },
      {
        "action": "Click Update to apply weight changes",
        "effect": "Weights shift by learning rate times gradient"
      }
    ],
    "notice": [
      "Chain rule multiplies local gradients — small values compound across deep layers.",
      "A gradient near zero means that weight barely affected the loss.",
      "Changing the learning rate rescales all weight updates proportionally."
    ],
    "presets": [
      {
        "label": "Default init",
        "description": "Mixed positive and negative starting weights"
      },
      {
        "label": "Zero weights",
        "description": "All weights zero — symmetric gradient problem"
      },
      {
        "label": "Random init",
        "description": "Large spread of values — observe gradient magnitudes"
      }
    ]
  },
  "dl/batch-norm": {
    "steps": [
      {
        "action": "Toggle batch norm on or off",
        "effect": "Output histogram shifts between raw and normalized distribution"
      },
      {
        "action": "Observe the before and after histograms",
        "effect": "Normalization centers the distribution around mean 0, std 1"
      },
      {
        "action": "Adjust gamma and beta sliders",
        "effect": "Learned scale and shift transform the normalized output"
      },
      {
        "action": "Edit individual input values",
        "effect": "Mean and variance recalculate and the histograms update"
      }
    ],
    "notice": [
      "Batch norm reduces internal covariate shift — each layer sees a stable input distribution.",
      "Gamma and beta let the network re-introduce any needed scale and offset.",
      "Epsilon prevents division by zero when the batch variance is very small."
    ],
    "presets": [
      {
        "label": "BN off",
        "description": "Raw outputs — wide distribution, no normalization"
      },
      {
        "label": "BN on",
        "description": "Normalized to mean 0, std 1 then rescaled by gamma/beta"
      },
      {
        "label": "Shifted output",
        "description": "Non-zero beta shifts the normalized distribution"
      },
      {
        "label": "Near-constant input",
        "description": "Low variance input — epsilon stabilizes division"
      }
    ]
  },
  "dl/convolution": {
    "steps": [
      {
        "action": "Pick a kernel preset from the selector",
        "effect": "Kernel values update and the full output image recomputes"
      },
      {
        "action": "Drag the kernel position across the input image",
        "effect": "Highlighted patch and output pixel value update at each position"
      },
      {
        "action": "Observe the output image alongside the input",
        "effect": "Edges sharpen, blur softens, or emboss creates depth"
      },
      {
        "action": "Select \"custom\" kernel and edit individual weights",
        "effect": "Design your own filter and see how it responds"
      }
    ],
    "notice": [
      "Edge kernels respond to pixel intensity changes, not absolute brightness.",
      "Blur averages the neighborhood, suppressing noise and fine detail.",
      "CNNs learn these kernel values automatically from training data."
    ],
    "presets": [
      {
        "label": "Edge detect",
        "description": "Highlights sharp intensity boundaries"
      },
      {
        "label": "Sharpen",
        "description": "Amplifies center relative to surroundings"
      },
      {
        "label": "Blur",
        "description": "Averages each pixel with its neighbors"
      },
      {
        "label": "Emboss",
        "description": "Creates a directional 3D-relief effect"
      },
      {
        "label": "Identity",
        "description": "Passes the image through unchanged"
      }
    ]
  },
  "dl/dropout": {
    "steps": [
      {
        "action": "Slide the dropout rate",
        "effect": "More neurons dim and the effective drop rate updates in the readout"
      },
      {
        "action": "Click to regenerate the mask",
        "effect": "A new random set of neurons is silenced each time"
      },
      {
        "action": "Toggle training vs inference mode",
        "effect": "All neurons reactivate at inference — dropout is training-only"
      },
      {
        "action": "Observe which neurons are dropped vs kept",
        "effect": "Dimmed nodes show the active sub-network for this step"
      }
    ],
    "notice": [
      "Dropout prevents the network from relying on any single neuron.",
      "Input and output neurons are never dropped.",
      "At inference, all neurons are active — no scaling adjustment needed with inverted dropout."
    ],
    "presets": [
      {
        "label": "No dropout",
        "description": "All neurons active — no regularization"
      },
      {
        "label": "Moderate 0.2",
        "description": "Light regularization — common for smaller networks"
      },
      {
        "label": "Heavy 0.5",
        "description": "Standard dropout rate from the original paper"
      },
      {
        "label": "Inference mode",
        "description": "All neurons active — shows deployed network behavior"
      }
    ]
  },
  "dl/embedding": {
    "steps": [
      {
        "action": "Click a word point in the scatter plot",
        "effect": "Point highlights and nearest neighbors are shown"
      },
      {
        "action": "Switch between word set presets",
        "effect": "New clusters appear reflecting different semantic domains"
      },
      {
        "action": "Hover over analogy arrows on the analogies preset",
        "effect": "Labels explain the semantic relationship encoded in the vector offset"
      },
      {
        "action": "Observe cluster shapes and spacing",
        "effect": "Tighter clusters = stronger semantic similarity"
      }
    ],
    "notice": [
      "\"King - Man + Woman = Queen\" — the offset between clusters encodes gender.",
      "The 2D positions are PCA projections — actual vectors have hundreds of dimensions.",
      "Words trained in similar contexts end up close in the embedding space."
    ],
    "presets": [
      {
        "label": "Analogies",
        "description": "Royalty, capitals, and numbers — classic embedding relationships"
      },
      {
        "label": "Sentiment",
        "description": "Positive, negative, and neutral word clusters"
      },
      {
        "label": "Semantic",
        "description": "Animals, foods, and technology — domain clustering"
      }
    ]
  },
  "dl/loss-landscape": {
    "steps": [
      {
        "action": "Click anywhere on the contour map to place the start point",
        "effect": "Gradient descent trail recomputes from that position"
      },
      {
        "action": "Slide the learning rate",
        "effect": "Larger steps may overshoot; smaller steps converge slower"
      },
      {
        "action": "Adjust the number of steps",
        "effect": "Trail extends or shortens to show more or less of the descent path"
      },
      {
        "action": "Switch between surface presets",
        "effect": "Observe how landscape shape affects convergence behavior"
      }
    ],
    "notice": [
      "Ravine surfaces cause zigzag descent — momentum or Adam would help here.",
      "Saddle points look like minima in one direction but are maxima in another.",
      "Multimodal surfaces have local minima that trap naive gradient descent."
    ],
    "presets": [
      {
        "label": "Bowl",
        "description": "Simple quadratic — one global minimum at origin"
      },
      {
        "label": "Saddle",
        "description": "Descends in one axis but ascends in the other"
      },
      {
        "label": "Ravine",
        "description": "Elongated valley — gradient descent zigzags across steep walls"
      },
      {
        "label": "Multimodal",
        "description": "Multiple local minima — start position determines the outcome"
      }
    ]
  },
  "dl/neuron": {
    "steps": [
      {
        "action": "Slide w1 left or right",
        "effect": "Decision boundary rotates around the x2 axis"
      },
      {
        "action": "Slide w2 up or down",
        "effect": "Decision boundary rotates around the x1 axis"
      },
      {
        "action": "Slide the bias",
        "effect": "Boundary shifts parallel to itself without rotating"
      },
      {
        "action": "Toggle the activation function",
        "effect": "Output range and sharpness of the boundary change"
      }
    ],
    "notice": [
      "Weights set the orientation of the boundary line; bias shifts its position.",
      "ReLU produces a hard threshold; Sigmoid smooths it to a gradient.",
      "Setting w1 = 0 makes the boundary horizontal — insensitive to x1."
    ],
    "presets": [
      {
        "label": "Diagonal",
        "description": "Equal weights create a 45-degree boundary"
      },
      {
        "label": "Horizontal",
        "description": "w1 = 0 — boundary depends only on x2"
      },
      {
        "label": "ReLU threshold",
        "description": "Activation clips negatives to zero, not a smooth curve"
      },
      {
        "label": "Tanh centered",
        "description": "Zero-centered output shows positive and negative regions equally"
      }
    ]
  },
  "dl/paint-train": {
    "steps": [
      {
        "action": "Click the canvas to paint class 0 or class 1 points",
        "effect": "Points appear and the decision boundary reacts immediately"
      },
      {
        "action": "Adjust hidden units with the slider",
        "effect": "Network capacity changes — more units bend the boundary further"
      },
      {
        "action": "Click Train to start gradient descent",
        "effect": "Loss drops and the boundary reshapes to fit your data"
      },
      {
        "action": "Observe loss and accuracy in the readout",
        "effect": "Track convergence — watch how fast the network learns"
      }
    ],
    "notice": [
      "More hidden units allow more flexible decision boundaries.",
      "Learning rate too high causes unstable, oscillating loss.",
      "Try painting an XOR pattern — linear models cannot separate it, but this network can."
    ],
    "presets": [
      {
        "label": "XOR pattern",
        "description": "Classic non-linearly separable problem"
      },
      {
        "label": "Linearly separable",
        "description": "Two clusters a linear boundary can split"
      },
      {
        "label": "Dense mix",
        "description": "Many overlapping points — tests network limits"
      }
    ]
  },
  "finance/amortization": {
    "steps": [
      {
        "action": "Slide the loan amount",
        "effect": "Monthly payment scales proportionally; total interest paid updates in the summary"
      },
      {
        "action": "Slide the annual rate up and down",
        "effect": "Observe how interest total changes dramatically — rate compounds across the full term"
      },
      {
        "action": "Slide the term (months)",
        "effect": "Shorter terms raise the monthly payment but cut total interest paid significantly"
      },
      {
        "action": "Add an extra monthly payment",
        "effect": "See how many months are shaved off and how much interest is saved"
      }
    ],
    "notice": [
      "Early payments are mostly interest. The principal payoff accelerates only in the later years.",
      "Extra principal payments are most valuable early in the loan when the balance is highest.",
      "Total interest paid can exceed the original loan amount for long, high-rate loans."
    ],
    "presets": [
      {
        "label": "Mortgage 30y",
        "description": "30-year fixed mortgage at a moderate rate"
      },
      {
        "label": "Auto loan 5y",
        "description": "Typical car loan over 60 months"
      },
      {
        "label": "Extra payment effect",
        "description": "Mortgage with $500 extra monthly — note interest saved"
      }
    ]
  },
  "finance/black-scholes": {
    "steps": [
      {
        "action": "Slide the spot price (S) relative to the strike (K)",
        "effect": "Delta updates — notice it approaches 1 as the call goes deep in-the-money"
      },
      {
        "action": "Slide the volatility (sigma)",
        "effect": "Both call and put prices rise — Vega shows how sensitive the price is per 1% vol change"
      },
      {
        "action": "Slide time to expiry toward zero",
        "effect": "Option price decays toward intrinsic value; Theta (daily decay) accelerates near expiry"
      },
      {
        "action": "Observe the Greeks panel",
        "effect": "Each Greek measures a distinct dimension of risk — compare call vs put values"
      }
    ],
    "notice": [
      "Vega is large for long-dated options — implied volatility changes affect price significantly.",
      "Theta is time decay: the option loses value each day, accelerating as expiry approaches.",
      "Delta of an at-the-money option is approximately 0.5 for both call and put (in magnitude)."
    ],
    "presets": [
      {
        "label": "At-the-money",
        "description": "Spot equals strike — highest time value, delta near 0.5"
      },
      {
        "label": "In-the-money call",
        "description": "Spot well above strike — high delta, mostly intrinsic value"
      },
      {
        "label": "High volatility",
        "description": "Elevated implied vol — option prices inflate significantly"
      },
      {
        "label": "Near expiry",
        "description": "One week remaining — Theta decay is at its steepest"
      }
    ]
  },
  "finance/bond-duration": {
    "steps": [
      {
        "action": "Slide the coupon rate",
        "effect": "Lower coupon means more weight on the distant face value — duration increases"
      },
      {
        "action": "Slide the maturity (years)",
        "effect": "Duration extends with maturity; the price-yield curve becomes more convex"
      },
      {
        "action": "Slide the market yield",
        "effect": "Bond price moves inversely — observe the non-linear (convex) shape of the price-yield curve"
      },
      {
        "action": "Observe the cash flow bars",
        "effect": "Bar height shows present value — note how distant cash flows shrink with higher yields"
      }
    ],
    "notice": [
      "Longer duration means larger price swings for a given yield change.",
      "A zero-coupon bond has duration equal to its maturity — all cash flow is at the end.",
      "Modified Duration approximates: 1% yield rise implies roughly Modified Duration % price fall."
    ],
    "presets": [
      {
        "label": "Short-term Treasury",
        "description": "2-year bond — low duration, low price sensitivity"
      },
      {
        "label": "10y corporate",
        "description": "10-year bond with moderate coupon — meaningful interest rate risk"
      },
      {
        "label": "Zero-coupon",
        "description": "No coupons — duration equals maturity, maximum price sensitivity"
      },
      {
        "label": "High yield",
        "description": "Higher coupon, higher yield — note reduced duration vs same maturity investment grade"
      }
    ]
  },
  "finance/compound-interest": {
    "steps": [
      {
        "action": "Slide the principal amount",
        "effect": "The chart rescales — observe the absolute gap between compound and simple interest"
      },
      {
        "action": "Slide the annual rate",
        "effect": "The curve steepens or flattens; the Rule of 72 estimate updates below the chart"
      },
      {
        "action": "Slide the years further out",
        "effect": "Notice how the gap widens non-linearly — compounding accelerates in later years"
      },
      {
        "action": "Switch the compounding frequency chip",
        "effect": "Daily and continuous compounding add a small but measurable amount over annual"
      }
    ],
    "notice": [
      "Rule of 72: years to double is approximately 72 divided by the annual rate percentage.",
      "Compounding frequency matters less than rate and time — focus on those two first.",
      "The dashed line is simple interest; the solid line is compound. The gap is the compounding effect."
    ],
    "presets": [
      {
        "label": "Savings account (4% / 30y)",
        "description": "Typical high-yield savings or CD rate over a long horizon"
      },
      {
        "label": "Stock market avg (7% / 20y)",
        "description": "Approximate long-run equity market real return"
      },
      {
        "label": "Aggressive (10% / 40y)",
        "description": "Higher expected return over a full career investment horizon"
      }
    ]
  },
  "finance/dca": {
    "steps": [
      {
        "action": "Select a price series preset",
        "effect": "The chart switches to a different 36-month price path — observe how DCA and lump sum perform differently"
      },
      {
        "action": "Slide the monthly investment amount",
        "effect": "Both DCA and lump sum scale proportionally — returns stay the same, absolute values change"
      },
      {
        "action": "Observe the average cost basis line",
        "effect": "DCA smooths the entry price — note how it differs from the period-0 price used by lump sum"
      }
    ],
    "notice": [
      "DCA smooths entry price by buying more shares when prices are low and fewer when high.",
      "Lump sum generally wins in a steadily rising market because the money works longer.",
      "DCA tends to outperform in volatile or crash-recovery scenarios."
    ],
    "presets": [
      {
        "label": "Volatile sideways",
        "description": "Prices oscillate without a clear trend — DCA benefits most here"
      },
      {
        "label": "Trending up",
        "description": "Steady uptrend — lump sum typically has the advantage"
      },
      {
        "label": "Crash then recovery",
        "description": "Market drops 50% then recovers — see how DCA handles the dip"
      }
    ]
  },
  "finance/efficient-frontier": {
    "steps": [
      {
        "action": "Adjust the expected returns for Asset A and Asset B",
        "effect": "The frontier curve stretches along the return axis; the minimum-variance point shifts"
      },
      {
        "action": "Adjust the volatilities of each asset",
        "effect": "Higher volatility spreads the frontier further right along the risk axis"
      },
      {
        "action": "Slide the correlation from +1 down to -1",
        "effect": "Watch the frontier bow leftward — negative correlation creates the largest diversification benefit"
      },
      {
        "action": "Slide the allocation weight",
        "effect": "Your current portfolio point moves along the frontier curve"
      }
    ],
    "notice": [
      "Negative correlation reduces total portfolio risk most — the frontier bows furthest left.",
      "The minimum-variance point is the leftmost tip of the frontier curve.",
      "Rational investors select portfolios on the upper segment of the frontier — same risk, higher return."
    ],
    "presets": [
      {
        "label": "Diversified",
        "description": "Moderate negative correlation — typical stocks and bonds mix"
      },
      {
        "label": "Concentrated",
        "description": "High correlation — limited diversification benefit"
      },
      {
        "label": "Negative correlation",
        "description": "Strong negative correlation — near-maximum risk reduction possible"
      }
    ]
  },
  "finance/monte-carlo": {
    "steps": [
      {
        "action": "Slide the annual return (mu)",
        "effect": "The median path shifts up or down; the 50th percentile band rises with higher return"
      },
      {
        "action": "Slide the volatility (sigma)",
        "effect": "The cone widens or narrows — higher volatility creates a wider range of outcomes"
      },
      {
        "action": "Extend the years horizon",
        "effect": "Uncertainty compounds — the gap between 10th and 90th percentile grows noticeably"
      },
      {
        "action": "Change the seed value",
        "effect": "A different random path set is generated — note that the percentile bands remain stable"
      }
    ],
    "notice": [
      "Percentile bands show the range of outcomes: 80% of simulated paths fall between p10 and p90.",
      "Volatility widens the cone — the same expected return produces very different outcomes at high sigma.",
      "These simulations assume constant parameters. Real markets have changing volatility and drift."
    ],
    "presets": [
      {
        "label": "Conservative",
        "description": "Lower return, lower volatility — narrow outcome cone"
      },
      {
        "label": "Balanced",
        "description": "Moderate return and volatility — typical diversified portfolio"
      },
      {
        "label": "Aggressive",
        "description": "Higher expected return with higher volatility — wide outcome range"
      },
      {
        "label": "Crash scenario",
        "description": "Negative expected return with high volatility — see the loss distribution"
      }
    ]
  },
  "finance/npv-irr": {
    "steps": [
      {
        "action": "Click any cash flow cell and type a new value",
        "effect": "Each bar in the waterfall updates; NPV and IRR recalculate immediately"
      },
      {
        "action": "Slide the discount rate",
        "effect": "The NPV curve shifts left or right — observe where it crosses zero (that is the IRR)"
      },
      {
        "action": "Set the discount rate equal to the displayed IRR",
        "effect": "NPV reaches exactly zero — confirming the relationship between the two measures"
      }
    ],
    "notice": [
      "Positive NPV means the project returns more than the required rate — it creates value.",
      "IRR is the break-even discount rate. If IRR exceeds your hurdle rate, the project is worth considering.",
      "IRR can be undefined or misleading when cash flows change sign more than once."
    ],
    "presets": [
      {
        "label": "Simple project",
        "description": "Standard upfront investment with steady positive cash flows"
      },
      {
        "label": "Long payback",
        "description": "Investment with back-loaded returns — discounting hits harder"
      },
      {
        "label": "Front-loaded",
        "description": "Large early cash inflows — IRR will be high"
      }
    ]
  },
  "finance/option-payoff": {
    "steps": [
      {
        "action": "Select a strategy from the chip row",
        "effect": "The payoff curve shape changes — note whether max loss or max profit is bounded"
      },
      {
        "action": "Slide the strike price",
        "effect": "The break-even point and the kink in the payoff curve shift along the price axis"
      },
      {
        "action": "Slide the premium",
        "effect": "Higher premium raises the break-even — you need a larger move to profit"
      },
      {
        "action": "Hover over the payoff curve",
        "effect": "See the exact P&L at each stock price at expiry"
      }
    ],
    "notice": [
      "Long options (call or put) have limited loss — the maximum you can lose is the premium paid.",
      "Short options have limited gain (the premium received) but potentially large loss.",
      "Break-even for a long call: strike + premium. For a long put: strike minus premium."
    ],
    "presets": [
      {
        "label": "Long Call",
        "description": "Right to buy — profit if stock rises above break-even"
      },
      {
        "label": "Long Put",
        "description": "Right to sell — profit if stock falls below break-even"
      },
      {
        "label": "Covered Call",
        "description": "Own the stock, sell a call — generate income, cap upside"
      },
      {
        "label": "Protective Put",
        "description": "Own the stock, buy a put — floor the downside at a cost"
      }
    ]
  },
  "finance/risk-return": {
    "steps": [
      {
        "action": "Drag an asset dot on the chart",
        "effect": "Its risk-return position updates; the Sharpe ratio in the table recalculates"
      },
      {
        "action": "Slide the risk-free rate",
        "effect": "All Sharpe ratios shift — the Capital Market Line rotates around the y-axis intercept"
      },
      {
        "action": "Observe the Capital Market Line",
        "effect": "Assets above the line have better risk-adjusted return than the best single asset"
      }
    ],
    "notice": [
      "Higher Sharpe ratio means more return per unit of risk taken above the risk-free rate.",
      "The Capital Market Line shows the best achievable return for each level of risk.",
      "Assets below the CML are inefficient — a combination of the risk-free asset and the tangency portfolio does better."
    ],
    "presets": [
      {
        "label": "Stocks + Bonds",
        "description": "Classic two-asset mix with moderate risk-free rate"
      },
      {
        "label": "All equity",
        "description": "Multiple equity-like assets across risk spectrum"
      },
      {
        "label": "Conservative",
        "description": "Lower-risk assets including cash and short bonds"
      }
    ]
  },
  "geometry/linear-transform": {
    "steps": [
      {
        "action": "Drag the i-hat arrow (red) to a new position",
        "effect": "The entire grid shears, and the matrix first column updates"
      },
      {
        "action": "Drag the j-hat arrow (blue) to a new position",
        "effect": "The grid shears along the other axis and the second column updates"
      },
      {
        "action": "Watch the parallelogram area and determinant panel",
        "effect": "The det value shows how much areas scale — negative means orientation flipped"
      },
      {
        "action": "Observe the sample point v = (1, 1) marker",
        "effect": "Its transformed position v' is computed from the matrix in real time"
      }
    ],
    "notice": [
      "When i-hat and j-hat overlap, det = 0 — the plane collapses to a line",
      "A rotation keeps both vectors at unit length and det = 1"
    ],
    "presets": [
      {
        "label": "Identity",
        "description": "No transformation"
      },
      {
        "label": "Rotation 90°",
        "description": "Pure rotation, det = 1, area unchanged"
      },
      {
        "label": "Shear",
        "description": "Area unchanged, but shape distorts"
      },
      {
        "label": "Reflection",
        "description": "Horizontal flip, det = -1"
      }
    ]
  },
  "graph/astar": {
    "steps": [
      {
        "action": "Click any empty cell to toggle a wall on or off",
        "effect": "The grid updates — walls block pathfinding"
      },
      {
        "action": "Drag the start or end marker to a new cell",
        "effect": "The algorithm resets and re-runs from the new positions"
      },
      {
        "action": "Click play",
        "effect": "A* expands cells in f = g + h order — watch the open set narrow toward the goal"
      },
      {
        "action": "Switch heuristic to Zero",
        "effect": "Zero heuristic = Dijkstra — it explores many more cells before finding the path"
      },
      {
        "action": "Hover over explored cells",
        "effect": "See the g, h, and f cost values for each cell"
      }
    ],
    "notice": [
      "Manhattan heuristic works best on grids with 4-directional movement.",
      "Zero heuristic turns A* into Dijkstra — optimal but explores far more cells."
    ],
    "presets": [
      {
        "label": "Empty",
        "description": "Open grid — heuristic focuses the search directly at the goal"
      },
      {
        "label": "With obstacle",
        "description": "L-shaped wall — A* routes around efficiently"
      },
      {
        "label": "Dijkstra mode",
        "description": "Zero heuristic on open grid — compare cell count with Manhattan"
      }
    ]
  },
  "graph/bfs-dfs": {
    "steps": [
      {
        "action": "Click a node to set it as the start",
        "effect": "Both BFS and DFS reset with that node as the frontier"
      },
      {
        "action": "Click step forward",
        "effect": "Both algorithms advance one move — watch queue and stack update separately"
      },
      {
        "action": "Hover over visited nodes",
        "effect": "Tooltip shows discovery order — compare BFS vs DFS numbering"
      },
      {
        "action": "Switch to the Grid preset",
        "effect": "BFS expands outward like a ripple; DFS probes a single corridor first"
      }
    ],
    "notice": [
      "BFS finds shortest paths in unweighted graphs; DFS does not guarantee this.",
      "The only algorithmic difference is queue (BFS) vs stack (DFS)."
    ],
    "presets": [
      {
        "label": "Tree",
        "description": "Classic 7-node binary tree — clear layer-by-layer contrast"
      },
      {
        "label": "Grid",
        "description": "3x3 grid — BFS ripple pattern is most visible here"
      },
      {
        "label": "Cycle",
        "description": "Random graph with back-edges — watch how each handles cycles"
      }
    ]
  },
  "matrix/basis-change": {
    "steps": [
      {
        "action": "Drag the e1 or e2 basis vectors on the plane",
        "effect": "The new coordinate grid redraws and the coordinates of v in the new basis update"
      },
      {
        "action": "Type new values for vector v",
        "effect": "The vector moves in standard space; its new-basis coordinates recalculate"
      },
      {
        "action": "Toggle \"show both grids\" to compare standard and new-basis views side by side",
        "effect": "Both grids appear simultaneously, showing the same v from two perspectives"
      },
      {
        "action": "Try making e1 and e2 parallel",
        "effect": "The basis becomes singular — coordinates in the new basis are undefined"
      }
    ],
    "notice": [
      "The vector arrow in standard space never moves — only its coordinate labels change",
      "When the new basis is orthogonal, the coordinate axes look like a simple rotation of the standard grid"
    ],
    "presets": [
      {
        "label": "Standard basis",
        "description": "New basis identical to standard — no change in coordinates"
      },
      {
        "label": "Rotated 45°",
        "description": "Diagonal basis at equal scale"
      },
      {
        "label": "Stretched",
        "description": "Non-uniform scale on each axis"
      }
    ]
  },
  "matrix/determinant": {
    "steps": [
      {
        "action": "Type new values into the 2×2 matrix cells",
        "effect": "The parallelogram on the plane resizes and the determinant value updates"
      },
      {
        "action": "Watch the parallelogram fill color",
        "effect": "Blue means positive det, red means orientation flipped, gray means collapsed to zero"
      },
      {
        "action": "Click a preset chip to load a named configuration",
        "effect": "The matrix and visualization jump to that example immediately"
      }
    ],
    "notice": [
      "Notice that when det = 0, both column vectors point in the same direction — the parallelogram flattens to a line",
      "The area of the parallelogram equals |det|, regardless of sign"
    ],
    "presets": [
      {
        "label": "Identity",
        "description": "det = 1, unit square preserved"
      },
      {
        "label": "Shear",
        "description": "det = 1, area unchanged but shape distorted"
      },
      {
        "label": "Singular",
        "description": "det = 0, collapses to a line"
      },
      {
        "label": "Reflection",
        "description": "det = -1, orientation flipped"
      }
    ]
  },
  "matrix/eigenvalue": {
    "steps": [
      {
        "action": "Edit the matrix entries directly",
        "effect": "The characteristic polynomial, eigenvalues, and eigenvectors update in real time"
      },
      {
        "action": "Click a preset to switch matrix type",
        "effect": "The visualization switches between real eigenvectors and complex spiral behavior"
      },
      {
        "action": "Observe the eigenvector arrows on the plane",
        "effect": "Eigenvectors stay on their own axes — other test vectors rotate away from theirs"
      },
      {
        "action": "Watch the discriminant indicator",
        "effect": "When trace² − 4·det < 0, eigenvalues are complex and no real eigenvectors exist"
      }
    ],
    "notice": [
      "When eigenvalues are complex, vectors spiral rather than staying on a fixed axis",
      "A symmetric matrix always has real eigenvalues and orthogonal eigenvectors"
    ],
    "presets": [
      {
        "label": "Symmetric",
        "description": "Real orthogonal eigenvectors"
      },
      {
        "label": "Diagonal",
        "description": "Eigenvectors align with axes"
      },
      {
        "label": "Rotation",
        "description": "Complex eigenvalues — no real eigenvectors"
      },
      {
        "label": "Shear",
        "description": "Repeated eigenvalue, single eigenvector direction"
      }
    ]
  },
  "matrix/multiply": {
    "steps": [
      {
        "action": "Type values into matrix A or B",
        "effect": "The output matrix C updates instantly"
      },
      {
        "action": "Hover over any cell in the C matrix",
        "effect": "The contributing row and column highlight, and the dot product formula appears below"
      },
      {
        "action": "Click \"random\" to fill A or B with new values",
        "effect": "A new multiplication runs and det(A×B) updates"
      },
      {
        "action": "Click \"clear\" to reset a matrix to zeros",
        "effect": "The output collapses — a zero row or column propagates through the product"
      }
    ],
    "notice": [
      "Notice that det(A×B) always equals det(A) × det(B)",
      "When either matrix has det = 0, the product also has det = 0"
    ],
    "presets": [
      {
        "label": "Identity × Identity",
        "description": "Multiplying by identity leaves everything unchanged"
      },
      {
        "label": "Rotation × Scale",
        "description": "Rotate 90° then scale by 2"
      },
      {
        "label": "Zero matrix",
        "description": "One zero matrix collapses the entire product"
      },
      {
        "label": "Reflection × Reflection",
        "description": "Two reflections compose back to identity"
      }
    ]
  },
  "mechanics/newton-second": {
    "steps": [
      {
        "action": "Slide the applied force",
        "effect": "Force arrow grows — net force and acceleration update instantly"
      },
      {
        "action": "Slide the mass",
        "effect": "Same force, more mass → less acceleration. a = F_net / m"
      },
      {
        "action": "Toggle friction and adjust the friction coefficient μ",
        "effect": "Friction arrow appears — net force shrinks, acceleration drops"
      },
      {
        "action": "Observe the force diagram and readouts",
        "effect": "Weight, normal force, friction, and net force are labeled separately"
      }
    ],
    "notice": [
      "Double the force → double the acceleration (mass constant).",
      "Double the mass → half the acceleration (force constant).",
      "Friction force = μ × N. Enough friction can reduce net force to zero."
    ],
    "presets": [
      {
        "label": "No friction",
        "description": "Frictionless surface — full applied force becomes net force"
      },
      {
        "label": "With friction",
        "description": "Typical rubber-on-concrete μ ≈ 0.6"
      },
      {
        "label": "Heavy box",
        "description": "Large mass — same push barely moves it"
      },
      {
        "label": "Light puck",
        "description": "Low mass on ice — tiny force, large acceleration"
      }
    ]
  },
  "mechanics/projectile": {
    "steps": [
      {
        "action": "Slide the speed control",
        "effect": "Range and max height scale with v² — doubling speed quadruples range"
      },
      {
        "action": "Slide the angle control",
        "effect": "Parabola arc reshapes — watch range peak at 45° then fall symmetrically"
      },
      {
        "action": "Toggle the gravity preset (Earth / Moon / Mars)",
        "effect": "Lower gravity extends flight time and range — same angle, very different arc"
      },
      {
        "action": "Read the stats panel",
        "effect": "Range, max height, and flight time update in real time"
      }
    ],
    "notice": [
      "45° maximizes range on flat ground. Complementary angles (30° and 60°) give the same range.",
      "Horizontal and vertical components are independent — gravity acts only on v_y."
    ],
    "presets": [
      {
        "label": "Earth 45°",
        "description": "Standard launch at optimal range angle under Earth gravity"
      },
      {
        "label": "Moon gravity",
        "description": "Same launch on the Moon — g = 1.62 m/s²"
      },
      {
        "label": "Mars gravity",
        "description": "Mars gravity at g = 3.71 m/s²"
      },
      {
        "label": "Shallow 30°",
        "description": "Lower angle — same range as 60° but faster, flatter arc"
      }
    ]
  },
  "mechanics/shm": {
    "steps": [
      {
        "action": "Slide the amplitude to set the initial displacement",
        "effect": "Larger pull means more stored potential energy at the start"
      },
      {
        "action": "Adjust spring constant k and mass",
        "effect": "Natural frequency ω₀ = √(k/m) changes — watch the period shift"
      },
      {
        "action": "Increase the damping coefficient b",
        "effect": "Oscillations decay faster — cross critical damping to see overdamped behavior"
      },
      {
        "action": "Watch the energy bars (KE and PE)",
        "effect": "Kinetic and potential energy exchange continuously — total falls only when damped"
      }
    ],
    "notice": [
      "Total energy is constant in the undamped case. KE and PE exchange sinusoidally.",
      "Critical damping (b = 2√(mk)) gives the fastest return to rest without oscillation.",
      "Overdamped systems return to rest slower than critically damped ones."
    ],
    "presets": [
      {
        "label": "Undamped",
        "description": "Zero damping — oscillation continues indefinitely"
      },
      {
        "label": "Underdamped",
        "description": "Light damping — oscillations decay slowly over time"
      },
      {
        "label": "Critical",
        "description": "b = 2√(mk) — fastest return to rest without overshoot"
      },
      {
        "label": "Overdamped",
        "description": "Heavy damping — slow exponential return with no oscillation"
      }
    ]
  },
  "ml/bias-variance": {
    "steps": [
      {
        "action": "Drag the degree slider from 1 to 12",
        "effect": "The fitted curve changes shape — low degree underfits, high degree overfits"
      },
      {
        "action": "Observe train error vs validation error simultaneously",
        "effect": "Train error decreases monotonically; validation error forms a U-curve"
      },
      {
        "action": "Drag the noise slider higher",
        "effect": "Increases scatter in the data — the sweet spot degree shifts lower"
      },
      {
        "action": "Find the degree where validation error is minimum",
        "effect": "This is the sweet spot — best generalization for the current noise level"
      }
    ],
    "notice": [
      "Low degree means high bias — the model cannot capture the true curve shape.",
      "High degree means high variance — the model memorizes noise and fails on new data.",
      "The sweet spot minimizes validation error, not training error."
    ],
    "presets": [
      {
        "label": "Underfit (degree 1)",
        "description": "Linear model on sine data — maximum bias, minimum variance."
      },
      {
        "label": "Sweet spot (degree 4)",
        "description": "Balanced complexity — low validation error, good generalization."
      },
      {
        "label": "Overfit (degree 10)",
        "description": "Highly flexible model that chases noise — training error near zero, high val error."
      },
      {
        "label": "High noise",
        "description": "Same data with more noise — the sweet spot shifts and val error rises."
      }
    ]
  },
  "ml/decision-tree": {
    "steps": [
      {
        "action": "Select a class (0 or 1) then click the canvas to add a point",
        "effect": "Adds a labeled point; Gini impurity for the root region updates"
      },
      {
        "action": "Press the Best Split button",
        "effect": "Draws the single axis-aligned line that reduces weighted Gini the most"
      },
      {
        "action": "Press Step to apply the split and grow the tree one level",
        "effect": "Adds a new split region; observe Gini per leaf in the readout"
      },
      {
        "action": "Observe the weighted Gini value after each split",
        "effect": "Drops toward 0 as regions become purer — 0 means perfectly pure leaves"
      }
    ],
    "notice": [
      "Gini = 0 means a region contains only one class — perfect purity.",
      "Good splits reduce impurity most; the best split button shows the greedy optimum.",
      "Splits are always axis-aligned — diagonal boundaries require multiple cuts."
    ],
    "presets": [
      {
        "label": "2 classes easy",
        "description": "Well-separated classes — one split achieves near-zero Gini."
      },
      {
        "label": "Overlapping classes",
        "description": "Classes mix near the boundary — multiple splits needed to reduce Gini."
      }
    ]
  },
  "ml/feature-scaling": {
    "steps": [
      {
        "action": "Select a scaling method from the toggle",
        "effect": "Transforms the feature distributions — observe histograms shift and compress"
      },
      {
        "action": "Compare None vs Min-Max side by side",
        "effect": "Both features map to [0,1] under Min-Max, eliminating the scale difference"
      },
      {
        "action": "Switch to Z-Score and observe the centered distribution",
        "effect": "Each feature has mean 0 and standard deviation 1 after standardization"
      },
      {
        "action": "Switch dataset to Outlier-heavy then try Robust scaling",
        "effect": "Robust scaling uses median and IQR — outliers no longer compress the range"
      }
    ],
    "notice": [
      "Z-score assumes roughly normal distribution — heavy tails distort the result.",
      "Min-Max preserves zero and maps to [0,1], but one extreme outlier ruins the spread.",
      "Tree-based models are scale-invariant and do not require feature scaling."
    ],
    "presets": [
      {
        "label": "Income vs Age",
        "description": "Income in thousands (25–500) vs age (22–65) — dramatically different scales."
      },
      {
        "label": "Income vs Age — Min-Max",
        "description": "Both features mapped to [0,1] — scale difference eliminated."
      },
      {
        "label": "Income vs Age — Robust",
        "description": "Median-IQR scaling — better when income has outliers."
      }
    ]
  },
  "ml/gradient-descent": {
    "steps": [
      {
        "action": "Click anywhere on the contour plot",
        "effect": "Places the starting position; the ball begins from that point"
      },
      {
        "action": "Drag the learning rate slider",
        "effect": "Controls step size — small values converge slowly, large values may diverge"
      },
      {
        "action": "Toggle momentum on",
        "effect": "Adds velocity that accumulates across steps, helping escape flat regions"
      },
      {
        "action": "Switch the loss surface preset",
        "effect": "Changes the landscape — try Rosenbrock for a challenging narrow valley"
      },
      {
        "action": "Press Step or Play",
        "effect": "Advances one iteration or runs the full descent until convergence"
      }
    ],
    "notice": [
      "Too-high learning rate overshoots and diverges — watch the ball bounce out of the valley.",
      "Momentum helps escape flat regions and saddle points where gradients are tiny.",
      "Rosenbrock has a narrow curved valley; standard descent converges very slowly there."
    ],
    "presets": [
      {
        "label": "Bowl (convex)",
        "description": "Simple convex surface — gradient descent always finds the minimum."
      },
      {
        "label": "Saddle",
        "description": "Saddle point at origin — gradient magnitude near zero makes convergence stall."
      },
      {
        "label": "Rosenbrock",
        "description": "Narrow curved valley leading to (1,1) — a classic hard optimization case."
      },
      {
        "label": "Beale (flat region)",
        "description": "Flat region near the minimum — tiny gradients slow convergence drastically."
      }
    ]
  },
  "ml/kmeans": {
    "steps": [
      {
        "action": "Click on the canvas to add a point",
        "effect": "Inserts a new data point; the algorithm resets and re-initializes centroids"
      },
      {
        "action": "Adjust the K slider",
        "effect": "Changes the number of clusters — centroids are re-seeded immediately"
      },
      {
        "action": "Switch initialization strategy to Random or K-Means++",
        "effect": "Affects where centroids start; K-Means++ spreads seeds apart for better results"
      },
      {
        "action": "Press Step to advance one iteration",
        "effect": "Alternates between assign and update phases — watch centroids shift each step"
      }
    ],
    "notice": [
      "K-Means++ starts with smarter seeds, reducing the chance of poor local minima.",
      "Final clusters depend on initialization — try resetting with the same K to see variation.",
      "The rings preset is a hard case: K-Means assumes convex clusters and will fail on rings."
    ],
    "presets": [
      {
        "label": "3 blobs",
        "description": "Three well-separated Gaussian clusters — K-Means converges cleanly."
      },
      {
        "label": "Uniform",
        "description": "Points spread evenly — no true structure, observe arbitrary cluster formation."
      }
    ]
  },
  "ml/linear-regression": {
    "steps": [
      {
        "action": "Drag an existing point to a new position",
        "effect": "The regression line, slope, intercept, and R² all update immediately"
      },
      {
        "action": "Click on the empty canvas area to add a point",
        "effect": "Inserts a new observation; watch how R² and MSE respond"
      },
      {
        "action": "Drag a point far from the cluster",
        "effect": "Creates an outlier — observe how severely it pulls the regression line"
      },
      {
        "action": "Hover over a point to see its residual",
        "effect": "Shows the vertical distance from the point to the fitted line"
      }
    ],
    "notice": [
      "Outliers shift the line dramatically — OLS minimizes squared error, magnifying extremes.",
      "R² near 1 means the line explains nearly all variance; R² near 0 means no linear signal."
    ],
    "presets": [
      {
        "label": "Linear trend",
        "description": "Clean upward trend with low noise — high R², well-behaved regression."
      },
      {
        "label": "Noisy cloud",
        "description": "High scatter around the trend — moderate R², large MSE."
      },
      {
        "label": "Outlier-heavy",
        "description": "One extreme outlier pulls the line off the main trend — watch R² collapse."
      }
    ]
  },
  "ml/logistic-boundary": {
    "steps": [
      {
        "action": "Select a class (0 or 1) then click the canvas to add a point",
        "effect": "Inserts a labeled point; the decision boundary shifts to accommodate it"
      },
      {
        "action": "Drag an existing point toward the other class",
        "effect": "Creates overlap — watch the boundary navigate the region of maximum confusion"
      },
      {
        "action": "Try placing points in a curved arrangement",
        "effect": "Reveals the limit of logistic regression — it draws only a straight line"
      },
      {
        "action": "Observe the accuracy readout",
        "effect": "Shows fraction of points correctly classified by the current boundary"
      }
    ],
    "notice": [
      "Logistic regression draws a linear boundary — it cannot fit curved or ring-shaped separations.",
      "When classes overlap, the boundary sits in the densest confusion zone."
    ],
    "presets": [
      {
        "label": "Separable",
        "description": "Two well-separated blobs — high accuracy, clear margin."
      },
      {
        "label": "Overlapping",
        "description": "Classes interleave near the center — accuracy drops, boundary shifts."
      },
      {
        "label": "Curved boundary needed",
        "description": "Concentric arrangement — logistic regression cannot separate this."
      }
    ]
  },
  "ml/pca": {
    "steps": [
      {
        "action": "Drag a point to stretch the cloud diagonally",
        "effect": "PC1 arrow rotates to align with the new direction of most spread"
      },
      {
        "action": "Arrange points in a tight horizontal band",
        "effect": "PC1 points along x; explained variance ratio for PC1 rises toward 1"
      },
      {
        "action": "Arrange points in a circle",
        "effect": "No preferred axis — PC1 and PC2 explained variance ratios balance near 0.5"
      },
      {
        "action": "Observe the explained variance readout",
        "effect": "Shows what fraction of total variance each principal component captures"
      }
    ],
    "notice": [
      "PC1 captures the most variance; PC2 is orthogonal to PC1 and captures the remainder.",
      "PCA is linear — it cannot detect curved or cluster structure in the data."
    ],
    "presets": [
      {
        "label": "Elongated cloud",
        "description": "Strong diagonal trend — PC1 dominates with high explained variance."
      },
      {
        "label": "Horizontal spread",
        "description": "Variance concentrated along x-axis — PC1 points horizontally."
      },
      {
        "label": "Circular (no preferred axis)",
        "description": "Roughly equal variance in all directions — neither PC dominates."
      }
    ]
  },
  "ml/regularization": {
    "steps": [
      {
        "action": "Toggle between Ridge, Lasso, and None",
        "effect": "Switches the regularization type — coefficient bars update to show the change"
      },
      {
        "action": "Drag the lambda slider from 0 to the right",
        "effect": "Increases penalty strength — coefficients shrink as lambda grows"
      },
      {
        "action": "Set Lasso with high lambda",
        "effect": "Weak coefficients drop to exactly zero — Lasso performs feature selection"
      },
      {
        "action": "Compare the Ridge and Lasso coefficient bars at the same lambda",
        "effect": "Ridge shrinks all smoothly; Lasso zeros out the smaller ones first"
      }
    ],
    "notice": [
      "Lasso can set coefficients exactly to zero, effectively removing features from the model.",
      "Ridge shrinks all coefficients smoothly but never reaches zero.",
      "The best lambda is chosen by cross-validation in practice."
    ],
    "presets": [
      {
        "label": "No regularization",
        "description": "OLS fit — coefficients can grow large and overfit on polynomial features."
      },
      {
        "label": "Ridge moderate",
        "description": "L2 penalty at lambda=1 — all coefficients shrink, curve smooths out."
      },
      {
        "label": "Lasso heavy",
        "description": "L1 penalty at lambda=3 — several coefficients snap to zero."
      }
    ]
  },
  "ml/svm-margin": {
    "steps": [
      {
        "action": "Select a class (-1 or +1) then click to add a point",
        "effect": "Re-fits the SVM; the decision boundary and margin bands update"
      },
      {
        "action": "Drag a point from one class toward the other",
        "effect": "Narrows the margin — observe which points become support vectors"
      },
      {
        "action": "Drag the C slider from high to low",
        "effect": "Lower C allows more misclassifications in exchange for a wider margin"
      },
      {
        "action": "Hover over highlighted points",
        "effect": "Support vectors are marked — only these points define the boundary"
      }
    ],
    "notice": [
      "Wider margin means better generalization — SVM maximizes it explicitly.",
      "Only support vectors determine the decision boundary; other points are irrelevant.",
      "Low C allows violations but widens the margin — useful when classes overlap."
    ],
    "presets": [
      {
        "label": "Well separated",
        "description": "Large gap between classes — wide margin, clear support vectors."
      },
      {
        "label": "Close margin",
        "description": "Classes near each other — narrow margin, many support vectors."
      },
      {
        "label": "Non-separable (low C)",
        "description": "Classes overlap — low C allows violations for a wider soft margin."
      }
    ]
  },
  "search/binary": {
    "steps": [
      {
        "action": "Edit the target value",
        "effect": "Search resets — the window starts at the full array again"
      },
      {
        "action": "Click step forward",
        "effect": "One comparison runs — the window shrinks to the left or right half"
      },
      {
        "action": "Watch the lo, mid, hi indicators",
        "effect": "Each step eliminates half the remaining candidates"
      },
      {
        "action": "Try finding an edge value",
        "effect": "Elements at index 0 or n-1 require the maximum number of steps"
      }
    ],
    "notice": [
      "Binary search requires sorted input — the array auto-sorts on reset.",
      "Each step halves the search space: 16 elements need at most 4 comparisons."
    ],
    "presets": [
      {
        "label": "Small (8)",
        "description": "Short array — at most 3 comparisons to find any value"
      },
      {
        "label": "Medium (16)",
        "description": "Default array size — at most 4 comparisons"
      },
      {
        "label": "Find middle",
        "description": "Target is the exact midpoint value — found in 1 comparison"
      },
      {
        "label": "Find edge",
        "description": "Target at index 0 — requires max comparisons to reach"
      }
    ]
  },
  "search/hash-collision": {
    "steps": [
      {
        "action": "Type a key into the input field and press Enter",
        "effect": "The key hashes to a slot — watch the active cell light up"
      },
      {
        "action": "Add a second key that collides",
        "effect": "The collision counter increases and the slot shows the resolution strategy"
      },
      {
        "action": "Toggle between Chaining and Linear Probing",
        "effect": "The same keys arrange differently — chaining chains, probing finds the next open slot"
      },
      {
        "action": "Hover over a colliding slot",
        "effect": "See all keys stored there and the chain length or probe distance"
      }
    ],
    "notice": [
      "Load factor = keys / slots. Performance degrades above 0.75.",
      "Chaining tolerates high load; probing needs more empty slots to stay fast."
    ],
    "presets": [
      {
        "label": "Empty",
        "description": "Start with a blank table and add keys one by one"
      },
      {
        "label": "Load 50%",
        "description": "4 keys in 8 slots — typical healthy load factor"
      },
      {
        "label": "Collisions",
        "description": "Keys designed to collide — compare chaining vs probing"
      }
    ]
  },
  "signals/fourier-slider": {
    "steps": [
      {
        "action": "Slide the amplitude sliders for each harmonic",
        "effect": "The composite waveform reshapes as each frequency contributes more or less"
      },
      {
        "action": "Slide the phase sliders",
        "effect": "The harmonic shifts horizontally — the wave delays or advances without changing shape"
      },
      {
        "action": "Toggle individual harmonics on or off",
        "effect": "Hear and see which frequencies form each waveform feature"
      },
      {
        "action": "Click a preset chip to load a named waveform",
        "effect": "The sliders jump to the exact amplitudes needed to approximate that wave"
      }
    ],
    "notice": [
      "A square wave uses only odd harmonics — 1st, 3rd, 5th — with amplitudes 1/n",
      "Adding more harmonics sharpens the edges, but they never become perfectly vertical"
    ],
    "presets": [
      {
        "label": "Square wave",
        "description": "Odd harmonics with 1/n amplitude"
      },
      {
        "label": "Sawtooth",
        "description": "All harmonics with 1/n amplitude"
      },
      {
        "label": "Triangle",
        "description": "Odd harmonics with 1/n² amplitude"
      }
    ]
  },
  "signals/sampling": {
    "steps": [
      {
        "action": "Slide the signal frequency",
        "effect": "Original signal oscillates faster — Nyquist rate (shown) rises with it"
      },
      {
        "action": "Slide the sample rate below the Nyquist rate",
        "effect": "Aliasing indicator activates — reconstructed signal appears at the wrong frequency"
      },
      {
        "action": "Raise sample rate back above 2 × signal frequency",
        "effect": "Reconstruction matches the original — aliasing disappears"
      },
      {
        "action": "Observe the three overlaid curves",
        "effect": "Original (solid), sample dots, and reconstructed (dashed) show the error clearly"
      }
    ],
    "notice": [
      "Nyquist theorem: sample rate must be at least 2 × signal frequency to reconstruct accurately.",
      "The alias frequency = |f_signal − round(f_signal / f_s) × f_s|.",
      "Audio CDs use 44.1 kHz to cover the 20 kHz human hearing range (slightly more than 2×)."
    ],
    "presets": [
      {
        "label": "Above Nyquist",
        "description": "Sample rate well above 2× — clean reconstruction"
      },
      {
        "label": "At Nyquist",
        "description": "Exactly 2× — reconstruction is technically possible but marginal"
      },
      {
        "label": "Aliased",
        "description": "Below Nyquist — reconstructed frequency is wrong"
      }
    ]
  },
  "sorting/bubble-step": {
    "steps": [
      {
        "action": "Edit any number in the input row",
        "effect": "The array resets and sorting starts fresh from the new values"
      },
      {
        "action": "Click play",
        "effect": "Each tick advances one comparison — watch the highlighted pair"
      },
      {
        "action": "Drag the speed slider right",
        "effect": "Steps fire faster — useful for watching the sorted boundary grow"
      },
      {
        "action": "Observe the sage-colored region",
        "effect": "Each pass locks one more element into its final position at the right"
      }
    ],
    "notice": [
      "Each full pass guarantees the largest unsorted element reaches its final slot.",
      "Compares always reach O(n²) regardless of input order."
    ],
    "presets": [
      {
        "label": "Nearly sorted",
        "description": "One swap away — best-case neighbor"
      },
      {
        "label": "Reversed",
        "description": "Worst case — maximum swaps needed"
      },
      {
        "label": "Random",
        "description": "Average case with mixed values"
      }
    ]
  },
  "sorting/merge-step": {
    "steps": [
      {
        "action": "Edit values in the array input",
        "effect": "The merge tree resets — leaf segments show each single element"
      },
      {
        "action": "Click step forward",
        "effect": "One merge pass completes — adjacent segments combine into larger sorted blocks"
      },
      {
        "action": "Click play for continuous mode",
        "effect": "Watch the sorted window double in size each pass until complete"
      },
      {
        "action": "Observe the compares and swaps counters",
        "effect": "Compare count stays O(n log n) regardless of input order"
      }
    ],
    "notice": [
      "Unlike Quicksort, Merge Sort has no worst case — O(n log n) always.",
      "Each pass merges pairs of sorted blocks, doubling the sorted window size."
    ],
    "presets": [
      {
        "label": "8 random",
        "description": "Average-case behavior"
      },
      {
        "label": "Powers of 2",
        "description": "Clean merge passes — each level combines evenly"
      },
      {
        "label": "Descending",
        "description": "Every merge step requires active comparisons"
      }
    ]
  },
  "sorting/quicksort-step": {
    "steps": [
      {
        "action": "Edit values in the array input",
        "effect": "The partition tree resets to the new unsorted array"
      },
      {
        "action": "Click step forward",
        "effect": "One partition completes — pivot lands in its final position"
      },
      {
        "action": "Switch pivot strategy to Last element",
        "effect": "Try an already-sorted array and watch the recursion tree go deep"
      },
      {
        "action": "Observe the recursion depth counter",
        "effect": "Median-of-3 typically produces shallower, more balanced trees"
      }
    ],
    "notice": [
      "Last-element pivot hits O(n²) on sorted or reverse-sorted input.",
      "Median-of-3 avoids the worst case without randomness."
    ],
    "presets": [
      {
        "label": "Random 9",
        "description": "Average-case behavior for last-element pivot"
      },
      {
        "label": "Already sorted",
        "description": "Worst case for last-element pivot — try switching strategies"
      },
      {
        "label": "Reversed",
        "description": "Also worst case for last-element pivot"
      },
      {
        "label": "Median-3",
        "description": "Same reversed input — watch balanced splits with median-of-3"
      }
    ]
  },
  "sorting/race": {
    "steps": [
      {
        "action": "Edit values in the array input",
        "effect": "All four panels reset and wait for a new race"
      },
      {
        "action": "Click play",
        "effect": "All four algorithms step simultaneously — each at its own pace"
      },
      {
        "action": "Watch the four panels",
        "effect": "Quicksort and Merge Sort finish visibly before Bubble and Insertion"
      },
      {
        "action": "Try the Long preset",
        "effect": "At n=20 the gap between O(n log n) and O(n²) becomes dramatic"
      }
    ],
    "notice": [
      "Merge and Quick finish far before the quadratic algorithms for n >= 16.",
      "Insertion Sort beats Bubble Sort — same complexity, lower constant factor."
    ],
    "presets": [
      {
        "label": "Short (8)",
        "description": "Small array — all algorithms finish close together"
      },
      {
        "label": "Medium (16)",
        "description": "O(n log n) advantage starts to show"
      },
      {
        "label": "Long (20)",
        "description": "Quadratic algorithms fall far behind"
      }
    ]
  },
  "structures/beam-bending": {
    "steps": [
      {
        "action": "Drag the load position slider along the beam",
        "effect": "Load arrow moves — reaction forces and diagrams recalculate"
      },
      {
        "action": "Change the support type (simply supported / cantilever / fixed-fixed)",
        "effect": "Boundary conditions change — deflected shape and diagrams transform completely"
      },
      {
        "action": "Adjust load magnitude and beam length",
        "effect": "Deflection grows cubically with length — doubling length increases deflection 8×"
      },
      {
        "action": "Observe the moment and shear diagrams below the beam",
        "effect": "Max moment appears where shear crosses zero"
      }
    ],
    "notice": [
      "Max moment occurs where shear crosses zero.",
      "Max deflection for a simply supported beam with central load is PL³ / (48EI).",
      "Fixed-fixed beams deflect much less than simply supported beams under the same load."
    ],
    "presets": [
      {
        "label": "Simply supported",
        "description": "Pinned at both ends — classic textbook beam"
      },
      {
        "label": "Cantilever",
        "description": "Fixed at the wall, free at the tip — max deflection at the free end"
      },
      {
        "label": "Fixed-fixed",
        "description": "Both ends clamped — stiffest configuration, smallest deflection"
      },
      {
        "label": "Point load at tip",
        "description": "Cantilever with load at the free end — worst case deflection"
      }
    ]
  },
  "thermal/heat-diffusion": {
    "steps": [
      {
        "action": "Adjust the left and right boundary temperatures",
        "effect": "Steady-state profile shifts — linear gradient from hot end to cold end"
      },
      {
        "action": "Switch material (copper / steel / wood)",
        "effect": "Thermal diffusivity α changes — diffusion time readout shows how fast equilibrium is reached"
      },
      {
        "action": "Observe the color gradient along the rod",
        "effect": "Temperature profile animates from initial state toward the linear steady state"
      }
    ],
    "notice": [
      "Thermal diffusivity α = k/(ρc_p) controls how fast heat spreads — copper is ~900× faster than wood.",
      "Steady state is always a linear profile from T_left to T_right.",
      "Diffusion time scale is proportional to L²/α — longer rod or lower α means much slower equilibration."
    ],
    "presets": [
      {
        "label": "Copper (fast)",
        "description": "High diffusivity metal — equilibrates quickly"
      },
      {
        "label": "Steel",
        "description": "Moderate diffusivity — slower than copper but faster than wood"
      },
      {
        "label": "Wood (slow)",
        "description": "Insulating material — heat diffuses very slowly"
      }
    ]
  },
  "tree/heapify": {
    "steps": [
      {
        "action": "Click Push and enter a value",
        "effect": "The new node appears at the bottom-left and sifts up until heap order is satisfied"
      },
      {
        "action": "Click Pop",
        "effect": "The root is removed, the last node takes its place, and sifts down"
      },
      {
        "action": "Toggle Min / Max heap",
        "effect": "The tree re-orders so the minimum or maximum sits at the root"
      },
      {
        "action": "Observe the array row below the tree",
        "effect": "Index 2i+1 and 2i+2 are children; (i-1)/2 is the parent"
      }
    ],
    "notice": [
      "Array index 2i+1 = left child, 2i+2 = right child, (i-1)/2 = parent.",
      "Both push and pop touch at most O(log n) nodes — the tree height."
    ],
    "presets": [
      {
        "label": "Empty",
        "description": "Start from scratch — push values to build the heap"
      },
      {
        "label": "Random 7",
        "description": "Seven pre-loaded values in a valid min-heap"
      },
      {
        "label": "Max heap",
        "description": "Same values rearranged for max-heap property"
      }
    ]
  },
  "tree/recursion-unwind": {
    "steps": [
      {
        "action": "Pick a function from the selector",
        "effect": "The call tree and frame stack reset for the chosen function"
      },
      {
        "action": "Adjust n with the input",
        "effect": "More frames push onto the stack before unwinding begins"
      },
      {
        "action": "Click step forward",
        "effect": "One frame pushes or pops — watch active, pending, and returned states"
      },
      {
        "action": "Observe the call tree panel",
        "effect": "Each node represents one frame; depth shows how deep recursion goes"
      }
    ],
    "notice": [
      "Base case stops recursion — without it, frames push until the stack overflows.",
      "Each frame remembers its pending work until the recursive call returns."
    ],
    "presets": [
      {
        "label": "Factorial(5)",
        "description": "Linear recursion — one frame at a time, clean unwind"
      },
      {
        "label": "Fibonacci(6)",
        "description": "Tree recursion — each call spawns two sub-calls"
      },
      {
        "label": "Binary search(8)",
        "description": "Divide-and-conquer recursion — log-depth halving"
      }
    ]
  },
  "vector/cross-product": {
    "steps": [
      {
        "action": "Type new x, y, z values for vector A",
        "effect": "The cross product vector C recomputes and the parallelogram area updates"
      },
      {
        "action": "Type new values for vector B",
        "effect": "C rotates to stay perpendicular to both A and B"
      },
      {
        "action": "Swap A and B using the swap button",
        "effect": "The result vector C flips to the opposite direction — anticommutativity in action"
      },
      {
        "action": "Make A and B parallel by setting matching directions",
        "effect": "The result drops to zero — parallel vectors span no area"
      }
    ],
    "notice": [
      "A×B = −(B×A): swapping operands negates the result",
      "The magnitude |A×B| equals the area of the parallelogram spanned by A and B"
    ],
    "presets": [
      {
        "label": "i × j = k",
        "description": "Standard basis cross product"
      },
      {
        "label": "Parallel",
        "description": "Same direction — result is zero vector"
      },
      {
        "label": "Anti-parallel",
        "description": "Opposite direction — result is also zero"
      }
    ]
  },
  "vector/dot-product": {
    "steps": [
      {
        "action": "Drag vector A to a new direction",
        "effect": "The angle between A and B updates and the dot product recalculates"
      },
      {
        "action": "Drag vector B to a new direction",
        "effect": "The projection shadow of A onto B moves along with the sign indicator"
      },
      {
        "action": "Point A and B in opposite directions",
        "effect": "The dot product becomes negative — the angle exceeds 90°"
      }
    ],
    "notice": [
      "When perpendicular, the dot product is exactly zero regardless of magnitudes",
      "The dot product equals |A||B|cos(θ) — only the angle and lengths matter, not position"
    ],
    "presets": [
      {
        "label": "Parallel",
        "description": "Dot product = |A||B|, maximum alignment"
      },
      {
        "label": "Perpendicular",
        "description": "Dot product = 0"
      },
      {
        "label": "Opposite",
        "description": "Dot product negative, angle = 180°"
      },
      {
        "label": "45° angle",
        "description": "Partial alignment"
      }
    ]
  },
  "vector/projection": {
    "steps": [
      {
        "action": "Drag vector u (the one being projected)",
        "effect": "The shadow on v moves, and the scalar and vector projection values update"
      },
      {
        "action": "Drag vector v (the target direction)",
        "effect": "The projection axis rotates — watch how the shadow length changes"
      },
      {
        "action": "Toggle unit vector mode",
        "effect": "v is normalized to length 1, showing that projection direction is independent of v's magnitude"
      },
      {
        "action": "Observe the perpendicular component arrow",
        "effect": "It always meets the projection at a right angle — u decomposes into two orthogonal parts"
      }
    ],
    "notice": [
      "When u and v are perpendicular, the projection is zero — u casts no shadow in v's direction",
      "Doubling |v| does not change proj_v(u), but it does change the scalar projection formula denominator"
    ],
    "presets": [
      {
        "label": "Parallel",
        "description": "u along v — full projection, no perpendicular component"
      },
      {
        "label": "Perpendicular",
        "description": "Projection = zero"
      },
      {
        "label": "45° angle",
        "description": "Equal split between projection and perpendicular"
      }
    ]
  }
};
