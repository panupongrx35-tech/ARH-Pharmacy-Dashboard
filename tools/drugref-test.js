// node tools/drugref-test.js — checks the calculations and row picking in forms/drugref.js against data/drugref.json
const fs = require("fs"), path = require("path"), assert = require("assert");
const root = path.join(__dirname, "..");
global.window = {}; eval(fs.readFileSync(path.join(root, "forms/drugref.js"), "utf8"));
const D = JSON.parse(fs.readFileSync(path.join(root, "data/drugref.json"), "utf8")), { cg, pick, fit, HIGH, warf, plan, tabs } = window.ARHF.rx.fn;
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
  const T = {}; for (const x of g.r) if (x.r && !x.a) (T[(x.g || "") + x.k] ||= []).push(x);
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
const rows = (d, k) => D.renal.find(g => g.n === d).r.filter(x => x.r && !x.a && (!k || x.g === k)), P = (d, v, k) => { const p = pick(rows(d, k), v); return p.st + ":" + p.ids; };
assert.equal(P("Ciprofloxacin", 30), "in:R008"); assert.equal(P("Ciprofloxacin", 29.5), "between:R009,R008"); assert.equal(P("Ciprofloxacin", 80), "out:"); assert.equal(P("Ciprofloxacin", 50.4), "near:R008");
assert.equal(P("Vancomycin", 55), "between:R122,R121"); assert.equal(P("Levetiracetam", 50), "in:R044"); assert.equal(P("Levetiracetam", 49.9), "in:R045"); assert.equal(P("Ceftazidime", 5), "in:R087"); assert.equal(P("Ceftazidime", 5.5), "between:R087,R086"); assert.equal(P("Pembrolizumab", 10), "in:R293"); assert.equal(P("Pembrolizumab", 30), "in:R292"); assert.equal(D.meta.checked, "2027-01-02"); assert.equal(P("Metformin", 29.9, undefined).startsWith("in:R001"), true);

// bands chosen in the review of 2 Jan 2027: one row at every shared edge, decimals never fall through silently
for (const [v, r] of [[60, "in:R186"], [59.9, "in:R187"], [59.5, "in:R187"], [30, "in:R187"], [29.9, "in:R188"], [15, "in:R188"], [14.9, "in:R189"]]) assert.equal(P("Pregabalin", v), r);
for (const [v, r] of [[59, "in:R029"], [30, "in:R029"], [29.5, "between:R030,R029"], [29, "in:R030"], [15.1, "in:R030"], [15, "in:R031"], [14.9, "in:R032"]]) assert.equal(P("Gabapentin", v), r);
for (const [v, r] of [[25.1, "in:R023"], [25, "in:R024"], [10.1, "in:R024"], [10, "in:R025"], [0.5, "in:R025"]]) assert.equal(P("Acyclovir", v, "800 mg q4h"), r);
for (const [v, r] of [[16, "in:R280"], [15.5, "between:R281,R280"], [15, "in:R281"], [5, "in:R281"]]) assert.equal(P("Carboplatin", v), r);
for (const [v, r] of [[30, "in:R076"], [29.9, "in:R318"]]) assert.equal(P("Spironolactone", v), r);
const al = D.renal.flatMap(g => g.r).filter(x => x.a); assert.deepEqual(al.map(x => [x.i, x.r, x.dl]), [["R317", [null, false, 15, false], ["HD", "PD"]]]);
assert.deepEqual(D.renal.filter(g => g.w).map(g => g.n).sort(), ["Amikacin", "Gentamicin", "Vancomycin"]);

// warfarin: every INR 0.5-30.0 at both targets, with each answer, returns text and rows that exist
const W = new Set(D.warf.map(r => r.i));
for (const tg of ["A", "B"]) for (let inr = 5; inr <= 300; inr++) for (const once of [null, true, false]) for (const bleed of ["none", "minor", "severe"]) {
  const o = warf({ inr, tg, bleed, once }); assert(o.t && o.st.length); for (const i of o.ids) assert(W.has(i), i);
  if (bleed !== "none" || o.ask || o.none) assert(!o.ch);
}
const w = (inr, tg = "A", once = false) => { const o = warf({ inr, tg, bleed: "none", once }); return o.ids[0] + (o.ch ? ":" + o.ch : ""); };
const want = { A: { 14: "W032:10,20", 15: "W033:5,10", 19: "W033:5,10", 20: "W022:0,0", 30: "W022:0,0", 31: "W035:-10,-5", 39: "W035:-10,-5", 40: "W057:-10,-10", 44: "W057:-10,-10", 45: "W058:-10,-10", 49: "W058:-10,-10", 50: "W058:-20,-20", 89: "W058:-20,-20", 90: "W058", 100: "W058", 101: "W059" },
  B: { 19: "W033:5,10", 20: "W025", 24: "W025", 25: "W022:0,0", 35: "W022:0,0", 36: "W057", 39: "W057", 40: "W057", 44: "W057", 45: "W058:-10,-10" } };
