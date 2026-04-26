// @numlab/viz — public API barrel export
// All primitives are re-exported from here so playground pages can import from '@numlab/viz'

export { default as Matrix }        from './Matrix';
export type { MatrixProps, MatrixTint } from './Matrix';

export { default as MatrixDisplay } from './MatrixDisplay';
export type { MatrixDisplayProps, TraceEntry } from './MatrixDisplay';

export { default as Plane }         from './Plane';
export type { PlaneProps }          from './Plane';

export { default as Neural }        from './Neural';
export type { NeuralProps }         from './Neural';

export { default as Graph }         from './Graph';
export type { GraphProps, GraphNode, GraphEdge, NodeState, EdgeState } from './Graph';

export { default as SortBars }      from './SortBars';
export type { SortBarsProps }       from './SortBars';

export { default as FunctionPlot } from './FunctionPlot';
export type { FunctionPlotProps }  from './FunctionPlot';

export { default as LossSurface }  from './LossSurface';
export type { LossSurfaceProps }   from './LossSurface';

export { default as LineChart }    from './LineChart';
export type { LineChartProps, LineChartSeries } from './LineChart';

export { default as StackedBars }  from './StackedBars';
export type { StackedBarsProps, StackedBar, StackedBarSegment } from './StackedBars';

export { default as CircuitCanvas } from './CircuitCanvas';
export type { CircuitCanvasProps }  from './CircuitCanvas';

export { default as Trajectory }   from './Trajectory';
export type { TrajectoryProps }    from './Trajectory';

export { default as PaintCanvas }    from './PaintCanvas';
export type { PaintCanvasProps, PaintPoint } from './PaintCanvas';

export { default as HeatmapMatrix }  from './HeatmapMatrix';
export type { HeatmapMatrixProps }   from './HeatmapMatrix';

export { default as ImageGrid }      from './ImageGrid';
export type { ImageGridProps }       from './ImageGrid';

export { default as ArrayBlocks }    from './ArrayBlocks';
export type { ArrayBlocksProps, ArrayBlock, BlockState } from './ArrayBlocks';

export { default as TreeViz }        from './TreeViz';
export type { TreeVizProps, TreeNode, TreeNodeState } from './TreeViz';

export { default as HashTable }      from './HashTable';
export type { HashTableProps, HashSlot, SlotState } from './HashTable';

export { default as CallStack }      from './CallStack';
export type { CallStackProps, StackFrame, FrameState } from './CallStack';

export { default as GridCanvas }     from './GridCanvas';
export type { GridCanvasProps, GridCell, CellState } from './GridCanvas';

export { default as QueueStackPanel } from './QueueStackPanel';
export type { QueueStackPanelProps } from './QueueStackPanel';

export { default as ScatterCanvas } from './ScatterCanvas';
export type { ScatterCanvasProps, ScatterPoint, ScatterOverlay } from './ScatterCanvas';

export { default as Histogram }    from './Histogram';
export type { HistogramProps }     from './Histogram';

// Thumbnails
export { default as ThumbMatrix }    from './thumbs/ThumbMatrix';
export type { ThumbTone }            from './thumbs/ThumbMatrix';
export { default as ThumbBars }      from './thumbs/ThumbBars';
export { default as ThumbNeural }    from './thumbs/ThumbNeural';
export { default as ThumbGraph }     from './thumbs/ThumbGraph';
export { default as ThumbPlane }     from './thumbs/ThumbPlane';
export { default as ThumbGradient }  from './thumbs/ThumbGradient';
export { default as ThumbCluster }   from './thumbs/ThumbCluster';
export { default as ThumbActivation } from './thumbs/ThumbActivation';
