import type { PlaygroundMeta } from './en';

export const zhPlayground: Record<string, PlaygroundMeta> = {
  // ── Mathematics ─────────────────────────────────────────────────────────────
  'matrix/multiply': {
    title: '矩阵乘法',
    tagline: '编辑 A 和 B。逐格观察 A×B 的计算过程。',
    intro: '矩阵乘法将 A 的行与 B 的列结合。每个输出格是一个点积。',
  },
  'geometry/linear-transform': {
    title: '线性变换',
    tagline: '拖动基向量，看平面上每个点如何跟随。',
    intro: '拖动基向量 i-hat 和 j-hat，平面上的每个点遵循相同的线性规则。',
  },
  'vector/dot-product': {
    title: '点积',
    tagline: '两个向量，一个数字。理解投影的真正含义。',
    intro: '两个向量，一个数字。点积衡量两个方向对齐的程度。',
  },
  'matrix/determinant': {
    title: '行列式探索',
    tagline: '挤压、翻转和缩放 2×2 网格。看行列式追踪面积变化。',
    intro: '行列式衡量矩阵如何缩放面积。正值保持方向；负值翻转方向。',
  },
  'vector/cross-product': {
    title: '叉积',
    tagline: '拉开两个 3D 向量，垂直面积出现。',
    intro: '两个 3D 向量产生第三个与两者都垂直的向量。右手定则确定其方向。',
  },
  'matrix/eigenvalue': {
    title: '特征值可视化',
    tagline: '找到矩阵只缩放而不旋转的向量。',
    intro: '特征向量是矩阵只缩放而不旋转的方向。此实验场让你找到这些特殊轴。',
  },
  'signals/fourier-slider': {
    title: '傅里叶滑块',
    tagline: '叠加正弦波，从谐波构建任意波形。',
    intro: '叠加正弦波来构建任意波形。每个周期信号都是谐波的和。',
  },
  'complex/multiply': {
    title: '复数乘法',
    tagline: '在平面上乘以两个复数。旋转与缩放。',
    intro: '复数乘法在平面上旋转和缩放。极坐标形式使这一几何视角精确。',
  },
  'matrix/basis-change': {
    title: '基变换',
    tagline: '选择新坐标系，看每个向量如何重新表示。',
    intro: '向量独立于坐标存在。改变基，看同一向量如何用不同方式表示。',
  },
  'vector/projection': {
    title: '向量投影',
    tagline: '将一个向量投影到另一个上，实时看标量与向量投影。',
    intro: '将一个向量投影到另一个上以找到其影子。标量投影和向量投影展示同一概念的两个视角。',
  },

  // ── Algorithms ───────────────────────────────────────────────────────────────
  'sorting/bubble-step': {
    title: '冒泡排序',
    tagline: '逐步执行冒泡排序，一次一个比较。',
    intro: '冒泡排序比较相邻元素，乱序时交换。简单但为 O(n²)。',
  },
  'sorting/race': {
    title: '排序竞赛',
    tagline: '冒泡、插入、快速、归并。同一数组，四条柱实时竞速。',
    intro: '四种算法竞争同一数组。观察不同策略如何在不同时间完成。',
  },
  'sorting/quicksort-step': {
    title: '快速排序步骤',
    tagline: '选择基准，看分区如何分割数组。',
    intro: '快速排序选择基准并分区。分治法的实际运作。',
  },
  'sorting/merge-step': {
    title: '归并排序步骤',
    tagline: '分割，排序各半，归并回来。看递归展开。',
    intro: '分割到单个元素，再按顺序归并回来。保证 O(n log n)。',
  },
  'graph/bfs-dfs': {
    title: 'BFS vs DFS',
    tagline: '同一图，两种策略，看前沿如何不同扩展。',
    intro: '同一图，两种策略。BFS 逐层探索；DFS 先深入。',
  },
  'graph/astar': {
    title: 'A* 寻路',
    tagline: '放置起点和终点，看启发式算法找到最短路径。',
    intro: '放置起点和终点。A* 使用启发式快速找到最短路径。',
  },
  'search/binary': {
    title: '二分查找',
    tagline: '缩小搜索窗口，猜测次数比你想的少。',
    intro: '有序数组，每步将搜索窗口缩小一半。最多 Log₂(n) 次猜测。',
  },
  'tree/heapify': {
    title: '堆化',
    tagline: '入堆和出堆，看堆在每次操作后重新平衡。',
    intro: '堆在根节点维护最小或最大值。入堆上浮；出堆下沉。',
  },
  'search/hash-collision': {
    title: '哈希冲突',
    tagline: '输入一个键，看它落在哪里 — 以及两个键冲突时会发生什么。',
    intro: '哈希表将键路由到槽位。当两个键冲突时，策略决定发生什么。',
  },
  'tree/recursion-unwind': {
    title: '递归展开',
    tagline: '调用递归函数，看调用栈增长和收缩。',
    intro: '递归将帧压入栈。返回时帧向上展开。',
  },

  // ── Machine Learning ─────────────────────────────────────────────────────────
  'ml/gradient-descent': {
    title: '梯度下降',
    tagline: '点击损失曲面，调整学习率，看它滚下坡。',
    intro: '点击损失曲面上的起点，看小球沿梯度滚下。',
  },
  'ml/kmeans': {
    title: 'K 均值聚类',
    tagline: '放置点，设置 K，看质心迁移到平衡位置。',
    intro: '在画布上放置点，设置 K 个簇。看质心迁移直到平衡。',
  },
  'ml/linear-regression': {
    title: '线性回归',
    tagline: '拖动数据点，看最佳拟合线追踪它们。',
    intro: '在散点图上拖动数据点，最佳拟合线通过 OLS 即时更新。',
  },
  'ml/logistic-boundary': {
    title: 'Logistic 决策边界',
    tagline: '分开两个类，看 sigmoid 决策线移动。',
    intro: '两个类占据画布。Logistic 回归通过 sigmoid 找到分界线。',
  },
  'ml/pca': {
    title: 'PCA 投影',
    tagline: '旋转数据云，找到最大方差轴。',
    intro: '拖动点以重塑数据云。PCA 即时找到最大方差轴。',
  },
  'ml/decision-tree': {
    title: '决策树分割',
    tagline: '设置阈值，看 Gini 不纯度随每次分割降低。',
    intro: '选择分割阈值。Gini 不纯度随每次精心选择的轴对齐切割而降低。',
  },
  'ml/bias-variance': {
    title: '偏差-方差权衡',
    tagline: '滑动模型复杂度，实时看欠拟合与过拟合。',
    intro: '滑动多项式度数以在欠拟合和过拟合之间移动。看训练与验证误差分离。',
  },
  'ml/feature-scaling': {
    title: '特征缩放',
    tagline: '看标准化和归一化如何重塑数据分布。',
    intro: '原始特征的尺度差异很大。缩放使基于距离的模型公平对待每个特征。',
  },
  'ml/regularization': {
    title: '正则化 (L1/L2)',
    tagline: '添加惩罚项，看系数收缩 — 或跳变为零。',
    intro: '向损失函数添加惩罚项。看系数收缩 — 或 Lasso 将其归零。',
  },
  'ml/svm-margin': {
    title: '支持向量机',
    tagline: '滑动支持向量，最大化两类之间的间隔。',
    intro: 'SVM 最大化两类之间的间隔。支持向量恰好位于间隔边缘。',
  },

  // ── Deep Learning ────────────────────────────────────────────────────────────
  'dl/activation': {
    title: '激活函数整形器',
    tagline: '滑过 ReLU、Sigmoid、Tanh，看它们如何重塑信号。',
    intro: '选择激活函数，并排看其形状和导数。',
  },
  'dl/neuron': {
    title: '神经元激活',
    tagline: '调整单个神经元的权重和偏置，看决策边界移动。',
    intro: '单个神经元在输入空间中画一条线。调整权重以移动它。',
  },
  'dl/batch-norm': {
    title: '批量归一化',
    tagline: '切换批量归一化开关，看层分布如何稳定。',
    intro: '归一化层输出以稳定训练。看分布变化。',
  },
  'dl/embedding': {
    title: '嵌入空间',
    tagline: '将词向量投影到 2D，拖动探索类比。',
    intro: '词变为向量。相似意义的词在 2D 空间中聚集。',
  },
  'dl/loss-landscape': {
    title: '损失曲面',
    tagline: '在 2D 中漫游神经网络的损失曲面。',
    intro: '漫游 2D 损失曲面。点击设置起点，逐步下降。',
  },
  'dl/attention': {
    title: '注意力热力图',
    tagline: '输入一句话，看哪些词关注哪些词。',
    intro: '每个词元关注其他词元。热力图显示关注程度。',
  },
  'dl/convolution': {
    title: '卷积核',
    tagline: '选择核，将其拖过图像，看特征出现。',
    intro: '选择核，将其拖过图像，看特征出现。',
  },
  'dl/backprop': {
    title: '反向传播步骤',
    tagline: '前向传播一个小网络，逆转它，看梯度流回。',
    intro: '前向传播计算输出。反向传播将梯度流回以更新权重。',
  },
  'dl/dropout': {
    title: 'Dropout 可视化',
    tagline: '随机关闭神经元，看网络如何学会鲁棒性。',
    intro: '训练时随机静默神经元。迫使网络变得鲁棒。',
  },
  'dl/paint-train': {
    title: '绘制并训练',
    tagline: '绘制数据集，调整网络，看损失下降。',
    intro: '绘制你自己的数据集。看一个小神经网络学习分类它。',
  },

  // ── Engineering ──────────────────────────────────────────────────────────────
  'circuits/ohms-law': {
    title: '欧姆定律探索',
    tagline: '调整 V、I 或 R，看三角形自动闭合。',
    intro: '电压等于电流乘以电阻。锁定任意两个，第三个由此确定。',
  },
  'circuits/rc-charge': {
    title: 'RC 电路充电',
    tagline: '松开开关，看电容器指数式充电。',
    intro: '闭合开关，电容器向源电压指数充电。',
  },
  'mechanics/projectile': {
    title: '抛体运动',
    tagline: '设置角度和速度，看抛物线展开。',
    intro: '以角度发射，看抛物线在重力下展开。',
  },
  'mechanics/newton-second': {
    title: '力与加速度',
    tagline: '推一个物块，看 F = ma 在真实数字中展现。',
    intro: '推一个物块，F = ma 在真实数字中展现。',
  },
  'mechanics/shm': {
    title: '简谐运动',
    tagline: '拉动弹簧，释放，看位置、速度和能量振荡。',
    intro: '拉动弹簧，释放。位置、速度和能量振荡。',
  },
  'structures/beam-bending': {
    title: '梁的弯曲',
    tagline: '施加载荷，看梁在哪里偏转最大。',
    intro: '施加载荷，梁偏转，弯矩和剪力图更新。',
  },
  'signals/sampling': {
    title: '信号采样',
    tagline: '选择频率，看欠采样时混叠出现。',
    intro: '采样信号太慢，混叠将高频伪装成低频。',
  },
  'control/pid': {
    title: 'PID 控制器',
    tagline: '调整 P、I、D 增益，看系统稳定 — 或振荡。',
    intro: '调整三个增益。系统响应 — 太小：滞后。太大：振荡。',
  },
  'thermal/heat-diffusion': {
    title: '热扩散',
    tagline: '加热杆的一端，看温度随时间扩散。',
    intro: '加热一端，看温度随时间扩散穿过杆。',
  },
  'digital/logic-gates': {
    title: '逻辑门构建器',
    tagline: '连接 AND、OR、NOT、XOR，构建任意布尔表达式。',
    intro: '将门连接在一起，切换输入，真值表自动更新。',
  },

  // ── Financial ────────────────────────────────────────────────────────────────
  'finance/compound-interest': {
    title: '复利',
    tagline: '增加时间，看金钱比预期增长更快。',
    intro: '钱在利息上赚取利息。增长随时间加速。',
  },
  'finance/amortization': {
    title: '贷款摊销',
    tagline: '输入贷款，看每月有多少用于支付利息。',
    intro: '固定利率贷款。每次还款在利息和本金之间分配 — 比例每月变化。',
  },
  'finance/npv-irr': {
    title: 'NPV 与 IRR',
    tagline: '编辑现金流，看折现后现值如何缩减。',
    intro: '未来现金流今天价值较低。折现到现值揭示项目是创造还是破坏价值。',
  },
  'finance/efficient-frontier': {
    title: '投资组合前沿',
    tagline: '混合两种风险资产，追踪有效前沿。',
    intro: '混合两种风险资产。相关性塑造风险回报前沿 — 相关性越低，多样化收益越大。',
  },
  'finance/option-payoff': {
    title: '期权收益',
    tagline: '设置行权价和权利金，看到期时的盈亏。',
    intro: '期权赋予权利而非义务。收益图显示到期时每个可能股价的盈亏。',
  },
  'finance/black-scholes': {
    title: 'Black-Scholes 可视化',
    tagline: '滑动波动率和时间，看期权价格曲面变化。',
    intro: '定价期权市场的公式。五个输入产生理论看涨和看跌价格，加上希腊字母。',
  },
  'finance/dca': {
    title: '定投平均法',
    tagline: '每月固定金额投资波动资产，看 DCA 平滑曲线。',
    intro: '定投每期投入相同固定金额，不论价格。与一次性投入全部资金的结果对比。',
  },
  'finance/risk-return': {
    title: '风险与回报',
    tagline: '按波动率和预期回报绘制资产，看夏普比率变化。',
    intro: '所有投资都在风险和回报之间权衡。夏普比率衡量每单位风险获得的超额回报。',
  },
  'finance/bond-duration': {
    title: '债券久期',
    tagline: '改变收益率，看债券价格和久期如何响应。',
    intro: '债券价格与收益率反向变动。久期衡量债券对利率变化的敏感性。',
  },
  'finance/monte-carlo': {
    title: '蒙特卡罗收益',
    tagline: '模拟 1000 条投资组合路径，看不确定性锥体展开。',
    intro: '模拟 30 条由几何布朗运动驱动的投资组合路径。随着时间增长，结果锥体变宽。',
  },
};
