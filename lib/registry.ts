import type { PlaygroundConfig, Domain } from '@numlab/playground';
// Import without extension — bundler resolves .tsx over .ts automatically

// ── Mathematics ────────────────────────────────────────────────────────────
import matrixMultiply from '@/content/matrix/multiply.playground';
import linearTransform from '@/content/geometry/linear-transform.playground';
import dotProduct from '@/content/vector/dot-product.playground';
import matrixDeterminant from '@/content/matrix/determinant.playground';
import crossProduct from '@/content/vector/cross-product.playground';
import eigenvalue from '@/content/matrix/eigenvalue.playground';
import fourierSlider from '@/content/signals/fourier-slider.playground';
import complexMultiply from '@/content/complex/multiply.playground';
import basisChange from '@/content/matrix/basis-change.playground';
import vectorProjection from '@/content/vector/projection.playground';

// ── Algorithms ─────────────────────────────────────────────────────────────
import bubbleStep from '@/content/sorting/bubble-step.playground';
import sortRace from '@/content/sorting/race.playground';
import quicksortStep from '@/content/sorting/quicksort-step.playground';
import mergeStep from '@/content/sorting/merge-step.playground';
import bfsDfs from '@/content/graph/bfs-dfs.playground';
import astar from '@/content/graph/astar.playground';
import binarySearch from '@/content/search/binary.playground';
import heapify from '@/content/tree/heapify.playground';
import hashCollision from '@/content/search/hash-collision.playground';
import recursionUnwind from '@/content/tree/recursion-unwind.playground';

// ── Machine Learning ───────────────────────────────────────────────────────
import gradientDescent   from '@/content/ml/gradient-descent.playground';
import kmeans            from '@/content/ml/kmeans.playground';
import linearRegression  from '@/content/ml/linear-regression.playground';
import logisticBoundary  from '@/content/ml/logistic-boundary.playground';
import pca               from '@/content/ml/pca.playground';
import decisionTree      from '@/content/ml/decision-tree.playground';
import biasVariance      from '@/content/ml/bias-variance.playground';
import featureScaling    from '@/content/ml/feature-scaling.playground';
import regularization    from '@/content/ml/regularization.playground';
import svmMargin         from '@/content/ml/svm-margin.playground';

// ── Deep Learning ──────────────────────────────────────────────────────────
import activation      from '@/content/dl/activation.playground';
import dlNeuron        from '@/content/dl/neuron.playground';
import dlBatchNorm     from '@/content/dl/batch-norm.playground';
import dlEmbedding     from '@/content/dl/embedding.playground';
import dlLossLandscape from '@/content/dl/loss-landscape.playground';
import dlAttention     from '@/content/dl/attention.playground';
import dlConvolution   from '@/content/dl/convolution.playground';
import dlBackprop      from '@/content/dl/backprop.playground';
import dlDropout       from '@/content/dl/dropout.playground';
import dlPaintTrain    from '@/content/dl/paint-train.playground';

// ── Engineering ────────────────────────────────────────────────────────────
import ohmsLaw      from '@/content/circuits/ohms-law.playground';
import rcCharge     from '@/content/circuits/rc-charge.playground';
import projectile   from '@/content/mechanics/projectile.playground';
import newtonSecond from '@/content/mechanics/newton-second.playground';
import shm          from '@/content/mechanics/shm.playground';
import beamBending  from '@/content/structures/beam-bending.playground';
import sampling     from '@/content/signals/sampling.playground';
import pid          from '@/content/control/pid.playground';
import heatDiffusion from '@/content/thermal/heat-diffusion.playground';
import logicGates   from '@/content/digital/logic-gates.playground';

// ── Financial ──────────────────────────────────────────────────────────────
import compoundInterest from '@/content/finance/compound-interest.playground';
import amortization from '@/content/finance/amortization.playground';
import npvIrr from '@/content/finance/npv-irr.playground';
import efficientFrontier from '@/content/finance/efficient-frontier.playground';
import optionPayoff from '@/content/finance/option-payoff.playground';
import blackScholes from '@/content/finance/black-scholes.playground';
import dca from '@/content/finance/dca.playground';
import riskReturn from '@/content/finance/risk-return.playground';
import bondDuration from '@/content/finance/bond-duration.playground';
import monteCarlo from '@/content/finance/monte-carlo.playground';

type AnyPlayground = PlaygroundConfig<unknown, unknown>;

