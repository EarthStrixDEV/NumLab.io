import React from 'react';
import { definePlayground, z } from '@numlab/playground';
import HashCollisionView from './hash-collision-view.client';

// ─── Types ────────────────────────────────────────────────────────────────────

export type CollisionStrategy = 'chaining' | 'probing';

export type HashState = {
  tableSize: number;
  keys: string[];
  strategy: CollisionStrategy;
};

export type HashSlotData = {
  index: number;
  keys: string[];
  state: 'empty' | 'occupied' | 'colliding' | 'active';
};

export type HashResult = {
  slots: HashSlotData[];
  loadFactor: number;
  collisions: number;
  /** Currently being hashed key */
  activeKey: string | null;
  activeSlot: number | null;
};

// ─── Pure helpers ─────────────────────────────────────────────────────────────

/**
 * Simple polynomial hash: sum of (charCode * 31^i) mod tableSize
 */
export function hashKey(key: string, size: number): number {
  let h = 0;
  for (let i = 0; i < key.length; i++) {
    h = (h * 31 + key.charCodeAt(i)) % size;
  }
  return Math.abs(h);
}

function buildChaining(keys: string[], size: number, active: string | null): HashResult {
  const slots: HashSlotData[] = Array.from({ length: size }, (_, i) => ({
    index: i,
    keys: [],
    state: 'empty' as const,
  }));

  let collisions = 0;
  let activeSlot: number | null = null;

  for (const key of keys) {
    const idx = hashKey(key, size);
    if (slots[idx].keys.length > 0) collisions++;
    slots[idx].keys.push(key);
    slots[idx].state = slots[idx].keys.length > 1 ? 'colliding' : 'occupied';
  }

  if (active !== null) {
    activeSlot = hashKey(active, size);
    slots[activeSlot] = { ...slots[activeSlot], state: 'active' };
  }

  return {
    slots,
    loadFactor: keys.length / size,
    collisions,
    activeKey: active,
    activeSlot,
  };
}

function buildProbing(keys: string[], size: number, active: string | null): HashResult {
  const slots: HashSlotData[] = Array.from({ length: size }, (_, i) => ({
    index: i,
    keys: [],
    state: 'empty' as const,
  }));

  let collisions = 0;
  let activeSlot: number | null = null;
  const probed: Set<number> = new Set();

  for (const key of keys) {
    let idx = hashKey(key, size);
    let attempts = 0;
    while (slots[idx].keys.length > 0 && attempts < size) {
      collisions++;
      probed.add(idx);
      idx = (idx + 1) % size;
      attempts++;
    }
    if (slots[idx].keys.length === 0) {
      slots[idx].keys = [key];
      slots[idx].state = probed.has(idx) ? 'colliding' : 'occupied';
    }
  }

  if (active !== null) {
    activeSlot = hashKey(active, size);
    slots[activeSlot] = { ...slots[activeSlot], state: 'active' };
  }

  return {
    slots,
    loadFactor: keys.length / size,
    collisions,
    activeKey: active,
    activeSlot,
  };
}

function computeHash(state: HashState): HashResult {
  if (state.strategy === 'chaining') {
    return buildChaining(state.keys, state.tableSize, null);
  }
  return buildProbing(state.keys, state.tableSize, null);
}

// ─── definePlayground ─────────────────────────────────────────────────────────

const PRESET_COLLIDERS = ['cat', 'dog', 'tac', 'god', 'act'];

export default definePlayground<HashState, HashResult>({
  slug: 'search/hash-collision',
  title: 'Hash Collision',
  tagline: 'Type a key. See where it lands — and what happens when two collide.',
  domain: 'algorithms',
  tags: ['hash', 'collision'],
  featured: false,

  initialState: {
    tableSize: 8,
    keys: ['apple', 'banana', 'cherry'],
    strategy: 'chaining',
  },

  stateSchema: z.object({
    tableSize: z.number().int().min(4).max(16),
    keys: z.array(z.string().min(1).max(12)).max(12),
    strategy: z.enum(['chaining', 'probing']),
  }),

  compute: computeHash,

  render: (ctx) => <HashCollisionView ctx={ctx} hashKey={hashKey} />,

  howToPlay: {
    intro: 'Hash maps route keys to slots. When two keys collide, the strategy determines what happens.',
    steps: [
      {
        action: 'Type a key into the input field and press Enter',
        effect: 'The key hashes to a slot — watch the active cell light up',
        icon: 'type',
      },
      {
        action: 'Add a second key that collides',
        effect: 'The collision counter increases and the slot shows the resolution strategy',
        icon: 'type',
      },
      {
        action: 'Toggle between Chaining and Linear Probing',
        effect: 'The same keys arrange differently — chaining chains, probing finds the next open slot',
        icon: 'click',
      },
      {
        action: 'Hover over a colliding slot',
        effect: 'See all keys stored there and the chain length or probe distance',
        icon: 'hover',
      },
    ],
    notice: [
      'Load factor = keys / slots. Performance degrades above 0.75.',
      'Chaining tolerates high load; probing needs more empty slots to stay fast.',
    ],
  },

  presets: [
    {
      label: 'Empty',
      description: 'Start with a blank table and add keys one by one',
      state: { tableSize: 8, keys: [], strategy: 'chaining' },
    },
    {
      label: 'Load 50%',
      description: '4 keys in 8 slots — typical healthy load factor',
      state: { tableSize: 8, keys: ['apple', 'banana', 'cherry', 'date'], strategy: 'chaining' },
    },
    {
      label: 'Collisions',
      description: 'Keys designed to collide — compare chaining vs probing',
      state: { tableSize: 8, keys: PRESET_COLLIDERS, strategy: 'chaining' },
    },
  ],

  explain: [
    'A hash table maps keys to array slots via a hash function. Ideally every key lands in a unique slot. ',
    'But hash functions can map two different keys to the same slot — a collision.\n\n',
    'Chaining resolves collisions by storing multiple keys per slot as a linked list. Each slot can hold ',
    'any number of keys. Performance degrades from O(1) toward O(n) as chains grow longer.\n\n',
    'Open addressing (linear probing) keeps one key per slot. On collision, it probes the next slot, ',
    'and the next, until it finds an empty one. The load factor — keys / slots — must be kept below ',
    '0.75 to avoid long probe sequences. When it exceeds that, the table is resized (rehashed) to 2×.',
  ].join(''),

  codeCompanion: {
    language: 'python',
    source: `# Python's dict uses open addressing (hash tables) internally
d = {}
d['apple'] = 1
d['banana'] = 2
d['cherry'] = 3
print(d['banana'])  # 2 — O(1) average

# Check hash values:
print(hash('apple'))   # varies by Python session
print(hash('apple') % 8)  # slot in size-8 table

# Collision demo — same hash, different key:
# Python handles collisions transparently via probing`,
  },
});
