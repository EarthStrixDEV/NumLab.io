import type { HowToContentEntry } from './_en-howto';

export const thHowToPart1: Record<string, HowToContentEntry> = {
  "circuits/ohms-law": {
    "steps": [
      {
        "action": "เลือก chip ที่ต้องการคำนวณ (V, I หรือ R)",
        "effect": "ค่านั้นจะกลายเป็น output ที่คำนวณ — อีกสองค่าที่เหลือจะเป็น input ของคุณ"
      },
      {
        "action": "ปรับ slider สองตัวของ input",
        "effect": "ค่าที่ถูกล็อกจะอัปเดตทันทีด้วยผลลัพธ์จากกฎของโอห์ม"
      },
      {
        "action": "ดูค่า power ที่แสดงผล",
        "effect": "กำลังไฟฟ้าที่สูญเสียอัปเดตตาม P = V × I = I²R = V²/R"
      }
    ],
    "notice": [
      "Power = VI = I²R = V²/R — กฎเดียวกัน สามรูปแบบ",
      "ความต้านทานติดลบไม่ได้ — slider ถูกจำกัดที่ 0"
    ],
    "presets": [
      {
        "label": "วงจร LED",
        "description": "แหล่งจ่าย 3.3 V ทั่วไปกับ resistor จำกัดกระแส 330 Ω"
      },
      {
        "label": "ที่ชาร์จโทรศัพท์",
        "description": "USB output 5 V เข้า load 10 Ω"
      },
      {
        "label": "เครื่องใช้ไฟฟ้าในบ้าน",
        "description": "ไฟ 120 V กับ load ความต้านทาน 1200 Ω (120 W)"
      }
    ]
  },
  "circuits/rc-charge": {
    "steps": [
      {
        "action": "เลื่อน R เพื่อเปลี่ยนความต้านทาน",
        "effect": "ค่าคงที่เวลา τ = RC เปลี่ยน — R มากขึ้นทำให้กราฟการชาร์จช้าลง"
      },
      {
        "action": "เลื่อน C เพื่อเปลี่ยนความจุ",
        "effect": "C ที่มากขึ้นจะเพิ่ม τ ด้วย ทำให้เส้นโค้ง exponential ยืดออกไปตามเวลา"
      },
      {
        "action": "สลับโหมดระหว่างการชาร์จและการคายประจุ",
        "effect": "เส้นโค้งพลิกกลับ — การคายประจุลดลงจาก V_s ไปสู่ศูนย์ตาม τ เดิม"
      },
      {
        "action": "สังเกตเส้นโค้ง V_c(t) และค่า τ ที่แสดง",
        "effect": "ตัวชี้แนวตั้งแสดงตำแหน่งที่แน่นอนของ 1τ, 2τ … 5τ บนเส้นเวลา"
      }
    ],
    "notice": [
      "หลังจาก τ หนึ่งค่า capacitor จะชาร์จได้ ~63.2% ของแรงดันสุดท้าย",
      "หลังจาก 5τ capacitor ถือว่าชาร์จเต็ม (99.3%)",
      "การคายประจุเป็นภาพสะท้อน — τ เดิม แต่แรงดันลดลงแทนที่จะขึ้น"
    ],
    "presets": [
      {
        "label": "ช้า (RC ใหญ่)",
        "description": "R และ C ขนาดใหญ่ให้ค่าคงที่เวลานาน — ดูเส้นโค้งยืดออก"
      },
      {
        "label": "เร็ว (RC เล็ก)",
        "description": "R และ C ขนาดเล็ก — capacitor ชาร์จเกือบจะทันที"
      },
      {
        "label": "โหมดคายประจุ",
        "description": "เริ่มที่ V_s และลดลงแบบ exponential สู่ศูนย์"
      }
    ]
  },
  "complex/multiply": {
    "steps": [
      {
        "action": "พิมพ์ค่าจริงและจินตภาพใหม่สำหรับ z1",
        "effect": "จุด z1 เคลื่อนที่บนระนาบและผลคูณคำนวณใหม่"
      },
      {
        "action": "พิมพ์ค่าใหม่สำหรับ z2",
        "effect": "มุมของผลคูณ = arg(z1) + arg(z2) และขนาด = |z1| × |z2|"
      },
      {
        "action": "สลับโหมด unit circle",
        "effect": "z2 ถูกจำกัดให้ |z2| = 1 ทำให้เป็น operator หมุนบริสุทธิ์"
      },
      {
        "action": "สังเกตแผงรูปแบบ polar",
        "effect": "ดูว่ามุมบวกกันและขนาดคูณกันอย่างอิสระ"
      }
    ],
    "notice": [
      "การคูณด้วย i (0, 1) หมุนจำนวนเชิงซ้อนใด ๆ 90° ทวนเข็มนาฬิกาพอดี",
      "เมื่อ |z2| = 1 การคูณเป็นการหมุนบริสุทธิ์ — ขนาดของ z1 ไม่เปลี่ยนแปลง"
    ],
    "presets": [
      {
        "label": "หมุน 90°",
        "description": "คูณด้วย i — หมุนหนึ่งในสี่รอบบริสุทธิ์"
      },
      {
        "label": "ขนาดสองเท่า",
        "description": "ขยายด้วย 2 โดยไม่หมุน"
      },
      {
        "label": "คูณ Conjugate",
        "description": "z × z* ได้จำนวนจริง — |z|²"
      }
    ]
  },
  "control/pid": {
    "steps": [
      {
        "action": "เลื่อน Kp (proportional gain)",
        "effect": "Kp สูงขึ้นทำให้การตอบสนองเริ่มต้นเร็วขึ้น แต่อาจเกิด overshoot และการสั่น"
      },
      {
        "action": "เลื่อน Ki (integral gain)",
        "effect": "ส่วน integral สะสม error — กำจัด steady-state offset ตามเวลา"
      },
      {
        "action": "เลื่อน Kd (derivative gain)",
        "effect": "Derivative หน่วงการตอบสนอง — ลด overshoot แลกกับการขึ้นที่ช้าลง"
      },
      {
        "action": "สังเกตเส้นโค้งการตอบสนองและแผงค่า metrics",
        "effect": "Overshoot, rise time, settling time และ steady-state error อัปเดตแบบ real time"
      }
    ],
    "notice": [
      "Kp เร่งการตอบสนอง Ki กำจัด steady-state error Kd หน่วงการสั่น",
      "การเพิ่ม Ki มากเกินไปทำให้เกิด integral windup — การสั่นต่อเนื่อง",
      "เริ่มปรับ Kp อย่างเดียวก่อน จากนั้นเพิ่ม Ki เพื่อกำจัด offset แล้วจึงเพิ่ม Kd เพื่อลด overshoot"
    ],
    "presets": [
      {
        "label": "Underdamped",
        "description": "Kp สูง — ขึ้นเร็วแต่มี overshoot ชัดเจน"
      },
      {
        "label": "Critical",
        "description": "Gain สมดุล — ตอบสนองเร็วโดยมี overshoot น้อยที่สุด"
      },
      {
        "label": "Overdamped",
        "description": "Kp ต่ำและ Kd สูง — เข้าสู่ setpoint ช้าแต่นุ่มนวล"
      },
      {
        "label": "ไม่เสถียร",
        "description": "Kp สูงมากโดยไม่มีการหน่วง — ระบบสั่นโดยไม่หยุดนิ่ง"
      }
    ]
  },
  "digital/logic-gates": {
    "steps": [
      {
        "action": "คลิกประเภท gate จาก palette เพื่อวางบน canvas",
        "effect": "Gate ปรากฏบน grid พร้อมรับการเชื่อมต่อ"
      },
      {
        "action": "คลิก output node จากนั้นคลิก input node เพื่อเชื่อมต่อ gates",
        "effect": "สายไฟลากระหว่างกัน — สัญญาณแพร่กระจายผ่านวงจร"
      },
      {
        "action": "สลับ input switch (A, B, C)",
        "effect": "output ของ gate อัปเดตทันที — สายไฟที่ active จะไฮไลต์"
      },
      {
        "action": "สังเกตแผง truth table",
        "effect": "ประเมินชุด input ทุกชุด — แถวปัจจุบันไฮไลต์เมื่อสลับ"
      }
    ],
    "notice": [
      "NAND และ NOR คือ universal gates — ใช้ตัวใดตัวหนึ่งสร้างวงจร boolean ใด ๆ ก็ได้",
      "XOR มีประโยชน์ในการตรวจสอบความแตกต่าง: output เป็น 1 เมื่อ input ต่างกันเท่านั้น",
      "Truth table มี 2^N แถวสำหรับ N input"
    ],
    "presets": [
      {
        "label": "Half Adder",
        "description": "XOR สำหรับ sum bit, AND สำหรับ carry bit — พื้นฐานของการบวกเลขฐานสอง"
      },
      {
        "label": "AND-NOT",
        "description": "AND gate ตามด้วย NOT — เทียบเท่า NAND"
      },
      {
        "label": "XOR จาก NAND",
        "description": "XOR สร้างจาก NAND gate สี่ตัว — แสดงคุณสมบัติ universality"
      }
    ]
  },
  "dl/activation": {
    "steps": [
      {
        "action": "คลิก chip ของฟังก์ชัน",
        "effect": "กราฟอัปเดตเพื่อแสดงเส้นโค้ง activation ที่เลือก"
      },
      {
        "action": "เลื่อน x input",
        "effect": "Crosshair เคลื่อนที่ตามเส้นโค้งแสดง f(x) ณ จุดนั้น"
      },
      {
        "action": "สลับ show f'(x)",
        "effect": "เส้นโค้ง derivative แบบเส้นประปรากฏบนกราฟเดียวกัน"
      },
      {
        "action": "สังเกตแผงแสดงค่า",
        "effect": "ค่า f(x) และ f'(x) อัปเดตแบบ real time"
      }
    ],
    "notice": [
      "Gradient ของ ReLU เป็นศูนย์สำหรับ input ติดลบทั้งหมด — neuron เหล่านั้นหยุดเรียนรู้",
      "Sigmoid และ Tanh อิ่มตัวใกล้ขอบสุด ทำให้ gradient หดตัวเข้าสู่ศูนย์",
      "GELU ราบเรียบทุกที่ ซึ่งเป็นประโยชน์กับ architecture แบบ transformer"
    ],
    "presets": [
      {
        "label": "ReLU",
        "description": "Activation ที่พบบ่อยที่สุดใน network สมัยใหม่"
      },
      {
        "label": "Sigmoid",
        "description": "บีบ output ให้อยู่ใน (0, 1) — ใช้สำหรับความน่าจะเป็น"
      },
      {
        "label": "Tanh",
        "description": "Sigmoid variant ที่มี center ที่ศูนย์ — ช่วง (-1, 1)"
      },
      {
        "label": "GELU",
        "description": "ใช้ใน BERT และ GPT — gating ราบเรียบด้วย Gaussian CDF"
      },
      {
        "label": "Leaky ReLU",
        "description": "ความชันติดลบเล็กน้อยป้องกัน dead neuron"
      }
    ]
  },
  "dl/attention": {
    "steps": [
      {
        "action": "พิมพ์ประโยคใน input field",
        "effect": "Token ถูกแยกออกและคำนวณ attention score ใหม่"
      },
      {
        "action": "คลิก token ใน heatmap",
        "effect": "แถวไฮไลต์เพื่อแสดงว่า token นั้น attend ไปยังที่ใด"
      },
      {
        "action": "สลับระหว่าง attention head ด้วย selector",
        "effect": "แต่ละ head เผยให้เห็น pattern ที่แตกต่างกันในประโยค"
      },
      {
        "action": "วางเมาส์เหนือ cell ใน attention matrix",
        "effect": "แสดง attention score ที่แน่นอนสำหรับ query-key pair นั้น"
      }
    ],
    "notice": [
      "Head ต่าง ๆ มีความเชี่ยวชาญต่างกัน — head หนึ่งอาจติดตาม position อีก head ติดตาม syntax",
      "แต่ละแถวรวมกันเป็น 1.0 เพราะ softmax แปลง raw score เป็นความน่าจะเป็น",
      "ประโยคสั้นให้ matrix ขนาดเล็กที่ตีความได้ง่ายกว่า"
    ],
    "presets": [
      {
        "label": "The cat sat",
        "description": "ประโยค subject-verb ง่าย ๆ ที่มีโครงสร้างชัดเจน"
      },
      {
        "label": "Coreference",
        "description": "การอ้างถึงด้วย pronoun สร้าง attention ข้าม token"
      },
      {
        "label": "Domain sentence",
        "description": "คำศัพท์ ML กระตุ้น attention แบบ content-based"
      }
    ]
  },
  "dl/backprop": {
    "steps": [
      {
        "action": "คลิก Forward เพื่อรัน forward pass",
        "effect": "ค่า activation เติมใส่แต่ละ node จาก input ไปถึง output"
      },
      {
        "action": "คลิก Backward เพื่อรัน backpropagation",
        "effect": "ค่า gradient ปรากฏบนแต่ละ edge ไหลจากขวาไปซ้าย"
      },
      {
        "action": "สังเกต label gradient บนแต่ละ weight edge",
        "effect": "ดูว่า chain rule คูณ local gradient ทีละ layer อย่างไร"
      },
      {
        "action": "คลิก Update เพื่อนำการเปลี่ยนแปลง weight ไปใช้",
        "effect": "Weight เปลี่ยนตาม learning rate คูณด้วย gradient"
      }
    ],
    "notice": [
      "Chain rule คูณ local gradient — ค่าเล็ก ๆ สะสมผ่าน layer ที่ลึก",
      "Gradient ใกล้ศูนย์หมายความว่า weight นั้นแทบไม่ส่งผลต่อ loss",
      "การเปลี่ยน learning rate จะปรับขนาด weight update ทั้งหมดตามสัดส่วน"
    ],
    "presets": [
      {
        "label": "Default init",
        "description": "Weight เริ่มต้นที่ผสมทั้งบวกและลบ"
      },
      {
        "label": "Zero weights",
        "description": "Weight ทั้งหมดเป็นศูนย์ — ปัญหา symmetric gradient"
      },
      {
        "label": "Random init",
        "description": "ค่ากระจายกว้าง — สังเกตขนาดของ gradient"
      }
    ]
  },
  "dl/batch-norm": {
    "steps": [
      {
        "action": "สลับ batch norm เปิดหรือปิด",
        "effect": "histogram output เปลี่ยนระหว่างการแจกแจงแบบ raw และ normalized"
      },
      {
        "action": "สังเกต histogram ก่อนและหลัง",
        "effect": "การ normalize จัดการแจกแจงให้มีค่าเฉลี่ย 0, std 1"
      },
      {
        "action": "ปรับ slider gamma และ beta",
        "effect": "scale และ shift ที่เรียนรู้ได้แปลง output ที่ normalized"
      },
      {
        "action": "แก้ไขค่า input แต่ละค่า",
        "effect": "ค่าเฉลี่ยและ variance คำนวณใหม่และ histogram อัปเดต"
      }
    ],
    "notice": [
      "Batch norm ลด internal covariate shift — แต่ละ layer ได้รับการแจกแจง input ที่เสถียร",
      "Gamma และ beta ให้ network นำ scale และ offset ที่จำเป็นกลับคืน",
      "Epsilon ป้องกันการหารด้วยศูนย์เมื่อ variance ของ batch มีค่าน้อยมาก"
    ],
    "presets": [
      {
        "label": "BN ปิด",
        "description": "Output แบบ raw — การแจกแจงกว้าง ไม่มีการ normalize"
      },
      {
        "label": "BN เปิด",
        "description": "Normalized ให้มีค่าเฉลี่ย 0, std 1 จากนั้น rescale ด้วย gamma/beta"
      },
      {
        "label": "Output ที่ shift",
        "description": "beta ที่ไม่เป็นศูนย์ shift การแจกแจงที่ normalized"
      },
      {
        "label": "Input ใกล้คงที่",
        "description": "Input variance ต่ำ — epsilon ทำให้การหารมีความเสถียร"
      }
    ]
  },
  "dl/convolution": {
    "steps": [
      {
        "action": "เลือก kernel preset จาก selector",
        "effect": "ค่า kernel อัปเดตและคำนวณ output image ทั้งหมดใหม่"
      },
      {
        "action": "ลาก kernel position ข้ามภาพ input",
        "effect": "patch ที่ไฮไลต์และค่า output pixel อัปเดตในแต่ละตำแหน่ง"
      },
      {
        "action": "สังเกต output image เทียบกับ input",
        "effect": "ขอบคมชัดขึ้น blur นุ่มลง หรือ emboss สร้างความลึก"
      },
      {
        "action": "เลือก kernel แบบ custom และแก้ไขค่า weight แต่ละตัว",
        "effect": "ออกแบบ filter ของคุณเองและดูว่ามันตอบสนองอย่างไร"
      }
    ],
    "notice": [
      "Edge kernel ตอบสนองต่อการเปลี่ยนแปลงความเข้มของ pixel ไม่ใช่ความสว่างสัมบูรณ์",
      "Blur เฉลี่ย neighborhood ลด noise และรายละเอียดละเอียด",
      "CNN เรียนรู้ค่า kernel เหล่านี้โดยอัตโนมัติจากข้อมูล training"
    ],
    "presets": [
      {
        "label": "ตรวจจับขอบ",
        "description": "เน้นขอบเขตความเข้มที่เปลี่ยนแปลงชัดเจน"
      },
      {
        "label": "Sharpen",
        "description": "ขยาย center เทียบกับบริเวณรอบ ๆ"
      },
      {
        "label": "Blur",
        "description": "เฉลี่ยแต่ละ pixel กับ pixel ข้างเคียง"
      },
      {
        "label": "Emboss",
        "description": "สร้างเอฟเฟกต์นูนสามมิติแบบมีทิศทาง"
      },
      {
        "label": "Identity",
        "description": "ส่งผ่านภาพโดยไม่เปลี่ยนแปลง"
      }
    ]
  },
  "dl/dropout": {
    "steps": [
      {
        "action": "เลื่อน dropout rate",
        "effect": "Neuron มากขึ้นจะหรี่ลงและ drop rate ที่แท้จริงอัปเดตใน readout"
      },
      {
        "action": "คลิกเพื่อสร้าง mask ใหม่",
        "effect": "Neuron ชุดใหม่แบบสุ่มถูกปิดเสียงทุกครั้ง"
      },
      {
        "action": "สลับโหมด training กับ inference",
        "effect": "Neuron ทั้งหมดกลับมาทำงานที่ inference — dropout ใช้เฉพาะ training เท่านั้น"
      },
      {
        "action": "สังเกต neuron ที่ถูก drop กับที่เหลืออยู่",
        "effect": "Node ที่หรี่ลงแสดง sub-network ที่ active ในขั้นตอนนี้"
      }
    ],
    "notice": [
      "Dropout ป้องกัน network จากการพึ่งพา neuron ตัวใดตัวหนึ่ง",
      "Neuron input และ output จะไม่ถูก drop",
      "ใน inference neuron ทั้งหมด active — ไม่จำเป็นต้องปรับ scaling ด้วย inverted dropout"
    ],
    "presets": [
      {
        "label": "ไม่มี dropout",
        "description": "Neuron ทั้งหมด active — ไม่มีการ regularization"
      },
      {
        "label": "ปานกลาง 0.2",
        "description": "Regularization เบา — พบบ่อยใน network ขนาดเล็ก"
      },
      {
        "label": "หนัก 0.5",
        "description": "Dropout rate มาตรฐานจาก paper ต้นฉบับ"
      },
      {
        "label": "โหมด Inference",
        "description": "Neuron ทั้งหมด active — แสดงพฤติกรรม network ที่ deploy แล้ว"
      }
    ]
  },
  "dl/embedding": {
    "steps": [
      {
        "action": "คลิกจุดคำใน scatter plot",
        "effect": "จุดไฮไลต์และแสดง nearest neighbor"
      },
      {
        "action": "สลับระหว่าง preset ชุดคำ",
        "effect": "Cluster ใหม่ปรากฏสะท้อน domain ความหมายที่แตกต่างกัน"
      },
      {
        "action": "วางเมาส์เหนือ analogy arrow ใน preset analogies",
        "effect": "Label อธิบายความสัมพันธ์ทางความหมายที่เข้ารหัสใน vector offset"
      },
      {
        "action": "สังเกตรูปร่างและระยะห่างของ cluster",
        "effect": "Cluster ที่แน่นกว่า = ความคล้ายทางความหมายสูงกว่า"
      }
    ],
    "notice": [
      "\"King - Man + Woman = Queen\" — offset ระหว่าง cluster เข้ารหัสเพศ",
      "ตำแหน่ง 2D เป็น projection จาก PCA — vector จริงมีหลายร้อย dimension",
      "คำที่ train ในบริบทที่คล้ายกันจะอยู่ใกล้กันใน embedding space"
    ],
    "presets": [
      {
        "label": "Analogies",
        "description": "ราชวงศ์ เมืองหลวง และตัวเลข — ความสัมพันธ์ embedding แบบ classic"
      },
      {
        "label": "Sentiment",
        "description": "Cluster คำเชิงบวก เชิงลบ และเป็นกลาง"
      },
      {
        "label": "Semantic",
        "description": "สัตว์ อาหาร และเทคโนโลยี — การรวม cluster ตาม domain"
      }
    ]
  },
  "dl/loss-landscape": {
    "steps": [
      {
        "action": "คลิกที่ใดก็ได้บน contour map เพื่อวาง start point",
        "effect": "เส้นทาง Gradient Descent คำนวณใหม่จากตำแหน่งนั้น"
      },
      {
        "action": "เลื่อน learning rate",
        "effect": "ก้าวที่ใหญ่ขึ้นอาจ overshoot ก้าวที่เล็กลง converge ช้ากว่า"
      },
      {
        "action": "ปรับจำนวน step",
        "effect": "เส้นทางยาวขึ้นหรือสั้นลงเพื่อแสดงเส้นทาง descent มากหรือน้อยขึ้น"
      },
      {
        "action": "สลับระหว่าง preset พื้นผิว",
        "effect": "สังเกตว่าลักษณะพื้นผิวส่งผลต่อพฤติกรรมการ converge อย่างไร"
      }
    ],
    "notice": [
      "พื้นผิวแบบ ravine ทำให้การ descent เป็นแบบ zigzag — momentum หรือ Adam จะช่วยได้",
      "Saddle point ดูเหมือน minima ในทิศทางหนึ่งแต่เป็น maxima ในอีกทิศทาง",
      "พื้นผิว multimodal มี local minima ที่ดักจับ Gradient Descent แบบปกติ"
    ],
    "presets": [
      {
        "label": "Bowl",
        "description": "Quadratic ง่าย ๆ — minimum เดียวในระดับโลกที่จุดกำเนิด"
      },
      {
        "label": "Saddle",
        "description": "ลงในแกนหนึ่งแต่ขึ้นในอีกแกน"
      },
      {
        "label": "Ravine",
        "description": "หุบเขายาว — Gradient Descent วิ่ง zigzag ข้ามผนังชัน"
      },
      {
        "label": "Multimodal",
        "description": "Local minima หลายจุด — ตำแหน่งเริ่มต้นกำหนดผลลัพธ์"
      }
    ]
  },
  "dl/neuron": {
    "steps": [
      {
        "action": "เลื่อน w1 ซ้ายหรือขวา",
        "effect": "Decision boundary หมุนรอบแกน x2"
      },
      {
        "action": "เลื่อน w2 ขึ้นหรือลง",
        "effect": "Decision boundary หมุนรอบแกน x1"
      },
      {
        "action": "เลื่อน bias",
        "effect": "Boundary เลื่อนขนานกับตัวเองโดยไม่หมุน"
      },
      {
        "action": "สลับ activation function",
        "effect": "ช่วง output และความคมของ boundary เปลี่ยนแปลง"
      }
    ],
    "notice": [
      "Weight กำหนดทิศทางของ boundary line bias เลื่อนตำแหน่ง",
      "ReLU สร้าง threshold แบบแข็ง Sigmoid ทำให้ราบเรียบเป็น gradient",
      "การตั้ง w1 = 0 ทำให้ boundary เป็นแนวนอน — ไม่สนใจ x1"
    ],
    "presets": [
      {
        "label": "แนวทแยง",
        "description": "Weight เท่ากันสร้าง boundary 45 องศา"
      },
      {
        "label": "แนวนอน",
        "description": "w1 = 0 — boundary ขึ้นอยู่กับ x2 เท่านั้น"
      },
      {
        "label": "ReLU threshold",
        "description": "Activation ตัดค่าติดลบให้เป็นศูนย์ ไม่ใช่เส้นโค้งราบเรียบ"
      },
      {
        "label": "Tanh centered",
        "description": "Output ที่มี center ที่ศูนย์แสดง region บวกและลบเท่า ๆ กัน"
      }
    ]
  },
  "dl/paint-train": {
    "steps": [
      {
        "action": "คลิก canvas เพื่อวาดจุด class 0 หรือ class 1",
        "effect": "จุดปรากฏและ decision boundary ตอบสนองทันที"
      },
      {
        "action": "ปรับจำนวน hidden unit ด้วย slider",
        "effect": "ความจุของ network เปลี่ยน — unit มากขึ้นทำให้ boundary โค้งงอได้มากขึ้น"
      },
      {
        "action": "คลิก Train เพื่อเริ่ม Gradient Descent",
        "effect": "Loss ลดลงและ boundary ปรับรูปร่างให้เข้ากับข้อมูลของคุณ"
      },
      {
        "action": "สังเกต loss และ accuracy ใน readout",
        "effect": "ติดตามการ converge — ดูว่า network เรียนรู้เร็วแค่ไหน"
      }
    ],
    "notice": [
      "Hidden unit มากขึ้นทำให้ decision boundary ยืดหยุ่นมากขึ้น",
      "Learning rate สูงเกินไปทำให้ loss ไม่เสถียรและสั่น",
      "ลองวาด pattern XOR — linear model แยกไม่ได้ แต่ network นี้ทำได้"
    ],
    "presets": [
      {
        "label": "Pattern XOR",
        "description": "ปัญหา non-linearly separable แบบ classic"
      },
      {
        "label": "Linearly separable",
        "description": "สอง cluster ที่ linear boundary แยกได้"
      },
      {
        "label": "ผสมหนาแน่น",
        "description": "จุดที่ทับซ้อนกันมาก — ทดสอบขีดจำกัดของ network"
      }
    ]
  },
  "finance/amortization": {
    "steps": [
      {
        "action": "เลื่อนจำนวนเงินกู้",
        "effect": "การชำระรายเดือนปรับตามสัดส่วน ดอกเบี้ยรวมที่ต้องชำระอัปเดตใน summary"
      },
      {
        "action": "เลื่อนอัตราดอกเบี้ยรายปีขึ้นลง",
        "effect": "สังเกตว่าดอกเบี้ยรวมเปลี่ยนแปลงอย่างมาก — อัตราทบต้นตลอดระยะเวลาทั้งหมด"
      },
      {
        "action": "เลื่อนระยะเวลา (เดือน)",
        "effect": "ระยะเวลาสั้นลงเพิ่มการชำระรายเดือน แต่ลดดอกเบี้ยรวมที่ชำระอย่างมีนัยสำคัญ"
      },
      {
        "action": "เพิ่มการชำระรายเดือนพิเศษ",
        "effect": "ดูว่าลดได้กี่เดือนและประหยัดดอกเบี้ยได้เท่าไหร่"
      }
    ],
    "notice": [
      "การชำระช่วงต้นเป็นดอกเบี้ยส่วนใหญ่ การชำระคืนเงินต้นเร่งตัวขึ้นในปีหลัง ๆ เท่านั้น",
      "การชำระเงินต้นพิเศษมีคุณค่ามากที่สุดในช่วงต้นของเงินกู้เมื่อยอดคงค้างสูงที่สุด",
      "ดอกเบี้ยรวมที่ชำระอาจเกินจำนวนเงินกู้เดิมสำหรับเงินกู้ระยะยาวอัตราสูง"
    ],
    "presets": [
      {
        "label": "สินเชื่อบ้าน 30 ปี",
        "description": "สินเชื่อบ้านอัตราคงที่ 30 ปีในอัตราปานกลาง"
      },
      {
        "label": "สินเชื่อรถยนต์ 5 ปี",
        "description": "สินเชื่อรถยนต์ทั่วไปในระยะ 60 เดือน"
      },
      {
        "label": "ผลของการชำระพิเศษ",
        "description": "สินเชื่อบ้านพร้อมชำระพิเศษ $500 ต่อเดือน — สังเกตดอกเบี้ยที่ประหยัดได้"
      }
    ]
  },
  "finance/black-scholes": {
    "steps": [
      {
        "action": "เลื่อน spot price (S) เทียบกับ strike (K)",
        "effect": "Delta อัปเดต — สังเกตว่ามันเข้าใกล้ 1 เมื่อ call ลึกใน in-the-money"
      },
      {
        "action": "เลื่อน volatility (sigma)",
        "effect": "ราคา call และ put ทั้งคู่สูงขึ้น — Vega แสดงว่าราคาไวต่อการเปลี่ยน vol 1% แค่ไหน"
      },
      {
        "action": "เลื่อนเวลาถึงหมดอายุไปสู่ศูนย์",
        "effect": "ราคา option ลดลงสู่ intrinsic value Theta (การสูญค่ารายวัน) เร่งตัวใกล้หมดอายุ"
      },
      {
        "action": "สังเกตแผง Greeks",
        "effect": "แต่ละ Greek วัด dimension ความเสี่ยงที่แตกต่างกัน — เปรียบเทียบค่า call กับ put"
      }
    ],
    "notice": [
      "Vega มีค่าสูงสำหรับ option ระยะยาว — การเปลี่ยนแปลง implied volatility ส่งผลต่อราคาอย่างมีนัยสำคัญ",
      "Theta คือการสูญค่าตามเวลา: option สูญเสียมูลค่าทุกวัน เร่งขึ้นเมื่อใกล้หมดอายุ",
      "Delta ของ option at-the-money ประมาณ 0.5 ทั้ง call และ put (ในเชิงขนาด)"
    ],
    "presets": [
      {
        "label": "At-the-money",
        "description": "Spot เท่ากับ strike — time value สูงสุด delta ใกล้ 0.5"
      },
      {
        "label": "In-the-money call",
        "description": "Spot สูงกว่า strike มาก — delta สูง ส่วนใหญ่เป็น intrinsic value"
      },
      {
        "label": "Volatility สูง",
        "description": "Implied vol สูง — ราคา option พุ่งขึ้นอย่างมีนัยสำคัญ"
      },
      {
        "label": "ใกล้หมดอายุ",
        "description": "เหลือหนึ่งสัปดาห์ — การสูญค่า Theta อยู่ในระดับสูงสุด"
      }
    ]
  },
  "finance/bond-duration": {
    "steps": [
      {
        "action": "เลื่อน coupon rate",
        "effect": "Coupon ต่ำลงหมายความว่าน้ำหนักไปอยู่กับ face value ระยะไกล — duration เพิ่มขึ้น"
      },
      {
        "action": "เลื่อนอายุครบกำหนด (ปี)",
        "effect": "Duration ยืดตามอายุครบกำหนด เส้นโค้ง price-yield มีความนูนมากขึ้น"
      },
      {
        "action": "เลื่อน market yield",
        "effect": "ราคาพันธบัตรเคลื่อนที่ตรงข้าม — สังเกตรูปร่างโค้ง (convex) แบบ non-linear ของเส้นโค้ง price-yield"
      },
      {
        "action": "สังเกต cash flow bar",
        "effect": "ความสูงของ bar แสดง present value — สังเกตว่า cash flow ระยะไกลหดตัวด้วย yield สูง"
      }
    ],
    "notice": [
      "Duration ยาวขึ้นหมายถึงการแกว่งราคามากขึ้นสำหรับการเปลี่ยน yield ที่กำหนด",
      "พันธบัตร zero-coupon มี duration เท่ากับอายุครบกำหนด — cash flow ทั้งหมดอยู่ท้ายสุด",
      "Modified Duration ประมาณ: yield ขึ้น 1% หมายถึงราคาลดประมาณ Modified Duration %"
    ],
    "presets": [
      {
        "label": "พันธบัตรรัฐบาลระยะสั้น",
        "description": "พันธบัตร 2 ปี — duration ต่ำ ความไวต่อราคาต่ำ"
      },
      {
        "label": "องค์กร 10 ปี",
        "description": "พันธบัตร 10 ปีกับ coupon ปานกลาง — ความเสี่ยงอัตราดอกเบี้ยที่มีนัยสำคัญ"
      },
      {
        "label": "Zero-coupon",
        "description": "ไม่มี coupon — duration เท่ากับอายุครบกำหนด ความไวต่อราคาสูงสุด"
      },
      {
        "label": "High yield",
        "description": "Coupon สูงกว่า yield สูงกว่า — สังเกต duration ที่ลดลงเทียบกับ investment grade อายุเดียวกัน"
      }
    ]
  },
  "finance/compound-interest": {
    "steps": [
      {
        "action": "เลื่อนจำนวนเงินต้น",
        "effect": "กราฟปรับ scale — สังเกตช่องว่างสัมบูรณ์ระหว่างดอกเบี้ยทบต้นและดอกเบี้ยเดี่ยว"
      },
      {
        "action": "เลื่อนอัตราดอกเบี้ยรายปี",
        "effect": "เส้นโค้งชันขึ้นหรือแบนลง การประมาณ Rule of 72 อัปเดตใต้กราฟ"
      },
      {
        "action": "เลื่อนระยะเวลาออกไปไกลขึ้น",
        "effect": "สังเกตว่าช่องว่างขยายแบบ non-linear — การทบต้นเร่งขึ้นในปีหลัง"
      },
      {
        "action": "สลับ chip ความถี่ในการทบต้น",
        "effect": "การทบต้นรายวันและแบบต่อเนื่องเพิ่มจำนวนน้อยแต่วัดได้เทียบกับรายปี"
      }
    ],
    "notice": [
      "Rule of 72: ปีในการเพิ่มเป็นสองเท่าประมาณ 72 หารด้วยเปอร์เซ็นต์อัตราดอกเบี้ยรายปี",
      "ความถี่ในการทบต้นสำคัญน้อยกว่าอัตราดอกเบี้ยและเวลา — มุ่งเน้นที่สองอย่างนั้นก่อน",
      "เส้นประคือดอกเบี้ยเดี่ยว เส้นทึบคือทบต้น ช่องว่างคือผลของการทบต้น"
    ],
    "presets": [
      {
        "label": "บัญชีออมทรัพย์ (4% / 30 ปี)",
        "description": "อัตรา high-yield savings หรือ CD ทั่วไปในระยะยาว"
      },
      {
        "label": "ตลาดหุ้นเฉลี่ย (7% / 20 ปี)",
        "description": "ผลตอบแทนจริงตลาดหุ้นระยะยาวโดยประมาณ"
      },
      {
        "label": "เชิงรุก (10% / 40 ปี)",
        "description": "ผลตอบแทนที่คาดหวังสูงกว่าตลอดขอบฟ้าการลงทุนเต็มอาชีพ"
      }
    ]
  },
  "finance/dca": {
    "steps": [
      {
        "action": "เลือก preset ชุดราคา",
        "effect": "กราฟสลับไปเส้นทางราคา 36 เดือนที่แตกต่างกัน — สังเกตว่า DCA และ lump sum ทำงานแตกต่างกันอย่างไร"
      },
      {
        "action": "เลื่อนจำนวนเงินลงทุนรายเดือน",
        "effect": "ทั้ง DCA และ lump sum ปรับตามสัดส่วน — ผลตอบแทนเหมือนเดิม ค่าสัมบูรณ์เปลี่ยน"
      },
      {
        "action": "สังเกตเส้น average cost basis",
        "effect": "DCA ทำให้ราคาเข้าราบเรียบขึ้น — สังเกตว่าต่างจากราคา period-0 ที่ lump sum ใช้อย่างไร"
      }
    ],
    "notice": [
      "DCA ทำให้ราคาเข้าราบเรียบโดยซื้อหุ้นมากขึ้นเมื่อราคาต่ำและน้อยลงเมื่อราคาสูง",
      "Lump sum มักชนะในตลาดที่ขึ้นสม่ำเสมอเพราะเงินทำงานนานกว่า",
      "DCA มักทำได้ดีกว่าในสถานการณ์ที่ผันผวนหรือฟื้นตัวหลังตกลง"
    ],
    "presets": [
      {
        "label": "Sideways ผันผวน",
        "description": "ราคาสั่นโดยไม่มีแนวโน้มชัดเจน — DCA ได้ประโยชน์มากที่สุดที่นี่"
      },
      {
        "label": "ขาขึ้น",
        "description": "แนวโน้มขึ้นสม่ำเสมอ — lump sum มักได้เปรียบ"
      },
      {
        "label": "ตกแล้วฟื้น",
        "description": "ตลาดลง 50% แล้วฟื้นตัว — ดูว่า DCA รับมือกับช่วงตกได้อย่างไร"
      }
    ]
  },
  "finance/efficient-frontier": {
    "steps": [
      {
        "action": "ปรับ expected return สำหรับ Asset A และ Asset B",
        "effect": "เส้นโค้ง frontier ยืดตามแกน return จุด minimum-variance เลื่อน"
      },
      {
        "action": "ปรับ volatility ของแต่ละ asset",
        "effect": "Volatility สูงขึ้นทำให้ frontier กระจายออกไปทางขวาตามแกนความเสี่ยง"
      },
      {
        "action": "เลื่อน correlation จาก +1 ลงไปที่ -1",
        "effect": "ดู frontier โค้งไปทางซ้าย — correlation ลบสร้างประโยชน์จากการกระจายความเสี่ยงมากที่สุด"
      },
      {
        "action": "เลื่อน allocation weight",
        "effect": "จุด portfolio ปัจจุบันของคุณเคลื่อนที่ตามเส้นโค้ง frontier"
      }
    ],
    "notice": [
      "Correlation ลบลดความเสี่ยง portfolio รวมมากที่สุด — frontier โค้งไปซ้ายมากที่สุด",
      "จุด minimum-variance คือปลายซ้ายสุดของเส้นโค้ง frontier",
      "นักลงทุนที่มีเหตุผลเลือก portfolio บนส่วนบนของ frontier — ความเสี่ยงเดิม ผลตอบแทนสูงกว่า"
    ],
    "presets": [
      {
        "label": "Diversified",
        "description": "Correlation ติดลบปานกลาง — ส่วนผสม stocks และ bonds ทั่วไป"
      },
      {
        "label": "Concentrated",
        "description": "Correlation สูง — ประโยชน์จากการกระจายความเสี่ยงจำกัด"
      },
      {
        "label": "Negative correlation",
        "description": "Correlation ติดลบแรง — การลดความเสี่ยงใกล้สูงสุดที่เป็นไปได้"
      }
    ]
  },
  "finance/monte-carlo": {
    "steps": [
      {
        "action": "เลื่อน annual return (mu)",
        "effect": "เส้นทางค่ากลางเลื่อนขึ้นหรือลง แถบ percentile ที่ 50 สูงขึ้นด้วย return สูงกว่า"
      },
      {
        "action": "เลื่อน volatility (sigma)",
        "effect": "กรวยกว้างขึ้นหรือแคบลง — volatility สูงขึ้นสร้างช่วงผลลัพธ์ที่กว้างขึ้น"
      },
      {
        "action": "ขยาย horizon ปีออกไป",
        "effect": "ความไม่แน่นอนทบต้น — ช่องว่างระหว่าง percentile ที่ 10 และ 90 ขยายออกชัดเจน"
      },
      {
        "action": "เปลี่ยนค่า seed",
        "effect": "สร้างชุดเส้นทางสุ่มใหม่ — สังเกตว่าแถบ percentile ยังคงเสถียร"
      }
    ],
    "notice": [
      "แถบ percentile แสดงช่วงผลลัพธ์: 80% ของเส้นทาง simulation อยู่ระหว่าง p10 และ p90",
      "Volatility ขยายกรวย — expected return เดิมให้ผลลัพธ์ที่แตกต่างมากเมื่อ sigma สูง",
      "Simulation เหล่านี้ใช้ parameter คงที่ ตลาดจริงมี volatility และ drift ที่เปลี่ยนแปลง"
    ],
    "presets": [
      {
        "label": "Conservative",
        "description": "ผลตอบแทนต่ำกว่า volatility ต่ำกว่า — กรวยผลลัพธ์แคบ"
      },
      {
        "label": "Balanced",
        "description": "ผลตอบแทนและ volatility ปานกลาง — portfolio ที่กระจายความเสี่ยงทั่วไป"
      },
      {
        "label": "Aggressive",
        "description": "Expected return สูงกว่าพร้อม volatility สูงกว่า — ช่วงผลลัพธ์กว้าง"
      },
      {
        "label": "Crash scenario",
        "description": "Expected return ติดลบกับ volatility สูง — ดู loss distribution"
      }
    ]
  },
  "finance/npv-irr": {
    "steps": [
      {
        "action": "คลิก cell cash flow ใด ๆ แล้วพิมพ์ค่าใหม่",
        "effect": "แต่ละ bar ใน waterfall อัปเดต NPV และ IRR คำนวณใหม่ทันที"
      },
      {
        "action": "เลื่อน discount rate",
        "effect": "เส้นโค้ง NPV เลื่อนซ้ายหรือขวา — สังเกตว่ามันตัดศูนย์ที่ใด (นั่นคือ IRR)"
      },
      {
        "action": "ตั้ง discount rate ให้เท่ากับ IRR ที่แสดง",
        "effect": "NPV ถึงศูนย์พอดี — ยืนยันความสัมพันธ์ระหว่างสองมาตรวัด"
      }
    ],
    "notice": [
      "NPV เป็นบวกหมายความว่าโครงการให้ผลตอบแทนมากกว่าอัตราที่ต้องการ — สร้างมูลค่า",
      "IRR คือ discount rate คุ้มทุน ถ้า IRR เกิน hurdle rate ของคุณ โครงการน่าพิจารณา",
      "IRR อาจไม่มีนิยามหรือทำให้เข้าใจผิดเมื่อ cash flow เปลี่ยนเครื่องหมายมากกว่าหนึ่งครั้ง"
    ],
    "presets": [
      {
        "label": "โครงการง่าย",
        "description": "การลงทุนต้นทุนมาตรฐานพร้อม cash flow บวกสม่ำเสมอ"
      },
      {
        "label": "Payback ยาว",
        "description": "การลงทุนที่ผลตอบแทนกลับมาช้า — การลด discount กระทบหนักกว่า"
      },
      {
        "label": "Front-loaded",
        "description": "Cash inflow ต้นงวดสูง — IRR จะสูง"
      }
    ]
  },
  "finance/option-payoff": {
    "steps": [
      {
        "action": "เลือก strategy จาก chip row",
        "effect": "รูปร่างเส้นโค้ง payoff เปลี่ยน — สังเกตว่า max loss หรือ max profit ถูกจำกัดหรือไม่"
      },
      {
        "action": "เลื่อน strike price",
        "effect": "จุด break-even และส่วนหักของเส้นโค้ง payoff เลื่อนตามแกนราคา"
      },
      {
        "action": "เลื่อน premium",
        "effect": "Premium สูงขึ้นทำให้ break-even สูงขึ้น — ต้องการการเคลื่อนไหวใหญ่กว่าเพื่อกำไร"
      },
      {
        "action": "วางเมาส์เหนือเส้นโค้ง payoff",
        "effect": "ดู P&L ที่แน่นอนที่แต่ละราคาหุ้นเมื่อหมดอายุ"
      }
    ],
    "notice": [
      "Long option (call หรือ put) มี loss จำกัด — สูงสุดที่คุณสูญได้คือ premium ที่จ่าย",
      "Short option มีกำไรจำกัด (premium ที่รับ) แต่อาจมี loss มาก",
      "Break-even สำหรับ long call: strike + premium สำหรับ long put: strike ลบ premium"
    ],
    "presets": [
      {
        "label": "Long Call",
        "description": "สิทธิ์ซื้อ — กำไรถ้าหุ้นขึ้นเกิน break-even"
      },
      {
        "label": "Long Put",
        "description": "สิทธิ์ขาย — กำไรถ้าหุ้นลงต่ำกว่า break-even"
      },
      {
        "label": "Covered Call",
        "description": "ถือหุ้น ขาย call — สร้างรายได้ จำกัด upside"
      },
      {
        "label": "Protective Put",
        "description": "ถือหุ้น ซื้อ put — กำหนด floor ของ downside ด้วยต้นทุน"
      }
    ]
  },
  "finance/risk-return": {
    "steps": [
      {
        "action": "ลาก dot ของ asset บนกราฟ",
        "effect": "ตำแหน่ง risk-return อัปเดต Sharpe ratio ในตารางคำนวณใหม่"
      },
      {
        "action": "เลื่อน risk-free rate",
        "effect": "Sharpe ratio ทั้งหมดเลื่อน — Capital Market Line หมุนรอบจุดตัดแกน y"
      },
      {
        "action": "สังเกต Capital Market Line",
        "effect": "Asset เหนือเส้นมี risk-adjusted return ดีกว่า asset เดี่ยวที่ดีที่สุด"
      }
    ],
    "notice": [
      "Sharpe ratio สูงขึ้นหมายถึงผลตอบแทนต่อหน่วยความเสี่ยงมากกว่าเหนือ risk-free rate",
      "Capital Market Line แสดงผลตอบแทนที่ดีที่สุดที่ทำได้สำหรับแต่ละระดับความเสี่ยง",
      "Asset ใต้ CML ไม่มีประสิทธิภาพ — การผสม risk-free asset กับ tangency portfolio ทำได้ดีกว่า"
    ],
    "presets": [
      {
        "label": "หุ้น + พันธบัตร",
        "description": "ส่วนผสม two-asset แบบ classic กับ risk-free rate ปานกลาง"
      },
      {
        "label": "หุ้นทั้งหมด",
        "description": "Multiple equity-like assets ข้าม risk spectrum"
      },
      {
        "label": "Conservative",
        "description": "Asset ความเสี่ยงต่ำรวมถึง cash และ short bond"
      }
    ]
  },
  "geometry/linear-transform": {
    "steps": [
      {
        "action": "ลากลูกศร i-hat (สีแดง) ไปตำแหน่งใหม่",
        "effect": "Grid ทั้งหมด shear และคอลัมน์แรกของเมทริกซ์อัปเดต"
      },
      {
        "action": "ลากลูกศร j-hat (สีน้ำเงิน) ไปตำแหน่งใหม่",
        "effect": "Grid shear ตามแกนอื่นและคอลัมน์ที่สองอัปเดต"
      },
      {
        "action": "ดูพื้นที่ parallelogram และแผงดีเทอร์มิแนนต์",
        "effect": "ค่า det แสดงว่าพื้นที่ scale เท่าไหร่ — ติดลบหมายถึง orientation พลิก"
      },
      {
        "action": "สังเกต marker จุดตัวอย่าง v = (1, 1)",
        "effect": "ตำแหน่งที่ transform แล้ว v' คำนวณจากเมทริกซ์แบบ real time"
      }
    ],
    "notice": [
      "เมื่อ i-hat และ j-hat ทับกัน det = 0 — ระนาบยุบเป็นเส้น",
      "การหมุนรักษาเวกเตอร์ทั้งสองให้มีความยาว unit และ det = 1"
    ],
    "presets": [
      {
        "label": "Identity",
        "description": "ไม่มีการ transform"
      },
      {
        "label": "Rotation 90°",
        "description": "หมุนบริสุทธิ์ det = 1 พื้นที่ไม่เปลี่ยน"
      },
      {
        "label": "Shear",
        "description": "พื้นที่ไม่เปลี่ยน แต่รูปร่างบิดเบี้ยว"
      },
      {
        "label": "Reflection",
        "description": "พลิกแนวนอน det = -1"
      }
    ]
  },
  "graph/astar": {
    "steps": [
      {
        "action": "คลิก cell ว่างเพื่อสลับกำแพงเปิดหรือปิด",
        "effect": "Grid อัปเดต — กำแพงบล็อกการหาเส้นทาง"
      },
      {
        "action": "ลาก marker เริ่มต้นหรือสิ้นสุดไปยัง cell ใหม่",
        "effect": "Algorithm reset และรันใหม่จากตำแหน่งใหม่"
      },
      {
        "action": "คลิก play",
        "effect": "A* ขยาย cell ตามลำดับ f = g + h — ดู open set แคบลงสู่เป้าหมาย"
      },
      {
        "action": "สลับ heuristic เป็น Zero",
        "effect": "Heuristic ศูนย์ = Dijkstra — สำรวจ cell มากกว่ามากก่อนหาเส้นทาง"
      },
      {
        "action": "วางเมาส์เหนือ cell ที่สำรวจแล้ว",
        "effect": "ดูค่าต้นทุน g, h และ f ของแต่ละ cell"
      }
    ],
    "notice": [
      "Manhattan heuristic ทำงานได้ดีที่สุดบน grid ที่มีการเคลื่อนที่ 4 ทิศทาง",
      "Zero heuristic เปลี่ยน A* เป็น Dijkstra — optimal แต่สำรวจ cell มากกว่ามาก"
    ],
    "presets": [
      {
        "label": "ว่างเปล่า",
        "description": "Grid เปิด — heuristic มุ่งหน้าสู่เป้าหมายโดยตรง"
      },
      {
        "label": "มีสิ่งกีดขวาง",
        "description": "กำแพงรูปตัว L — A* หาทางอ้อมอย่างมีประสิทธิภาพ"
      },
      {
        "label": "โหมด Dijkstra",
        "description": "Zero heuristic บน grid เปิด — เปรียบเทียบจำนวน cell กับ Manhattan"
      }
    ]
  },
  "graph/bfs-dfs": {
    "steps": [
      {
        "action": "คลิก node เพื่อตั้งเป็น start",
        "effect": "ทั้ง BFS และ DFS reset โดยใช้ node นั้นเป็น frontier"
      },
      {
        "action": "คลิก step forward",
        "effect": "ทั้งสอง algorithm เดินหน้าหนึ่งครั้ง — ดู queue และ stack อัปเดตแยกกัน"
      },
      {
        "action": "วางเมาส์เหนือ node ที่เยี่ยมชมแล้ว",
        "effect": "Tooltip แสดงลำดับการค้นพบ — เปรียบเทียบหมายเลข BFS กับ DFS"
      },
      {
        "action": "สลับไปยัง preset Grid",
        "effect": "BFS ขยายออกเหมือนระลอกคลื่น DFS เจาะ corridor เดียวก่อน"
      }
    ],
    "notice": [
      "BFS หาเส้นทางสั้นที่สุดใน graph ที่ไม่มีน้ำหนัก DFS ไม่รับประกันสิ่งนี้",
      "ความแตกต่างเชิง algorithm เดียวคือ queue (BFS) กับ stack (DFS)"
    ],
    "presets": [
      {
        "label": "Tree",
        "description": "Binary tree 7 node แบบ classic — ความแตกต่าง layer-by-layer ชัดเจน"
      },
      {
        "label": "Grid",
        "description": "Grid 3x3 — pattern ระลอกคลื่น BFS มองเห็นได้ชัดที่สุด"
      },
      {
        "label": "Cycle",
        "description": "Random graph ที่มี back-edge — ดูว่าแต่ละตัวรับมือ cycle อย่างไร"
      }
    ]
  },
  "matrix/basis-change": {
    "steps": [
      {
        "action": "ลาก basis vector e1 หรือ e2 บนระนาบ",
        "effect": "Coordinate grid ใหม่วาดใหม่และพิกัดของ v ใน basis ใหม่อัปเดต"
      },
      {
        "action": "พิมพ์ค่าใหม่สำหรับเวกเตอร์ v",
        "effect": "เวกเตอร์เคลื่อนที่ใน standard space พิกัด basis ใหม่คำนวณใหม่"
      },
      {
        "action": "สลับ \"show both grids\" เพื่อเปรียบเทียบ standard กับ new-basis แบบ side by side",
        "effect": "ทั้งสอง grid ปรากฏพร้อมกัน แสดง v เดิมจากสองมุมมอง"
      },
      {
        "action": "ลองทำให้ e1 และ e2 ขนานกัน",
        "effect": "Basis กลายเป็น singular — พิกัดใน basis ใหม่ไม่ถูกกำหนด"
      }
    ],
    "notice": [
      "ลูกศรเวกเตอร์ใน standard space ไม่เคยเคลื่อนที่ — เฉพาะ label พิกัดเท่านั้นที่เปลี่ยน",
      "เมื่อ basis ใหม่ตั้งฉาก แกน coordinate จะดูเหมือนการหมุนของ standard grid"
    ],
    "presets": [
      {
        "label": "Standard basis",
        "description": "Basis ใหม่เหมือน standard — พิกัดไม่เปลี่ยน"
      },
      {
        "label": "หมุน 45°",
        "description": "Diagonal basis ที่ scale เท่ากัน"
      },
      {
        "label": "Stretched",
        "description": "Scale ต่างกันบนแต่ละแกน"
      }
    ]
  },
  "matrix/determinant": {
    "steps": [
      {
        "action": "พิมพ์ค่าใหม่ใน cell เมทริกซ์ 2×2",
        "effect": "Parallelogram บนระนาบปรับขนาดและค่าดีเทอร์มิแนนต์อัปเดต"
      },
      {
        "action": "ดูสีเติม parallelogram",
        "effect": "สีน้ำเงินหมาย det เป็นบวก สีแดงหมาย orientation พลิก สีเทาหมาย collapsed เป็นศูนย์"
      },
      {
        "action": "คลิก preset chip เพื่อโหลด configuration ที่มีชื่อ",
        "effect": "เมทริกซ์และ visualization เปลี่ยนไปตัวอย่างนั้นทันที"
      }
    ],
    "notice": [
      "สังเกตว่าเมื่อ det = 0 เวกเตอร์คอลัมน์ทั้งสองชี้ทิศทางเดียวกัน — parallelogram แบนเป็นเส้น",
      "พื้นที่ของ parallelogram เท่ากับ |det| ไม่ว่าเครื่องหมายจะเป็นอะไร"
    ],
    "presets": [
      {
        "label": "Identity",
        "description": "det = 1 รักษา unit square"
      },
      {
        "label": "Shear",
        "description": "det = 1 พื้นที่ไม่เปลี่ยนแต่รูปร่างบิดเบี้ยว"
      },
      {
        "label": "Singular",
        "description": "det = 0 ยุบเป็นเส้น"
      },
      {
        "label": "Reflection",
        "description": "det = -1 orientation พลิก"
      }
    ]
  }
};
