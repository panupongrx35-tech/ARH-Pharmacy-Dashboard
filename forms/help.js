/* วิธีใช้เว็บ: คู่มือการใช้งานสำหรับเจ้าหน้าที่ (#docs/hp และ #docs/hp/<หัวข้อ>)
   เพิ่มหัวข้อ: เติมหนึ่งก้อนใน T แล้วเปลี่ยน VER ใน sw.js
     id   = ที่อยู่หน้าที่อธิบาย เปลี่ยน / เป็น - (เช่น docs/tp → docs-tp) ปุ่ม ? บนแถบหัวจะพามาหัวข้อนี้เองเมื่อกดจากหน้านั้น
     go   = ที่อยู่หน้า ใช้กับปุ่ม "เปิดหน้านี้" และ "ชี้ให้ดู"
     st   = ขั้นตอน [ข้อความ, ตัวเลือก CSS ของปุ่มหรือช่องจริง, ที่อยู่หน้าอื่น (ถ้าไม่ใช่ go)]
     tip  = ข้อควรรู้ · qa = [อาการ, วิธีแก้] · warn = คำเตือน (calc, rx = คำเตือนมาตรฐานของเครื่องคำนวณและหน้าปรับยา) · lg = 1 เมื่อต้องเข้าสู่ระบบ
   เขียนเฉพาะสิ่งที่ใช้ได้จริงบนเว็บแล้ว และอย่าใส่ขนาดยา สูตร หรือ BUD ในไฟล์นี้ ให้ชี้ไปหน้าที่เป็นต้นฉบับแทน */
