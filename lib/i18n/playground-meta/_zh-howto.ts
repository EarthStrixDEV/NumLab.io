// Translations of howToPlay steps/notice + preset labels into Simplified Chinese.
// Mirror structure of _en-howto.ts. Empty entries fall through to EN.

import type { HowToContentEntry } from './_en-howto';

export const zhHowToContent: Record<string, HowToContentEntry> = {
  "circuits/ohms-law": {
    "steps": [
      {
        "action": "选择求解目标芯片（V、I 或 R）",
        "effect": "该量成为计算输出——另外两个量作为输入"
      },
      {
        "action": "调整两个输入滑块",
        "effect": "锁定量立即根据欧姆定律结果更新"
      },
      {
        "action": "观察功率读数",
        "effect": "耗散功率根据 P = V × I = I²R = V²/R 实时更新"
      }
    ],
    "notice": [
      "功率 = VI = I²R = V²/R，同一定律的三种形式。",
      "电阻不能为负——滑块下限锁定在 0。"
    ],
    "presets": [
      {
        "label": "LED 电路",
        "description": "典型 3.3 V 电源配 330 Ω 限流电阻"
      },
      {
        "label": "手机充电器",
        "description": "5 V USB 输出接 10 Ω 负载"
      },
      {
        "label": "家用电器",
        "description": "120 V 市电配 1200 Ω 阻性负载（120 W）"
      }
    ]
  },
  "circuits/rc-charge": {
    "steps": [
      {
        "action": "滑动 R 改变电阻",
        "effect": "时间常数 τ = RC 随之变化——R 越大，充电曲线越平缓"
      },
      {
        "action": "滑动 C 改变电容",
        "effect": "C 越大同样增大 τ，使指数曲线在时间轴上拉伸"
      },
      {
        "action": "切换充电与放电模式",
        "effect": "曲线翻转——放电从 V_s 向零下降，时间常数相同"
      },
      {
        "action": "观察 V_c(t) 曲线和 τ 读数",
        "effect": "竖向标记精确显示 1τ、2τ……5τ 在时间轴上的位置"
      }
    ],
    "notice": [
      "经过一个 τ 后，电容充电至最终电压的约 63.2%。",
      "经过 5τ 后，电容视为充满（99.3%）。",
      "放电是镜像过程——相同的 τ，电压下降而非上升。"
    ],
    "presets": [
      {
        "label": "慢速（大 RC）",
        "description": "大 R 和大 C 产生较长的时间常数——观察曲线的拉伸"
      },
      {
        "label": "快速（小 RC）",
        "description": "小 R 和小 C——电容几乎瞬间充满"
      },
      {
        "label": "放电模式",
        "description": "从 V_s 开始，以指数方式衰减至零"
      }
    ]
  },
  "complex/multiply": {
    "steps": [
      {
        "action": "输入 z1 的新实部和虚部值",
        "effect": "z1 点在平面上移动，乘积重新计算"
      },
      {
        "action": "输入 z2 的新值",
        "effect": "乘积角度 = arg(z1) + arg(z2)，模 = |z1| × |z2|"
      },
      {
        "action": "切换单位圆模式",
        "effect": "z2 限制为 |z2| = 1，使其成为纯旋转算子"
      },
      {
        "action": "观察极坐标面板",
        "effect": "观察角度如何相加、模如何独立相乘"
      }
    ],
    "notice": [
      "乘以 i（0, 1）将任意复数恰好逆时针旋转 90°",
      "当 |z2| = 1 时，乘法为纯旋转——z1 的模不变"
    ],
    "presets": [
      {
        "label": "旋转 90°",
        "description": "乘以 i——纯四分之一圈旋转"
      },
      {
        "label": "模加倍",
        "description": "缩放 2 倍而不旋转"
      },
      {
        "label": "共轭相乘",
        "description": "z × z* 得到实数——|z|²"
      }
    ]
  },
  "control/pid": {
    "steps": [
      {
        "action": "滑动 Kp（比例增益）",
        "effect": "Kp 越大，初始响应越快，但可能引起超调和振荡"
      },
      {
        "action": "滑动 Ki（积分增益）",
        "effect": "积分项累积误差——随时间消除稳态偏差"
      },
      {
        "action": "滑动 Kd（微分增益）",
        "effect": "微分项阻尼响应——降低超调，但上升时间变慢"
      },
      {
        "action": "观察响应曲线和指标面板",
        "effect": "超调量、上升时间、调节时间和稳态误差实时更新"
      }
    ],
    "notice": [
      "Kp 加快响应，Ki 消除稳态误差，Kd 抑制振荡。",
      "Ki 过大会导致积分饱和——持续振荡。",
      "建议先单独调整 Kp，再加 Ki 消除偏差，最后加 Kd 减小超调。"
    ],
    "presets": [
      {
        "label": "欠阻尼",
        "description": "高 Kp——上升快但超调明显"
      },
      {
        "label": "临界阻尼",
        "description": "增益平衡——响应快且超调最小"
      },
      {
        "label": "过阻尼",
        "description": "低 Kp 和高 Kd——缓慢但平稳地趋向设定值"
      },
      {
        "label": "不稳定",
        "description": "极高 Kp 且无阻尼——系统持续振荡无法稳定"
      }
    ]
  },
  "digital/logic-gates": {
    "steps": [
      {
        "action": "从面板中点击门类型将其放置到画布",
        "effect": "逻辑门出现在网格中，准备接收连接"
      },
      {
        "action": "点击输出节点，再点击输入节点以连接逻辑门",
        "effect": "两点之间绘制连线——信号在电路中传播"
      },
      {
        "action": "切换输入开关（A、B、C）",
        "effect": "门输出立即更新——有效连线高亮显示"
      },
      {
        "action": "观察真值表面板",
        "effect": "所有输入组合均已计算——当前行随切换高亮"
      }
    ],
    "notice": [
      "NAND 和 NOR 是通用门——仅用其中一种即可构建任何布尔电路。",
      "XOR 用于检测差异：仅当输入不同时输出为 1。",
      "N 个输入的真值表有 2^N 行。"
    ],
    "presets": [
      {
        "label": "半加器",
        "description": "XOR 得到和位，AND 得到进位——二进制加法的基础"
      },
      {
        "label": "AND-NOT",
        "description": "AND 门后接 NOT——等价于 NAND"
      },
      {
        "label": "用 NAND 构建 XOR",
        "description": "由四个 NAND 门构成 XOR——演示通用性"
      }
    ]
  },
  "dl/activation": {
    "steps": [
      {
        "action": "点击函数芯片",
        "effect": "图表更新为所选激活函数曲线"
      },
      {
        "action": "滑动 x 输入",
        "effect": "十字线沿曲线移动，显示该点的 f(x) 值"
      },
      {
        "action": "切换显示 f'(x)",
        "effect": "虚线导数曲线出现在同一图表上"
      },
      {
        "action": "观察读数面板",
        "effect": "f(x) 和 f'(x) 的值实时更新"
      }
    ],
    "notice": [
      "ReLU 在所有负输入处梯度为零——这些神经元停止学习。",
      "Sigmoid 和 Tanh 在极值处饱和，梯度趋近于零。",
      "GELU 处处平滑，有利于 Transformer 类架构。"
    ],
    "presets": [
      {
        "label": "ReLU",
        "description": "现代网络中最常用的激活函数"
      },
      {
        "label": "Sigmoid",
        "description": "将输出压缩到 (0, 1)——适用于概率"
      },
      {
        "label": "Tanh",
        "description": "零中心化的 Sigmoid 变体——范围 (-1, 1)"
      },
      {
        "label": "GELU",
        "description": "BERT 和 GPT 中使用——基于高斯 CDF 的平滑门控"
      },
      {
        "label": "Leaky ReLU",
        "description": "负斜率极小，防止神经元死亡"
      }
    ]
  },
  "dl/attention": {
    "steps": [
      {
        "action": "在输入框中输入一个句子",
        "effect": "提取词元，注意力分数重新计算"
      },
      {
        "action": "点击热图中的某个词元",
        "effect": "该行高亮，显示该词元关注的内容"
      },
      {
        "action": "使用选择器切换注意力头",
        "effect": "每个注意力头揭示句子中不同的注意力模式"
      },
      {
        "action": "悬停注意力矩阵中的单元格",
        "effect": "显示该查询-键对的精确注意力分数"
      }
    ],
    "notice": [
      "不同注意力头各有侧重——有的追踪位置，有的关注句法。",
      "各行之和为 1.0，因为 softmax 将原始分数转换为概率。",
      "短句产生更小的矩阵，更易于解读。"
    ],
    "presets": [
      {
        "label": "The cat sat",
        "description": "简单主谓句，结构清晰"
      },
      {
        "label": "指代关系",
        "description": "代词指代产生跨词元注意力"
      },
      {
        "label": "领域句子",
        "description": "ML 术语触发基于内容的注意力"
      }
    ]
  },
  "dl/backprop": {
    "steps": [
      {
        "action": "点击前向传播运行正向过程",
        "effect": "激活值从输入层到输出层填充每个节点"
      },
      {
        "action": "点击反向传播运行反向过程",
        "effect": "梯度值出现在每条边上，从右向左流动"
      },
      {
        "action": "观察每条权重边上的梯度标签",
        "effect": "观察链式法则如何逐层相乘局部梯度"
      },
      {
        "action": "点击更新应用权重变化",
        "effect": "权重按学习率乘以梯度的量进行调整"
      }
    ],
    "notice": [
      "链式法则将局部梯度相乘——较小的值在深层网络中逐层累积。",
      "梯度接近零意味着该权重对损失几乎没有影响。",
      "改变学习率会等比例缩放所有权重更新量。"
    ],
    "presets": [
      {
        "label": "默认初始化",
        "description": "正负混合的初始权重"
      },
      {
        "label": "零权重",
        "description": "所有权重为零——对称梯度问题"
      },
      {
        "label": "随机初始化",
        "description": "值分布范围较大——观察梯度幅度"
      }
    ]
  },
  "dl/batch-norm": {
    "steps": [
      {
        "action": "开启或关闭批归一化",
        "effect": "输出直方图在原始分布和归一化分布之间切换"
      },
      {
        "action": "观察归一化前后的直方图",
        "effect": "归一化将分布中心化到均值 0、标准差 1"
      },
      {
        "action": "调整 gamma 和 beta 滑块",
        "effect": "可学习的缩放和偏移对归一化输出进行变换"
      },
      {
        "action": "编辑单个输入值",
        "effect": "均值和方差重新计算，直方图随之更新"
      }
    ],
    "notice": [
      "批归一化减少内部协变量偏移——每层获得稳定的输入分布。",
      "gamma 和 beta 允许网络重新引入所需的缩放和偏移。",
      "epsilon 防止批方差极小时的除零错误。"
    ],
    "presets": [
      {
        "label": "BN 关闭",
        "description": "原始输出——分布较宽，无归一化"
      },
      {
        "label": "BN 开启",
        "description": "归一化到均值 0、标准差 1，再由 gamma/beta 缩放"
      },
      {
        "label": "偏移输出",
        "description": "非零 beta 使归一化分布发生偏移"
      },
      {
        "label": "近常数输入",
        "description": "低方差输入——epsilon 稳定除法运算"
      }
    ]
  },
  "dl/convolution": {
    "steps": [
      {
        "action": "从选择器中选择卷积核预设",
        "effect": "卷积核值更新，完整输出图像重新计算"
      },
      {
        "action": "在输入图像上拖动卷积核位置",
        "effect": "高亮区域和输出像素值随位置实时更新"
      },
      {
        "action": "观察输出图像与输入图像的对比",
        "effect": "边缘锐化、模糊柔化，或浮雕产生立体感"
      },
      {
        "action": "选择「自定义」卷积核并编辑各权重值",
        "effect": "设计自己的滤波器，观察其响应效果"
      }
    ],
    "notice": [
      "边缘卷积核响应像素强度变化，而非绝对亮度。",
      "模糊对邻域取平均，抑制噪声和细节。",
      "CNN 从训练数据中自动学习这些卷积核值。"
    ],
    "presets": [
      {
        "label": "边缘检测",
        "description": "突出强度变化边界"
      },
      {
        "label": "锐化",
        "description": "相对周围像素放大中心像素"
      },
      {
        "label": "模糊",
        "description": "对每个像素与邻域取平均"
      },
      {
        "label": "浮雕",
        "description": "创建定向三维浮雕效果"
      },
      {
        "label": "恒等",
        "description": "图像原样通过，不做任何改变"
      }
    ]
  },
  "dl/dropout": {
    "steps": [
      {
        "action": "滑动 dropout 比率",
        "effect": "更多神经元变暗，读数中的实际丢弃率随之更新"
      },
      {
        "action": "点击重新生成掩码",
        "effect": "每次随机屏蔽一组新的神经元"
      },
      {
        "action": "切换训练模式与推理模式",
        "effect": "推理时所有神经元重新激活——dropout 仅在训练中生效"
      },
      {
        "action": "观察哪些神经元被丢弃、哪些被保留",
        "effect": "变暗的节点显示本步骤激活的子网络"
      }
    ],
    "notice": [
      "Dropout 防止网络过度依赖任何单个神经元。",
      "输入和输出神经元不会被丢弃。",
      "推理时所有神经元激活——使用反向 dropout 无需缩放调整。"
    ],
    "presets": [
      {
        "label": "无 dropout",
        "description": "所有神经元激活——无正则化"
      },
      {
        "label": "适中 0.2",
        "description": "轻度正则化——适用于较小的网络"
      },
      {
        "label": "较重 0.5",
        "description": "原论文的标准 dropout 比率"
      },
      {
        "label": "推理模式",
        "description": "所有神经元激活——展示部署时网络的行为"
      }
    ]
  },
  "dl/embedding": {
    "steps": [
      {
        "action": "点击散点图中的某个词点",
        "effect": "该点高亮，显示最近邻词"
      },
      {
        "action": "切换词集预设",
        "effect": "出现新的簇，反映不同语义领域"
      },
      {
        "action": "在类比预设中悬停类比箭头",
        "effect": "标签解释向量偏移编码的语义关系"
      },
      {
        "action": "观察簇的形状和间距",
        "effect": "簇越紧密 = 语义相似度越强"
      }
    ],
    "notice": [
      "\"国王 - 男人 + 女人 = 女王\"——簇间偏移编码了性别信息。",
      "二维位置是 PCA 投影——实际向量有数百维。",
      "在相似上下文中训练的词在嵌入空间中距离较近。"
    ],
    "presets": [
      {
        "label": "类比",
        "description": "皇室、首都和数字——经典嵌入关系"
      },
      {
        "label": "情感",
        "description": "正面、负面和中性词簇"
      },
      {
        "label": "语义",
        "description": "动物、食物和科技——领域聚类"
      }
    ]
  },
  "dl/loss-landscape": {
    "steps": [
      {
        "action": "点击等高线图任意位置设置起始点",
        "effect": "梯度下降路径从该位置重新计算"
      },
      {
        "action": "滑动学习率",
        "effect": "步长过大可能越过最小值；步长过小收敛缓慢"
      },
      {
        "action": "调整迭代步数",
        "effect": "路径延伸或缩短，显示更多或更少的下降过程"
      },
      {
        "action": "切换曲面预设",
        "effect": "观察曲面形状如何影响收敛行为"
      }
    ],
    "notice": [
      "峡谷型曲面导致锯齿形下降——此处动量或 Adam 优化器更有效。",
      "鞍点在某个方向上像极小值，但在另一个方向上是极大值。",
      "多峰曲面存在局部极小值，会使朴素梯度下降陷入其中。"
    ],
    "presets": [
      {
        "label": "碗形",
        "description": "简单二次曲面——原点处只有一个全局最小值"
      },
      {
        "label": "鞍点",
        "description": "在一个轴方向下降，在另一个轴方向上升"
      },
      {
        "label": "峡谷",
        "description": "细长山谷——梯度下降在陡峭两壁之间锯齿前进"
      },
      {
        "label": "多峰",
        "description": "多个局部极小值——起始位置决定最终结果"
      }
    ]
  },
  "dl/neuron": {
    "steps": [
      {
        "action": "向左或向右滑动 w1",
        "effect": "决策边界绕 x2 轴旋转"
      },
      {
        "action": "向上或向下滑动 w2",
        "effect": "决策边界绕 x1 轴旋转"
      },
      {
        "action": "滑动偏置",
        "effect": "边界平行移动而不旋转"
      },
      {
        "action": "切换激活函数",
        "effect": "输出范围和边界的锐利程度改变"
      }
    ],
    "notice": [
      "权重决定边界线的方向，偏置决定其位置。",
      "ReLU 产生硬阈值；Sigmoid 将其平滑为渐变。",
      "将 w1 设为 0 使边界水平——对 x1 不敏感。"
    ],
    "presets": [
      {
        "label": "对角线",
        "description": "等权重产生 45 度边界"
      },
      {
        "label": "水平",
        "description": "w1 = 0——边界仅取决于 x2"
      },
      {
        "label": "ReLU 阈值",
        "description": "激活将负值截断为零，而非平滑曲线"
      },
      {
        "label": "Tanh 中心化",
        "description": "零中心化输出，正负区域等比例显示"
      }
    ]
  },
  "dl/paint-train": {
    "steps": [
      {
        "action": "点击画布绘制 0 类或 1 类点",
        "effect": "点出现后决策边界立即响应"
      },
      {
        "action": "用滑块调整隐藏单元数",
        "effect": "网络容量改变——单元越多，边界弯曲越多"
      },
      {
        "action": "点击训练启动梯度下降",
        "effect": "损失下降，边界重新拟合数据"
      },
      {
        "action": "观察读数中的损失和准确率",
        "effect": "追踪收敛——观察网络学习速度"
      }
    ],
    "notice": [
      "隐藏单元越多，决策边界越灵活。",
      "学习率过高会导致损失不稳定、来回振荡。",
      "尝试绘制 XOR 模式——线性模型无法分离，但此网络可以。"
    ],
    "presets": [
      {
        "label": "XOR 模式",
        "description": "经典非线性可分问题"
      },
      {
        "label": "线性可分",
        "description": "两个簇，线性边界可以分割"
      },
      {
        "label": "密集混合",
        "description": "大量重叠点——测试网络极限"
      }
    ]
  },
  "finance/amortization": {
    "steps": [
      {
        "action": "滑动贷款金额",
        "effect": "月供按比例缩放，摘要中总利息随之更新"
      },
      {
        "action": "上下滑动年利率",
        "effect": "观察利息总额如何剧烈变化——利率在全期内复利累积"
      },
      {
        "action": "滑动还款期限（月）",
        "effect": "缩短期限提高月供，但大幅减少所付总利息"
      },
      {
        "action": "增加每月额外还款",
        "effect": "查看节省的月数和利息金额"
      }
    ],
    "notice": [
      "早期还款主要是利息。本金偿还加速只出现在后期。",
      "提前还本最有价值的时机是贷款初期，此时余额最高。",
      "长期高利率贷款的总利息可能超过原始贷款金额。"
    ],
    "presets": [
      {
        "label": "30 年房贷",
        "description": "适中利率的 30 年固定利率按揭"
      },
      {
        "label": "5 年车贷",
        "description": "典型 60 个月汽车贷款"
      },
      {
        "label": "额外还款效果",
        "description": "每月额外还 500 元的房贷——注意节省的利息"
      }
    ]
  },
  "finance/black-scholes": {
    "steps": [
      {
        "action": "相对于行权价（K）滑动现货价（S）",
        "effect": "Delta 更新——注意当看涨期权深度实值时，Delta 趋近于 1"
      },
      {
        "action": "滑动波动率（sigma）",
        "effect": "看涨和看跌期权价格均上升——Vega 显示每 1% 波动率变化对价格的敏感度"
      },
      {
        "action": "将到期时间滑向零",
        "effect": "期权价格趋向内在价值；Theta（每日时间衰减）在临近到期时加速"
      },
      {
        "action": "观察希腊值面板",
        "effect": "每个希腊值衡量一个独立的风险维度——比较看涨与看跌的数值"
      }
    ],
    "notice": [
      "长期期权的 Vega 较大——隐含波动率的变化对价格影响显著。",
      "Theta 是时间衰减：期权每天损失价值，临近到期时加速。",
      "平值期权的 Delta 对看涨和看跌均约为 0.5（绝对值）。"
    ],
    "presets": [
      {
        "label": "平值",
        "description": "现货价等于行权价——时间价值最高，Delta 约 0.5"
      },
      {
        "label": "实值看涨",
        "description": "现货价远高于行权价——高 Delta，主要为内在价值"
      },
      {
        "label": "高波动率",
        "description": "较高的隐含波动率——期权价格大幅上涨"
      },
      {
        "label": "临近到期",
        "description": "仅剩一周——Theta 衰减最为陡峭"
      }
    ]
  },
  "finance/bond-duration": {
    "steps": [
      {
        "action": "滑动票面利率",
        "effect": "票面利率越低，面值在久期中的权重越大——久期增加"
      },
      {
        "action": "滑动到期期限（年）",
        "effect": "久期随期限延长；价格-收益率曲线的凸性增加"
      },
      {
        "action": "滑动市场收益率",
        "effect": "债券价格反向变动——观察价格-收益率曲线的非线性（凸性）形状"
      },
      {
        "action": "观察现金流柱状图",
        "effect": "柱高表示现值——注意较远期现金流随收益率升高而缩小"
      }
    ],
    "notice": [
      "久期越长，给定收益率变化引起的价格波动越大。",
      "零息债券的久期等于其到期期限——所有现金流在末期。",
      "修正久期近似估算：收益率上升 1%，价格约下降修正久期的百分比。"
    ],
    "presets": [
      {
        "label": "短期国债",
        "description": "2 年期债券——低久期，低价格敏感性"
      },
      {
        "label": "10 年期企业债",
        "description": "适中票面利率的 10 年期债券——具有实质性利率风险"
      },
      {
        "label": "零息债券",
        "description": "无票息——久期等于到期期限，价格敏感性最大"
      },
      {
        "label": "高收益债",
        "description": "较高票面利率和收益率——注意与同期限投资级债券相比久期更短"
      }
    ]
  },
  "finance/compound-interest": {
    "steps": [
      {
        "action": "滑动本金金额",
        "effect": "图表重新缩放——观察复利与单利之间的绝对差距"
      },
      {
        "action": "滑动年利率",
        "effect": "曲线变陡或变平；图表下方的 72 法则估算更新"
      },
      {
        "action": "将年数向后延伸",
        "effect": "注意差距非线性扩大——复利在后期加速增长"
      },
      {
        "action": "切换复利频率芯片",
        "effect": "日复利和连续复利比年复利多出少量但可量化的金额"
      }
    ],
    "notice": [
      "72 法则：翻倍所需年数约为 72 除以年利率百分比。",
      "复利频率的影响远不如利率和时间——优先关注这两个因素。",
      "虚线为单利，实线为复利，两者之差即为复利效应。"
    ],
    "presets": [
      {
        "label": "储蓄账户（4% / 30 年）",
        "description": "典型高收益储蓄或定期存款利率，长期持有"
      },
      {
        "label": "股市平均（7% / 20 年）",
        "description": "股票市场长期实际回报的近似值"
      },
      {
        "label": "激进（10% / 40 年）",
        "description": "较高预期回报，覆盖完整职业生涯投资周期"
      }
    ]
  },
  "finance/dca": {
    "steps": [
      {
        "action": "选择价格序列预设",
        "effect": "图表切换到不同的 36 个月价格路径——观察定投和一次性投资的表现差异"
      },
      {
        "action": "滑动每月投资金额",
        "effect": "定投和一次性投资均按比例缩放——回报率不变，绝对值改变"
      },
      {
        "action": "观察平均成本基准线",
        "effect": "定投平滑了入场价格——注意与一次性投资使用的期初价格的差异"
      }
    ],
    "notice": [
      "定投通过在价格低时买入更多份额、价格高时买入更少份额，平滑了入场成本。",
      "在持续上涨的市场中，一次性投资通常更优，因为资金持续工作时间更长。",
      "在波动或崩盘后复苏的场景中，定投往往表现更好。"
    ],
    "presets": [
      {
        "label": "震荡横盘",
        "description": "价格无明显趋势来回波动——定投在此最为受益"
      },
      {
        "label": "持续上涨",
        "description": "稳定上升趋势——一次性投资通常占优"
      },
      {
        "label": "崩盘后反弹",
        "description": "市场下跌 50% 后恢复——观察定投如何应对低点"
      }
    ]
  },
  "finance/efficient-frontier": {
    "steps": [
      {
        "action": "调整资产 A 和资产 B 的预期收益率",
        "effect": "边界曲线沿收益率轴拉伸；最小方差点移动"
      },
      {
        "action": "调整每种资产的波动率",
        "effect": "波动率越高，边界沿风险轴向右扩展"
      },
      {
        "action": "将相关系数从 +1 滑至 -1",
        "effect": "观察边界向左弯曲——负相关产生最大的分散化收益"
      },
      {
        "action": "滑动配置权重",
        "effect": "当前投资组合点沿边界曲线移动"
      }
    ],
    "notice": [
      "负相关最大程度降低投资组合总风险——边界向左弯曲幅度最大。",
      "最小方差点是边界曲线的最左端。",
      "理性投资者选择边界上段的投资组合——相同风险，更高回报。"
    ],
    "presets": [
      {
        "label": "分散化",
        "description": "适中负相关——典型股债混合"
      },
      {
        "label": "集中",
        "description": "高相关——分散化收益有限"
      },
      {
        "label": "负相关",
        "description": "强负相关——接近最大可能的风险降低"
      }
    ]
  },
  "finance/monte-carlo": {
    "steps": [
      {
        "action": "滑动年化收益率（mu）",
        "effect": "中位数路径上移或下移；较高收益率时第 50 百分位带上升"
      },
      {
        "action": "滑动波动率（sigma）",
        "effect": "锥形变宽或变窄——波动率越高，结果范围越广"
      },
      {
        "action": "延长年数范围",
        "effect": "不确定性复利累积——第 10 百分位和第 90 百分位之间的差距明显扩大"
      },
      {
        "action": "改变随机种子值",
        "effect": "生成不同的随机路径集——注意百分位带保持稳定"
      }
    ],
    "notice": [
      "百分位带显示结果范围：80% 的模拟路径落在 p10 与 p90 之间。",
      "波动率加宽锥形——相同的预期收益在高 sigma 下产生截然不同的结果。",
      "这些模拟假设参数恒定，真实市场的波动率和漂移率会发生变化。"
    ],
    "presets": [
      {
        "label": "保守",
        "description": "较低收益率和波动率——结果锥形窄"
      },
      {
        "label": "均衡",
        "description": "适中收益率和波动率——典型多元化投资组合"
      },
      {
        "label": "激进",
        "description": "较高预期收益伴随较高波动率——结果范围宽"
      },
      {
        "label": "崩盘情景",
        "description": "负预期收益和高波动率——观察损失分布"
      }
    ]
  },
  "finance/npv-irr": {
    "steps": [
      {
        "action": "点击任意现金流单元格并输入新值",
        "effect": "瀑布图中每个柱子更新；NPV 和 IRR 立即重新计算"
      },
      {
        "action": "滑动折现率",
        "effect": "NPV 曲线左右移动——观察其与零相交的位置（即 IRR）"
      },
      {
        "action": "将折现率设为显示的 IRR 值",
        "effect": "NPV 精确归零——确认两个指标之间的关系"
      }
    ],
    "notice": [
      "正 NPV 表明项目收益超过所需回报率——创造价值。",
      "IRR 是盈亏平衡折现率，若 IRR 超过门槛收益率，项目值得考虑。",
      "当现金流不止一次改变符号时，IRR 可能未定义或具有误导性。"
    ],
    "presets": [
      {
        "label": "简单项目",
        "description": "标准前期投资加稳定正现金流"
      },
      {
        "label": "长回收期",
        "description": "后期回报为主的投资——折现影响更大"
      },
      {
        "label": "前期回报",
        "description": "早期大额现金流入——IRR 将较高"
      }
    ]
  },
  "finance/option-payoff": {
    "steps": [
      {
        "action": "从芯片行选择策略",
        "effect": "收益曲线形状改变——注意最大损失或最大盈利是否有上限"
      },
      {
        "action": "滑动行权价",
        "effect": "盈亏平衡点和收益曲线的折点沿价格轴移动"
      },
      {
        "action": "滑动期权费",
        "effect": "较高期权费提高盈亏平衡点——需要更大价格变动才能盈利"
      },
      {
        "action": "悬停收益曲线",
        "effect": "查看到期时每个股价对应的精确盈亏"
      }
    ],
    "notice": [
      "多头期权（看涨或看跌）损失有限——最大损失为支付的期权费。",
      "空头期权的盈利有限（收取的期权费），但潜在损失巨大。",
      "多头看涨盈亏平衡：行权价 + 期权费。多头看跌：行权价 - 期权费。"
    ],
    "presets": [
      {
        "label": "买入看涨",
        "description": "买入权利——股价涨过盈亏平衡点即盈利"
      },
      {
        "label": "买入看跌",
        "description": "卖出权利——股价跌破盈亏平衡点即盈利"
      },
      {
        "label": "备兑看涨",
        "description": "持有股票并卖出看涨期权——获取权利金，上行收益受限"
      },
      {
        "label": "保护性看跌",
        "description": "持有股票并买入看跌期权——以成本为代价锁定下行保护"
      }
    ]
  },
  "finance/risk-return": {
    "steps": [
      {
        "action": "在图表上拖动资产点",
        "effect": "其风险收益位置更新，表格中的夏普比率重新计算"
      },
      {
        "action": "滑动无风险利率",
        "effect": "所有夏普比率改变——资本市场线绕 y 轴截距旋转"
      },
      {
        "action": "观察资本市场线",
        "effect": "线上方的资产具有比单一最优资产更好的风险调整收益"
      }
    ],
    "notice": [
      "夏普比率越高，意味着超过无风险利率的每单位风险获得的回报越多。",
      "资本市场线显示每个风险水平下可实现的最佳回报。",
      "CML 以下的资产效率低下——无风险资产与切线组合的组合表现更好。"
    ],
    "presets": [
      {
        "label": "股票 + 债券",
        "description": "经典两类资产组合，适中无风险利率"
      },
      {
        "label": "全股票",
        "description": "跨风险谱的多种股权类资产"
      },
      {
        "label": "保守",
        "description": "低风险资产，包括现金和短期债券"
      }
    ]
  },
  "geometry/linear-transform": {
    "steps": [
      {
        "action": "将 i-hat 箭头（红色）拖到新位置",
        "effect": "整个网格剪切，矩阵第一列更新"
      },
      {
        "action": "将 j-hat 箭头（蓝色）拖到新位置",
        "effect": "网格沿另一轴剪切，第二列更新"
      },
      {
        "action": "观察平行四边形面积和行列式面板",
        "effect": "det 值显示面积缩放比例——负值表示方向翻转"
      },
      {
        "action": "观察样本点 v = (1, 1) 的标记",
        "effect": "变换后的位置 v' 由矩阵实时计算"
      }
    ],
    "notice": [
      "当 i-hat 和 j-hat 重叠时，det = 0——平面塌缩为一条线",
      "旋转保持两个向量为单位长度，det = 1"
    ],
    "presets": [
      {
        "label": "恒等",
        "description": "无变换"
      },
      {
        "label": "旋转 90°",
        "description": "纯旋转，det = 1，面积不变"
      },
      {
        "label": "剪切",
        "description": "面积不变，但形状扭曲"
      },
      {
        "label": "反射",
        "description": "水平翻转，det = -1"
      }
    ]
  },
  "graph/astar": {
    "steps": [
      {
        "action": "点击任意空白单元格切换墙体开关",
        "effect": "网格更新——墙体阻断路径寻找"
      },
      {
        "action": "将起点或终点标记拖到新单元格",
        "effect": "算法重置并从新位置重新运行"
      },
      {
        "action": "点击播放",
        "effect": "A* 按 f = g + h 顺序展开单元格——观察开放集如何向目标收窄"
      },
      {
        "action": "将启发式切换为零",
        "effect": "零启发式 = Dijkstra——找到路径前探索更多单元格"
      },
      {
        "action": "悬停已探索的单元格",
        "effect": "查看该单元格的 g、h 和 f 代价值"
      }
    ],
    "notice": [
      "曼哈顿启发式最适合四方向移动的网格。",
      "零启发式将 A* 变为 Dijkstra——最优但探索更多单元格。"
    ],
    "presets": [
      {
        "label": "空旷",
        "description": "开放网格——启发式直接引导搜索朝向目标"
      },
      {
        "label": "有障碍",
        "description": "L 形墙——A* 高效绕行"
      },
      {
        "label": "Dijkstra 模式",
        "description": "开放网格使用零启发式——与曼哈顿启发式对比单元格数量"
      }
    ]
  },
  "graph/bfs-dfs": {
    "steps": [
      {
        "action": "点击节点将其设为起点",
        "effect": "BFS 和 DFS 均以该节点为前沿重置"
      },
      {
        "action": "点击前进一步",
        "effect": "两个算法各前进一步——分别观察队列和栈的更新"
      },
      {
        "action": "悬停已访问节点",
        "effect": "提示框显示发现顺序——比较 BFS 和 DFS 的编号"
      },
      {
        "action": "切换到网格预设",
        "effect": "BFS 像涟漪向外扩展；DFS 首先深入单条通道"
      }
    ],
    "notice": [
      "BFS 在无权图中找到最短路径；DFS 不保证这一点。",
      "唯一的算法差异是队列（BFS）与栈（DFS）。"
    ],
    "presets": [
      {
        "label": "树",
        "description": "经典 7 节点二叉树——逐层对比最为清晰"
      },
      {
        "label": "网格",
        "description": "3×3 网格——BFS 涟漪模式在此最为明显"
      },
      {
        "label": "环",
        "description": "带回边的随机图——观察各算法如何处理环路"
      }
    ]
  },
  "matrix/basis-change": {
    "steps": [
      {
        "action": "在平面上拖动 e1 或 e2 基向量",
        "effect": "新坐标网格重绘，v 在新基底中的坐标更新"
      },
      {
        "action": "为向量 v 输入新值",
        "effect": "向量在标准空间中移动，新基底坐标重新计算"
      },
      {
        "action": "切换「显示两个网格」，同时对比标准和新基底视图",
        "effect": "两个网格同时显示，从两个视角观察同一个 v"
      },
      {
        "action": "尝试使 e1 和 e2 平行",
        "effect": "基底变为奇异——新基底中的坐标无意义"
      }
    ],
    "notice": [
      "标准空间中的向量箭头从不移动——只有坐标标签改变",
      "当新基底正交时，坐标轴看起来像标准网格的简单旋转"
    ],
    "presets": [
      {
        "label": "标准基底",
        "description": "新基底与标准基底相同——坐标无变化"
      },
      {
        "label": "旋转 45°",
        "description": "等比例对角基底"
      },
      {
        "label": "拉伸",
        "description": "各轴非均匀缩放"
      }
    ]
  },
  "matrix/determinant": {
    "steps": [
      {
        "action": "在 2×2 矩阵单元格中输入新值",
        "effect": "平面上的平行四边形重新缩放，行列式值更新"
      },
      {
        "action": "观察平行四边形的填充颜色",
        "effect": "蓝色表示行列式为正，红色表示方向翻转，灰色表示塌缩为零"
      },
      {
        "action": "点击预设芯片加载命名配置",
        "effect": "矩阵和可视化立即跳转到该示例"
      }
    ],
    "notice": [
      "当 det = 0 时，两列向量方向相同——平行四边形压缩为一条线",
      "平行四边形面积等于 |det|，与符号无关"
    ],
    "presets": [
      {
        "label": "恒等",
        "description": "det = 1，单位正方形保持不变"
      },
      {
        "label": "剪切",
        "description": "det = 1，面积不变但形状扭曲"
      },
      {
        "label": "奇异",
        "description": "det = 0，塌缩为一条线"
      },
      {
        "label": "反射",
        "description": "det = -1，方向翻转"
      }
    ]
  },
  "matrix/eigenvalue": {
    "steps": [
      {
        "action": "直接编辑矩阵元素",
        "effect": "特征多项式、特征值和特征向量实时更新"
      },
      {
        "action": "点击预设切换矩阵类型",
        "effect": "可视化在实特征向量和复数螺旋行为之间切换"
      },
      {
        "action": "观察平面上的特征向量箭头",
        "effect": "特征向量保持在自身轴上——其他测试向量则偏转离开"
      },
      {
        "action": "观察判别式指示器",
        "effect": "当 trace² − 4·det < 0 时，特征值为复数，不存在实特征向量"
      }
    ],
    "notice": [
      "当特征值为复数时，向量旋转而非保持在固定轴上",
      "对称矩阵始终具有实特征值和正交特征向量"
    ],
    "presets": [
      {
        "label": "对称",
        "description": "实正交特征向量"
      },
      {
        "label": "对角",
        "description": "特征向量与坐标轴对齐"
      },
      {
        "label": "旋转",
        "description": "复数特征值——无实特征向量"
      },
      {
        "label": "剪切",
        "description": "重复特征值，单一特征向量方向"
      }
    ]
  },
  "matrix/multiply": {
    "steps": [
      {
        "action": "在矩阵 A 或 B 中输入值",
        "effect": "输出矩阵 C 立即更新"
      },
      {
        "action": "悬停 C 矩阵中的任意单元格",
        "effect": "对应的行和列高亮，点积公式显示在下方"
      },
      {
        "action": "点击「随机」为 A 或 B 填充新值",
        "effect": "运行新的乘法并更新 det(A×B)"
      },
      {
        "action": "点击「清零」将矩阵重置为零",
        "effect": "输出塌缩——零行或零列通过乘积传播"
      }
    ],
    "notice": [
      "注意 det(A×B) 始终等于 det(A) × det(B)",
      "当任一矩阵的 det = 0 时，乘积的 det 也为 0"
    ],
    "presets": [
      {
        "label": "单位矩阵 × 单位矩阵",
        "description": "乘以单位矩阵保持一切不变"
      },
      {
        "label": "旋转 × 缩放",
        "description": "旋转 90° 后缩放 2 倍"
      },
      {
        "label": "零矩阵",
        "description": "一个零矩阵使整个乘积塌缩"
      },
      {
        "label": "反射 × 反射",
        "description": "两次反射合成恢复为单位变换"
      }
    ]
  },
  "mechanics/newton-second": {
    "steps": [
      {
        "action": "滑动施加的力",
        "effect": "力箭头增大——合力和加速度立即更新"
      },
      {
        "action": "滑动质量",
        "effect": "相同的力，更大的质量→更小的加速度。a = F_net / m"
      },
      {
        "action": "切换摩擦力并调整摩擦系数 μ",
        "effect": "摩擦力箭头出现——合力减小，加速度降低"
      },
      {
        "action": "观察受力图和读数",
        "effect": "重力、法向力、摩擦力和合力分别标注"
      }
    ],
    "notice": [
      "力加倍→加速度加倍（质量不变）。",
      "质量加倍→加速度减半（力不变）。",
      "摩擦力 = μ × N，足够大的摩擦力可使合力归零。"
    ],
    "presets": [
      {
        "label": "无摩擦",
        "description": "无摩擦表面——全部施加力成为合力"
      },
      {
        "label": "有摩擦",
        "description": "典型橡胶-混凝土摩擦系数 μ ≈ 0.6"
      },
      {
        "label": "重箱子",
        "description": "大质量——同样的推力几乎无法使其移动"
      },
      {
        "label": "轻冰球",
        "description": "低质量在冰面上——微小的力产生巨大加速度"
      }
    ]
  },
  "mechanics/projectile": {
    "steps": [
      {
        "action": "滑动速度控制",
        "effect": "射程和最大高度随 v² 缩放——速度加倍，射程变为四倍"
      },
      {
        "action": "滑动角度控制",
        "effect": "抛物线弧形变化——观察射程在 45° 时达到峰值后对称下降"
      },
      {
        "action": "切换重力预设（地球/月球/火星）",
        "effect": "较小的重力延长飞行时间和射程——相同角度，弧线差异显著"
      },
      {
        "action": "读取数据面板",
        "effect": "射程、最大高度和飞行时间实时更新"
      }
    ],
    "notice": [
      "45° 在平坦地面上射程最远。互余角（30° 和 60°）射程相同。",
      "水平和垂直分量相互独立——重力只作用于 v_y。"
    ],
    "presets": [
      {
        "label": "地球 45°",
        "description": "在地球重力下以最优射程角发射"
      },
      {
        "label": "月球重力",
        "description": "月球上相同发射——g = 1.62 m/s²"
      },
      {
        "label": "火星重力",
        "description": "火星重力 g = 3.71 m/s²"
      },
      {
        "label": "低角 30°",
        "description": "较低角度——与 60° 射程相同，但更快更平"
      }
    ]
  },
  "mechanics/shm": {
    "steps": [
      {
        "action": "滑动振幅设置初始位移",
        "effect": "拉伸越大，初始储存的势能越多"
      },
      {
        "action": "调整弹簧常数 k 和质量",
        "effect": "固有频率 ω₀ = √(k/m) 改变——观察周期变化"
      },
      {
        "action": "增大阻尼系数 b",
        "effect": "振荡衰减更快——超过临界阻尼后出现过阻尼行为"
      },
      {
        "action": "观察能量柱（KE 和 PE）",
        "effect": "动能和势能持续转换——只有阻尼时总能量下降"
      }
    ],
    "notice": [
      "无阻尼时总能量守恒，KE 和 PE 以正弦方式互换。",
      "临界阻尼（b = 2√(mk)）是无振荡情况下回到静止的最快方式。",
      "过阻尼系统回到静止比临界阻尼更慢。"
    ],
    "presets": [
      {
        "label": "无阻尼",
        "description": "阻尼为零——振荡无限持续"
      },
      {
        "label": "欠阻尼",
        "description": "轻度阻尼——振荡随时间缓慢衰减"
      },
      {
        "label": "临界阻尼",
        "description": "b = 2√(mk)——无超调的最快回位"
      },
      {
        "label": "过阻尼",
        "description": "重度阻尼——缓慢指数回位，无振荡"
      }
    ]
  },
  "ml/bias-variance": {
    "steps": [
      {
        "action": "将阶数滑块从 1 拖到 12",
        "effect": "拟合曲线形状改变——低阶欠拟合，高阶过拟合"
      },
      {
        "action": "同时观察训练误差和验证误差",
        "effect": "训练误差单调下降；验证误差形成 U 形曲线"
      },
      {
        "action": "将噪声滑块调高",
        "effect": "数据散点增加——最优阶数向低端移动"
      },
      {
        "action": "找到验证误差最小的阶数",
        "effect": "这是最优点——在当前噪声水平下泛化能力最佳"
      }
    ],
    "notice": [
      "低阶意味着高偏差——模型无法捕捉真实曲线形状。",
      "高阶意味着高方差——模型记住噪声，对新数据失效。",
      "最优点最小化验证误差，而非训练误差。"
    ],
    "presets": [
      {
        "label": "欠拟合（阶数 1）",
        "description": "正弦数据上的线性模型——最大偏差，最小方差。"
      },
      {
        "label": "最优点（阶数 4）",
        "description": "复杂度均衡——验证误差低，泛化良好。"
      },
      {
        "label": "过拟合（阶数 10）",
        "description": "高度灵活的模型追踪噪声——训练误差接近零，验证误差高。"
      },
      {
        "label": "高噪声",
        "description": "相同数据含更多噪声——最优点移动，验证误差上升。"
      }
    ]
  },
  "ml/decision-tree": {
    "steps": [
      {
        "action": "选择类别（0 或 1），点击画布添加点",
        "effect": "添加带标签的点；根区域的基尼不纯度更新"
      },
      {
        "action": "按下最优分割按钮",
        "effect": "绘制最大程度减少加权基尼不纯度的单条轴对齐线"
      },
      {
        "action": "按步进应用分割，树增长一层",
        "effect": "添加新的分割区域；读数中显示每个叶节点的基尼值"
      },
      {
        "action": "观察每次分割后的加权基尼值",
        "effect": "随区域变得更纯净而趋向 0——0 表示叶节点完全纯净"
      }
    ],
    "notice": [
      "基尼值 = 0 表示区域只包含一个类别——完全纯净。",
      "好的分割最大程度减少不纯度；最优分割按钮显示贪心最优解。",
      "分割始终是轴对齐的——对角边界需要多次切割。"
    ],
    "presets": [
      {
        "label": "2 类易分",
        "description": "类别分离良好——一次分割即可实现接近零的基尼值。"
      },
      {
        "label": "类别重叠",
        "description": "类别在边界附近混合——需要多次分割降低基尼值。"
      }
    ]
  },
  "ml/feature-scaling": {
    "steps": [
      {
        "action": "从切换器选择缩放方法",
        "effect": "变换特征分布——观察直方图的移动和压缩"
      },
      {
        "action": "并排比较无缩放与最小-最大缩放",
        "effect": "最小-最大缩放将两个特征都映射到 [0,1]，消除尺度差异"
      },
      {
        "action": "切换到 Z 分数并观察中心化分布",
        "effect": "标准化后每个特征均值为 0、标准差为 1"
      },
      {
        "action": "切换到含异常值的数据集，再尝试鲁棒缩放",
        "effect": "鲁棒缩放使用中位数和 IQR——异常值不再压缩范围"
      }
    ],
    "notice": [
      "Z 分数假设近似正态分布——重尾会扭曲结果。",
      "最小-最大保留零点并映射到 [0,1]，但一个极端异常值会破坏分布范围。",
      "基于树的模型对尺度不敏感，不需要特征缩放。"
    ],
    "presets": [
      {
        "label": "收入与年龄",
        "description": "收入（千元，25–500）与年龄（22–65）——尺度差异极大。"
      },
      {
        "label": "收入与年龄——最小-最大",
        "description": "两个特征均映射到 [0,1]——尺度差异消除。"
      },
      {
        "label": "收入与年龄——鲁棒缩放",
        "description": "中位数-IQR 缩放——收入有异常值时更优。"
      }
    ]
  },
  "ml/gradient-descent": {
    "steps": [
      {
        "action": "点击等高线图任意位置",
        "effect": "放置起始点；小球从该点开始运动"
      },
      {
        "action": "拖动学习率滑块",
        "effect": "控制步长——小值收敛慢，大值可能发散"
      },
      {
        "action": "开启动量",
        "effect": "添加跨步骤累积的速度，帮助逃离平坦区域"
      },
      {
        "action": "切换损失曲面预设",
        "effect": "改变地形——尝试 Rosenbrock 体验具有挑战性的窄谷"
      },
      {
        "action": "按步进或播放",
        "effect": "前进一次迭代，或运行完整下降直至收敛"
      }
    ],
    "notice": [
      "学习率过高会越过目标并发散——观察小球弹出山谷。",
      "动量帮助逃离梯度极小的平坦区域和鞍点。",
      "Rosenbrock 函数有一个弯曲的窄谷；标准梯度下降在此收敛极慢。"
    ],
    "presets": [
      {
        "label": "碗形（凸）",
        "description": "简单凸曲面——梯度下降始终找到最小值。"
      },
      {
        "label": "鞍点",
        "description": "原点处的鞍点——梯度幅度接近零导致收敛停滞。"
      },
      {
        "label": "Rosenbrock",
        "description": "通向 (1,1) 的弯曲窄谷——经典困难优化案例。"
      },
      {
        "label": "Beale（平坦区域）",
        "description": "最小值附近的平坦区域——微小梯度大幅减缓收敛。"
      }
    ]
  },
  "ml/kmeans": {
    "steps": [
      {
        "action": "点击画布添加一个点",
        "effect": "插入新数据点；算法重置并重新初始化质心"
      },
      {
        "action": "调整 K 滑块",
        "effect": "改变聚类数量——质心立即重新播种"
      },
      {
        "action": "将初始化策略切换为随机或 K-Means++",
        "effect": "影响质心的起始位置；K-Means++ 将初始点分散以获得更好结果"
      },
      {
        "action": "按步进前进一次迭代",
        "effect": "交替执行分配和更新阶段——观察每步质心的移动"
      }
    ],
    "notice": [
      "K-Means++ 以更智能的初始点开始，降低陷入局部极小值的概率。",
      "最终聚类取决于初始化——用相同 K 重置查看变化。",
      "环形预设是困难情况：K-Means 假设凸簇，对环形数据会失败。"
    ],
    "presets": [
      {
        "label": "3 个团块",
        "description": "三个分离良好的高斯簇——K-Means 干净收敛。"
      },
      {
        "label": "均匀",
        "description": "点均匀分布——无真实结构，观察任意簇的形成。"
      }
    ]
  },
  "ml/linear-regression": {
    "steps": [
      {
        "action": "将现有点拖到新位置",
        "effect": "回归线、斜率、截距和 R² 立即更新"
      },
      {
        "action": "点击空白画布区域添加一个点",
        "effect": "插入新观测值；观察 R² 和 MSE 的响应"
      },
      {
        "action": "将一个点拖离点群",
        "effect": "产生异常值——观察它如何强烈拉动回归线"
      },
      {
        "action": "悬停某个点查看其残差",
        "effect": "显示该点到拟合线的垂直距离"
      }
    ],
    "notice": [
      "异常值会显著偏移直线——OLS 最小化平方误差，放大极端值的影响。",
      "R² 接近 1 表示直线解释了几乎所有方差；R² 接近 0 表示无线性信号。"
    ],
    "presets": [
      {
        "label": "线性趋势",
        "description": "低噪声的清晰上升趋势——高 R²，回归表现良好。"
      },
      {
        "label": "噪声云",
        "description": "趋势周围散布较大——中等 R²，较大 MSE。"
      },
      {
        "label": "含异常值",
        "description": "一个极端异常值将直线拉离主趋势——观察 R² 崩溃。"
      }
    ]
  },
  "ml/logistic-boundary": {
    "steps": [
      {
        "action": "选择类别（0 或 1），点击画布添加点",
        "effect": "插入带标签的点；决策边界随之调整"
      },
      {
        "action": "将现有点拖向另一类",
        "effect": "产生重叠——观察边界如何在混淆最大的区域移动"
      },
      {
        "action": "尝试将点排列成弯曲形状",
        "effect": "揭示逻辑回归的局限——它只能绘制直线边界"
      },
      {
        "action": "观察准确率读数",
        "effect": "显示当前边界正确分类的点的比例"
      }
    ],
    "notice": [
      "逻辑回归绘制线性边界——无法拟合弯曲或环形分隔。",
      "当类别重叠时，边界位于混淆最密集的区域。"
    ],
    "presets": [
      {
        "label": "可分离",
        "description": "两个分离良好的团块——高准确率，边界清晰。"
      },
      {
        "label": "重叠",
        "description": "类别在中心附近交错——准确率下降，边界移动。"
      },
      {
        "label": "需要曲线边界",
        "description": "同心排列——逻辑回归无法分离。"
      }
    ]
  },
  "ml/pca": {
    "steps": [
      {
        "action": "拖动一个点使点云对角拉伸",
        "effect": "PC1 箭头旋转以与最大方差方向对齐"
      },
      {
        "action": "将点排列成紧密的水平带",
        "effect": "PC1 指向 x 轴；PC1 的解释方差比趋近 1"
      },
      {
        "action": "将点排列成圆形",
        "effect": "无优先轴——PC1 和 PC2 的解释方差比平衡在约 0.5"
      },
      {
        "action": "观察解释方差读数",
        "effect": "显示每个主成分捕获的总方差比例"
      }
    ],
    "notice": [
      "PC1 捕获最大方差；PC2 与 PC1 正交，捕获剩余方差。",
      "PCA 是线性的——无法检测数据中的弯曲或簇结构。"
    ],
    "presets": [
      {
        "label": "细长云",
        "description": "强对角趋势——PC1 以高解释方差为主。"
      },
      {
        "label": "水平分布",
        "description": "方差集中在 x 轴——PC1 水平指向。"
      },
      {
        "label": "圆形（无优先轴）",
        "description": "各方向方差大致相等——两个 PC 均不占主导。"
      }
    ]
  },
  "ml/regularization": {
    "steps": [
      {
        "action": "在 Ridge、Lasso 和无正则化之间切换",
        "effect": "切换正则化类型——系数柱更新显示变化"
      },
      {
        "action": "将 lambda 滑块从 0 向右拖动",
        "effect": "增大惩罚强度——系数随 lambda 增大而缩小"
      },
      {
        "action": "设置 Lasso 高 lambda",
        "effect": "弱系数精确归零——Lasso 执行特征选择"
      },
      {
        "action": "在相同 lambda 下比较 Ridge 和 Lasso 系数柱",
        "effect": "Ridge 平滑缩小所有系数；Lasso 优先将较小系数归零"
      }
    ],
    "notice": [
      "Lasso 可以将系数精确设为零，从模型中有效去除特征。",
      "Ridge 平滑缩小所有系数，但永远不会归零。",
      "实践中最优 lambda 通过交叉验证选择。"
    ],
    "presets": [
      {
        "label": "无正则化",
        "description": "OLS 拟合——系数可能变大并在多项式特征上过拟合。"
      },
      {
        "label": "Ridge 适中",
        "description": "lambda=1 的 L2 惩罚——所有系数缩小，曲线平滑。"
      },
      {
        "label": "Lasso 较重",
        "description": "lambda=3 的 L1 惩罚——多个系数归零。"
      }
    ]
  },
  "ml/svm-margin": {
    "steps": [
      {
        "action": "选择类别（-1 或 +1）后点击添加点",
        "effect": "重新拟合 SVM；决策边界和间隔带更新"
      },
      {
        "action": "将一个点从一类拖向另一类",
        "effect": "间隔缩窄——观察哪些点成为支持向量"
      },
      {
        "action": "将 C 滑块从高拖到低",
        "effect": "较低的 C 允许更多误分类，以换取更宽的间隔"
      },
      {
        "action": "悬停高亮点",
        "effect": "支持向量已标记——只有这些点定义决策边界"
      }
    ],
    "notice": [
      "间隔越宽意味着泛化能力越好——SVM 明确最大化间隔。",
      "只有支持向量决定决策边界，其他点无关。",
      "低 C 允许违规但拓宽间隔——适用于类别重叠时。"
    ],
    "presets": [
      {
        "label": "分离良好",
        "description": "类别间隙大——宽间隔，支持向量清晰。"
      },
      {
        "label": "间隔紧密",
        "description": "类别相近——窄间隔，支持向量多。"
      },
      {
        "label": "不可分（低 C）",
        "description": "类别重叠——低 C 允许违规以获得更宽的软间隔。"
      }
    ]
  },
  "search/binary": {
    "steps": [
      {
        "action": "编辑目标值",
        "effect": "搜索重置——窗口从完整数组重新开始"
      },
      {
        "action": "点击前进一步",
        "effect": "执行一次比较——窗口缩小到左半或右半"
      },
      {
        "action": "观察 lo、mid、hi 指示器",
        "effect": "每步消除剩余候选项的一半"
      },
      {
        "action": "尝试查找边界值",
        "effect": "索引 0 或 n-1 处的元素需要最多步骤"
      }
    ],
    "notice": [
      "二分查找要求排序输入——数组在重置时自动排序。",
      "每步将搜索空间减半：16 个元素最多需要 4 次比较。"
    ],
    "presets": [
      {
        "label": "小（8）",
        "description": "短数组——查找任意值最多 3 次比较"
      },
      {
        "label": "中（16）",
        "description": "默认数组大小——最多 4 次比较"
      },
      {
        "label": "查找中间值",
        "description": "目标为精确中间值——1 次比较即可找到"
      },
      {
        "label": "查找边界值",
        "description": "目标在索引 0——需要最多比较次数才能到达"
      }
    ]
  },
  "search/hash-collision": {
    "steps": [
      {
        "action": "在输入框中输入键并按回车",
        "effect": "键散列到一个槽位——高亮当前单元格"
      },
      {
        "action": "添加发生碰撞的第二个键",
        "effect": "碰撞计数器增加，槽位显示解决策略"
      },
      {
        "action": "在链地址法和线性探测之间切换",
        "effect": "相同的键排列不同——链地址法形成链表，探测法找到下一个空槽"
      },
      {
        "action": "悬停碰撞槽位",
        "effect": "查看所有存储在此处的键以及链长度或探测距离"
      }
    ],
    "notice": [
      "负载因子 = 键数 / 槽位数。负载因子超过 0.75 时性能下降。",
      "链地址法耐受高负载；探测法需要更多空槽才能保持高效。"
    ],
    "presets": [
      {
        "label": "空",
        "description": "从空表开始，逐一添加键"
      },
      {
        "label": "50% 负载",
        "description": "8 个槽位中 4 个键——典型健康负载因子"
      },
      {
        "label": "碰撞",
        "description": "专门设计为发生碰撞的键——对比链地址法和探测法"
      }
    ]
  },
  "signals/fourier-slider": {
    "steps": [
      {
        "action": "滑动各谐波的振幅滑块",
        "effect": "每个频率贡献增减时，合成波形随之重塑"
      },
      {
        "action": "滑动相位滑块",
        "effect": "谐波水平移动——波形在不改变形状的情况下延迟或提前"
      },
      {
        "action": "单独切换各谐波的开关",
        "effect": "听到并看到哪些频率构成各波形特征"
      },
      {
        "action": "点击预设芯片加载命名波形",
        "effect": "滑块跳转到近似该波形所需的精确振幅"
      }
    ],
    "notice": [
      "方波只使用奇次谐波——1、3、5……振幅为 1/n",
      "添加更多谐波使边缘更锐利，但永远无法完全垂直"
    ],
    "presets": [
      {
        "label": "方波",
        "description": "奇次谐波，振幅为 1/n"
      },
      {
        "label": "锯齿波",
        "description": "所有谐波，振幅为 1/n"
      },
      {
        "label": "三角波",
        "description": "奇次谐波，振幅为 1/n²"
      }
    ]
  },
  "signals/sampling": {
    "steps": [
      {
        "action": "滑动信号频率",
        "effect": "原始信号振荡加快——奈奎斯特频率（显示值）随之升高"
      },
      {
        "action": "将采样率滑至奈奎斯特频率以下",
        "effect": "混叠指示器激活——重建信号以错误频率出现"
      },
      {
        "action": "将采样率恢复到 2 × 信号频率以上",
        "effect": "重建与原始信号匹配——混叠消失"
      },
      {
        "action": "观察三条叠加曲线",
        "effect": "原始（实线）、采样点和重建（虚线）清晰显示误差"
      }
    ],
    "notice": [
      "奈奎斯特定理：采样率必须至少为信号频率的 2 倍才能精确重建。",
      "混叠频率 = |f_信号 − round(f_信号 / f_s) × f_s|。",
      "音频 CD 使用 44.1 kHz 覆盖 20 kHz 的人类听觉范围（略高于 2 倍）。"
    ],
    "presets": [
      {
        "label": "高于奈奎斯特",
        "description": "采样率远高于 2 倍——重建干净"
      },
      {
        "label": "等于奈奎斯特",
        "description": "恰好 2 倍——理论上可重建，但边际情况"
      },
      {
        "label": "混叠",
        "description": "低于奈奎斯特——重建频率错误"
      }
    ]
  },
  "sorting/bubble-step": {
    "steps": [
      {
        "action": "编辑输入行中的任意数字",
        "effect": "数组重置，从新值重新开始排序"
      },
      {
        "action": "点击播放",
        "effect": "每次前进一次比较——观察高亮的比较对"
      },
      {
        "action": "将速度滑块向右拖动",
        "effect": "步骤加快——便于观察有序边界的增长"
      },
      {
        "action": "观察绿色区域",
        "effect": "每次遍历将一个元素锁定到右侧的最终位置"
      }
    ],
    "notice": [
      "每次完整遍历保证最大的未排序元素到达其最终位置。",
      "无论输入顺序如何，比较次数始终为 O(n²)。"
    ],
    "presets": [
      {
        "label": "接近有序",
        "description": "仅差一次交换——最优邻居情况"
      },
      {
        "label": "逆序",
        "description": "最坏情况——需要最多交换次数"
      },
      {
        "label": "随机",
        "description": "混合值的平均情况"
      }
    ]
  },
  "sorting/merge-step": {
    "steps": [
      {
        "action": "编辑数组输入中的值",
        "effect": "归并树重置——叶子段显示每个单独元素"
      },
      {
        "action": "点击前进一步",
        "effect": "完成一次归并——相邻段合并成更大的有序块"
      },
      {
        "action": "点击播放进入连续模式",
        "effect": "观察每次遍历有序窗口大小加倍直至完成"
      },
      {
        "action": "观察比较和交换计数器",
        "effect": "无论输入顺序，比较次数保持 O(n log n)"
      }
    ],
    "notice": [
      "与快速排序不同，归并排序无最坏情况——始终为 O(n log n)。",
      "每次遍历将有序块两两合并，有序窗口大小加倍。"
    ],
    "presets": [
      {
        "label": "8 个随机",
        "description": "平均情况行为"
      },
      {
        "label": "2 的幂次",
        "description": "干净的归并遍历——每层均匀合并"
      },
      {
        "label": "降序",
        "description": "每次归并步骤均需要主动比较"
      }
    ]
  },
  "sorting/quicksort-step": {
    "steps": [
      {
        "action": "编辑数组输入中的值",
        "effect": "分区树重置为新的未排序数组"
      },
      {
        "action": "点击前进一步",
        "effect": "完成一次分区——主元落入最终位置"
      },
      {
        "action": "将主元策略切换为最后一个元素",
        "effect": "尝试已排序数组，观察递归树变深"
      },
      {
        "action": "观察递归深度计数器",
        "effect": "三数取中法通常产生更浅、更均衡的树"
      }
    ],
    "notice": [
      "末元素主元在已排序或逆序输入上达到 O(n²)。",
      "三数取中法无需随机性即可避免最坏情况。"
    ],
    "presets": [
      {
        "label": "随机 9",
        "description": "末元素主元的平均情况行为"
      },
      {
        "label": "已排序",
        "description": "末元素主元的最坏情况——尝试切换策略"
      },
      {
        "label": "逆序",
        "description": "同样是末元素主元的最坏情况"
      },
      {
        "label": "三数取中",
        "description": "相同逆序输入——观察三数取中法的均衡分割"
      }
    ]
  },
  "sorting/race": {
    "steps": [
      {
        "action": "编辑数组输入中的值",
        "effect": "所有四个面板重置并等待新的竞赛"
      },
      {
        "action": "点击播放",
        "effect": "四种算法同时步进——各自以自己的节奏运行"
      },
      {
        "action": "观察四个面板",
        "effect": "快速排序和归并排序明显早于冒泡和插入排序完成"
      },
      {
        "action": "尝试长数组预设",
        "effect": "n=20 时 O(n log n) 和 O(n²) 的差距变得显著"
      }
    ],
    "notice": [
      "对于 n >= 16，归并和快速排序远早于平方复杂度算法完成。",
      "插入排序优于冒泡排序——相同复杂度，更小的常数因子。"
    ],
    "presets": [
      {
        "label": "短（8）",
        "description": "小数组——所有算法完成时间接近"
      },
      {
        "label": "中（16）",
        "description": "O(n log n) 优势开始显现"
      },
      {
        "label": "长（20）",
        "description": "平方复杂度算法远远落后"
      }
    ]
  },
  "structures/beam-bending": {
    "steps": [
      {
        "action": "沿梁拖动载荷位置滑块",
        "effect": "载荷箭头移动——支座反力和图表重新计算"
      },
      {
        "action": "改变支座类型（简支/悬臂/两端固定）",
        "effect": "边界条件改变——挠曲形状和图表完全改变"
      },
      {
        "action": "调整载荷大小和梁长",
        "effect": "挠度随长度三次方增长——梁长加倍，挠度增大 8 倍"
      },
      {
        "action": "观察梁下方的弯矩和剪力图",
        "effect": "最大弯矩出现在剪力为零处"
      }
    ],
    "notice": [
      "最大弯矩出现在剪力为零处。",
      "简支梁在中央集中载荷下的最大挠度为 PL³ / (48EI)。",
      "两端固定梁在相同载荷下比简支梁挠度小得多。"
    ],
    "presets": [
      {
        "label": "简支梁",
        "description": "两端铰支——经典教科书梁"
      },
      {
        "label": "悬臂梁",
        "description": "固定端在墙，自由端悬空——最大挠度在自由端"
      },
      {
        "label": "两端固定",
        "description": "两端夹紧——刚度最大，挠度最小"
      },
      {
        "label": "悬臂端集中力",
        "description": "自由端施加载荷的悬臂梁——最大挠度情况"
      }
    ]
  },
  "thermal/heat-diffusion": {
    "steps": [
      {
        "action": "调整左右边界温度",
        "effect": "稳态分布移动——从热端到冷端呈线性梯度"
      },
      {
        "action": "切换材料（铜/钢/木材）",
        "effect": "热扩散率 α 改变——扩散时间读数显示达到平衡的速度"
      },
      {
        "action": "观察沿棒的颜色梯度",
        "effect": "温度分布从初始状态动画演变至线性稳态"
      }
    ],
    "notice": [
      "热扩散率 α = k/(ρc_p) 控制热量传播速度——铜约比木材快 900 倍。",
      "稳态始终是从 T_左 到 T_右 的线性分布。",
      "扩散时间尺度与 L²/α 成正比——棒越长或 α 越小，达到平衡越慢。"
    ],
    "presets": [
      {
        "label": "铜（快）",
        "description": "高扩散率金属——迅速达到平衡"
      },
      {
        "label": "钢",
        "description": "中等扩散率——比铜慢，比木材快"
      },
      {
        "label": "木材（慢）",
        "description": "绝热材料——热量扩散极为缓慢"
      }
    ]
  },
  "tree/heapify": {
    "steps": [
      {
        "action": "点击推入并输入一个值",
        "effect": "新节点出现在左下方，向上筛选直至满足堆性质"
      },
      {
        "action": "点击弹出",
        "effect": "根节点被删除，最后一个节点取而代之，然后向下筛选"
      },
      {
        "action": "切换最小堆/最大堆",
        "effect": "树重新排序，使最小值或最大值位于根部"
      },
      {
        "action": "观察树下方的数组行",
        "effect": "索引 2i+1 和 2i+2 是子节点；(i-1)/2 是父节点"
      }
    ],
    "notice": [
      "数组索引 2i+1 = 左子节点，2i+2 = 右子节点，(i-1)/2 = 父节点。",
      "推入和弹出最多触及 O(log n) 个节点——即树的高度。"
    ],
    "presets": [
      {
        "label": "空",
        "description": "从头开始——推入值构建堆"
      },
      {
        "label": "随机 7",
        "description": "七个预加载值构成有效最小堆"
      },
      {
        "label": "最大堆",
        "description": "相同值重新排列为最大堆性质"
      }
    ]
  },
  "tree/recursion-unwind": {
    "steps": [
      {
        "action": "从选择器中选择一个函数",
        "effect": "调用树和帧栈为所选函数重置"
      },
      {
        "action": "用输入框调整 n",
        "effect": "更多帧在展开前压入栈中"
      },
      {
        "action": "点击前进一步",
        "effect": "压入或弹出一帧——观察激活、挂起和返回状态"
      },
      {
        "action": "观察调用树面板",
        "effect": "每个节点代表一帧；深度显示递归的深度"
      }
    ],
    "notice": [
      "基本情况停止递归——没有它，帧会持续压入直至栈溢出。",
      "每帧记住其挂起的工作，直到递归调用返回。"
    ],
    "presets": [
      {
        "label": "阶乘(5)",
        "description": "线性递归——每次一帧，干净展开"
      },
      {
        "label": "斐波那契(6)",
        "description": "树状递归——每次调用产生两个子调用"
      },
      {
        "label": "二分查找(8)",
        "description": "分治递归——对数深度的减半"
      }
    ]
  },
  "vector/cross-product": {
    "steps": [
      {
        "action": "为向量 A 输入新的 x、y、z 值",
        "effect": "叉积向量 C 重新计算，平行四边形面积更新"
      },
      {
        "action": "为向量 B 输入新值",
        "effect": "C 旋转以保持垂直于 A 和 B"
      },
      {
        "action": "使用交换按钮交换 A 和 B",
        "effect": "结果向量 C 翻转到相反方向——反交换律的体现"
      },
      {
        "action": "通过设置相同方向使 A 和 B 平行",
        "effect": "结果降为零——平行向量不张成面积"
      }
    ],
    "notice": [
      "A×B = −(B×A)：交换操作数使结果取反",
      "|A×B| 的大小等于 A 和 B 所张成的平行四边形面积"
    ],
    "presets": [
      {
        "label": "i × j = k",
        "description": "标准基向量叉积"
      },
      {
        "label": "平行",
        "description": "相同方向——结果为零向量"
      },
      {
        "label": "反向平行",
        "description": "相反方向——结果同样为零"
      }
    ]
  },
  "vector/dot-product": {
    "steps": [
      {
        "action": "将向量 A 拖到新方向",
        "effect": "A 和 B 之间的角度更新，点积重新计算"
      },
      {
        "action": "将向量 B 拖到新方向",
        "effect": "A 在 B 上的投影影子移动，符号指示器随之更新"
      },
      {
        "action": "使 A 和 B 指向相反方向",
        "effect": "点积变为负值——夹角超过 90°"
      }
    ],
    "notice": [
      "垂直时，无论大小如何，点积恰好为零",
      "点积等于 |A||B|cos(θ)——只有角度和长度有关，位置无关"
    ],
    "presets": [
      {
        "label": "平行",
        "description": "点积 = |A||B|，对齐程度最大"
      },
      {
        "label": "垂直",
        "description": "点积 = 0"
      },
      {
        "label": "相反",
        "description": "点积为负，夹角 = 180°"
      },
      {
        "label": "45° 角",
        "description": "部分对齐"
      }
    ]
  },
  "vector/projection": {
    "steps": [
      {
        "action": "拖动向量 u（被投影的向量）",
        "effect": "v 上的影子移动，标量和向量投影值更新"
      },
      {
        "action": "拖动向量 v（目标方向）",
        "effect": "投影轴旋转——观察影子长度的变化"
      },
      {
        "action": "切换单位向量模式",
        "effect": "v 被归一化为长度 1，显示投影方向与 v 的大小无关"
      },
      {
        "action": "观察垂直分量箭头",
        "effect": "它总是与投影成直角——u 分解为两个正交部分"
      }
    ],
    "notice": [
      "当 u 和 v 垂直时，投影为零——u 在 v 方向上没有投影",
      "|v| 加倍不改变 proj_v(u)，但会改变标量投影公式的分母"
    ],
    "presets": [
      {
        "label": "平行",
        "description": "u 沿 v 方向——完整投影，无垂直分量"
      },
      {
        "label": "垂直",
        "description": "投影 = 零"
      },
      {
        "label": "45° 角",
        "description": "投影和垂直分量等分"
      }
    ]
  }
};