export const PLAYGROUNDS: Record<string, AnyPlayground> = {
  // Mathematics
  'matrix/multiply': matrixMultiply as AnyPlayground,
  'geometry/linear-transform': linearTransform as AnyPlayground,
  'vector/dot-product': dotProduct as AnyPlayground,
  'matrix/determinant': matrixDeterminant as AnyPlayground,
  'vector/cross-product': crossProduct as AnyPlayground,
  'matrix/eigenvalue': eigenvalue as AnyPlayground,
  'signals/fourier-slider': fourierSlider as AnyPlayground,
  'complex/multiply': complexMultiply as AnyPlayground,
  'matrix/basis-change': basisChange as AnyPlayground,
  'vector/projection': vectorProjection as AnyPlayground,

  // Algorithms
  'sorting/bubble-step': bubbleStep as AnyPlayground,
  'sorting/race': sortRace as AnyPlayground,
  'sorting/quicksort-step': quicksortStep as AnyPlayground,
  'sorting/merge-step': mergeStep as AnyPlayground,
  'graph/bfs-dfs': bfsDfs as AnyPlayground,
  'graph/astar': astar as AnyPlayground,
  'search/binary': binarySearch as AnyPlayground,
  'tree/heapify': heapify as AnyPlayground,
  'search/hash-collision': hashCollision as AnyPlayground,
  'tree/recursion-unwind': recursionUnwind as AnyPlayground,

  // Machine Learning
  'ml/gradient-descent':  gradientDescent  as AnyPlayground,
  'ml/kmeans':            kmeans           as AnyPlayground,
  'ml/linear-regression': linearRegression as AnyPlayground,
  'ml/logistic-boundary': logisticBoundary as AnyPlayground,
  'ml/pca':               pca              as AnyPlayground,
  'ml/decision-tree':     decisionTree     as AnyPlayground,
  'ml/bias-variance':     biasVariance     as AnyPlayground,
  'ml/feature-scaling':   featureScaling   as AnyPlayground,
  'ml/regularization':    regularization   as AnyPlayground,
  'ml/svm-margin':        svmMargin        as AnyPlayground,

  // Deep Learning
  'dl/activation':     activation      as AnyPlayground,
  'dl/neuron':         dlNeuron        as AnyPlayground,
  'dl/batch-norm':     dlBatchNorm     as AnyPlayground,
  'dl/embedding':      dlEmbedding     as AnyPlayground,
  'dl/loss-landscape': dlLossLandscape as AnyPlayground,
  'dl/attention':      dlAttention     as AnyPlayground,
  'dl/convolution':    dlConvolution   as AnyPlayground,
  'dl/backprop':       dlBackprop      as AnyPlayground,
  'dl/dropout':        dlDropout       as AnyPlayground,
  'dl/paint-train':    dlPaintTrain    as AnyPlayground,

  // Engineering
  'circuits/ohms-law':        ohmsLaw       as AnyPlayground,
  'circuits/rc-charge':       rcCharge      as AnyPlayground,
  'mechanics/projectile':     projectile    as AnyPlayground,
  'mechanics/newton-second':  newtonSecond  as AnyPlayground,
  'mechanics/shm':            shm           as AnyPlayground,
  'structures/beam-bending':  beamBending   as AnyPlayground,
  'signals/sampling':         sampling      as AnyPlayground,
  'control/pid':              pid           as AnyPlayground,
  'thermal/heat-diffusion':   heatDiffusion as AnyPlayground,
  'digital/logic-gates':      logicGates    as AnyPlayground,

  // Financial
  'finance/compound-interest':  compoundInterest  as AnyPlayground,
  'finance/amortization':       amortization      as AnyPlayground,
  'finance/npv-irr':            npvIrr            as AnyPlayground,
  'finance/efficient-frontier': efficientFrontier as AnyPlayground,
  'finance/option-payoff':      optionPayoff      as AnyPlayground,
  'finance/black-scholes':      blackScholes      as AnyPlayground,
  'finance/dca':                dca               as AnyPlayground,
  'finance/risk-return':        riskReturn        as AnyPlayground,
  'finance/bond-duration':      bondDuration      as AnyPlayground,
  'finance/monte-carlo':        monteCarlo        as AnyPlayground,
};

export function getPlayground(slug: string): AnyPlayground | undefined {
  return PLAYGROUNDS[slug];
}

export function listPlaygrounds(): AnyPlayground[] {
  return Object.values(PLAYGROUNDS);
}

export function listByDomain(domain: Domain): AnyPlayground[] {
  return listPlaygrounds().filter((p) => p.domain === domain);
}

export function listByTag(tag: string): AnyPlayground[] {
  return listPlaygrounds().filter((p) => p.tags.includes(tag));
}

export function listFeatured(): AnyPlayground[] {
  return listPlaygrounds().filter((p) => p.featured === true);
}

export function listAllTags(): string[] {
  const tagSet = new Set<string>();
  listPlaygrounds().forEach((p) => p.tags.forEach((t) => tagSet.add(t)));
  return Array.from(tagSet).sort();
}

export function listAllSlugs(): string[] {
  return Object.keys(PLAYGROUNDS);
}
