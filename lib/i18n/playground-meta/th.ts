import type { PlaygroundMeta } from './en';

export const thPlayground: Record<string, PlaygroundMeta> = {
  // ── Mathematics ─────────────────────────────────────────────────────────────
  'matrix/multiply': {
    title: 'การคูณเมทริกซ์',
    tagline: 'แก้ค่า A และ B ดู A×B คำนวณทีละเซลล์',
    intro: 'การคูณเมทริกซ์รวมแถวของ A กับคอลัมน์ของ B แต่ละเซลล์ผลลัพธ์คือผลคูณจุดเดียว',
  },
  'geometry/linear-transform': {
    title: 'การแปลงเชิงเส้น',
    tagline: 'ลาก basis vector แล้วดูทุกจุดในระนาบตามไป',
    intro: 'ลาก basis vector i-hat และ j-hat ทุกจุดในระนาบปฏิบัติตามกฎเชิงเส้นเดียวกัน',
  },
  'vector/dot-product': {
    title: 'ผลคูณจุด',
    tagline: 'สองเวกเตอร์ หนึ่งตัวเลข เข้าใจความหมายของการฉาย',
    intro: 'สองเวกเตอร์ หนึ่งตัวเลข ผลคูณจุดวัดว่าสองทิศทางสอดคล้องกันแค่ไหน',
  },
  'matrix/determinant': {
    title: 'ตัวสำรวจดีเทอร์มิแนนต์',
    tagline: 'บีบ พลิก และย่อ/ขยาย grid 2×2 ดู det ติดตามพื้นที่',
    intro: 'ดีเทอร์มิแนนต์วัดว่าเมทริกซ์ขยายพื้นที่แค่ไหน ค่าบวกรักษาทิศทาง ค่าลบกลับทิศทาง',
  },
  'vector/cross-product': {
    title: 'ผลคูณไขว้',
    tagline: 'ดึงสองเวกเตอร์ 3D ออกจากกัน พื้นที่ตั้งฉากปรากฏ',
    intro: 'เวกเตอร์สองตัวใน 3D สร้างเวกเตอร์ที่สามตั้งฉากกับทั้งคู่ กฎมือขวากำหนดทิศทาง',
  },
  'matrix/eigenvalue': {
    title: 'ตัวแสดงค่าไอเกน',
    tagline: 'หาเวกเตอร์ที่เมทริกซ์ปฏิเสธการหมุน — มีแต่ขยาย',
    intro: 'Eigenvector คือทิศทางที่เมทริกซ์แค่ขยาย ไม่เคยหมุน playground นี้ให้คุณหาแกนพิเศษเหล่านั้น',
  },
  'signals/fourier-slider': {
    title: 'Fourier Slider',
    tagline: 'บวกคลื่นไซน์เข้าด้วยกัน สร้างคลื่นใดก็ได้จาก harmonic',
    intro: 'บวกคลื่นไซน์เข้าด้วยกันเพื่อสร้างคลื่นใดก็ได้ ทุกสัญญาณเป็นคาบคือผลรวมของ harmonic',
  },
  'complex/multiply': {
    title: 'การคูณจำนวนเชิงซ้อน',
    tagline: 'คูณจำนวนเชิงซ้อนสองตัวบนระนาบ หมุนและขยาย',
    intro: 'การคูณจำนวนเชิงซ้อนหมุนและขยายบนระนาบ รูปแบบโพลาร์ทำให้มุมมองเรขาคณิตนี้ชัดเจน',
  },
  'matrix/basis-change': {
    title: 'การเปลี่ยน Basis',
    tagline: 'เลือกระบบพิกัดใหม่ ดูทุกเวกเตอร์แสดงตัวเองใหม่',
    intro: 'เวกเตอร์มีอยู่โดยไม่ขึ้นกับพิกัด เปลี่ยน basis แล้วดูเวกเตอร์เดิมแสดงตัวเองแตกต่างออกไป',
  },
  'vector/projection': {
    title: 'การฉายเวกเตอร์',
    tagline: 'ฉายเงาเวกเตอร์หนึ่งลงบนอีกตัว ดูการฉายสเกลาร์และเวกเตอร์แบบสด',
    intro: 'ฉายเวกเตอร์หนึ่งลงบนอีกตัวเพื่อหาเงา การฉายสเกลาร์และเวกเตอร์แสดงสองมุมมองของแนวคิดเดียวกัน',
  },

  // ── Algorithms ───────────────────────────────────────────────────────────────
  'sorting/bubble-step': {
    title: 'Bubble Sort',
    tagline: 'ทีละขั้นตอน เปรียบเทียบทีละคู่',
    intro: 'Bubble sort เปรียบเทียบคู่ที่อยู่ติดกันและสลับเมื่อไม่เป็นลำดับ เรียบง่ายแต่เป็น O(n²)',
  },
  'sorting/race': {
    title: 'Sort Race',
    tagline: 'Bubble, Insertion, Quick, Merge แข่งกันบน array เดียวกัน',
    intro: 'อัลกอริทึมสี่ตัวแข่งกันบน array เดียวกัน ดูว่าวิธีการต่างกันจบที่เวลาต่างกันอย่างไร',
  },
  'sorting/quicksort-step': {
    title: 'Quicksort ทีละขั้น',
    tagline: 'เลือก pivot ดู partition แบ่ง array',
    intro: 'Quicksort เลือก pivot และแบ่ง partition หลักการ divide and conquer ในการปฏิบัติ',
  },
  'sorting/merge-step': {
    title: 'Merge Sort ทีละขั้น',
    tagline: 'แบ่ง เรียงครึ่ง รวมกลับ ดูการคลาย recursion',
    intro: 'แบ่งจนเหลือองค์ประกอบเดี่ยว แล้วรวมกลับตามลำดับที่เรียง รับประกัน O(n log n)',
  },
  'graph/bfs-dfs': {
    title: 'BFS กับ DFS',
    tagline: 'กราฟเดียวกัน สองกลยุทธ์ ดู frontier ขยายต่างกัน',
    intro: 'กราฟเดียวกัน สองกลยุทธ์ BFS สำรวจทีละชั้น DFS ดำดิ่งลึกก่อน',
  },
  'graph/astar': {
    title: 'A* Pathfinder',
    tagline: 'วางจุดเริ่มและจุดสิ้นสุด ดู heuristic หาเส้นทางที่สั้นที่สุด',
    intro: 'วางจุดเริ่มและจุดสิ้นสุด A* ใช้ heuristic เพื่อหาเส้นทางที่สั้นที่สุดอย่างรวดเร็ว',
  },
  'search/binary': {
    title: 'Binary Search',
    tagline: 'ย่อหน้าต่างค้นหา เดาน้อยกว่าที่คิด',
    intro: 'Array ที่เรียงแล้ว ลดหน้าต่างค้นหาครึ่งหนึ่งทุกขั้น สูงสุด Log₂(n) การเดา',
  },
  'tree/heapify': {
    title: 'Heapify',
    tagline: 'push และ pop ดู heap ปรับสมดุลหลังทุกการเคลื่อนไหว',
    intro: 'Heap รักษา min หรือ max ที่ root การ push ลอยขึ้น การ pop กรองลง',
  },
  'search/hash-collision': {
    title: 'Hash Collision',
    tagline: 'พิมพ์ key ดูว่าตกที่ไหน และเกิดอะไรขึ้นเมื่อสองตัวชน',
    intro: 'Hash map นำ key ไปยัง slot เมื่อ key สองตัวชนกัน กลยุทธ์กำหนดสิ่งที่เกิดขึ้น',
  },
  'tree/recursion-unwind': {
    title: 'ตัวคลาย Recursion',
    tagline: 'เรียก recursive function ดู call stack โตและหด',
    intro: 'Recursion push frame ลง stack การ return คลาย frame กลับขึ้น',
  },

  // ── Machine Learning ─────────────────────────────────────────────────────────
  'ml/gradient-descent': {
    title: 'Gradient Descent',
    tagline: 'คลิกบน loss surface ปรับ learning rate ดูมันกลิ้งลงเขา',
    intro: 'คลิกจุดเริ่มต้นบน loss surface ดูลูกบอลกลิ้งลงตาม gradient',
  },
  'ml/kmeans': {
    title: 'K-Means Clustering',
    tagline: 'วางจุด กำหนด K ดู centroid เคลื่อนสู่ equilibrium',
    intro: 'วางจุดบน canvas กำหนด K cluster ดู centroid เคลื่อนจนสมดุล',
  },
  'ml/linear-regression': {
    title: 'Linear Regression',
    tagline: 'ลากจุดข้อมูล ดูเส้น best-fit ไล่ตาม',
    intro: 'ลากจุดข้อมูลบน scatter plot เส้น best-fit อัปเดตทันทีผ่าน OLS',
  },
  'ml/logistic-boundary': {
    title: 'Logistic Boundary',
    tagline: 'เคลื่อน 2 คลาสออกจากกัน ดูเส้นตัดสิน sigmoid เลื่อน',
    intro: 'สองคลาสอยู่บน canvas Logistic regression หาเส้นแบ่งผ่าน sigmoid',
  },
  'ml/pca': {
    title: 'PCA Projection',
    tagline: 'หมุนกลุ่มข้อมูล หาแกนที่มีความแปรปรวนสูงสุด',
    intro: 'ลากจุดเพื่อปรับรูปร่างกลุ่มข้อมูล PCA หาแกนความแปรปรวนสูงสุดทันที',
  },
  'ml/decision-tree': {
    title: 'Decision Tree Split',
    tagline: 'กำหนด threshold ดู Gini impurity ลดลงกับแต่ละการแบ่ง',
    intro: 'เลือก threshold การแบ่ง Gini impurity ลดลงกับการตัดที่เลือกดี',
  },
  'ml/bias-variance': {
    title: 'Bias-Variance Tradeoff',
    tagline: 'เลื่อนความซับซ้อนของโมเดล ดู underfitting กับ overfitting แบบสด',
    intro: 'เลื่อนดีกรีพหุนาม เพื่อเคลื่อนระหว่าง underfitting และ overfitting ดู train vs validation error แยกออก',
  },
  'ml/feature-scaling': {
    title: 'Feature Scaling',
    tagline: 'ดูว่า normalization และ standardization ปรับรูปการกระจายข้อมูลอย่างไร',
    intro: 'Feature ดิบมีสเกลต่างกันมาก การปรับสเกลทำให้โมเดลที่ใช้ระยะทางปฏิบัติต่อแต่ละ feature อย่างเป็นธรรม',
  },
  'ml/regularization': {
    title: 'Regularization (L1/L2)',
    tagline: 'เพิ่ม penalty term ดูค่าสัมประสิทธิ์หดตัว หรือกระโดดเป็นศูนย์',
    intro: 'เพิ่ม penalty term ใน loss function ดูค่าสัมประสิทธิ์หดตัว หรือ Lasso ดีดค่าเป็นศูนย์',
  },
  'ml/svm-margin': {
    title: 'Support Vector Machine',
    tagline: 'เลื่อน support vector ขยาย margin ระหว่างสองคลาส',
    intro: 'SVM ขยาย margin ระหว่างสองคลาส support vector อยู่ที่ขอบ margin พอดี',
  },

  // ── Deep Learning ────────────────────────────────────────────────────────────
  'dl/activation': {
    title: 'Activation Shaper',
    tagline: 'เลื่อนผ่าน ReLU, Sigmoid, Tanh ดูว่ามันปรับรูปสัญญาณอย่างไร',
    intro: 'เลือก activation function ดูรูปร่างและ derivative คู่กัน',
  },
  'dl/neuron': {
    title: 'Neuron Activation',
    tagline: 'ปรับ weight และ bias บน neuron เดี่ยว ดู decision boundary เลื่อน',
    intro: 'Neuron เดี่ยวลากเส้นผ่าน input space ปรับ weight เพื่อเลื่อนเส้น',
  },
  'dl/batch-norm': {
    title: 'Batch Normalization',
    tagline: 'เปิดปิด batch norm ดูว่า layer distribution เสถียรขึ้นอย่างไร',
    intro: 'Normalize ผลลัพธ์ของ layer เพื่อทำให้การฝึกเสถียร ดูการกระจายเปลี่ยนแปลง',
  },
  'dl/embedding': {
    title: 'Embedding Space',
    tagline: 'ฉาย word vector ใน 2D ลากเพื่อสำรวจ analogy',
    intro: 'คำกลายเป็น vector ความหมายคล้ายกันรวมกลุ่มใน 2D',
  },
  'dl/loss-landscape': {
    title: 'Loss Landscape',
    tagline: 'เดินสำรวจ loss surface ของ neural network ใน 2D',
    intro: 'เดินสำรวจ loss surface ใน 2D คลิกเพื่อกำหนดจุดเริ่มต้น แล้ว step ลง',
  },
  'dl/attention': {
    title: 'Attention Heatmap',
    tagline: 'ใส่ประโยค ดูว่า token ไหน attend ไปที่ token ไหน',
    intro: 'แต่ละ token ให้ความสนใจกับ token อื่น Heatmap แสดงปริมาณ',
  },
  'dl/convolution': {
    title: 'Convolution Kernel',
    tagline: 'เลือก kernel ลากผ่านภาพ ดู feature ปรากฏ',
    intro: 'เลือก kernel ลากผ่านภาพ ดู feature ปรากฏ',
  },
  'dl/backprop': {
    title: 'Backprop Step',
    tagline: 'Forward pass network เล็กๆ Reverse แล้วดู gradient ไหลกลับ',
    intro: 'Forward pass คำนวณผลลัพธ์ Backward pass ไหล gradient กลับเพื่ออัปเดต weight',
  },
  'dl/dropout': {
    title: 'Dropout Visualizer',
    tagline: 'ปิด neuron แบบสุ่ม ดูว่า network เรียนรู้ความแข็งแกร่งอย่างไร',
    intro: 'ปิด neuron แบบสุ่มระหว่างการฝึก บังคับให้ network แข็งแกร่ง',
  },
  'dl/paint-train': {
    title: 'วาดและฝึก',
    tagline: 'วาด dataset ปรับ network ดู loss ลดลง',
    intro: 'วาด dataset ของคุณเอง ดู neural network เล็กๆ เรียนรู้การแยก',
  },

  // ── Engineering ──────────────────────────────────────────────────────────────
  'circuits/ohms-law': {
    title: 'กฎของโอห์ม',
    tagline: 'ปรับ V, I หรือ R ดูสามเหลี่ยมปิดตัวเอง',
    intro: 'แรงดันเท่ากับกระแสคูณความต้านทาน ล็อกสองตัว ตัวที่สามจะถูกกำหนด',
  },
  'circuits/rc-charge': {
    title: 'RC Circuit Charge',
    tagline: 'ปล่อยสวิตช์ ดูตัวเก็บประจุชาร์จแบบ exponential',
    intro: 'ปิดสวิตช์ ตัวเก็บประจุชาร์จแบบ exponential ไปยังแรงดันแหล่งจ่าย',
  },
  'mechanics/projectile': {
    title: 'การเคลื่อนที่แบบกระสุน',
    tagline: 'กำหนดมุมและความเร็ว ดูพาราโบลาคลี่ออก',
    intro: 'ยิงในมุม ดูพาราโบลาคลี่ออกภายใต้แรงโน้มถ่วง',
  },
  'mechanics/newton-second': {
    title: 'แรงและความเร่ง',
    tagline: 'ดัน block ดู F = ma เล่นออกมาในตัวเลขจริง',
    intro: 'ดัน block F = ma เล่นออกมาในตัวเลขจริง',
  },
  'mechanics/shm': {
    title: 'การสั่นอย่างง่าย',
    tagline: 'ดึงสปริง ปล่อย ดูตำแหน่ง ความเร็ว และพลังงานสั่น',
    intro: 'ดึงสปริง ปล่อย ตำแหน่ง ความเร็ว และพลังงานสั่น',
  },
  'structures/beam-bending': {
    title: 'การโก่งของคาน',
    tagline: 'ใส่โหลด ดูว่าคานโก่งมากที่สุดที่ไหน',
    intro: 'ใส่โหลด คานโก่ง แผนภาพโมเมนต์และแรงเฉืออัปเดต',
  },
  'signals/sampling': {
    title: 'การสุ่มตัวอย่างสัญญาณ',
    tagline: 'เลือกความถี่ ดู aliasing ปรากฏเมื่อ undersample',
    intro: 'สุ่มตัวอย่างสัญญาณช้าเกินไป aliasing แปลงความถี่สูงให้ดูเป็นความถี่ต่ำ',
  },
  'control/pid': {
    title: 'PID Controller',
    tagline: 'ปรับ gain P, I, D ดูระบบ settle หรือสั่น',
    intro: 'ปรับ gain สามตัว ระบบตอบสนอง — น้อยเกิน: lag มากเกิน: สั่น',
  },
  'thermal/heat-diffusion': {
    title: 'การแพร่กระจายความร้อน',
    tagline: 'ให้ความร้อนปลายหนึ่งของแท่ง ดูอุณหภูมิแพร่กระจายตามเวลา',
    intro: 'ให้ความร้อนปลายหนึ่ง ดูอุณหภูมิแพร่กระจายผ่านแท่งตามเวลา',
  },
  'digital/logic-gates': {
    title: 'ตัวสร้าง Logic Gate',
    tagline: 'ต่อสาย AND, OR, NOT, XOR สร้าง boolean expression ใดก็ได้',
    intro: 'ต่อ gate เข้าด้วยกัน Toggle input Truth table อัปเดตอัตโนมัติ',
  },

  // ── Financial ────────────────────────────────────────────────────────────────
  'finance/compound-interest': {
    title: 'ดอกเบี้ยทบต้น',
    tagline: 'เพิ่มเวลา ดูเงินเติบโตเร็วกว่าที่คาด',
    intro: 'เงินที่ได้ดอกเบี้ยจากดอกเบี้ย การเติบโตเร่งขึ้นตามเวลา',
  },
  'finance/amortization': {
    title: 'การผ่อนชำระเงินกู้',
    tagline: 'ใส่ข้อมูลเงินกู้ ดูว่าเดือนไหนจ่ายดอกเบี้ยเท่าไหร่',
    intro: 'เงินกู้อัตราดอกเบี้ยคงที่ การชำระแต่ละครั้งแบ่งระหว่างดอกเบี้ยและเงินต้น สัดส่วนเปลี่ยนแต่ละเดือน',
  },
  'finance/npv-irr': {
    title: 'NPV & IRR',
    tagline: 'แก้ไข cash flow ดูมูลค่าปัจจุบันลดลงจากการ discount',
    intro: 'กระแสเงินสดในอนาคตมีค่าน้อยกว่าวันนี้ การ discount เป็นมูลค่าปัจจุบันเผยให้เห็นว่าโปรเจกต์สร้างหรือทำลายมูลค่า',
  },
  'finance/efficient-frontier': {
    title: 'Portfolio Frontier',
    tagline: 'ผสมสินทรัพย์เสี่ยงสองตัว ลาก efficient frontier',
    intro: 'ผสมสินทรัพย์เสี่ยงสองตัว ความสัมพันธ์กำหนดรูปร่าง risk-return frontier ความสัมพันธ์ต่ำหมายถึงประโยชน์การกระจายมากขึ้น',
  },
  'finance/option-payoff': {
    title: 'Option Payoff',
    tagline: 'กำหนด strike และ premium ดู P&L ของคุณ ณ วันหมดอายุ',
    intro: 'Option ให้สิทธิ์ ไม่ใช่ภาระผูกพัน แผนภาพ payoff แสดงกำไรและขาดทุนทุกราคาหุ้นที่เป็นไปได้ ณ วันหมดอายุ',
  },
  'finance/black-scholes': {
    title: 'Black-Scholes Viz',
    tagline: 'เลื่อน volatility และเวลา ดูพื้นผิวราคา option เปลี่ยน',
    intro: 'สูตรที่กำหนดราคาตลาด option input ห้าตัวให้ราคา call และ put เชิงทฤษฎี พร้อม Greek',
  },
  'finance/dca': {
    title: 'Dollar-Cost Averaging',
    tagline: 'ลงทุนจำนวนคงที่รายเดือนในสินทรัพย์ผันผวน ดู DCA ทำให้การลงทุนราบรื่น',
    intro: 'DCA ลงทุนจำนวนคงที่ทุกรอบ ไม่ว่าราคาจะเป็นเท่าใด เปรียบเทียบกับการลงทุนเงินทั้งหมดในครั้งเดียว',
  },
  'finance/risk-return': {
    title: 'ความเสี่ยงและผลตอบแทน',
    tagline: 'plot สินทรัพย์ตาม volatility และผลตอบแทนที่คาด ดู Sharpe ratio เคลื่อน',
    intro: 'ทุกการลงทุนแลกระหว่างความเสี่ยงและผลตอบแทน Sharpe ratio วัดว่าได้รับผลตอบแทนส่วนเกินต่อหน่วยความเสี่ยงเท่าใด',
  },
  'finance/bond-duration': {
    title: 'Bond Duration',
    tagline: 'เปลี่ยน yield ดูราคาพันธบัตรและ duration ตอบสนอง',
    intro: 'ราคาพันธบัตรเคลื่อนตรงข้ามกับ yield Duration วัดว่าพันธบัตรไวต่อการเปลี่ยนแปลงอัตราดอกเบี้ยแค่ไหน',
  },
  'finance/monte-carlo': {
    title: 'Monte Carlo Returns',
    tagline: 'จำลอง 1000 เส้นทาง portfolio ดูกรวยความไม่แน่นอนขยาย',
    intro: 'จำลองเส้นทาง portfolio 30 เส้นทาง ขับเคลื่อนโดย Geometric Brownian Motion กรวยผลลัพธ์ขยายตามระยะเวลาที่เพิ่มขึ้น',
  },
};
