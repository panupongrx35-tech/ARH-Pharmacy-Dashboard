// node tools/drugref-test.js — checks the calculations and row picking in forms/drugref.js against data/drugref.json
const fs = require("fs"), path = require("path"), assert = require("assert");
const root = path.join(__dirname, "..");
global.window = {}; eval(fs.readFileSync(path.join(root, "forms/drugref.js"), "utf8"));
const D = JSON.parse(fs.readFileSync(path.join(root, "data/drugref.json"), "utf8")), { cg, pick, warf, plan, tabs } = window.ARHF.rx.fn;
const c1 = o => { const r = cg({ ht: null, unit: "mg", ...o }); return r.cr == null ? r : Math.round(r.cr * 10) / 10; };

// Cockcroft-Gault: hand-worked cases, then every kind of bad input gives no number
assert.equal(c1({ age: 70, wt: 60, scr: 1.2, sex: "M" }), 48.6);
assert.equal(c1({ age: 65, wt: 50, scr: 1, sex: "F" }), 44.3);
assert.equal(c1({ age: 80, wt: 45, scr: .8, sex: "F" }), 39.8);
assert.equal(c1({ age: 70, wt: 60, scr: 106, unit: "umol", sex: "M" }), 48.6);
for (const bad of [{ age: 70, wt: 60, scr: 106, sex: "M" }, { age: 70, wt: null, scr: 1.2, sex: "M" }, { age: 15, wt: 50, scr: .6, sex: "F" }, { age: 70, wt: 60, scr: 0, sex: "M" },
  { age: 70.5, wt: 60, scr: 1, sex: "M" }, { age: 70, wt: 600, scr: 1, sex: "M" }, { age: 70, wt: 60, scr: -1, sex: "M" }, { age: NaN, wt: 60, scr: 1, sex: "M" }, { age: 70, wt: 60, scr: 1, sex: null },
  { age: 70, wt: 60, scr: 1.2, unit: "umol", sex: "M" }, { age: 70, wt: 60, ht: 1.6, scr: 1, sex: "M" }])
  { const r = cg({ ht: null, unit: "mg", ...bad }); assert(r.err && r.cr === undefined, JSON.stringify(bad)); }
assert(cg({ age: null, wt: null, ht: null, scr: null, unit: "mg", sex: null }).empty);

// every table: each row is found from inside its own range, and no value matches a row that excludes it
let n = 0;
for (const g of D.renal) {
  const T = {}; for (const x of g.r) if (x.r) (T[(x.g || "") + x.k] ||= []).push(x);
  for (const rows of Object.values(T)) {
    for (const x of rows) {
      const [a, ai, b, bi] = x.r, v = a == null ? b / 2 : b == null ? a + 5 : (a + b) / 2;
      assert(pick(rows, v).ids.includes(x.i), x.i);
      if (a != null) assert.equal(pick([x], a).st, ai ? "in" : "near", x.i + " ขอบล่าง");
      if (b != null) assert.equal(pick([x], b).st, bi ? "in" : "near", x.i + " ขอบบน");
    }
    for (let v = 1; v <= 1500; v++) { const p = pick(rows, v / 10); n++; assert(["in", "multi", "between", "near", "out"].includes(p.st)); assert.equal(p.st === "out", !p.ids.length); }
  }
}
const rows = (d, k) => D.renal.find(g => g.n === d).r.filter(x => x.r && (!k || x.g === k)), P = (d, v, k) => { const p = pick(rows(d, k), v); return p.st + ":" + p.ids; };
assert.equal(P("Ciprofloxacin", 30), "in:R008"); assert.equal(P("Ciprofloxacin", 29.5), "between:R009,R008"); assert.equal(P("Ciprofloxacin", 80), "out:"); assert.equal(P("Ciprofloxacin", 50.4), "near:R008");
assert.equal(P("Vancomycin", 55), "between:R122,R121"); assert.equal(P("Levetiracetam", 50), "multi:R044,R045"); assert.equal(P("Metformin", 29.9, undefined).startsWith("in:R001"), true);

// warfarin: every INR 0.5-30.0 at both targets, with each answer, returns text and rows that exist
const W = new Set(D.warf.map(r => r.i));
for (const tg of ["A", "B"]) for (let inr = 5; inr <= 300; inr++) for (const once of [null, true, false]) for (const bleed of ["none", "minor", "severe"]) {
  const o = warf({ inr, tg, bleed, once }); assert(o.t && o.st.length); for (const i of o.ids) assert(W.has(i), i);
  if (bleed !== "none" || o.ask || o.none) assert(!o.ch);
}
const w = (inr, tg = "A", once = false) => { const o = warf({ inr, tg, bleed: "none", once }); return o.ids[0] + (o.ch ? ":" + o.ch : ""); };
const want = { A: { 14: "W032:10,20", 15: "W033:5,10", 19: "W033:5,10", 20: "W022:0,0", 30: "W022:0,0", 31: "W035:-10,-5", 39: "W035:-10,-5", 40: "W057:-10,-10", 44: "W057:-10,-10", 45: "W058:-10,-10", 49: "W058:-10,-10", 50: "W058:-20,-20", 89: "W058:-20,-20", 90: "W058", 100: "W058", 101: "W059" },
  B: { 19: "W033:5,10", 20: "W025", 24: "W025", 25: "W022:0,0", 35: "W022:0,0", 36: "W057", 39: "W057", 40: "W057:-10,-10", 45: "W058:-10,-10" } };
for (const [tg, m] of Object.entries(want)) for (const [i, r] of Object.entries(m)) assert.equal(w(+i, tg), r, tg + i);
for (const [i, tg] of [[15, "A"], [35, "A"], [31, "A"], [20, "B"], [40, "B"]]) { assert(warf({ inr: i, tg, bleed: "none", once: null }).ask); assert.equal(w(i, tg, true), "W034:0,0"); }
assert.equal(w(36, "A", true), "W035:-10,-5"); assert.equal(w(14, "A", true), "W032:10,20");

// sample schedules: seven days add up, stay inside the allowed change, and use only the chosen tablets
let m = 0;
for (let wk = 7; wk <= 105; wk += .5) for (const ch of [[10, 20], [5, 10], [-10, -5], [-10, -10], [-20, -20]]) for (const st of [[2, 3, 5], [3], [5], [2, 3]]) for (const half of [false, true]) for (const p of plan(wk, ch, st, half)) {
  m++; assert.equal(p.days.length, 7); assert(Math.abs(p.days.reduce((a, d) => a + d.mg, 0) - p.tot) < 1e-9);
  for (const d of p.days) { assert(Math.abs(d.t.reduce((a, [s, c]) => a + s * c, 0) - d.mg) < 1e-9); for (const [s, c] of d.t) assert(st.includes(s) && (half || Number.isInteger(c))); }
  const [lo, hi] = ch[0] === -20 ? [-20, -15] : ch[0] === ch[1] ? [ch[0] - 2.5, ch[0] + 2.5] : ch; assert(p.pct >= lo - 1e-6 && p.pct <= hi + 1e-6, `${wk} ${ch} ${p.pct}`);
}
// every row carries a source that exists
for (const x of [...D.renal.flatMap(g => g.r), ...D.warf, ...D.wi, ...D.preg, ...D.alg]) assert(D.src[x.s] && D.src[x.s][0], x.i);
console.log(`ผ่าน: ${n} ค่าไต, ${m} ตารางกินยา, ${D.meta.rows} แถวมีแหล่งอ้างอิง`);
