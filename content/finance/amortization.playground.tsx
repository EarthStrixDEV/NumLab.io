import React from 'react';
import { definePlayground, z } from '@numlab/playground';
import AmortizationView from './amortization-view.client';

// ─── Types ───────────────────────────────────────────────────────────────────

type AmortState = {
  loanAmount: number;
  annualRate: number;
  termMonths: number;
  extraPayment: number;
};

type YearBucket = {
  label: string;
  principal: number;
  interest: number;
};

type AmortResult = {
  monthlyPayment: number;
  totalPaid: number;
  totalInterest: number;
  yearBuckets: YearBucket[];
  balancePoints: { x: number; y: number }[];
  paidPoints: { x: number; y: number }[];
  extraMonthlyPayment: number;
  extraPayoffMonth: number | null;
  extraInterestSaved: number;
};

// ─── Helpers ─────────────────────────────────────────────────────────────────

function computeSchedule(
  principal: number,
  annualRate: number,
  termMonths: number,
  extraPayment: number
): {
  monthlyPayment: number;
  totalPaid: number;
  totalInterest: number;
  schedule: { month: number; principal: number; interest: number; balance: number }[];
  payoffMonth: number | null;
} {
  const r = annualRate / 100 / 12;
  if (r === 0) {
    const mp = principal / termMonths;
    const schedule = Array.from({ length: termMonths }, (_, i) => ({
      month: i + 1,
      principal: mp,
      interest: 0,
      balance: principal - mp * (i + 1),
    }));
    return { monthlyPayment: mp, totalPaid: principal, totalInterest: 0, schedule, payoffMonth: null };
  }

  const monthlyPayment =
    (principal * r * Math.pow(1 + r, termMonths)) /
    (Math.pow(1 + r, termMonths) - 1);

  let balance = principal;
  const schedule: { month: number; principal: number; interest: number; balance: number }[] = [];
  let payoffMonth: number | null = null;
  let totalPaid = 0;
  let totalInterest = 0;

  for (let m = 1; m <= termMonths && balance > 0.01; m++) {
    const interest = balance * r;
    const extra = Math.min(extraPayment, Math.max(0, balance - (monthlyPayment - interest)));
    const principalPaid = Math.min(monthlyPayment - interest + extra, balance);
    balance = Math.max(0, balance - principalPaid);
    totalPaid += principalPaid + interest;
    totalInterest += interest;
    schedule.push({ month: m, principal: principalPaid, interest, balance });
    if (balance <= 0.01 && payoffMonth === null && extraPayment > 0) {
      payoffMonth = m;
    }
  }

  return { monthlyPayment, totalPaid, totalInterest, schedule, payoffMonth };
}

// ─── Playground definition ────────────────────────────────────────────────────

