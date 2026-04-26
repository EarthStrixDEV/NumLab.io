// Thai translations — howToPlay steps / notice / preset labels
// Covers alphabetical second half: matrix/eigenvalue … vector/projection
// Mirror structure of _en-howto.ts. Keys must not be renamed.

import type { HowToContentEntry } from './_en-howto';

export const thHowToPart2: Record<string, HowToContentEntry> = {
  "matrix/eigenvalue": {
    "steps": [
      {
        "action": "แก้ไขค่าในเมทริกซ์โดยตรง",
        "effect": "Characteristic polynomial, ค่าไอเกน และ Eigenvectors อัปเดตทันที"
      },
      {
        "action": "คลิก preset เพื่อเปลี่ยนประเภทเมทริกซ์",
        "effect": "ภาพเปลี่ยนระหว่าง Eigenvectors จริงกับพฤติกรรมเกลียวเชิงซ้อน"
      },
      {
        "action": "สังเกตลูกศร Eigenvector บนระนาบ",
        "effect": "Eigenvectors อยู่บนแกนของตัวเอง เวกเตอร์ทดสอบอื่นหมุนออกจากแกน"
      },
      {
        "action": "ดูตัวบ่งชี้ discriminant",
        "effect": "เมื่อ trace² − 4·det < 0 ค่าไอเกนเป็นจำนวนเชิงซ้อน และไม่มี Eigenvector จริง"
      }
    ],
    "notice": [
      "เมื่อค่าไอเกนเป็นจำนวนเชิงซ้อน เวกเตอร์จะหมุนเป็นเกลียวแทนที่จะอยู่บนแกนคงที่",
      "เมทริกซ์สมมาตรมีค่าไอเกนจริงเสมอ และ Eigenvectors ตั้งฉากกัน"
    ],
    "presets": [
      {
        "label": "Symmetric",
        "description": "Eigenvectors จริงที่ตั้งฉากกัน"
      },
      {
        "label": "Diagonal",
        "description": "Eigenvectors ชี้ตามแกน"
      },
      {
        "label": "Rotation",
        "description": "ค่าไอเกนเชิงซ้อน ไม่มี Eigenvector จริง"
      },
      {
        "label": "Shear",
        "description": "ค่าไอเกนซ้ำ มีทิศทาง Eigenvector เดียว"
      }
    ]
  },
  "matrix/multiply": {
    "steps": [
      {
        "action": "พิมพ์ค่าในเมทริกซ์ A หรือ B",
        "effect": "เมทริกซ์ผลลัพธ์ C อัปเดตทันที"
      },
      {
        "action": "เลื่อนเมาส์ไปที่เซลล์ใดก็ได้ในเมทริกซ์ C",
        "effect": "แถวและคอลัมน์ที่เกี่ยวข้องไฮไลต์ และสูตร dot product แสดงด้านล่าง"
      },
      {
        "action": "คลิก random เพื่อสุ่มค่าใน A หรือ B",
        "effect": "การคูณรอบใหม่รัน และ det(A×B) อัปเดต"
      },
      {
        "action": "คลิก clear เพื่อรีเซตเมทริกซ์เป็นศูนย์",
        "effect": "ผลลัพธ์พังทลาย เพราะแถวหรือคอลัมน์ศูนย์ส่งผลทั่วทั้ง product"
      }
    ],
    "notice": [
      "สังเกตว่า det(A×B) เท่ากับ det(A) × det(B) เสมอ",
      "เมื่อเมทริกซ์ใดมี det = 0 ผลคูณก็มี det = 0 เช่นกัน"
    ],
    "presets": [
      {
        "label": "Identity × Identity",
        "description": "คูณด้วย Identity ไม่เปลี่ยนค่าใด"
      },
      {
        "label": "Rotation × Scale",
        "description": "หมุน 90° แล้วขยาย 2 เท่า"
      },
      {
        "label": "Zero matrix",
        "description": "เมทริกซ์ศูนย์หนึ่งตัวทำให้ผลคูณยุบทั้งหมด"
      },
      {
        "label": "Reflection × Reflection",
        "description": "สะท้อนสองครั้งกลับเป็น identity"
      }
    ]
  },
  "mechanics/newton-second": {
    "steps": [
      {
        "action": "เลื่อน slider แรงที่กระทำ",
        "effect": "ลูกศรแรงยาวขึ้น แรงลัพธ์และความเร่งอัปเดตทันที"
      },
      {
        "action": "เลื่อน slider มวล",
        "effect": "แรงเท่าเดิม มวลมากขึ้น ความเร่งน้อยลง a = F_net / m"
      },
      {
        "action": "เปิดแรงเสียดทานและปรับค่าสัมประสิทธิ์ความเสียดทาน μ",
        "effect": "ลูกศรแรงเสียดทานปรากฏ แรงลัพธ์ลดลง ความเร่งลดลง"
      },
      {
        "action": "ดูแผนภาพแรงและค่าที่แสดง",
        "effect": "น้ำหนัก แรงปฏิกิริยาปกติ แรงเสียดทาน และแรงลัพธ์แยกแสดงชัดเจน"
      }
    ],
    "notice": [
      "แรงเพิ่มสองเท่า ความเร่งเพิ่มสองเท่า (มวลคงที่)",
      "มวลเพิ่มสองเท่า ความเร่งลดครึ่ง (แรงคงที่)",
      "แรงเสียดทาน = μ × N ถ้ามากพอสามารถทำให้แรงลัพธ์เป็นศูนย์ได้"
    ],
    "presets": [
      {
        "label": "No friction",
        "description": "พื้นผิวไม่มีแรงเสียดทาน แรงกระทำทั้งหมดกลายเป็นแรงลัพธ์"
      },
      {
        "label": "With friction",
        "description": "ยางบนคอนกรีตทั่วไป μ ≈ 0.6"
      },
      {
        "label": "Heavy box",
        "description": "มวลมาก แรงผลักเดิมแทบไม่ขยับ"
      },
      {
        "label": "Light puck",
        "description": "มวลน้อยบนน้ำแข็ง แรงเล็กน้อยให้ความเร่งมาก"
      }
    ]
  },
  "mechanics/projectile": {
    "steps": [
      {
        "action": "เลื่อน slider ความเร็ว",
        "effect": "พิสัยและความสูงสูงสุดแปรผันตาม v² การเพิ่มความเร็วสองเท่าทำให้พิสัยเพิ่มสี่เท่า"
      },
      {
        "action": "เลื่อน slider มุมปล่อย",
        "effect": "วิถีพาราโบลาเปลี่ยนรูป สังเกตพิสัยสูงสุดที่ 45° แล้วลดสมมาตร"
      },
      {
        "action": "เลือก preset แรงโน้มถ่วง (Earth / Moon / Mars)",
        "effect": "แรงโน้มถ่วงน้อยลงยืดเวลาบินและพิสัย มุมเดิมแต่วิถีต่างกันมาก"
      },
      {
        "action": "อ่านค่าในแผงสถิติ",
        "effect": "พิสัย ความสูงสูงสุด และเวลาบินอัปเดตแบบเรียลไทม์"
      }
    ],
    "notice": [
      "45° ให้พิสัยสูงสุดบนพื้นราบ มุมเสริม (30° และ 60°) ให้พิสัยเท่ากัน",
      "องค์ประกอบแนวนอนและแนวตั้งเป็นอิสระต่อกัน แรงโน้มถ่วงกระทำต่อ v_y เท่านั้น"
    ],
    "presets": [
      {
        "label": "Earth 45°",
        "description": "ปล่อยมาตรฐานที่มุมพิสัยสูงสุดใต้แรงโน้มถ่วงโลก"
      },
      {
        "label": "Moon gravity",
        "description": "ปล่อยเดิมบนดวงจันทร์ g = 1.62 m/s²"
      },
      {
        "label": "Mars gravity",
        "description": "แรงโน้มถ่วงดาวอังคาร g = 3.71 m/s²"
      },
      {
        "label": "Shallow 30°",
        "description": "มุมต่ำ พิสัยเท่ากับ 60° แต่เร็วและแบนกว่า"
      }
    ]
  },
  "mechanics/shm": {
    "steps": [
      {
        "action": "เลื่อน slider แอมพลิจูดเพื่อตั้งการกระจัดเริ่มต้น",
        "effect": "ดึงมากขึ้น พลังงานศักย์ที่สะสมตอนเริ่มต้นมากขึ้น"
      },
      {
        "action": "ปรับค่าคงที่สปริง k และมวล",
        "effect": "ความถี่ธรรมชาติ ω₀ = √(k/m) เปลี่ยน สังเกตคาบเวลาเลื่อน"
      },
      {
        "action": "เพิ่มค่าสัมประสิทธิ์การหน่วง b",
        "effect": "การแกว่งหน่วงเร็วขึ้น ข้ามจุด critical damping เพื่อดูพฤติกรรม overdamped"
      },
      {
        "action": "ดูแถบพลังงาน KE และ PE",
        "effect": "พลังงานจลน์และพลังงานศักย์แลกเปลี่ยนตลอด รวมลดเฉพาะเมื่อมีการหน่วง"
      }
    ],
    "notice": [
      "พลังงานรวมคงที่กรณีไม่หน่วง KE และ PE แลกเปลี่ยนแบบไซน์",
      "Critical damping (b = 2√(mk)) ทำให้กลับสู่สมดุลเร็วที่สุดโดยไม่แกว่ง",
      "ระบบ overdamped กลับสู่สมดุลช้ากว่า critical damped"
    ],
    "presets": [
      {
        "label": "Undamped",
        "description": "ไม่มีการหน่วง การแกว่งดำเนินต่อไปไม่สิ้นสุด"
      },
      {
        "label": "Underdamped",
        "description": "หน่วงเบา การแกว่งค่อย ๆ ลดลงตามเวลา"
      },
      {
        "label": "Critical",
        "description": "b = 2√(mk) กลับสู่สมดุลเร็วที่สุดโดยไม่ overshoot"
      },
      {
        "label": "Overdamped",
        "description": "หน่วงหนัก กลับสู่สมดุลแบบ exponential โดยไม่แกว่ง"
      }
    ]
  },
  "ml/bias-variance": {
    "steps": [
      {
        "action": "ลาก slider degree จาก 1 ถึง 12",
        "effect": "เส้นโค้ง fit เปลี่ยนรูป degree ต่ำ underfit, degree สูง overfit"
      },
      {
        "action": "สังเกต train error และ validation error พร้อมกัน",
        "effect": "Train error ลดลงเรื่อย ๆ validation error เป็นรูป U-curve"
      },
      {
        "action": "ลาก slider noise ให้สูงขึ้น",
        "effect": "ข้อมูลกระจายมากขึ้น จุด sweet spot degree เลื่อนต่ำลง"
      },
      {
        "action": "หา degree ที่ validation error ต่ำสุด",
        "effect": "นี่คือ sweet spot ให้ generalization ดีที่สุดสำหรับระดับ noise ปัจจุบัน"
      }
    ],
    "notice": [
      "Degree ต่ำหมายถึง bias สูง โมเดลจับรูปร่างของ true curve ไม่ได้",
      "Degree สูงหมายถึง variance สูง โมเดลจำ noise และทำงานผิดพลาดกับข้อมูลใหม่",
      "Sweet spot ลด validation error ไม่ใช่ training error"
    ],
    "presets": [
      {
        "label": "Underfit (degree 1)",
        "description": "โมเดลเชิงเส้นกับข้อมูล sine ค่า bias สูงสุด variance ต่ำสุด"
      },
      {
        "label": "Sweet spot (degree 4)",
        "description": "ความซับซ้อนสมดุล validation error ต่ำ generalization ดี"
      },
      {
        "label": "Overfit (degree 10)",
        "description": "โมเดลยืดหยุ่นสูงไล่ตาม noise training error ใกล้ศูนย์แต่ val error สูง"
      },
      {
        "label": "High noise",
        "description": "ข้อมูลเดิมแต่ noise มากขึ้น sweet spot เลื่อนและ val error สูงขึ้น"
      }
    ]
  },
  "ml/decision-tree": {
    "steps": [
      {
        "action": "เลือก class (0 หรือ 1) แล้วคลิก canvas เพื่อเพิ่มจุด",
        "effect": "เพิ่มจุดที่มี label Gini impurity ของ root region อัปเดต"
      },
      {
        "action": "กด Best Split",
        "effect": "วาดเส้นตรงตามแกนที่ลด weighted Gini มากที่สุด"
      },
      {
        "action": "กด Step เพื่อนำ split ไปใช้และขยาย tree หนึ่งระดับ",
        "effect": "เพิ่ม region การแบ่งใหม่ ดู Gini แต่ละ leaf ในค่าที่แสดง"
      },
      {
        "action": "สังเกตค่า weighted Gini หลังแต่ละ split",
        "effect": "ลดลงสู่ 0 เมื่อ region บริสุทธิ์ขึ้น 0 คือ leaf บริสุทธิ์สมบูรณ์"
      }
    ],
    "notice": [
      "Gini = 0 หมายถึง region มี class เดียว บริสุทธิ์สมบูรณ์",
      "Split ที่ดีลด impurity มากที่สุด ปุ่ม best split แสดง greedy optimum",
      "Split ขนานแกนเสมอ boundary แนวทแยงต้องตัดหลายครั้ง"
    ],
    "presets": [
      {
        "label": "2 classes easy",
        "description": "Class แยกกันชัดเจน split เดียวให้ Gini ใกล้ศูนย์"
      },
      {
        "label": "Overlapping classes",
        "description": "Class ปะปนกันที่ boundary ต้อง split หลายครั้งเพื่อลด Gini"
      }
    ]
  },
  "ml/feature-scaling": {
    "steps": [
      {
        "action": "เลือกวิธี scaling จาก toggle",
        "effect": "แปลงการกระจายตัวของ feature ดู histogram เลื่อนและบีบอัด"
      },
      {
        "action": "เปรียบเทียบ None กับ Min-Max คู่กัน",
        "effect": "ทั้งสอง feature map ไปที่ [0,1] ใน Min-Max กำจัดความต่างของสเกล"
      },
      {
        "action": "เปลี่ยนเป็น Z-Score และดูการกระจายที่ centering แล้ว",
        "effect": "แต่ละ feature มี mean 0 และ standard deviation 1 หลัง standardization"
      },
      {
        "action": "เปลี่ยน dataset เป็น Outlier-heavy แล้วลอง Robust scaling",
        "effect": "Robust scaling ใช้ median และ IQR outliers ไม่บีบอัด range แล้ว"
      }
    ],
    "notice": [
      "Z-score สมมติการกระจายแบบ normal ส่วนหางที่หนักทำให้ผลเบี่ยงเบน",
      "Min-Max คงค่าศูนย์และ map ไปที่ [0,1] แต่ outlier สุดขั้วทำลาย spread",
      "โมเดลแบบ tree-based ไม่ขึ้นกับ scale และไม่ต้องการ feature scaling"
    ],
    "presets": [
      {
        "label": "Income vs Age",
        "description": "รายได้หน่วยพัน (25-500) เทียบอายุ (22-65) scale ต่างกันมาก"
      },
      {
        "label": "Income vs Age — Min-Max",
        "description": "ทั้งสอง feature map ไปที่ [0,1] กำจัดความต่างของสเกล"
      },
      {
        "label": "Income vs Age — Robust",
        "description": "Median-IQR scaling เหมาะเมื่อรายได้มี outlier"
      }
    ]
  },
  "ml/gradient-descent": {
    "steps": [
      {
        "action": "คลิกที่ใดก็ได้บน contour plot",
        "effect": "วางตำแหน่งเริ่มต้น ลูกบอลเริ่มจากจุดนั้น"
      },
      {
        "action": "ลาก slider learning rate",
        "effect": "ควบคุมขนาดก้าว ค่าน้อยลู่เข้าช้า ค่ามากอาจ diverge"
      },
      {
        "action": "เปิด momentum",
        "effect": "เพิ่ม velocity สะสมระหว่างก้าว ช่วยหนีพื้นที่ราบ"
      },
      {
        "action": "เปลี่ยน preset loss surface",
        "effect": "เปลี่ยนภูมิทัศน์ ลอง Rosenbrock สำหรับหุบเขาแคบที่ท้าทาย"
      },
      {
        "action": "กด Step หรือ Play",
        "effect": "เดินหนึ่ง iteration หรือรัน descent ต่อเนื่องจนลู่เข้า"
      }
    ],
    "notice": [
      "Learning rate สูงเกินไปทำให้ overshoot และ diverge ดูลูกบอลเด้งออกจากหุบเขา",
      "Momentum ช่วยหนีพื้นที่ราบและ saddle point ที่ gradient เล็กมาก",
      "Rosenbrock มีหุบเขาโค้งแคบ descent มาตรฐานลู่เข้าช้ามากที่นั่น"
    ],
    "presets": [
      {
        "label": "Bowl (convex)",
        "description": "พื้นผิว convex ง่าย Gradient Descent หาค่าต่ำสุดได้เสมอ"
      },
      {
        "label": "Saddle",
        "description": "Saddle point ที่ origin ขนาด gradient ใกล้ศูนย์ทำให้ลู่เข้าหยุดชะงัก"
      },
      {
        "label": "Rosenbrock",
        "description": "หุบเขาโค้งแคบนำไปยัง (1,1) case optimization ที่ยากคลาสสิก"
      },
      {
        "label": "Beale (flat region)",
        "description": "พื้นที่ราบใกล้ค่าต่ำสุด gradient เล็กมากทำให้ลู่เข้าช้าอย่างเห็นได้ชัด"
      }
    ]
  },
  "ml/kmeans": {
    "steps": [
      {
        "action": "คลิก canvas เพื่อเพิ่มจุด",
        "effect": "แทรกจุดข้อมูลใหม่ algorithm รีเซตและ initialize centroid ใหม่"
      },
      {
        "action": "ปรับ slider K",
        "effect": "เปลี่ยนจำนวน cluster centroid seed ใหม่ทันที"
      },
      {
        "action": "เปลี่ยนกลยุทธ์ initialization เป็น Random หรือ K-Means++",
        "effect": "กระทบตำแหน่งเริ่มต้นของ centroid K-Means++ กระจาย seed ห่างกันเพื่อผลดีกว่า"
      },
      {
        "action": "กด Step เพื่อเดิน iteration หนึ่งครั้ง",
        "effect": "สลับระหว่างเฟส assign และ update ดู centroid เลื่อนแต่ละก้าว"
      }
    ],
    "notice": [
      "K-Means++ เริ่มด้วย seed ที่ฉลาดกว่า ลดโอกาส local minima ที่ไม่ดี",
      "Cluster สุดท้ายขึ้นกับ initialization ลอง reset ด้วย K เดิมเพื่อดูความแตกต่าง",
      "Preset rings เป็น case ยาก K-Means สมมติ cluster นูนและล้มเหลวกับวงแหวน"
    ],
    "presets": [
      {
        "label": "3 blobs",
        "description": "สาม Gaussian cluster แยกชัดเจน K-Means ลู่เข้าสะอาด"
      },
      {
        "label": "Uniform",
        "description": "จุดกระจายสม่ำเสมอ ไม่มีโครงสร้างแท้ สังเกตการก่อตัว cluster โดยพลการ"
      }
    ]
  },
  "ml/linear-regression": {
    "steps": [
      {
        "action": "ลากจุดที่มีอยู่ไปยังตำแหน่งใหม่",
        "effect": "เส้น regression ความชัน intercept และ R² อัปเดตทันที"
      },
      {
        "action": "คลิกพื้นที่ว่างบน canvas เพื่อเพิ่มจุด",
        "effect": "แทรก observation ใหม่ ดูว่า R² และ MSE ตอบสนองอย่างไร"
      },
      {
        "action": "ลากจุดออกไปไกลจาก cluster",
        "effect": "สร้าง outlier ดูว่ามันดึงเส้น regression รุนแรงแค่ไหน"
      },
      {
        "action": "เลื่อนเมาส์ไปที่จุดเพื่อดู residual",
        "effect": "แสดงระยะตั้งฉากจากจุดถึงเส้น fit"
      }
    ],
    "notice": [
      "Outlier เลื่อนเส้นอย่างรุนแรง OLS minimize squared error ทำให้ค่าสุดขั้วมีน้ำหนักมาก",
      "R² ใกล้ 1 หมายถึงเส้นอธิบาย variance เกือบทั้งหมด R² ใกล้ 0 หมายถึงไม่มี linear signal"
    ],
    "presets": [
      {
        "label": "Linear trend",
        "description": "แนวโน้มขาขึ้นชัดเจน noise น้อย R² สูง regression ทำงานดี"
      },
      {
        "label": "Noisy cloud",
        "description": "กระจายมากรอบแนวโน้ม R² ปานกลาง MSE ใหญ่"
      },
      {
        "label": "Outlier-heavy",
        "description": "Outlier สุดขั้วดึงเส้นออกจาก trend หลัก ดู R² พัง"
      }
    ]
  },
  "ml/logistic-boundary": {
    "steps": [
      {
        "action": "เลือก class (0 หรือ 1) แล้วคลิก canvas เพื่อเพิ่มจุด",
        "effect": "แทรกจุดที่มี label decision boundary เลื่อนเพื่อรองรับ"
      },
      {
        "action": "ลากจุดที่มีอยู่เข้าหา class อื่น",
        "effect": "สร้างการทับซ้อน ดู boundary นำทาง region ที่สับสนมากที่สุด"
      },
      {
        "action": "ลองวางจุดในแนวโค้ง",
        "effect": "เห็นข้อจำกัดของ logistic regression มันวาดได้แค่เส้นตรง"
      },
      {
        "action": "สังเกตค่า accuracy",
        "effect": "แสดงสัดส่วนจุดที่จำแนกถูกต้องโดย boundary ปัจจุบัน"
      }
    ],
    "notice": [
      "Logistic regression วาด boundary เชิงเส้น ไม่สามารถ fit การแยกโค้งหรือวงแหวนได้",
      "เมื่อ class ทับซ้อน boundary อยู่ใน zone ที่สับสนหนาแน่นที่สุด"
    ],
    "presets": [
      {
        "label": "Separable",
        "description": "สอง blob แยกชัดเจน accuracy สูง margin ชัด"
      },
      {
        "label": "Overlapping",
        "description": "Class คลุกเคล้ากันตรงกลาง accuracy ลด boundary เลื่อน"
      },
      {
        "label": "Curved boundary needed",
        "description": "จัดแบบ concentric logistic regression แยกไม่ได้"
      }
    ]
  },
  "ml/pca": {
    "steps": [
      {
        "action": "ลากจุดเพื่อยืด cloud ตามแนวทแยง",
        "effect": "ลูกศร PC1 หมุนตามทิศทางที่กระจายมากที่สุดใหม่"
      },
      {
        "action": "จัด point เป็นแถบแนวนอนแคบ",
        "effect": "PC1 ชี้ตาม x อัตราส่วน explained variance ของ PC1 เพิ่มใกล้ 1"
      },
      {
        "action": "จัด point เป็นวงกลม",
        "effect": "ไม่มีแกนที่ต้องการ อัตราส่วน explained variance ของ PC1 และ PC2 สมดุลใกล้ 0.5"
      },
      {
        "action": "สังเกตค่า explained variance",
        "effect": "แสดงสัดส่วน variance รวมที่แต่ละ principal component จับได้"
      }
    ],
    "notice": [
      "PC1 จับ variance มากที่สุด PC2 ตั้งฉากกับ PC1 และจับ variance ที่เหลือ",
      "PCA เป็น linear ไม่สามารถตรวจจับโครงสร้างโค้งหรือ cluster ในข้อมูล"
    ],
    "presets": [
      {
        "label": "Elongated cloud",
        "description": "แนวโน้มทแยงชัดเจน PC1 dominant ด้วย explained variance สูง"
      },
      {
        "label": "Horizontal spread",
        "description": "Variance กระจุกตาม x-axis PC1 ชี้แนวนอน"
      },
      {
        "label": "Circular (no preferred axis)",
        "description": "Variance ในทุกทิศทางใกล้เคียงกัน ไม่มี PC dominant"
      }
    ]
  },
  "ml/regularization": {
    "steps": [
      {
        "action": "สลับระหว่าง Ridge, Lasso และ None",
        "effect": "เปลี่ยนประเภท regularization แถบ coefficient อัปเดตแสดงการเปลี่ยนแปลง"
      },
      {
        "action": "ลาก slider lambda จาก 0 ไปทางขวา",
        "effect": "เพิ่มความเข้มของ penalty coefficient หดตัวตาม lambda ที่เพิ่มขึ้น"
      },
      {
        "action": "ตั้ง Lasso พร้อม lambda สูง",
        "effect": "Coefficient อ่อนแอลดลงเป็นศูนย์แน่ ๆ Lasso ทำ feature selection"
      },
      {
        "action": "เปรียบเทียบแถบ coefficient ของ Ridge และ Lasso ที่ lambda เดียวกัน",
        "effect": "Ridge หดทั้งหมดราบรื่น Lasso กำจัดตัวที่เล็กกว่าก่อน"
      }
    ],
    "notice": [
      "Lasso สามารถตั้ง coefficient เป็นศูนย์แน่ ๆ ได้ กำจัด feature ออกจากโมเดล",
      "Ridge หด coefficient ทั้งหมดราบรื่นแต่ไม่ถึงศูนย์",
      "Lambda ที่ดีที่สุดเลือกโดย cross-validation ในทางปฏิบัติ"
    ],
    "presets": [
      {
        "label": "No regularization",
        "description": "OLS fit coefficient โตได้ไม่จำกัดและ overfit บน polynomial features"
      },
      {
        "label": "Ridge moderate",
        "description": "L2 penalty ที่ lambda=1 coefficient ทั้งหมดหด เส้นโค้งราบเรียบขึ้น"
      },
      {
        "label": "Lasso heavy",
        "description": "L1 penalty ที่ lambda=3 coefficient หลายตัวกระโดดเป็นศูนย์"
      }
    ]
  },
  "ml/svm-margin": {
    "steps": [
      {
        "action": "เลือก class (-1 หรือ +1) แล้วคลิกเพื่อเพิ่มจุด",
        "effect": "ฟิต SVM ใหม่ decision boundary และแถบ margin อัปเดต"
      },
      {
        "action": "ลากจุดจาก class หนึ่งเข้าหาอีก class",
        "effect": "ทำให้ margin แคบลง สังเกตว่าจุดใดกลายเป็น support vector"
      },
      {
        "action": "ลาก slider C จากสูงไปต่ำ",
        "effect": "C ต่ำลงอนุญาตการผิดพลาดมากขึ้นเพื่อแลกกับ margin ที่กว้างขึ้น"
      },
      {
        "action": "เลื่อนเมาส์ไปที่จุดที่ถูกไฮไลต์",
        "effect": "Support vector ถูกทำเครื่องหมาย มีแต่จุดเหล่านี้ที่กำหนด boundary"
      }
    ],
    "notice": [
      "Margin กว้างขึ้นหมายถึง generalization ดีขึ้น SVM maximize มันอย่างชัดเจน",
      "มีแต่ support vector ที่กำหนด decision boundary จุดอื่นไม่เกี่ยวข้อง",
      "C ต่ำอนุญาตการละเมิดแต่ขยาย margin มีประโยชน์เมื่อ class ทับซ้อน"
    ],
    "presets": [
      {
        "label": "Well separated",
        "description": "ช่องว่างระหว่าง class กว้าง margin กว้าง support vector ชัดเจน"
      },
      {
        "label": "Close margin",
        "description": "Class ใกล้กัน margin แคบ support vector มาก"
      },
      {
        "label": "Non-separable (low C)",
        "description": "Class ทับซ้อน C ต่ำอนุญาตการละเมิดเพื่อ soft margin กว้างขึ้น"
      }
    ]
  },
  "search/binary": {
    "steps": [
      {
        "action": "แก้ไขค่า target",
        "effect": "การค้นหารีเซต window เริ่มจาก array ทั้งหมดใหม่"
      },
      {
        "action": "คลิก step forward",
        "effect": "รันการเปรียบเทียบหนึ่งครั้ง window หดเหลือครึ่งซ้ายหรือขวา"
      },
      {
        "action": "ดูตัวบ่งชี้ lo, mid, hi",
        "effect": "แต่ละก้าวตัดผู้สมัครที่เหลือออกครึ่งหนึ่ง"
      },
      {
        "action": "ลองหาค่าที่ขอบ",
        "effect": "Element ที่ index 0 หรือ n-1 ต้องการก้าวสูงสุด"
      }
    ],
    "notice": [
      "Binary search ต้องการ input ที่เรียงลำดับแล้ว array auto-sort เมื่อ reset",
      "แต่ละก้าวลด search space ครึ่งหนึ่ง 16 element ต้องการอย่างมาก 4 การเปรียบเทียบ"
    ],
    "presets": [
      {
        "label": "Small (8)",
        "description": "Array สั้น อย่างมาก 3 การเปรียบเทียบเพื่อหาค่าใดก็ได้"
      },
      {
        "label": "Medium (16)",
        "description": "ขนาด array เริ่มต้น อย่างมาก 4 การเปรียบเทียบ"
      },
      {
        "label": "Find middle",
        "description": "Target คือค่ากลางแน่ ๆ พบใน 1 การเปรียบเทียบ"
      },
      {
        "label": "Find edge",
        "description": "Target ที่ index 0 ต้องการการเปรียบเทียบสูงสุดเพื่อไปถึง"
      }
    ]
  },
  "search/hash-collision": {
    "steps": [
      {
        "action": "พิมพ์ key ในช่อง input และกด Enter",
        "effect": "Key hash ไปยัง slot ดู cell ที่ active สว่างขึ้น"
      },
      {
        "action": "เพิ่ม key ที่สองที่ชน",
        "effect": "ตัวนับ collision เพิ่มขึ้น และ slot แสดงกลยุทธ์การแก้ชน"
      },
      {
        "action": "สลับระหว่าง Chaining และ Linear Probing",
        "effect": "Key เดิมจัดเรียงต่างกัน chaining เชื่อมสาย probing หา slot ว่างถัดไป"
      },
      {
        "action": "เลื่อนเมาส์ไปที่ slot ที่ชนกัน",
        "effect": "ดู key ทั้งหมดที่เก็บอยู่และ chain length หรือระยะ probe"
      }
    ],
    "notice": [
      "Load factor = keys / slots ประสิทธิภาพลดลงเมื่อเกิน 0.75",
      "Chaining รับ load สูงได้ probing ต้องการ slot ว่างมากกว่าเพื่อความเร็ว"
    ],
    "presets": [
      {
        "label": "Empty",
        "description": "เริ่มด้วยตาราง blank และเพิ่ม key ทีละตัว"
      },
      {
        "label": "Load 50%",
        "description": "4 key ใน 8 slot load factor ที่ดีทั่วไป"
      },
      {
        "label": "Collisions",
        "description": "Key ออกแบบให้ชนกัน เปรียบเทียบ chaining กับ probing"
      }
    ]
  },
  "signals/fourier-slider": {
    "steps": [
      {
        "action": "เลื่อน slider amplitude ของแต่ละ harmonic",
        "effect": "คลื่นรวมเปลี่ยนรูปตามที่แต่ละความถี่มีส่วนร่วมมากหรือน้อย"
      },
      {
        "action": "เลื่อน slider phase",
        "effect": "Harmonic เลื่อนแนวนอน คลื่นหน่วงหรือล้ำหน้าโดยไม่เปลี่ยนรูปทรง"
      },
      {
        "action": "เปิด/ปิด harmonic แต่ละตัว",
        "effect": "เห็นและได้ยินว่าความถี่ใดสร้าง feature แต่ละอย่างของคลื่น"
      },
      {
        "action": "คลิก preset chip เพื่อโหลดคลื่นที่ตั้งชื่อ",
        "effect": "Slider กระโดดไปที่ amplitude ที่แน่นอนเพื่อประมาณคลื่นนั้น"
      }
    ],
    "notice": [
      "คลื่น square ใช้ harmonic คี่เท่านั้น อันดับ 1, 3, 5 ด้วย amplitude 1/n",
      "การเพิ่ม harmonic ทำให้ขอบคมขึ้น แต่ไม่เคยเป็นแนวตั้งสมบูรณ์"
    ],
    "presets": [
      {
        "label": "Square wave",
        "description": "Harmonic คี่ด้วย amplitude 1/n"
      },
      {
        "label": "Sawtooth",
        "description": "Harmonic ทั้งหมดด้วย amplitude 1/n"
      },
      {
        "label": "Triangle",
        "description": "Harmonic คี่ด้วย amplitude 1/n²"
      }
    ]
  },
  "signals/sampling": {
    "steps": [
      {
        "action": "เลื่อน slider ความถี่สัญญาณ",
        "effect": "สัญญาณต้นฉบับแกว่งเร็วขึ้น Nyquist rate (ที่แสดง) เพิ่มตาม"
      },
      {
        "action": "เลื่อน slider sampling rate ให้ต่ำกว่า Nyquist rate",
        "effect": "ตัวบ่งชี้ aliasing เปิดใช้งาน สัญญาณที่ reconstruct ปรากฏที่ความถี่ผิด"
      },
      {
        "action": "เพิ่ม sampling rate กลับขึ้นเกิน 2 × ความถี่สัญญาณ",
        "effect": "Reconstruction ตรงกับต้นฉบับ aliasing หายไป"
      },
      {
        "action": "สังเกตเส้นโค้งสามเส้นที่ทับซ้อนกัน",
        "effect": "ต้นฉบับ (solid) จุด sample และ reconstruct (dashed) แสดง error ชัดเจน"
      }
    ],
    "notice": [
      "Nyquist theorem: sampling rate ต้องไม่น้อยกว่า 2 × ความถี่สัญญาณเพื่อ reconstruct อย่างถูกต้อง",
      "Alias frequency = |f_signal − round(f_signal / f_s) × f_s|",
      "Audio CD ใช้ 44.1 kHz เพื่อครอบคลุมการได้ยินของมนุษย์ที่ 20 kHz (มากกว่า 2× เล็กน้อย)"
    ],
    "presets": [
      {
        "label": "Above Nyquist",
        "description": "Sampling rate สูงกว่า 2× reconstruction สะอาด"
      },
      {
        "label": "At Nyquist",
        "description": "พอดี 2× reconstruction เป็นไปได้ในทางเทคนิคแต่ชายขอบ"
      },
      {
        "label": "Aliased",
        "description": "ต่ำกว่า Nyquist ความถี่ที่ reconstruct ผิด"
      }
    ]
  },
  "sorting/bubble-step": {
    "steps": [
      {
        "action": "แก้ไขตัวเลขใดก็ได้ในแถว input",
        "effect": "Array รีเซตและการเรียงลำดับเริ่มใหม่จากค่าใหม่"
      },
      {
        "action": "คลิก play",
        "effect": "แต่ละ tick เดินหนึ่งการเปรียบเทียบ ดูคู่ที่ถูกไฮไลต์"
      },
      {
        "action": "ลาก slider ความเร็วไปขวา",
        "effect": "ก้าวเกิดเร็วขึ้น ใช้ดูขอบเขตที่เรียงแล้วขยาย"
      },
      {
        "action": "สังเกต region สีเขียว (sage)",
        "effect": "แต่ละรอบล็อก element หนึ่งตัวในตำแหน่งสุดท้ายทางขวา"
      }
    ],
    "notice": [
      "แต่ละรอบเต็มรับประกันว่า element ที่ใหญ่สุดที่ยังไม่เรียงถึงตำแหน่งสุดท้าย",
      "การเปรียบเทียบถึง O(n²) เสมอไม่ว่า input จะเป็นอย่างไร"
    ],
    "presets": [
      {
        "label": "Nearly sorted",
        "description": "ห่างจาก swap หนึ่งครั้ง best-case neighbor"
      },
      {
        "label": "Reversed",
        "description": "Worst case ต้องการ swap มากที่สุด"
      },
      {
        "label": "Random",
        "description": "Average case ด้วยค่าผสม"
      }
    ]
  },
  "sorting/merge-step": {
    "steps": [
      {
        "action": "แก้ไขค่าใน array input",
        "effect": "Merge tree รีเซต leaf segment แสดง element เดี่ยวแต่ละตัว"
      },
      {
        "action": "คลิก step forward",
        "effect": "รวม merge pass หนึ่งครั้ง segment ที่อยู่ติดกันรวมเป็นบล็อกที่เรียงแล้วใหญ่ขึ้น"
      },
      {
        "action": "คลิก play สำหรับ continuous mode",
        "effect": "ดู sorted window ขนาดเพิ่มเป็นสองเท่าทุก pass จนเสร็จ"
      },
      {
        "action": "สังเกตตัวนับ compares และ swaps",
        "effect": "จำนวนการเปรียบเทียบอยู่ที่ O(n log n) ไม่ว่า input จะเป็นอย่างไร"
      }
    ],
    "notice": [
      "ต่างจาก Quicksort Merge Sort ไม่มี worst case O(n log n) เสมอ",
      "แต่ละ pass รวมคู่ block ที่เรียงแล้ว เพิ่ม sorted window เป็นสองเท่า"
    ],
    "presets": [
      {
        "label": "8 random",
        "description": "พฤติกรรม average-case"
      },
      {
        "label": "Powers of 2",
        "description": "Merge pass สะอาด แต่ละระดับรวมได้สมดุล"
      },
      {
        "label": "Descending",
        "description": "ทุก merge step ต้องการการเปรียบเทียบจริงจัง"
      }
    ]
  },
  "sorting/quicksort-step": {
    "steps": [
      {
        "action": "แก้ไขค่าใน array input",
        "effect": "Partition tree รีเซตเป็น array ที่ยังไม่เรียงใหม่"
      },
      {
        "action": "คลิก step forward",
        "effect": "Partition หนึ่งครั้งเสร็จ pivot ลงในตำแหน่งสุดท้าย"
      },
      {
        "action": "เปลี่ยนกลยุทธ์ pivot เป็น Last element",
        "effect": "ลอง array ที่เรียงแล้วและดู recursion tree ลึกขึ้น"
      },
      {
        "action": "สังเกตตัวนับ recursion depth",
        "effect": "Median-of-3 สร้าง tree ตื้นและสมดุลกว่าโดยทั่วไป"
      }
    ],
    "notice": [
      "Last-element pivot ถึง O(n²) กับ input ที่เรียงหรือเรียงกลับแล้ว",
      "Median-of-3 หลีกเลี่ยง worst case โดยไม่ต้องใช้ randomness"
    ],
    "presets": [
      {
        "label": "Random 9",
        "description": "พฤติกรรม average-case สำหรับ last-element pivot"
      },
      {
        "label": "Already sorted",
        "description": "Worst case สำหรับ last-element pivot ลองเปลี่ยนกลยุทธ์"
      },
      {
        "label": "Reversed",
        "description": "Worst case สำหรับ last-element pivot เช่นกัน"
      },
      {
        "label": "Median-3",
        "description": "Input กลับเดิมแต่ดู split สมดุลด้วย median-of-3"
      }
    ]
  },
  "sorting/race": {
    "steps": [
      {
        "action": "แก้ไขค่าใน array input",
        "effect": "Panel ทั้งสี่รีเซตและรอ race ใหม่"
      },
      {
        "action": "คลิก play",
        "effect": "Algorithm ทั้งสี่ step พร้อมกัน แต่ละตัวในจังหวะของตัวเอง"
      },
      {
        "action": "ดู panel ทั้งสี่",
        "effect": "Quicksort และ Merge Sort เสร็จก่อน Bubble และ Insertion เห็นได้ชัด"
      },
      {
        "action": "ลอง preset Long",
        "effect": "ที่ n=20 ช่องว่างระหว่าง O(n log n) และ O(n²) เห็นได้ชัดเจน"
      }
    ],
    "notice": [
      "Merge และ Quick เสร็จก่อน algorithm กำลังสองมากสำหรับ n >= 16",
      "Insertion Sort ชนะ Bubble Sort ความซับซ้อนเท่ากันแต่ constant factor น้อยกว่า"
    ],
    "presets": [
      {
        "label": "Short (8)",
        "description": "Array เล็ก algorithm ทั้งหมดเสร็จใกล้เคียงกัน"
      },
      {
        "label": "Medium (16)",
        "description": "ความได้เปรียบ O(n log n) เริ่มปรากฏ"
      },
      {
        "label": "Long (20)",
        "description": "Algorithm กำลังสองตามหลังมาก"
      }
    ]
  },
  "structures/beam-bending": {
    "steps": [
      {
        "action": "ลาก slider ตำแหน่งโหลดตามแนวคาน",
        "effect": "ลูกศรโหลดเลื่อน แรงปฏิกิริยาและแผนภาพคำนวณใหม่"
      },
      {
        "action": "เปลี่ยนประเภทรองรับ (simply supported / cantilever / fixed-fixed)",
        "effect": "เงื่อนไขขอบเขตเปลี่ยน รูปร่างการโก่งตัวและแผนภาพเปลี่ยนสมบูรณ์"
      },
      {
        "action": "ปรับขนาดโหลดและความยาวคาน",
        "effect": "การโก่งตัวเพิ่มตามลูกบาศก์ของความยาว ยาวสองเท่าโก่งเพิ่ม 8 เท่า"
      },
      {
        "action": "สังเกตแผนภาพ moment และ shear ใต้คาน",
        "effect": "Moment สูงสุดปรากฏตรงที่ shear ผ่านศูนย์"
      }
    ],
    "notice": [
      "Moment สูงสุดเกิดตรงที่ shear ผ่านศูนย์",
      "การโก่งตัวสูงสุดของคาน simply supported รับโหลดกลางคือ PL³ / (48EI)",
      "คาน fixed-fixed โก่งน้อยกว่า simply supported มากภายใต้โหลดเดียวกัน"
    ],
    "presets": [
      {
        "label": "Simply supported",
        "description": "Pin ทั้งสองปลาย คานตำราเรียนคลาสสิก"
      },
      {
        "label": "Cantilever",
        "description": "ยึดที่ผนัง ปลายอิสระ การโก่งสูงสุดที่ปลายอิสระ"
      },
      {
        "label": "Fixed-fixed",
        "description": "หนีบทั้งสองปลาย แข็งแกร่งที่สุด การโก่งน้อยที่สุด"
      },
      {
        "label": "Point load at tip",
        "description": "Cantilever รับโหลดที่ปลายอิสระ worst case การโก่งตัว"
      }
    ]
  },
  "thermal/heat-diffusion": {
    "steps": [
      {
        "action": "ปรับอุณหภูมิขอบเขตซ้ายและขวา",
        "effect": "โปรไฟล์ steady-state เลื่อน gradient เชิงเส้นจากปลายร้อนถึงเย็น"
      },
      {
        "action": "เปลี่ยนวัสดุ (copper / steel / wood)",
        "effect": "Thermal diffusivity α เปลี่ยน ค่า diffusion time แสดงให้เห็นว่าถึง equilibrium เร็วแค่ไหน"
      },
      {
        "action": "สังเกต gradient สีตามแนวแท่ง",
        "effect": "โปรไฟล์อุณหภูมิ animate จากสถานะเริ่มต้นสู่ steady-state เชิงเส้น"
      }
    ],
    "notice": [
      "Thermal diffusivity α = k/(ρc_p) ควบคุมความเร็วการแพร่ความร้อน ทองแดงเร็วกว่าไม้ ~900 เท่า",
      "Steady state คือโปรไฟล์เชิงเส้นจาก T_left ถึง T_right เสมอ",
      "Time scale ของ diffusion แปรผันตาม L²/α แท่งยาวกว่าหรือ α น้อยกว่าหมายถึง equilibration ช้ากว่ามาก"
    ],
    "presets": [
      {
        "label": "Copper (fast)",
        "description": "โลหะ diffusivity สูง ถึง equilibrium เร็ว"
      },
      {
        "label": "Steel",
        "description": "Diffusivity ปานกลาง ช้ากว่าทองแดงแต่เร็วกว่าไม้"
      },
      {
        "label": "Wood (slow)",
        "description": "วัสดุฉนวน ความร้อนแพร่ช้ามาก"
      }
    ]
  },
  "tree/heapify": {
    "steps": [
      {
        "action": "คลิก Push และพิมพ์ค่า",
        "effect": "Node ใหม่ปรากฏที่ล่างซ้ายและ sift ขึ้นจนเป็นไปตาม heap order"
      },
      {
        "action": "คลิก Pop",
        "effect": "Root ถูกลบ node สุดท้ายมาแทนที่และ sift ลง"
      },
      {
        "action": "สลับ Min / Max heap",
        "effect": "Tree เรียงใหม่ให้ค่าต่ำสุดหรือสูงสุดอยู่ที่ root"
      },
      {
        "action": "สังเกตแถว array ใต้ tree",
        "effect": "Index 2i+1 และ 2i+2 คือ children (i-1)/2 คือ parent"
      }
    ],
    "notice": [
      "Array index 2i+1 = left child, 2i+2 = right child, (i-1)/2 = parent",
      "ทั้ง push และ pop สัมผัส node อย่างมาก O(log n) ตามความสูงของ tree"
    ],
    "presets": [
      {
        "label": "Empty",
        "description": "เริ่มจากศูนย์ push ค่าเพื่อสร้าง heap"
      },
      {
        "label": "Random 7",
        "description": "ค่าเจ็ดตัวโหลดไว้ล่วงหน้าใน min-heap ที่ถูกต้อง"
      },
      {
        "label": "Max heap",
        "description": "ค่าเดิมจัดใหม่สำหรับ max-heap property"
      }
    ]
  },
  "tree/recursion-unwind": {
    "steps": [
      {
        "action": "เลือก function จาก selector",
        "effect": "Call tree และ frame stack รีเซตสำหรับ function ที่เลือก"
      },
      {
        "action": "ปรับ n ด้วย input",
        "effect": "Frame มากขึ้น push บน stack ก่อนเริ่ม unwind"
      },
      {
        "action": "คลิก step forward",
        "effect": "Frame หนึ่งตัว push หรือ pop ดู state active, pending และ returned"
      },
      {
        "action": "สังเกต panel call tree",
        "effect": "แต่ละ node แทน frame หนึ่งตัว ความลึกแสดงว่า recursion ลึกแค่ไหน"
      }
    ],
    "notice": [
      "Base case หยุด recursion ถ้าไม่มี frame จะ push จนกว่า stack จะ overflow",
      "แต่ละ frame จำงานที่รอดำเนินการไว้จนกว่า recursive call จะ return"
    ],
    "presets": [
      {
        "label": "Factorial(5)",
        "description": "Linear recursion frame ทีละตัว unwind สะอาด"
      },
      {
        "label": "Fibonacci(6)",
        "description": "Tree recursion แต่ละ call สร้างสอง sub-call"
      },
      {
        "label": "Binary search(8)",
        "description": "Divide-and-conquer recursion ลึก log โดยการหาร"
      }
    ]
  },
  "vector/cross-product": {
    "steps": [
      {
        "action": "พิมพ์ค่า x, y, z ใหม่สำหรับเวกเตอร์ A",
        "effect": "เวกเตอร์ผลคูณ C คำนวณใหม่และพื้นที่ parallelogram อัปเดต"
      },
      {
        "action": "พิมพ์ค่าใหม่สำหรับเวกเตอร์ B",
        "effect": "C หมุนเพื่อตั้งฉากกับทั้ง A และ B ตลอดเวลา"
      },
      {
        "action": "สลับ A และ B โดยใช้ปุ่ม swap",
        "effect": "เวกเตอร์ผลลัพธ์ C กลับทิศทาง anticommutativity ในทางปฏิบัติ"
      },
      {
        "action": "ทำให้ A และ B ขนานกันโดยตั้งทิศทางเดียวกัน",
        "effect": "ผลลัพธ์เป็นศูนย์ เวกเตอร์ขนานไม่มีพื้นที่"
      }
    ],
    "notice": [
      "A×B = −(B×A): สลับตัวดำเนินการทำให้ผลลัพธ์ตรงกันข้าม",
      "ขนาด |A×B| เท่ากับพื้นที่ parallelogram ที่ A และ B ขยาย"
    ],
    "presets": [
      {
        "label": "i × j = k",
        "description": "Cross product ของเวกเตอร์ basis มาตรฐาน"
      },
      {
        "label": "Parallel",
        "description": "ทิศทางเดียวกัน ผลลัพธ์เป็น zero vector"
      },
      {
        "label": "Anti-parallel",
        "description": "ทิศทางตรงข้าม ผลลัพธ์เป็นศูนย์เช่นกัน"
      }
    ]
  },
  "vector/dot-product": {
    "steps": [
      {
        "action": "ลากเวกเตอร์ A ไปยังทิศทางใหม่",
        "effect": "มุมระหว่าง A และ B อัปเดตและ dot product คำนวณใหม่"
      },
      {
        "action": "ลากเวกเตอร์ B ไปยังทิศทางใหม่",
        "effect": "เงา projection ของ A บน B เลื่อนตามพร้อม sign indicator"
      },
      {
        "action": "ชี้ A และ B ในทิศตรงข้าม",
        "effect": "Dot product เป็นลบ มุมเกิน 90°"
      }
    ],
    "notice": [
      "เมื่อตั้งฉากกัน dot product เป็นศูนย์แน่นอนไม่ว่าขนาดจะเป็นเท่าไร",
      "Dot product เท่ากับ |A||B|cos(θ) มีแค่มุมและความยาวที่สำคัญ ไม่ใช่ตำแหน่ง"
    ],
    "presets": [
      {
        "label": "Parallel",
        "description": "Dot product = |A||B| alignment สูงสุด"
      },
      {
        "label": "Perpendicular",
        "description": "Dot product = 0"
      },
      {
        "label": "Opposite",
        "description": "Dot product ติดลบ มุม = 180°"
      },
      {
        "label": "45° angle",
        "description": "Alignment บางส่วน"
      }
    ]
  },
  "vector/projection": {
    "steps": [
      {
        "action": "ลากเวกเตอร์ u (ตัวที่ถูก project)",
        "effect": "เงาบน v เลื่อน และค่า scalar และ vector projection อัปเดต"
      },
      {
        "action": "ลากเวกเตอร์ v (ทิศทางเป้าหมาย)",
        "effect": "แกน projection หมุน ดูว่าความยาวเงาเปลี่ยนอย่างไร"
      },
      {
        "action": "เปิด unit vector mode",
        "effect": "v normalize เป็นความยาว 1 แสดงว่าทิศทาง projection ไม่ขึ้นกับขนาดของ v"
      },
      {
        "action": "สังเกตลูกศร perpendicular component",
        "effect": "ตั้งฉากกับ projection เสมอ u แตกเป็นสองส่วน orthogonal"
      }
    ],
    "notice": [
      "เมื่อ u และ v ตั้งฉากกัน projection เป็นศูนย์ u ไม่มีเงาในทิศทางของ v",
      "การเพิ่ม |v| เป็นสองเท่าไม่เปลี่ยน proj_v(u) แต่เปลี่ยน denominator ของสูตร scalar projection"
    ],
    "presets": [
      {
        "label": "Parallel",
        "description": "u ตามแนว v projection เต็มที่ ไม่มี perpendicular component"
      },
      {
        "label": "Perpendicular",
        "description": "Projection = zero"
      },
      {
        "label": "45° angle",
        "description": "แบ่งเท่ากันระหว่าง projection และ perpendicular"
      }
    ]
  }
};
