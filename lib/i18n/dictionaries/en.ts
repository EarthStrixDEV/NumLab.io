export const en: {
  nav: { browse: string; about: string; github: string; start: string; searchPlaceholder: string };
  home: {
    eyebrow: string;
    titleA: string;
    titleB: string;
    titleC: string;
    sub: string;
    ctaBrowse: string;
    ctaHowItWorks: string;
    philosophy: {
      eyebrow: string;
      items: Array<{ num: string; heading: string; text: string }>;
    };
    popular: { eyebrow: string; heading: string; all: string };
    manifesto: {
      heading: string; headingEm: string;
      removedA: string; addedA: string;
      removedB: string; addedB: string;
      removedC: string; addedC: string;
      removedD: string; addedD: string;
      labelRemoved: string; labelAdded: string;
    };
  };
  browse: {
    eyebrow: string;
    h1: string;
    sub: string;
    filters: {
      domain: string; tag: string; sort: string;
      sortDefault: string; sortAZ: string;
      moreTags: string; resultCount: string;
      noResults: string; clearFilters: string;
    };
  };
  about: {
    eyebrow: string;
    h1: string;
    sections: {
      what: { p1: string; p2: string; p3: string };
      principles: {
        eyebrow: string; h2: string;
        items: Array<{ num: string; heading: string; text: string }>;
      };
      contribute: { eyebrow: string; h2: string; p1: string; p2: string; p3: string; github: string };
      license: { h2: string; text: string; mit: string; cc: string };
    };
  };
  footer: { license: string; home: string; github: string; contribute: string; license_link: string; rss: string };
  notFound: { h1: string; h1em: string; sub: string; goHome: string; browse: string; suggestionsLabel: string };
  domains: { math: string; algorithms: string; ml: string; dl: string; engineering: string; financial: string };
  howToPlay: { label: string; stepCount: string; notice: string };
  checkYourself: { label: string; submit: string; correct: string; incorrect: string };
  tryInCode: { label: string };
  explain: { label: string };
  locale: { switch: string; en: string; th: string; zh: string; ko: string; ja: string };
  theme: { light: string; dark: string };
  controls: {
    play: string; pause: string; reset: string; step: string;
    speed: string; slow: string; normal: string; fast: string;
    restart: string;
  };
  stats: {
    compares: string; swaps: string; epoch: string; loss: string;
    accuracy: string; step: string; done: string;
  };
} = {
  nav: {
    browse: 'Browse',
    about: 'About',
    github: 'GitHub',
    start: 'start()',
    searchPlaceholder: 'search playgrounds...',
  },
  home: {
    eyebrow: 'sixty playgrounds · no lessons · no logins',
    titleA: 'See it happen.',
    titleB: 'Touch it.',
    titleC: 'Understand.',
    sub: 'A library of interactive playgrounds for CS and math. Edit an input, watch the result update — no reading required.',
    ctaBrowse: 'browse playgrounds',
    ctaHowItWorks: 'how it works',
    philosophy: {
      eyebrow: 'the philosophy',
      items: [
        {
          num: '01',
          heading: 'No progression',
          text: "Every playground is a standalone tool. There is no course to follow, no order to respect. Open what looks interesting.",
        },
        {
          num: '02',
          heading: 'No reading',
          text: 'The visualization is the explanation. Touch the inputs first. Open the Explain drawer only if you want the words.',
        },
        {
          num: '03',
          heading: 'No accounts',
          text: "State lives in the URL. Share a link and anyone sees exactly what you configured — no sign-in, no sync, no database.",
        },
      ],
    },
    popular: {
      eyebrow: 'popular playgrounds',
      heading: 'Start here',
      all: 'view all',
    },
    manifesto: {
      heading: 'Built by removing',
      headingEm: 'the noise.',
      removedA: 'Courses and lessons',
      addedA: 'Standalone playgrounds — open any, in any order',
      removedB: 'Progress bars and checkmarks',
      addedB: 'Live visualization — see the answer change as you type',
      removedC: 'Sign-up walls and logins',
      addedC: 'URL-serialized state — share any configuration instantly',
      removedD: 'Gamification and streaks',
      addedD: 'Pure exploration — intrinsic curiosity only',
      labelRemoved: 'removed',
      labelAdded: 'in v2.0',
    },
  },
  browse: {
    eyebrow: 'the library',
    h1: 'All playgrounds',
    sub: 'Open anything. No order required. Each sandbox is independent — pick one that looks interesting.',
    filters: {
      domain: 'domain',
      tag: 'tag',
      sort: 'sort',
      sortDefault: 'default',
      sortAZ: 'a → z',
      moreTags: '+{n} more',
      resultCount: '{n} result{plural}',
      noResults: 'No playgrounds match the current filter.',
      clearFilters: 'clear filters',
    },
  },
  about: {
    eyebrow: 'what numlab is',
    h1: 'A library of interactive sandboxes.',
    sections: {
      what: {
        p1: 'NumLab is a static, playground-first learning platform for computer science and mathematics. Every page is a self-contained interactive tool — you edit an input and watch the result update in real time, with no reading required. The visualization is the explanation.',
        p2: 'The platform targets sixty playgrounds across six domains: Mathematics, Algorithms, Machine Learning, Deep Learning, Engineering, and Financial. There is no progression between playgrounds, no completion tracking, and no account required. Open any playground directly from the library and start interacting.',
        p3: 'State is serialized into the URL on every change. Copying the URL captures your exact configuration — matrix values, array state, trained weights. Share it and anyone else sees what you saw, instantly.',
      },
      principles: {
        eyebrow: 'design principles',
        h2: 'How it thinks.',
        items: [
          {
            num: '01',
            heading: 'Visualization primary',
            text: 'The visual output is always visible and in the foreground. Text drawers (Explain, Try in code) are collapsed by default. You see the answer before you read about it.',
          },
          {
            num: '02',
            heading: 'Quiet and warm',
            text: 'The interface is calm and non-distracting. No confetti, no congratulatory copy, no enthusiastic language. The subject matter earns the attention — not the UI.',
          },
          {
            num: '03',
            heading: 'Developer-native',
            text: 'Typography is Inter and JetBrains Mono. Numbers and code use monospace always. Zone labels follow the // comment · description pattern. The interface feels like a well-designed development tool.',
          },
        ],
      },
      contribute: {
        eyebrow: 'contribute',
        h2: 'Author a playground.',
        p1: 'Each playground is a single TypeScript file that exports a definePlayground() call.',
        p2: 'The three contracts every playground must satisfy: compute must be a pure function (same state always produces the same result), compute must return in under 8ms for reasonable inputs, and the state must be JSON-serializable for URL sharing.',
        p3: 'For heavy computations (e.g. neural network training), use step instead of compute. The step runner calls step.next() on each requestAnimationFrame tick, keeping the UI responsive.',
        github: 'github.com/numlab-io',
      },
      license: {
        h2: 'License',
        text: 'Code is {mitLink}. Content (playground explanations, prose) is {ccLink}.',
        mit: 'MIT',
        cc: 'CC BY-SA 4.0',
      },
    },
  },
  footer: {
    license: 'numlab.io · MIT & CC BY-SA · v2.0',
    home: 'home',
    github: 'github',
    contribute: 'contribute',
    license_link: 'license',
    rss: 'rss',
  },
  notFound: {
    h1: 'Page not found.',
    h1em: 'But the math still works.',
    sub: 'That URL does not exist. It may have moved, or the slug was mistyped.',
    goHome: 'go home',
    browse: 'browse playgrounds',
    suggestionsLabel: 'while you are here, try one of these',
  },
  domains: {
    math: 'Mathematics',
    algorithms: 'Algorithms',
    ml: 'Machine Learning',
    dl: 'Deep Learning',
    engineering: 'Engineering',
    financial: 'Financial',
  },
  howToPlay: {
    label: 'How to play',
    stepCount: '{n} steps',
    notice: 'What to notice',
  },
  checkYourself: {
    label: 'Check yourself',
    submit: 'reveal answer',
    correct: 'correct',
    incorrect: 'see answer',
  },
  tryInCode: {
    label: 'Try in code',
  },
  explain: {
    label: 'Explain',
  },
  locale: {
    switch: 'Language',
    en: 'English',
    th: 'ไทย',
    zh: '简体中文',
    ko: '한국어',
    ja: '日本語',
  },
  theme: {
    light: 'Light',
    dark: 'Dark',
  },
  controls: {
    play: 'play',
    pause: 'pause',
    reset: 'reset',
    step: 'step',
    speed: 'speed',
    slow: 'slow',
    normal: 'normal',
    fast: 'fast',
    restart: 'restart',
  },
  stats: {
    compares: 'compares',
    swaps: 'swaps',
    epoch: 'epoch',
    loss: 'loss',
    accuracy: 'accuracy',
    step: 'step',
    done: 'done',
  },
} as const;

export type Dict = typeof en;
// Re-export the explicit type so other locales can use it directly
export type { Dict as DictType };