for (const [tg, m] of Object.entries(want)) for (const [i, r] of Object.entries(m)) assert.equal(w(+i, tg), r, tg + i);
for (const [i, tg] of [[15, "A"], [35, "A"], [31, "A"], [20, "B"], [40, "B"]]) { assert(warf({ inr: i, tg, bleed: "none", once: null }).ask); assert.equal(w(i, tg, true), "W034:0,0"); }
for (let i = 36; i <= 44; i++) { const o = warf({ inr: i, tg: "B", bleed: "none", once: false }); assert(o.none && !o.ch && /ปรึกษาแพทย์หรือเภสัชกร/.test(o.t), "B" + i); }
for (const tg of ["A", "B"]) for (let i = 45; i <= 300; i++) { const o = warf({ inr: i, tg, bleed: "none", once: false }); assert(o.st.some(s => /ชนิดฉีด.*ห้ามเปลี่ยนเป็นฉีดเข้าหลอดเลือดดำ/.test(s)) && o.ids.includes("W060"), tg + i); }
assert.equal(w(36, "A", true), "W035:-10,-5"); assert.equal(w(14, "A", true), "W032:10,20");

// sample schedules: seven days add up, stay inside the allowed change, and use only the chosen tablets
let m = 0;
for (let wk = 7; wk <= 105; wk += .5) for (const ch of [[10, 20], [5, 10], [-10, -5], [-10, -10], [-20, -20]]) for (const st of [[2, 3, 5], [3], [5], [2, 3]]) for (const half of [0, 1, 2]) for (const p of plan(wk, ch, st, half)) {
  m++; assert.equal(p.days.length, 7); assert(Math.abs(p.days.reduce((a, d) => a + d.mg, 0) - p.tot) < 1e-9);
  for (const d of p.days) { assert(Math.abs(d.t.reduce((a, [s, c]) => a + s * c, 0) - d.mg) < 1e-9); for (const [s, c] of d.t) assert(st.includes(s) && Number.isInteger(c * [1, 2, 4][half])); }
  const [lo, hi] = ch[0] === -20 ? [-20, -15] : ch[0] === ch[1] ? [ch[0] - 2.5, ch[0] + 2.5] : ch; assert(p.pct >= lo - 1e-6 && p.pct <= hi + 1e-6, `${wk} ${ch} ${p.pct}`);
}
// same dose: schedules must add up to exactly the same week; a dose that can't be built gives none
for (let wk = 7; wk <= 105; wk += .25) for (const cut of [0, 1, 2]) for (const p of plan(wk, [0, 0], [2, 3, 5], cut)) { m++; assert(Math.abs(p.tot - wk) < 1e-9); }
assert(plan(21, [0, 0], [3], 0).length && !plan(20, [0, 0], [3], 0).length && plan(5.25, [0, 0], [3], 2).length);

// renal: eGFR answers for ordinary drugs, never for the high-risk ones, and no value is left without an answer
const H = (d, e) => { const o = fit(D.renal.find(g => g.n === d), e); return o.hit.map(h => h.x.i).join() + "|" + o.over.map(h => h.up) + "|" + (o.need || ""); };
for (const n of HIGH) assert(D.renal.some(g => g.n === n), n);
assert.equal(H("Amoxicillin + clavulanate", { eg: 90 }), "|1|"); assert.equal(H("Amoxicillin + clavulanate", { eg: 28 }), "R019,R020||"); assert.equal(H("Amoxicillin + clavulanate", { eg: 5 }), "R019,R021||"); assert.equal(H("Amoxicillin + clavulanate", { eg: 10 }), "R019,R020||");
assert.equal(H("Metformin", { eg: 28 }).split("|")[0], "R001"); assert.equal(H("Metformin", { cr: 28 }), "||egfr"); assert.equal(H("Vancomycin", { eg: 28 }), "||crcl"); assert.equal(H("Vancomycin", { eg: 28, cr: 50 }), "R122||"); assert.equal(H("Ciprofloxacin", { eg: 90, cr: 40 }), "R008||"); assert.equal(H("Gabapentin", { dl: "HD", eg: 90 }), "R033||");
assert.deepEqual(fit(D.renal.find(g => g.n === "Enoxaparin"), { dl: "HD" }).alert.map(x => x.i), ["R317"]); assert.deepEqual(fit(D.renal.find(g => g.n === "Enoxaparin"), { cr: 10 }).alert.map(x => x.i), ["R317"]);
for (const g of D.renal) for (let eg = 1; eg <= 200; eg++) { const o = fit(g, { eg }); assert(o.hit.length || o.over.length || o.need || o.manual.length || o.text.length || g.r.every(x => x.dl), g.n + eg);
  for (const h of o.hit) { assert(!(h.est && HIGH.has(g.n)), g.n); if (h.st === "in" || h.st === "multi") { const [a, ai, b, bi] = h.x.r; assert((a == null || (ai ? eg >= a : eg > a)) && (b == null || (bi ? eg <= b : eg < b)), h.x.i); } } }

