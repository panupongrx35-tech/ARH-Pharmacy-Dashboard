// ตรวจสูตรความคุ้มค่า: node tools/cost-test.js (ตัวเลขทั้งหมดเป็นค่าสมมติ คิดมือไว้ในคอมเมนต์)
const assert = require("assert"), fs = require("fs"), path = require("path");
global.window = {}; eval(fs.readFileSync(path.join(__dirname, "../forms/cost.js"), "utf8"));
const { calc, priceOf, readFile, fyOf, monthsOf, num, delta, trend } = window.ARHF.cv;
const P = [{ n: "A eye", p: "AB", s: "#10" }, { n: "B eye", p: "CZ", s: "#10" }, { n: "C", p: "CH", s: "#120" }, { n: "D", p: "JS", s: "#120" }];
// ปีงบเริ่ม 1 ต.ค.
assert.equal(fyOf("2026-09-30"), 2569); assert.equal(fyOf("2026-10-01"), 2570); assert.deepEqual([monthsOf(2570)[0], monthsOf(2570)[11]], ["2026-10", "2027-09"]);
const L = [
  { d: "2026-10-05", lot: "AB0012026", n: "A eye", q: "6" }, { d: "2026-11-05", lot: "ab0022026", n: "A eye", q: "1,004 ขวด" },
  { d: "2026-09-30", lot: "AB0002026", n: "A eye", q: "99" }, // ปีงบก่อน ไม่นับ
  { d: "2026-10-06", lot: "CZ0012026", n: "B eye", q: "10" }, { d: "2026-10-07", lot: "CH0012026", n: "C", q: "4" }, { d: "2026-10-08", lot: "JS0012026", n: "D", q: "3" },
  { d: "2026-10-09", lot: "AB0032026", n: "A eye", q: "" }, { d: "2026-10-09", lot: "AB0042026", n: "A eye", q: "-5" }, { d: "bad", lot: "AB0052026", q: "7" },
  { d: "2026-12-01", lot: "ZZ0012026", n: "ยาที่ไม่อยู่ในรายการ", q: "2" }];
const D = { y: { 2570: { AB: { c: 10, b: 25, src: "x", s: 30 }, CZ: { c: 50, b: 40, src: "x" }, CH: { c: 5, b: 9 }, JS: { c: 5, x: 1 } } }, w: { "2026-10|AB": 2, "2026-10|CZ": 99 } };
const C = calc(L, P, D, 2570), g = k => C.R.find(r => r.code === k);
// AB: ผลิต 1010 ทิ้ง 2 → 25×1008 − 10×1010 = 25200 − 10100 = 15100
assert.deepEqual([g("AB").q, g("AB").w, g("AB").save], [1010, 2, 15100]);
// CZ: ทิ้งเกินที่ผลิต ใช้ไม่เกิน 10 และเตือน → 40×0 − 50×10 = −500
assert.deepEqual([g("CZ").w, g("CZ").over, g("CZ").save], [10, 1, -500]);
// CH ไม่มีที่มาของราคา ไม่ถูกคิด · JS ไม่มีขาย แยกไว้ · ZZ ไม่มีราคา
assert.deepEqual([g("CH").ok, g("CH").miss, g("JS").ok, C.T.xq, g("ZZ").miss], [false, ["ที่มาของราคา"], false, 3, ["ต้นทุน", "ราคาเทียบ"]]);
assert.deepEqual([C.T.save, C.T.buy - C.T.cost, C.T.ok, C.T.n, C.T.q], [14600, 14600, 2, 5, 1029]);
assert.equal(C.by.reduce((a, b) => a + b.save, 0), C.T.save); assert.deepEqual(C.bad, ["AB0032026", "AB0042026"]);
assert.equal(C.T.sell, 30 * 1008); assert.equal(C.T.waste, 10 * 2 + 50 * 10);
// ปีที่ยังไม่ใส่ราคาใช้ปีใกล้ที่สุด
assert.equal(priceOf(D, 2571, "AB").from, 2570); assert.equal(priceOf(D, 2569, "AB").from, 2570); assert.equal(priceOf(D, 2570, "QQ").c, undefined);
for (const [v, r] of [["", ""], ["1,234.50", 1234.5], ["0", 0], ["-1", null], ["abc", null], ["1.234", null], ["1e3", null], ["9999999", null]]) assert.strictEqual(num(v), r);
// % เพิ่มลด
assert.deepEqual([delta(150, 100).t, delta(50, 100).t, delta(100, 100).t, delta(104.5, 100).t, delta(5000, 100).t], ["เพิ่ม 50%", "ลด 50%", "เท่าเดิม", "เพิ่ม 4.5%", "เพิ่ม มากกว่า 999%"]);
assert.deepEqual([delta(300, 0).t, delta(-50, -250).t, delta(-100, 100).t], ["เพิ่ม 300 บาท", "เพิ่ม 200 บาท", "ลด 200%"]); // ฐาน 0 หรือติดลบไม่มี %
const lot = (d, q) => ({ d, lot: "AB0012026", n: "A", q: String(q) }), DD = { y: { 2570: { AB: { c: 10, b: 20, src: "x" } } } };
// ก.ย. 10 → ต.ค. 20 → พ.ย. ไม่มี → ธ.ค. 5 → ม.ค. ยังไม่จบ
let K = trend([lot("2026-09-01", 10), lot("2026-10-01", 20), lot("2026-12-01", 5), lot("2027-01-01", 1)], P, DD, 2570, "2027-01-02");
assert.deepEqual([K.by[0].dl.t, K.by[1].dl, K.by[2].dl, K.by[3].dl, K.by[3].live, K.last, K.yr], ["เพิ่ม 100%", null, null, null, true, 2, null]);
K = trend([["2025-10", 10], ["2025-11", 10], ["2025-12", 10], ["2026-10", 20], ["2026-11", 10], ["2026-12", 15], ["2027-01", 99]].map(([m, q]) => lot(m + "-01", q)), P, DD, 2570, "2027-01-02");
assert.deepEqual([K.yr.t, K.by[1].dl.t, K.by[2].dl.t], ["เพิ่ม 50%", "ลด 50%", "เพิ่ม 50%"]); // 450 เทียบ 300 ไม่รวม ม.ค.
// ไฟล์ราคา: ต่อขวด ต่อซีซี และวัตถุดิบตามคู่มือหน้า 11 (1 vial + SWFI 2 หลอด ได้ 2 ขวด)
const F = readFile([["S", "ชื่อเวชภัณฑ์", "ราคาทุน", "ราคา (OPD)"], ["", "(ยาเตรียม)ceftazidime EYE DROP 50 mg/ml x 1 ขวด", 7, 9], ["", "CHLORAL HYDRATE SYRUP(50mg/ml)(hosp) ml. x 1 ซีซี", 0.5, 1], ["", "(ยกเลิก) ceftazidime eye", 1, 1], ["", "ยาฉีด cefTAZIdime (Fortum) - ค INJ. 1GM x 1 VIAL", 20, 30], ["", "STERILE WATER FOR INJ 10 ml. x 1 AMP", 3, 4]], P);
assert.deepEqual(F.out, { CZ: { c: 7, s: 9 }, CH: { c: 60, s: 120 } }); assert.deepEqual(F.mat, { CZ: 13 });
assert.equal(readFile([["ชื่อ", "ราคา"]], P), null);
console.log("ผ่านทั้งหมด");