(() => {
const G = [["s", "เริ่มต้นใช้งาน"], ["w", "งานบันทึกและใบเบิก"], ["c", "เครื่องคำนวณ"], ["k", "Clinical: ปรับยา"], ["r", "ค้นข้อมูลยาและเอกสาร"], ["x", "แก้ปัญหา"]];
const T = [
 { id: "start", g: "s", ic: "grid", t: "รู้จักหน้าเว็บ", d: "เมนู ค้นหา ปักหมุด ธีม และติดตั้งเป็นแอป", go: "links", st: [
   ["เลือกหมวดจากแถบเมนู คอมอยู่ด้านบน มือถืออยู่ด้านล่าง แต่ละหมวดมีสีของตัวเอง หมวดที่มีหลายหน้าจะมีแถวปุ่มย่อยใต้เมนู", "#gnav"],
   ["พิมพ์ค้นหาลิงก์งาน หรือชื่อยาฉีด ถ้าตรงกับยาฉีด ระบบเปิดหน้าเจือจางยาฉีดให้", "#q"],
   ["กดชื่อหมวดลิงก์เพื่อกางดู เครื่องจำหมวดที่เปิดไว้", "#cats"],
   ["กางหมวดแล้วกดดาวข้างลิงก์ที่ใช้บ่อย ลิงก์จะขึ้นไปอยู่บนสุด", "#cats"],
   ["เปลี่ยนธีมสว่างหรือมืด ส่วนปุ่มข้างกันใช้หยุดภาพเคลื่อนไหว", "#thm"],
   ["กดปุ่ม ? บนแถบหัวจากหน้าไหนก็ได้ จะเปิดวิธีใช้ของหน้านั้น", "#hlp"]],
   tip: ["ติดตั้งบน Android: เปิดด้วย Chrome กดเมนู ⋮ แล้วเลือกติดตั้งแอป หรือเพิ่มลงในหน้าจอหลัก", "ติดตั้งบน iPhone: เปิดด้วย Safari กดปุ่มแชร์ แล้วเลือกเพิ่มไปยังหน้าจอโฮม", "ลิงก์ระบบภายใน (http) เป็นปุ่มคัดลอก ให้วางในเบราว์เซอร์เอง"] },
 { id: "cards", g: "s", ic: "sheet", t: "การ์ดภาพรวมในหน้าหลัก", d: "ยอดผลิต อุณหภูมิ อายุยา และยอดผู้ป่วยเคมีบำบัด", go: "links", st: [
   ["อ่านภาพรวมของวันจากการ์ด บนมือถือให้ปัดไปทางซ้าย", "#ov"],
   ["การ์ด “ผู้ป่วยเคมีบำบัด” แสดงจำนวนรายตามสถานะ สิทธิ์ และการเบิกยา บนมือถือกดสลับได้ทีละกลุ่ม (ต้องเข้าสู่ระบบ)", "#ov [data-c=p]"],
   ["อยากดูหน้าตากราฟก่อนมีข้อมูลจริง กด “ดูตัวอย่างกราฟ” กดอีกครั้งเพื่อกลับ", "#demo"]],
   tip: ["ยอดผู้ป่วยเคมีบำบัดมาจาก ARH Chemo Dose ที่เปิดในเบราว์เซอร์เดียวกัน มีเฉพาะยอดรวม ไม่มีชื่อหรือ HN", "“ไม่ระบุ” คือช่องว่างในชีต ไม่ได้แปลว่ากำลังรับยา"],
   qa: [["การ์ดเขียนว่ายังไม่มียอดในเครื่องนี้ หรือยอดเก่ากว่า 1 วัน", "เปิด ARH Chemo Dose และเข้าสู่ระบบในเบราว์เซอร์เดียวกัน แล้วกลับมาหน้านี้"]] },
 { id: "login", g: "s", ic: "user", t: "เข้าสู่ระบบและบัญชีผู้ใช้", d: "หน้าไหนต้องเข้าสู่ระบบ เปลี่ยนรหัส และออกจากระบบ", go: "links", st: [
   ["กดปุ่มเข้าสู่ระบบที่หน้าหลัก ใส่ชื่อผู้ใช้กับรหัสผ่านที่ผู้ดูแลระบบออกให้", "#syb"],
   ["ติ๊ก “จำการเข้าสู่ระบบในเครื่องนี้” เฉพาะเครื่องส่วนตัวที่ตั้งรหัสล็อกไว้ ถ้าไม่ติ๊ก ระบบออกเองเมื่อไม่ใช้งาน 15 นาที"],
   ["เข้าสู่ระบบแล้ว ปุ่มเดิมจะแสดงชื่อและสถานะการส่งข้อมูล กดเพื่อเปลี่ยนรหัสผ่านหรือออกจากระบบ", "#syb"]],
   tb: [["หน้า", "เข้าสู่ระบบ"], ["บันทึกการผลิตยา, บันทึกอุณหภูมิ", "ต้องเข้า"], ["ใบเบิกยาเคมี น้ำเกลือ หน่วยจ่ายกลาง", "ไม่เข้าก็ทำได้ แต่ใบจะอยู่ในเครื่องนั้นเครื่องเดียว"], ["เครื่องคำนวณ Clinical บัญชียา สูตรตำรับ SOP ลิงก์งาน", "ไม่ต้อง"]],
   tip: ["ผู้ดูแลระบบเพิ่มผู้ใช้ เปลี่ยนสิทธิ์ และปิดบัญชีได้จากปุ่มชื่อเดียวกัน", "ผู้ใช้ลบได้เฉพาะ Lot หรือใบเบิกที่ตัวเองสร้าง ผู้ดูแลระบบลบได้ทั้งหมด"] },
 { id: "chat", g: "s", ic: "chat", t: "ถามน้องพร้อม", d: "ค้นข้อมูลในระบบ ลงอุณหภูมิ และสรุปส่งเวรด้วยการพิมพ์", go: "links", st: [
   ["กดรูปน้องพร้อมที่มุมขวาล่าง แล้วพิมพ์ชื่อยาหรือเรื่องที่อยากค้น", "#pmb"],
   ["พิมพ์ “ทำอะไรได้บ้าง” เพื่อดูรายการคำสั่งทั้งหมด"],
   ["ลงอุณหภูมิ: พิมพ์ เช่น ตู้เย็น 4.5 ห้องยา 25 ตรวจค่าที่ทวน แล้วกดยืนยัน (ต้องเข้าสู่ระบบ)"],
   ["พิมพ์ “สรุปส่งเวร” แก้ข้อความ แล้วกดคัดลอก (ต้องเข้าสู่ระบบ)"]],
   warn: "น้องพร้อมตอบจากข้อมูลที่มีในเว็บเท่านั้น และไม่คำนวณขนาดยาในแชท ให้เภสัชกรตรวจซ้ำก่อนใช้กับผู้ป่วย อย่าพิมพ์ชื่อหรือ HN ผู้ป่วย" },

 { id: "docs-pl", g: "w", ic: "pill", t: "บันทึกการผลิตยา", d: "ลง Lot พิมพ์บันทึกประจำเดือน และดูอายุยา", go: "docs/pl", lg: 1, st: [
   ["เลือกรายการยา วันที่เตรียม และใส่จำนวน", "#plp"],
   ["ตรวจ Lot No. และวันหมดอายุที่ระบบใส่ให้ เทียบกับฉลากและคู่มือสูตรตำรับ แก้ทับได้", "#pll"],
   ["ใส่ผู้เตรียมและผู้รับ แล้วกด “+ บันทึก”", "#pladd"],
   ["เลือกเดือน แล้วกด “พิมพ์บันทึกเดือนนี้” หรือพิมพ์แบบฟอร์มเปล่าไว้ติดสติกเกอร์", "#plpr"],
   ["ลบรายการที่ลงผิด: กด × ท้ายแถว แล้วกด “ยืนยัน?” ภายใน 3 วินาที", "#plb"],
   ["มีรายงานเก่าจากโปรแกรม Prepack: กด “นำเข้าบันทึกเดิม” เลือกไฟล์ ตรวจรายการ แล้วกดนำเข้า", "#plimp"]],
   tb: [["สีของ Lot", "ความหมาย"], ["แดง", "เร่งด่วน ใกล้หมดอายุที่สุด"], ["ส้ม", "เฝ้าระวัง"], ["เหลือง", "ติดตาม"], ["เขียว", "เหลืออีกนาน"], ["ลายทาง “ต้องตรวจ”", "วันที่ขาด ผิด หรือฉลากให้อายุยาวกว่าที่ตั้งไว้ ให้ตรวจก่อนใช้"]],
   tip: ["วันหมดอายุคำนวณจากอายุยาที่ตั้งไว้ในหัวข้อ “ตั้งค่า” ท้ายหน้า จำนวนวันของแต่ละสีดูได้ที่ “เกณฑ์สีของทุกกลุ่ม” ในกราฟ"],
   qa: [["กดบันทึกแล้วขึ้นว่า Lot ใช้ไปแล้ว", "ระบบยังไม่บันทึก ใช้เลขถัดไปที่ระบบบอก"], ["ขึ้นป้าย “เลขซ้ำ”", "มีสองเครื่องลงเลขเดียวกันตอนออฟไลน์ เทียบกับฉลากจริงแล้วลบรายการที่ผิด"]],
   warn: "สูตรและ BUD ให้ยึดคู่มือสูตรตำรับของโรงพยาบาล ถ้าระบบให้วันหมดอายุไม่ตรงกับคู่มือ ให้แจ้งเภสัชกรก่อนจ่ายยา" },
 { id: "docs-tp", g: "w", ic: "temp", t: "บันทึกอุณหภูมิ", d: "ลงค่าเช้า บ่าย และพิมพ์แบบบันทึกประจำเดือน", go: "docs/tp", lg: 1, st: [
   ["ตรวจวันที่ และใส่ชื่อผู้บันทึก", "#tpby"],
   ["พิมพ์ค่าของตู้เย็นและห้องยา รอบเช้าและบ่าย ระบบเก็บให้ทันที ไม่มีปุ่มบันทึก กด Enter เพื่อไปช่องถัดไป", "#tpq .tpqg"],
   ["แก้ค่าย้อนหลังในตารางของเดือนนั้น สลับตู้เย็นกับห้องยาที่แถบนี้", "#tploc"],
   ["ดูว่าเดือนนี้ลงแล้วกี่ค่า และขาดกี่ค่า", "#tpcnt"],
   ["เลือกเดือน แล้วกด “พิมพ์ A4 (แนวนอน)”", "#tpp"]],
   tip: ["ลงเฉพาะวันทำการ เสาร์ อาทิตย์ และวันหยุดราชการไม่นับว่าขาด ถ้าลงค่าในวันหยุด ระบบยังเก็บและเตือนเมื่ออยู่นอกช่วง", "ติ๊ก “แสดงวันหยุดในตาราง” เมื่อต้องการดูหรือแก้ค่าของวันหยุด", "ค่านอกช่วงเป็นสีแดง และมีแถบเตือนด้านบนของเว็บตลอดเดือนนั้น", "ช่วงอุณหภูมิและชื่อจุดวัดใช้ร่วมกันทุกเครื่อง แก้แล้วเครื่องอื่นเปลี่ยนตาม"],
   warn: "ค่านอกช่วงต้องทำตามข้อปฏิบัติท้ายแบบฟอร์ม และแจ้งเภสัชกรผู้รับผิดชอบ การลงค่าในเว็บไม่ใช่การแจ้งเหตุ" },
 { id: "req", g: "w", ic: "req", t: "ใบเบิกยาเคมีและน้ำเกลือ", d: "กรอก พิมพ์ A4 หรือสติกเกอร์ และเปิดใบเก่า", go: "req", st: [
   ["เลือกใบเบิกยาเคมี หรือใบเบิกน้ำเกลือ", "#rseg"],
   ["เลือกวันที่เบิก เปลี่ยนเป็นวันที่ยังไม่มีใบ ระบบเริ่มใบใหม่ให้", "#rdate"],
   ["กรอกคงเหลือและจำนวนขอเบิก ระบบเก็บให้ทันที ใบน้ำเกลือกด “เติมขอเบิก = Max − คงเหลือ” ได้", "#rt"],
   ["ตรวจชื่อผู้ลงนาม แล้วกด “พิมพ์ A4”", "#rpa4"],
   ["พิมพ์สติกเกอร์: เลือกขนาดให้ตรงกับม้วนในเครื่องพิมพ์ก่อน", "#rlab"],
   ["เปิดใบเก่าได้จากรายการประวัติใต้ตาราง", "#rhls"],
   ["มีใบเบิกเดิมเป็นไฟล์ .xlsx หรือ .docx: เลือกไฟล์ ตรวจวันที่ แล้วกดนำเข้า", "#rold"]],
   tip: ["ใบของวันเดียวกันทำได้หลายใบ กด “+ ใบใหม่”", "ราคายาเก็บในเครื่องนั้นเครื่องเดียว ไม่ถูกส่งขึ้นระบบกลาง"],
   qa: [["เลือกวันที่ผิด แต่กรอกไปแล้ว", "เปลี่ยนวันที่ให้ถูก แล้วกด “ย้ายใบนั้นมาวันที่นี้”"], ["เครื่องอื่นไม่เห็นใบเบิก", "ดูข้อความใต้วันที่เบิก ถ้าเขียนว่าเก็บในเครื่องนี้ ให้เข้าสู่ระบบก่อน"]] },
 { id: "docs-cs", g: "w", ic: "req", t: "ใบเบิกหน่วยจ่ายกลาง", d: "ส่ง เบิก และจ่ายเครื่องมือ", go: "docs/cs", st: [
   ["เลือกวันที่ ตรวจชื่อแผนก และใส่ชื่อผู้ส่งกับผู้รับ", "#csd"],
   ["กรอก Max คงเหลือ และจำนวนที่ส่ง ช่อง “เบิก” คำนวณจาก Max − คงเหลือ พิมพ์ทับได้", "#csb"],
   ["กด “พิมพ์ A4”", "#csp"],
   ["เปิดใบเก่าจากรายการประวัติด้านล่าง", "#cshls"]],
   tip: ["“ล้างตัวเลข” คือเริ่มใบใหม่ ใบที่กรอกไว้ยังอยู่ในประวัติ"] },
 { id: "docs-sp", g: "w", ic: "doc", t: "ขออนุมัติใช้ยากรณีพิเศษ", d: "พิมพ์บันทึกข้อความถึงผู้อำนวยการ", go: "docs/sp", st: [
   ["กรอกเลขที่ วันที่ ข้อมูลผู้ป่วย และโรค", "#spf"],
   ["พิมพ์ชื่อยาเพื่อค้นจากบัญชียา ถ้ายามีในบัญชีแล้ว ระบบจะบอกให้ตรวจเงื่อนไขก่อน", "#spdrug"],
   ["กด “พิมพ์ A4” แล้วให้แพทย์และผู้เกี่ยวข้องลงนามในกระดาษ", "#spp"],
   ["พิมพ์เสร็จ กด “ล้างข้อมูลผู้ป่วย” สองครั้ง", "#spclr"]],
   warn: "ข้อมูลผู้ป่วยค้างอยู่ในเครื่องจนกว่าจะล้าง เครื่องที่ใช้ร่วมกันต้องล้างทุกครั้ง" },

 { id: "arv", g: "c", ic: "pill", t: "ARV น้ำสำหรับทารก", d: "ขนาดยาต่อครั้งและจำนวนขวดถึงวันนัด", go: "arv", st: [
   ["ใส่น้ำหนักทารกเป็นกิโลกรัม", "#w"],
   ["เลือกกลุ่มผู้ป่วยให้ตรงกับคำสั่งแพทย์", "#g"],
   ["ตรวจขนาดบรรจุต่อขวด และจำนวนสัปดาห์ที่นัด", "#bt"],
   ["อ่านขนาดยาและจำนวนขวด ภาพ syringe แสดงปริมาตรที่ขีดใกล้ที่สุด ให้ยึดตัวเลขที่คำนวณได้", "#ares"]], calc: 1,
   tip: ["เครื่องจำค่าที่กรอกครั้งก่อน เปลี่ยนน้ำหนักทุกครั้งที่เริ่มรายใหม่"] },
 { id: "dilute", g: "c", ic: "syringe", t: "เจือจางยาฉีดสำหรับเด็ก", d: "สารน้ำที่ใช้ได้ ความเข้มข้น และข้อควรระวัง", go: "dilute", st: [
   ["พิมพ์ชื่อยา หรือชื่อสารน้ำ เช่น D5W", "#dq"],
   ["กดชื่อยาเพื่อดูรายละเอียดและแหล่งอ้างอิง", "#dl"],
   ["กดดาวเพื่อปักหมุดยาที่เตรียมบ่อย", "#dl .star"]], calc: 1 },
 { id: "peds", g: "c", ic: "baby", t: "ขนาดยาเด็กตามน้ำหนัก", d: "mg และ mL ต่อครั้ง ทั้งยาทั่วไปและยาปฏิชีวนะ", go: "peds", st: [
   ["ใส่น้ำหนัก ตารางคำนวณใหม่ทั้งหมด ถ้าช่องน้ำหนักว่าง ระบบซ่อนขนาดยาที่คิดตามน้ำหนัก", "#pw"],
   ["ถ้าจะใช้ IBW ให้ใส่อายุ เลือกหน่วยเดือนหรือปี แล้วกด “ใช้ค่านี้”", "#pa"],
   ["เลือกยาทั่วไป หรือยาปฏิชีวนะ / ยาต้านไวรัส", "#pseg"],
   ["ค้นหาชื่อยา แล้วตรวจความแรงของยาที่มีจริงก่อนอ่านปริมาตร", "#pq"],
   ["กดรูปเข็มในช่อง mL เพื่อดูภาพ syringe และช้อนตามปริมาตรที่คำนวณได้", "#pt .pvb"]], calc: 1,
   tip: ["ภาพ syringe ปัดไปขีดที่ใกล้ที่สุด ให้ยึดตัวเลข mL ในตาราง", "เครื่องมือนี้ไม่ตัดขนาดยาที่ค่าสูงสุดให้ทุกตัว ตัวเลขสีชมพูคือเกินขนาดสูงสุด ต้องอ่านช่องหมายเหตุ (MAX)"] },
 { id: "saline", g: "c", ic: "drop", t: "คำนวณน้ำเกลือ", d: "ผสมสารน้ำตั้งต้นกับ Glucose ให้ได้ความเข้มข้นที่สั่ง", go: "saline", st: [
   ["ใส่ %Dextrose ที่ต้องการ", "#sd"],
   ["เลือก %NaCl ใส่ปริมาตรสุทธิ และความเข้มข้นของ Glucose ที่ใช้เติม", "#sn"],
   ["อ่านปริมาตรที่ต้องใช้ แถวที่มี ★ คือสารน้ำตั้งต้นที่มี NaCl ตรงกับที่เลือก กดแต่ละแถวเพื่อเปลี่ยนภาพถุงด้านบน", "#sres"],
   ["ตรวจค่า “ได้ NaCl” และ Osmolarity ทุกครั้ง ค่าที่ควรให้ทาง central line จะขึ้นสีและมีข้อความบอก", "#sres"]], calc: 1 },

 { id: "rx-rn", g: "k", ic: "pill", t: "Renal dosing", d: "ชื่อยา + eGFR = ขนาดที่ต้องปรับ", go: "rx/rn", st: [
   ["พิมพ์ชื่อยาแล้วกดเลือก หรือเปิดรายชื่อยาแล้วกดชื่อ เลือกได้หลายตัว", "#rxq"],
   ["กรอก eGFR", "#rxeg"],
   ["ผู้ป่วยฟอกไต ให้เลือก HD หรือ PD ก่อนอ่านผล", "#rxm [data-seg=dl]"],
   ["อ่านขนาดตัวใหญ่ในการ์ดของยา สีแดงคือห้ามใช้ กดแหล่งอ้างอิงหรือทุกช่วงไตเมื่ออยากดูรายละเอียด", "#rxm [data-r]"],
   ["ยาเสี่ยงสูง เช่น vancomycin และยาเคมีบำบัด ต้องกดคำนวณ CrCl ก่อน", "#rxm [data-cg]"]], rx: 1,
   qa: [["ขึ้นว่า “อยู่ระหว่าง 2 ช่วง ให้เภสัชกรเลือก”", "ค่าไตตกระหว่างสองแถวในฉลาก ระบบไม่เลือกให้ เภสัชกรต้องตัดสิน"], ["ขึ้นว่า “เทียบด้วย eGFR แทน CrCl”", "ฉลากของยานั้นใช้ CrCl ระบบใช้ eGFR เป็นค่าประมาณ ถ้าผู้ป่วยตัวเล็ก ตัวใหญ่มาก หรือค่าใกล้ขอบช่วง ให้คำนวณ CrCl จริง"]] },
 { id: "rx-wf", g: "k", ic: "pill", t: "Warfarin calculator", d: "ปรับขนาดตาม INR พร้อมภาพเม็ดยารายวัน", go: "rx/wf", st: [
   ["เลือกก่อนว่ามีเลือดออกหรือไม่", "#rxm [data-seg=bleed]"],
   ["เลือกเป้าหมาย INR ของผู้ป่วย", "#rxm [data-seg=tg]"],
   ["กดเลือกเม็ดยาที่มี และเลือกว่าแบ่งได้ถึง ½ หรือ ¼ เม็ด", "#rxm .rxst3"],
   ["กรอก INR และขนาดเดิม แล้วเลือกว่าเป็นขนาดต่อสัปดาห์หรือต่อวัน", "#rxwk"],
   ["อ่านคำแนะนำและขนาดใหม่", "#rxm [data-r]"],
   ["ดูภาพเม็ดยารายวัน กดเปลี่ยนแบบได้ถึง 3 แบบ", "#rxm [data-p]"],
   ["ค้นยาและอาหารที่มีผลต่อ INR", "#rxm [data-wi]"]], rx: 1,
   tip: ["ตารางกินยาเป็นการจัดเม็ดยาด้วยการคำนวณ ไม่ได้มาจากแนวทาง ให้แพทย์หรือเภสัชกรเลือก"],
   qa: [["ค้นยาที่มีผลต่อ INR แล้วไม่พบ", "ไม่ได้แปลว่าไม่มีผลต่อ warfarin ต้องตรวจสอบกับเอกสารอ้างอิงล่าสุด"]] },
 { id: "rx-pg", g: "k", ic: "baby", t: "Pregnancy & Lactation", d: "ใช้ยานี้ตอนตั้งครรภ์หรือให้นมได้ไหม", go: "rx/pg", st: [
   ["พิมพ์ชื่อยา หรือกดชื่อในตาราง", "#rxm .rxq"],
   ["อ่านระดับของการตั้งครรภ์และการให้นมแยกกัน แล้วเปิดดูแหล่งอ้างอิง", "#rxm [data-r]"],
   ["ดูภาพรวมของยาทุกตัวในตาราง", "#rxm .rxov"]], rx: 1,
   tip: ["ป้าย “ร่าง รอเภสัชกรตรวจ” แปลว่าระดับนั้นยังไม่ผ่านการตรวจ ห้ามใช้ตัดสินใจลำพัง"] },
 { id: "rx-al", g: "k", ic: "alert", t: "Drug & Cross allergy", d: "ตารางคู่ยา penicillin, cephalosporin, NSAIDs และยากันชัก", go: "rx/al", st: [
   ["เลือกกลุ่มยา", "#rxm [data-seg=g]"],
   ["แถวซ้ายคือยาที่เคยแพ้ แถวบนคือยาที่จะใช้ กดช่องเพื่อดูคู่ยา หรือกดชื่อยาซ้ายเพื่อดูยาทุกตัว", "#rxm [data-t]"],
   ["อ่านผลของคู่ยา เหตุผล และแหล่งอ้างอิง", "#rxm [data-p]"],
   ["เลือกประวัติแพ้ เพื่อดูว่าใช้ยากลุ่มไหนได้", "#rxm [data-h]"]], rx: 1,
   tip: ["เคยผื่นแพ้ยารุนแรง (SJS/TEN, DRESS) ให้อ่านกล่องแดงใต้ตารางก่อน อย่าใช้ตารางเลือกยาเอง"] },

 { id: "docs-fm", g: "r", ic: "book", t: "บัญชียาโรงพยาบาล", d: "ค้นชื่อยา รูปแบบ และเงื่อนไขการสั่งใช้", go: "docs/fm", st: [
   ["พิมพ์ชื่อยา ชื่อพ้อง หรือเงื่อนไข", "#fmq"],
   ["กรองตามกลุ่มยาหรือบัญชี", "#fmg"],
   ["กดชื่อยาเพื่อดูความแรง เงื่อนไข และเลขหน้าในเล่ม", "#fml"]],
   tip: ["ข้อความถอดจาก PDF ตรวจกับเล่มจริงก่อนใช้อ้างอิงทางการ"] },
 { id: "formula", g: "r", ic: "book", t: "สูตรตำรับยาเตรียม", d: "ดูสูตร พิมพ์สูตรและสติกเกอร์", go: "formula", st: [
   ["ค้นหาชื่อยา รหัส หรือส่วนประกอบ", "#fq"],
   ["กดชื่อสูตรเพื่อดูสูตรตำรับ สูตรผลิต และสติกเกอร์", "#flist"],
   ["ติ๊กหน้าสูตรที่ต้องการ เลือกได้หลายสูตร", "#flist"],
   ["เลือกว่าจะพิมพ์อะไร แล้วกด “พิมพ์” หรือ “บันทึก PDF”", "#fprint"]] },
 { id: "sop", g: "r", ic: "doc", t: "SOP และคู่มือ PDF", d: "อ่าน พิมพ์ หรือเก็บไฟล์", go: "sop", st: [
   ["กดเลือกเอกสาร", "#sopl"],
   ["ไปยังหน้าที่ต้องการด้วยช่อง “ไปหน้า”", "#sopp"],
   ["กด “พิมพ์” หรือ “บันทึกไฟล์”", "#soppr"]],
   tip: ["เอกสารที่เคยเปิดแล้วอ่านได้ตอนไม่มีอินเทอร์เน็ต"] },

 { id: "trouble", g: "x", ic: "alert", t: "ปัญหาที่พบบ่อย", d: "ข้อมูลไม่ตรงกัน พิมพ์ไม่พอดี และหน้าเว็บเป็นของเก่า", qa: [
   ["ปุ่มชื่อเขียนว่า “รอส่ง” หรือ “ออฟไลน์”", "ทำงานต่อได้ ข้อมูลอยู่ในเครื่องและส่งเองเมื่อมีอินเทอร์เน็ต อย่าล้างข้อมูลเบราว์เซอร์จนกว่าจะขึ้นว่า “ข้อมูลตรงกันแล้ว”"],
   ["พิมพ์แล้วขนาดไม่พอดี", "ในหน้าต่างพิมพ์ เลือกกระดาษ A4 หรือขนาดสติกเกอร์ให้ตรง และตั้ง Scale 100%"],
   ["กดพิมพ์แล้วไม่มีหน้าต่างขึ้น", "อนุญาตป๊อปอัปของเว็บนี้ในเบราว์เซอร์ หรือกด “บันทึกไฟล์” แล้วเปิดพิมพ์จากไฟล์"],
   ["หน้าเว็บยังเป็นแบบเก่า", "ปิดแอปหรือแท็บให้หมด แล้วเปิดใหม่ตอนมีอินเทอร์เน็ต"],
   ["เข้าสู่ระบบไม่ได้", "ตรวจตัวพิมพ์เล็กใหญ่ของรหัส ถ้าใส่ผิดหลายครั้งให้รอสักครู่ ถ้าขึ้นว่าบัญชีถูกปิดหรือลืมรหัส ติดต่อผู้ดูแลระบบ"],
   ["ตัวเลขในหน้าหลักดูไม่จริง", "ดูว่าเปิด “ดูตัวอย่างกราฟ” อยู่หรือไม่ กดอีกครั้งเพื่อกลับไปข้อมูลจริง"]] }
];
const CALC = "ผลคำนวณใช้ช่วยตรวจเท่านั้น ให้เภสัชกรตรวจซ้ำกับคำสั่งแพทย์และเอกสารอ้างอิงก่อนใช้กับผู้ป่วยทุกครั้ง";
const IC = { user: '<circle cx="12" cy="8" r="4"/><path d="M4 21a8 8 0 0 1 16 0"/>', chat: '<path d="M21 12a8 8 0 0 1-8 8H4l2-3a8 8 0 1 1 15-5z"/>', temp: '<path d="M14 14V5a2 2 0 0 0-4 0v9a4 4 0 1 0 4 0z"/><path d="M12 9v8"/>', doc: '<path d="M14 3H6a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V9z"/><path d="M14 3v6h6M8 13h8M8 17h5"/>' };
const svg = k => `<svg class="i" viewBox="0 0 24 24" aria-hidden="true">${IC[k] || `<use href="#i-${k}"/>`}</svg>`;
const CSS = `.hpb{display:flex;flex-wrap:wrap;gap:10px;margin:0 0 6px}.hpb input{flex:1 1 260px}.hpg{margin:22px 0 10px;font-size:22px}
.hpl{display:grid;gap:10px}.hp>.in{padding:0 18px 18px;border-top:1px solid var(--line);font-size:19px;line-height:1.5}.hp .ic svg{width:24px;height:24px}
.hp ol{list-style:none;counter-reset:n;margin:14px 0;padding:0;display:grid;gap:12px;max-width:900px}.hp ol>li{counter-increment:n;border:0;padding:0;display:grid;grid-template-columns:34px minmax(0,1fr) auto;gap:12px;align-items:start}
.hp ol>li::before{content:counter(n);width:34px;height:34px;border-radius:50%;background:var(--soft);color:var(--brand2);font-weight:700;display:grid;place-items:center}.hp ol p{margin:2px 0 0}
.hp .see{font:inherit;font-size:16px;font-weight:600;min-height:44px;padding:4px 14px;border-radius:999px;border:1px solid var(--line);background:var(--card);color:var(--brand2);cursor:pointer;white-space:nowrap}
.hp h4{margin:18px 0 6px;font-size:19px}.hp ul{margin:0;padding-left:22px;max-width:900px;list-style:disc}.hp ul li{display:list-item;border:0;padding:2px 0}.hp dl{margin:12px 0 0;max-width:900px}.hp dt{font-weight:700;margin-top:12px}.hp dd{margin:2px 0 0}
.hp table{border-collapse:collapse;margin:14px 0;width:100%;max-width:760px;font-size:18px}.hp td,.hp th{text-align:left;vertical-align:top;padding:8px 10px;border-bottom:1px solid var(--line)}.hp .warn{margin-top:16px}
.hplg{font-size:16px;font-weight:600;color:var(--mute)}.hp summary i.lg{background:none;border:1px solid var(--line)}
[data-hpt]{outline:4px solid var(--acc)!important;outline-offset:4px;border-radius:12px}
#hpc{position:fixed;left:16px;right:96px;bottom:16px;width:fit-content;max-width:560px;z-index:30;display:flex;flex-wrap:wrap;align-items:center;gap:8px 12px;background:var(--card);color:var(--ink);border:2px solid var(--brand);border-radius:18px;padding:12px 14px;box-shadow:0 10px 30px rgba(40,15,55,.3);font-size:17px;line-height:1.4}#hpc.up{top:84px;bottom:auto}#hpc p{margin:0;flex:1 1 200px}#hpc .btn{min-height:44px;font-size:16px;padding:4px 14px}
@media(min-width:761px){.hplg{display:none}}@media(max-width:760px){#hpc{top:calc(12px + env(safe-area-inset-top,0px));bottom:auto;left:12px;right:12px}#hpc.up{top:auto;bottom:calc(88px + env(safe-area-inset-bottom,0px));right:96px}[data-hpt]{scroll-margin-top:170px}.hp>.in{padding:0 14px 16px}.hp ol>li{grid-template-columns:34px minmax(0,1fr)}.hp .see{grid-column:2;justify-self:start}.hp summary i.lg{display:none}}
@media print{#hpc{display:none}}`;
let A, root, tm = 0, at = "";
const $ = s => root.querySelector(s), esc = s => A.esc(s);
const RX = "ใช้ช่วยตัดสินใจเท่านั้น เภสัชกรต้องตรวจซ้ำกับแหล่งอ้างอิงและคำสั่งแพทย์ทุกครั้ง ยาที่ขึ้นว่า “ยังไม่ครอบคลุม” ไม่ได้แปลว่าใช้ได้อย่างปลอดภัยหรือไม่ต้องปรับขนาด";
const warnOf = t => t.warn || (t.calc ? CALC : t.rx ? RX : "");
const text = t => [t.t, t.d, ...(t.st || []).map(s => s[0]), ...(t.tip || []), ...(t.qa || []).flat(), ...(t.tb || []).flat(), warnOf(t)].join(" ").toLowerCase();
const table = b => `<table><thead><tr>${b[0].map(c => `<th>${esc(c)}</th>`).join("")}</tr></thead><tbody>${b.slice(1).map(r => `<tr>${r.map(c => `<td>${esc(c)}</td>`).join("")}</tr>`).join("")}</tbody></table>`;
const body = (t, p) => `${t.lg ? `<p class="hplg">ต้องเข้าสู่ระบบก่อนใช้หน้านี้</p>` : ""}${t.st ? `<ol>${t.st.map((s, i) => `<li><p>${esc(s[0])}</p>${s[1] && !p ? `<button type="button" class="see" data-t="${t.id}" data-n="${i}" aria-label="ชี้ให้ดูข้อ ${i + 1}">ชี้ให้ดู</button>` : ""}</li>`).join("")}</ol>` : ""}${t.tb ? table(t.tb) : ""}${t.tip ? `<h4>ควรรู้</h4><ul>${t.tip.map(x => `<li>${esc(x)}</li>`).join("")}</ul>` : ""}${t.qa ? `${t.st ? "<h4>ถ้าติดปัญหา</h4>" : ""}<dl>${t.qa.map(([q, a]) => `<dt>${esc(q)}</dt><dd>${esc(a)}</dd>`).join("")}</dl>` : ""}${warnOf(t) ? `<div class="warn">${p ? "" : svg("alert")}<span>${esc(warnOf(t))}</span></div>` : ""}${t.go && !p ? `<p style="margin:16px 0 0"><a class="btn" style="text-decoration:none" href="#${t.go}">เปิดหน้านี้</a></p>` : ""}`;
const card = t => `<details class="cat hp" id="hp-${t.id}"><summary><span class="ic big">${svg(t.ic)}</span><span class="ct"><b>${esc(t.t)}</b><small>${esc(t.d)}</small></span>${t.lg ? '<i class="lg">ต้องเข้าสู่ระบบ</i>' : ""}</summary><div class="in">${body(t)}</div></details>`;
function list(q) {
  const w = q.toLowerCase().split(/\s+/).filter(Boolean), L = T.filter(t => { const s = text(t); return w.every(x => s.includes(x)); });
  $("#hpl").innerHTML = G.map(([k, n]) => { const I = L.filter(t => t.g === k); return I.length ? `<h3 class="hpg">${n}</h3><div class="hpl">${I.map(card).join("")}</div>` : ""; }).join("") || `<p class="empty">ไม่พบหัวข้อที่ตรงกับ “${esc(q)}” ลองคำสั้นลง เช่น พิมพ์, Lot, อุณหภูมิ</p>`;
  $("#hpn").textContent = w.length ? `พบ ${L.length} หัวข้อ` : "";
  if (w.length && L.length === 1) $("details").open = true;
}
/* เปิดหัวข้อตามที่อยู่ #docs/hp/<หัวข้อ> */
function fromHash() {
  const m = location.hash.match(/^#docs\/hp\/([\w-]+)$/), t = m && T.find(x => x.id === m[1]); if (!t) return;
  $("#hpq").value = ""; list(""); const d = $("#hp-" + t.id); d.open = true; setTimeout(() => { d.scrollIntoView({ block: "start" }); d.firstChild.focus({ preventScroll: true }); }, 60);
}
/* พาไปหน้าจริงแล้วตีกรอบปุ่มหรือช่องของขั้นตอนนั้น จึงไม่ต้องใช้ภาพหน้าจอที่จะเก่าเมื่อเว็บเปลี่ยน */
function off() { at = ""; clearTimeout(tm); document.querySelectorAll("[data-hpt]").forEach(e => e.removeAttribute("data-hpt")); document.getElementById("hpc")?.remove(); }
function chip(t, msg) {
  const c = document.createElement("div"); c.id = "hpc"; c.setAttribute("role", "status");
  c.innerHTML = `<p>${esc(msg)}</p><a class="btn" style="text-decoration:none" href="#docs/hp/${t.id}">กลับไปวิธีใช้</a><button type="button" class="btn ghost">ปิด</button>`;
  c.querySelector("button").onclick = off; document.body.appendChild(c);
}
const seen = e => e && e.getClientRects().length > 0 && (!e.checkVisibility || e.checkVisibility());
function point(t, i) {
  off(); const [msg, sel, go = t.go] = t.st[i], t0 = Date.now(); location.hash = at = "#" + go;
  const look = () => {
    if (location.hash !== at) return;
    const g = document.getElementById("cgate"), lock = seen(g), e = lock ? g : [...document.querySelectorAll(sel)].find(seen);
    if (!e && Date.now() - t0 < 6000) { tm = setTimeout(look, 150); return; }
    chip(t, lock ? "หน้านี้ต้องเข้าสู่ระบบก่อน จึงจะเห็นปุ่มของขั้นตอนนี้" : e ? `${i + 1}. ${msg}` : "ตอนนี้ยังไม่เห็นปุ่มของขั้นตอนนี้บนหน้าจอ");
    if (e) { e.setAttribute("data-hpt", ""); e.scrollIntoView({ block: e.offsetHeight > innerHeight * .6 ? "start" : "center" }); tm = setTimeout(() => { const c = document.getElementById("hpc"), a = e.getBoundingClientRect(), b = c && c.getBoundingClientRect(); if (b && a.height < innerHeight * .5 && a.bottom > b.top - 8 && a.top < b.bottom) c.classList.add("up"); }, 900); }
  };
  tm = setTimeout(look, 250);
}
function printAll() {
  const css = `${A.PCSS}@page{size:A4;margin:14mm}h1{font-size:20pt;margin:0}h2{font-size:16pt;margin:7mm 0 2mm;border-bottom:1px solid #000;break-after:avoid}h3+p,h3+p+.hplg{break-after:avoid}h3{font-size:14pt;margin:5mm 0 1mm;break-after:avoid}h4{font-size:12pt;margin:2mm 0 0}body{font-size:12pt;line-height:1.35}p{margin:0}ol,ul{margin:1mm 0;padding-left:7mm}li{break-inside:avoid}table{border-collapse:collapse;margin:2mm 0;width:100%}td,th{border:1px solid #888;padding:1mm 2mm;text-align:left}dl{margin:1mm 0}dt{font-weight:700}dd{margin:0 0 1mm 5mm}.warn{border:1.5px solid #000;padding:1.5mm 2.5mm;margin:2mm 0;break-inside:avoid}`;
  A.printDocTo({ name: "วิธีใช้เว็บ-ARH-Pharmacy-Dashboard.html", html: `<!DOCTYPE html><html lang=th><head><meta charset=utf-8><title>วิธีใช้เว็บ ARH Pharmacy Dashboard</title><style>${css}</style></head><body><h1>วิธีใช้เว็บ ARH Pharmacy Dashboard</h1><p>กลุ่มงานเภสัชกรรม โรงพยาบาลอรัญประเทศ · พิมพ์เมื่อ ${esc(A.thDate(A.todayISO()))}</p>${G.map(([k, n]) => `<h2>${n}</h2>${T.filter(t => t.g === k).map(t => `<h3>${esc(t.t)}</h3><p>${esc(t.d)}</p>${body(t, 1)}`).join("")}`).join("")}${A.PJS}</body></html>` }, $("#hpm"));
}
window.ARHF = window.ARHF || {};
window.ARHF.hp = { T, mount(el, a) {
  A = a; root = el;
  if (!document.getElementById("hpcss")) { const s = document.createElement("style"); s.id = "hpcss"; s.textContent = CSS; document.head.appendChild(s); }
  el.innerHTML = `<h2>วิธีใช้เว็บ</h2><p class="lead">เลือกหัวข้อแล้วทำตามทีละข้อ กด “ชี้ให้ดู” เพื่อไปยังปุ่มหรือช่องนั้นในหน้าจริง</p>
<div class="hpb"><input type="search" id="hpq" placeholder="ค้นหา เช่น พิมพ์สติกเกอร์, Lot ซ้ำ, รหัสผ่าน" aria-label="ค้นหาวิธีใช้"><button type="button" class="btn ghost" id="hpp">${svg("print")}พิมพ์คู่มือ</button></div><p class="saved" id="hpn" aria-live="polite"></p><p class="saved" id="hpm" aria-live="polite"></p><div id="hpl"></div>`;
  $("#hpq").addEventListener("input", e => list(e.target.value.trim()));
  $("#hpp").onclick = printAll;
  el.addEventListener("click", e => { const b = e.target.closest(".see"); if (b) point(T.find(t => t.id === b.dataset.t), +b.dataset.n); });
  addEventListener("hashchange", () => { if (location.hash !== at) off(); fromHash(); });
  list(""); fromHash();
} };
})();