// pregnancy and lactation: every drug has a level and a headline for both, with a source; drafts stay marked
for (const x of D.preg) { assert(x.v.p.length && x.v.ph && x.v.lh && ["ok", "case", "avoid", "no"].includes(x.v.l), x.i); for (const [s, l] of x.v.p) assert(s && ["ok", "case", "avoid", "no"].includes(l)); for (const s of x.v.s) assert(D.src[s]); }
assert.equal(D.preg.find(x => x.n === "Methotrexate").v.p[0][1], "no"); assert(D.preg.filter(x => +x.i.slice(2) > 24).every(x => D.meta.draft ? x.dr : true));

// cross-allergy: known pairs, symmetry, and no silent "safe" for a pair the sources don't describe
const { cross } = window.ARHF.rx.fn, lv = (a, b, m) => cross(D.x, a, m).find(r => r.id === b).l;
// exact or similar R1 pairs, typed again from table 1 of the source (not read from the data file)
const T1 = { cec: ["amp lex", "amx cfr png pnv"], cfr: ["amx", "amp cec lex png pnv pip"], cdt: ["fep ctx cpd cro", ""], fep: ["cdt ctx cpd cro", ""], ctx: ["cdt fep cpd cro", ""], cpd: ["cdt fep ctx cro", ""], cro: ["cdt fep ctx cpd", ""], caz: ["atm", ""], lex: ["amp cec", "amx cfr png pnv"], cfz: ["", ""], cfm: ["", ""] };
for (const [a, [ex, sim]] of Object.entries(T1)) { const E = ex.split(" ").filter(Boolean), S = sim.split(" ").filter(Boolean);
  for (const r of cross(D.x, a)) { if (E.includes(r.id)) assert.equal(r.l, "r1", a + r.id); else if (S.includes(r.id)) assert(["r1", "sim"].includes(r.l), a + r.id); else if (T1[r.id]) assert(r.l !== "r1" && r.l !== "sim", a + r.id); } }
for (const [a] of D.x.d.aed) for (const [b] of D.x.d.aed) if (a !== b) assert.equal(lv(a, b), lv(b, a), a + b);
assert.equal(lv("cbz", "pht"), "ar"); assert.equal(lv("cbz", "oxc"), "ar"); assert.equal(lv("ltg", "pht"), "am"); assert.equal(lv("oxc", "pb"), "am"); assert.equal(lv("cbz", "vpa"), "na"); assert.equal(lv("vpa", "lev"), "unk");
for (const k of ["beta", "ns"]) for (const [a] of D.x.d[k]) for (const [b] of D.x.d[k]) if (a !== b && k === "beta") assert.equal(lv(a, b), lv(b, a), a + b); else if (a !== b) assert.equal(lv(a, b, false), lv(b, a, false));
assert.equal(lv("amx", "lex"), "r1"); assert.equal(lv("amx", "cfz"), "none"); assert.equal(lv("amx", "clo"), "pen"); assert.equal(lv("clo", "lex"), "unk"); assert.equal(lv("amx", "caz"), "none"); assert.equal(lv("cro", "cfm"), "unk"); assert.equal(lv("caz", "cro"), "some"); assert.equal(lv("amx", "cpz"), "unk"); assert.equal(lv("pip", "cpz"), "sim"); assert.equal(lv("cpz", "cro"), "unk"); assert.equal(lv("amx", "mem"), "none");
assert.equal(lv("ibu", "npx", false), "grp"); assert.equal(lv("ibu", "dcf", false), "diff"); assert.equal(lv("ibu", "dcf", true), "x"); assert.equal(lv("ibu", "etr", true), "alt"); assert.equal(lv("dcf", "ktl", false), "grp"); assert.equal(cross(D.x, "zzz"), null);
for (const [a] of D.x.d.ns) for (const r of cross(D.x, a, true)) assert.notEqual(r.l, "unk", a + r.id);
// every row carries a source that exists
for (const x of [...D.renal.flatMap(g => g.r), ...D.warf, ...D.wi, ...D.preg, ...D.alg, ...D.x.r]) assert(D.src[x.s] && D.src[x.s][0], x.i);
console.log(`ผ่าน: ${n} ค่าไต, ${m} ตารางกินยา, ${D.meta.rows} แถวมีแหล่งอ้างอิง`);