export default definePlayground<AmortState, AmortResult>({
  slug: 'finance/amortization',
  title: 'Loan Amortization',
  tagline: 'Input a loan. See exactly how much goes to interest each month.',
  domain: 'financial',
  tags: ['loan', 'interest'],
  featured: true,

  initialState: {
    loanAmount: 250000,
    annualRate: 6.5,
    termMonths: 360,
    extraPayment: 0,
  },

  stateSchema: z.object({
    loanAmount: z.number().min(1),
    annualRate: z.number().min(0).max(50),
    termMonths: z.number().min(1).max(600),
    extraPayment: z.number().min(0).max(10000),
  }),

  compute: ({ loanAmount, annualRate, termMonths, extraPayment }): AmortResult => {
    // Base schedule (no extra)
    const base = computeSchedule(loanAmount, annualRate, termMonths, 0);
    // Schedule with extra payment
    const withExtra = computeSchedule(loanAmount, annualRate, termMonths, extraPayment);

    // Build year buckets — group months into years (max 30 buckets)
    const bucketsMap: Map<number, { principal: number; interest: number }> = new Map();
    for (const row of base.schedule) {
      const year = Math.ceil(row.month / 12);
      const existing = bucketsMap.get(year) ?? { principal: 0, interest: 0 };
      bucketsMap.set(year, {
        principal: existing.principal + row.principal,
        interest: existing.interest + row.interest,
      });
    }

    // Subsample to max 30 buckets for readability
    const allYears = Array.from(bucketsMap.entries()).sort((a, b) => a[0] - b[0]);
    const bucketStride = Math.max(1, Math.ceil(allYears.length / 30));
    const yearBuckets: YearBucket[] = [];
    for (let i = 0; i < allYears.length; i += bucketStride) {
      const slice = allYears.slice(i, i + bucketStride);
      const label =
        bucketStride === 1
          ? `Y${slice[0][0]}`
          : `Y${slice[0][0]}-${slice[slice.length - 1][0]}`;
      yearBuckets.push({
        label,
        principal: slice.reduce((s, [, v]) => s + v.principal, 0),
        interest: slice.reduce((s, [, v]) => s + v.interest, 0),
      });
    }

    // Balance and paid-so-far curves (sample every 6 months for perf)
    const balancePoints: { x: number; y: number }[] = [];
    const paidPoints: { x: number; y: number }[] = [];
    balancePoints.push({ x: 0, y: loanAmount });
    paidPoints.push({ x: 0, y: 0 });
    let cumPaid = 0;
    for (let i = 0; i < base.schedule.length; i++) {
      const row = base.schedule[i];
      cumPaid += row.principal + row.interest;
      if (i % 6 === 5 || i === base.schedule.length - 1) {
        balancePoints.push({ x: row.month, y: Math.max(0, row.balance) });
        paidPoints.push({ x: row.month, y: cumPaid });
      }
    }

    const extraInterestSaved =
      extraPayment > 0 ? base.totalInterest - withExtra.totalInterest : 0;

    return {
      monthlyPayment: base.monthlyPayment,
      totalPaid: base.totalPaid,
      totalInterest: base.totalInterest,
      yearBuckets,
      balancePoints,
      paidPoints,
      extraMonthlyPayment: extraPayment,
      extraPayoffMonth: withExtra.payoffMonth,
      extraInterestSaved,
    };
  },

  render: (ctx) => <AmortizationView ctx={ctx} />,

  howToPlay: {
    intro: 'Fixed-rate loan. Each payment splits between interest and principal — the ratio shifts month by month.',
    steps: [
      {
        action: 'Slide the loan amount',
        effect: 'Monthly payment scales proportionally; total interest paid updates in the summary',
        icon: 'slide',
      },
      {
        action: 'Slide the annual rate up and down',
        effect: 'Observe how interest total changes dramatically — rate compounds across the full term',
        icon: 'slide',
      },
      {
        action: 'Slide the term (months)',
        effect: 'Shorter terms raise the monthly payment but cut total interest paid significantly',
        icon: 'slide',
      },
      {
        action: 'Add an extra monthly payment',
        effect: 'See how many months are shaved off and how much interest is saved',
        icon: 'slide',
      },
    ],
    notice: [
      'Early payments are mostly interest. The principal payoff accelerates only in the later years.',
      'Extra principal payments are most valuable early in the loan when the balance is highest.',
      'Total interest paid can exceed the original loan amount for long, high-rate loans.',
    ],
  },

  presets: [
    {
      label: 'Mortgage 30y',
      description: '30-year fixed mortgage at a moderate rate',
      state: { loanAmount: 400000, annualRate: 7, termMonths: 360, extraPayment: 0 },
    },
    {
      label: 'Auto loan 5y',
      description: 'Typical car loan over 60 months',
      state: { loanAmount: 35000, annualRate: 6, termMonths: 60, extraPayment: 0 },
    },
    {
      label: 'Extra payment effect',
      description: 'Mortgage with $500 extra monthly — note interest saved',
      state: { loanAmount: 300000, annualRate: 6.5, termMonths: 360, extraPayment: 500 },
    },
  ],

  explain: [
    'A fixed-rate amortizing loan has a constant monthly payment that covers both interest and principal. ',
    'Early payments are heavily weighted toward interest because interest is calculated on the full remaining balance. ',
    'As the balance decreases, less goes to interest and more to principal each month.',
    '\n\n',
    'Monthly payment formula: M = P · r(1+r)^n / ((1+r)^n − 1) where P is principal, ',
    'r is the monthly rate (annual / 12), and n is number of months. ',
    'Making extra principal payments reduces the balance faster, ',
    'which reduces future interest charges — front-loaded interest makes early extra payments most valuable.',
  ].join(''),

  codeCompanion: {
    language: 'python',
    source: [
      '# Amortization schedule',
      'P, annual_rate, n_months = 250_000, 0.065, 360',
      'r = annual_rate / 12',
      '',
      '# Monthly payment',
      'M = P * r * (1+r)**n_months / ((1+r)**n_months - 1)',
      'print(f"Monthly payment: ${M:,.2f}")',
      '',
      '# Build schedule',
      'balance = P',
      'total_interest = 0',
      'for month in range(1, n_months + 1):',
      '    interest = balance * r',
      '    principal = M - interest',
      '    balance -= principal',
      '    total_interest += interest',
      '',
      'print(f"Total interest: ${total_interest:,.0f}")',
    ].join('\n'),
  },

  checkYourself: [
    {
      prompt:
        'At the beginning of a mortgage, most of the monthly payment goes to which component?',
      options: [
        'Interest',
        'Principal',
        'It is split exactly 50/50',
        'Fees and insurance',
      ],
      correct: 0,
    },
    {
      prompt:
        'Making extra principal payments early in a loan saves the most interest because:',
      options: [
        'It reduces the balance on which future interest is calculated',
        'The bank lowers the interest rate as a reward',
        'It shortens the loan term by a fixed number of months',
        'Extra payments reduce the monthly payment amount',
      ],
      correct: 0,
    },
  ],
});
