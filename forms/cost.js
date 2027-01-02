/* ความคุ้มค่ายาผลิตเอง: มูลค่ายาที่โรงพยาบาลผลิตเองและยอดที่ประหยัดได้ สำหรับผู้บริหาร
   จำนวนมาจากบันทึกการผลิต (อ่านอย่างเดียว) ราคามาจากที่เภสัชกรใส่ ไม่มีราคาจริงอยู่ในไฟล์นี้
   สูตร: ประหยัดสุทธิ = ราคาเทียบ × (ผลิต − ทิ้ง) − ต้นทุนผลิต × ผลิต
   คิดเฉพาะรายการที่มีต้นทุน ราคาเทียบ และที่มาของราคาเทียบครบ รายการอื่นแสดงแยกว่ายังไม่ได้คิด
   ข้อมูล: ST.cost = {y:{ปีงบ:{รหัส:{c ต้นทุน, b ราคาเทียบ, src ที่มา, s ราคาในระบบ, x:1 ไม่มีจำหน่าย}}}, w:{"ปี-เดือน|รหัส": จำนวนที่ทิ้ง}, f:{n ชื่อไฟล์, d วันที่}} */
(function () {
  "use strict";
  const MON = ["ม.ค.", "ก.พ.", "มี.ค.", "เม.ย.", "พ.ค.", "มิ.ย.", "ก.ค.", "ส.ค.", "ก.ย.", "ต.ค.", "พ.ย.", "ธ.ค."];
  const isDay = s => /^\d{4}-\d\d-\d\d$/.test(s || "");
  // ปีงบประมาณเริ่ม 1 ตุลาคม เช่น ต.ค. 2026 อยู่ในปีงบ 2570
  const fyOf = s => { const [y, m] = s.split("-").map(Number); return y + 543 + (m >= 10 ? 1 : 0); };
  const monthsOf = fy => Array.from({ length: 12 }, (_, i) => { const m = (i + 9) % 12 + 1; return `${fy - 543 - (m >= 10 ? 1 : 0)}-${String(m).padStart(2, "0")}`; });
  const monTh = ym => { const [y, m] = ym.split("-").map(Number); return `${MON[m - 1]} ${String(y + 543).slice(2)}`; };
  const codeOf = lot => (String(lot || "").trim().toUpperCase().match(/^[A-Z]+(?=\d)/) || [""])[0];
  const qty = v => { const m = String(v ?? "").replace(/,/g, "").trim().match(/^(\d+(?:\.\d+)?)/); return m ? +m[1] : 0; };
  // คืน "" เมื่อว่าง, null เมื่อผิดรูปแบบ
  const num = (v, max = 1e6) => { const s = String(v ?? "").replace(/,/g, "").trim(); if (!s) return ""; return /^\d+(\.\d{1,2})?$/.test(s) && +s <= max ? +s : null; };
  const has = v => typeof v === "number" && Number.isFinite(v);
  const baht = v => (v < 0 ? "−" : "") + Math.abs(Math.round(v)).toLocaleString("th-TH");
  const unit = v => has(v) ? v.toLocaleString("th-TH", { minimumFractionDigits: 2, maximumFractionDigits: 2 }) : "–";

  /* ราคาของปีงบหนึ่ง: ถ้าปีนั้นยังไม่ใส่ ใช้ปีก่อนหน้าที่ใกล้ที่สุด ไม่มีจึงใช้ปีถัดไป และบอกว่าเป็นราคาของปีไหน */
  function priceOf(D, fy, code) {
    const Y = Object.keys((D || {}).y || {}).map(Number).filter(y => D.y[y][code]).sort((a, b) => a - b);
    const y = Y.includes(fy) ? fy : Y.filter(y => y < fy).pop() || Y[0];
    return y ? { ...D.y[y][code], from: y } : { from: fy };
  }

  /* lots = บันทึกการผลิต, P = รายการยา, D = ราคาและจำนวนที่ทิ้ง */
  function calc(lots, P, D, fy) {
    const M = monthsOf(fy), R = new Map(), bad = [];
    const row = (code, n, s) => { if (!R.has(code)) R.set(code, { code, n, s: s || "", q: 0, w: 0, lots: 0, m: {}, over: 0 }); return R.get(code); };
    for (const p of P) if (p.p) row(String(p.p).toUpperCase(), p.n, p.s);
    for (const e of lots) {
      if (!isDay(e.d) || fyOf(e.d) !== fy) continue;
      const q = qty(e.q), r = row(codeOf(e.lot) || String(e.n || "ไม่ระบุชื่อ"), e.n, e.s), m = e.d.slice(0, 7);
      if (!q) { bad.push(e.lot || e.n || e.d); continue; }
      r.q += q; r.lots++; (r.m[m] = r.m[m] || { q: 0, w: 0 }).q += q;
    }
    const T = { buy: 0, cost: 0, save: 0, q: 0, lots: 0, sell: 0, sellN: 0, waste: 0, w: 0, xq: 0, n: 0, ok: 0, okq: 0 }, by = M.map(ym => ({ ym, save: 0, q: 0, ok: 0 }));
    for (const r of R.values()) {
      const c = r.p = priceOf(D, fy, r.code);
      for (const [m, x] of Object.entries(r.m)) { const w = qty((D.w || {})[m + "|" + r.code]); x.w = Math.min(w, x.q); if (w > x.q) r.over = 1; r.w += x.w; by[M.indexOf(m)].q += x.q; }
      r.ok = !c.x && has(c.c) && c.b > 0 && !!String(c.src || "").trim();
      r.miss = c.x ? [] : [has(c.c) ? "" : "ต้นทุน", c.b > 0 ? "" : "ราคาเทียบ", c.b > 0 && !String(c.src || "").trim() ? "ที่มาของราคา" : ""].filter(Boolean);
      r.warn = c.b > 0 && c.c > 0 && (c.b / c.c >= 10 || c.c / c.b >= 10);
      if (!r.q) continue;
      T.q += r.q; T.lots += r.lots; T.w += r.w; T.n++;
      if (has(c.s)) { r.sell = c.s * (r.q - r.w); T.sell += r.sell; T.sellN++; }
      if (has(c.c)) T.waste += c.c * r.w;
      if (c.x) { T.xq += r.q; continue; }
      if (!r.ok) continue;
      r.buy = c.b * (r.q - r.w); r.cost = c.c * r.q; r.save = r.buy - r.cost;
      T.buy += r.buy; T.cost += r.cost; T.save += r.save; T.ok++; T.okq += r.q;
      for (const [m, x] of Object.entries(r.m)) { const b = by[M.indexOf(m)]; b.save += c.b * (x.q - x.w) - c.c * x.q; b.ok++; }
    }
    return { fy, R: [...R.values()], T, by, bad };
  }

  /* % เพิ่มลด: เทียบเฉพาะเดือนที่จบแล้ว เพราะเดือนที่ยังไม่จบจะดูลดลงเสมอ · ฐานเป็น 0 หรือติดลบคิด % ไม่ได้ จึงบอกเป็นบาท */
  function delta(now, was) {
    const d = now - was; if (Math.abs(d) < .5) return { k: "e", t: "เท่าเดิม" };
    const k = d > 0 ? "u" : "d", w = d > 0 ? "เพิ่ม" : "ลด"; if (was < .5) return { k, t: `${w} ${baht(Math.abs(d))} บาท` };
    const p = Math.abs(d) / was * 100; return { k, p: d / was * 100, t: `${w} ${p > 999 ? "มากกว่า 999" : p < 10 ? (Math.round(p * 10) / 10) : Math.round(p)}%` };
  }
  function trend(lots, P, D, fy, today) {
    const C = calc(lots, P, D, fy), B = calc(lots, P, D, fy - 1), cur = today.slice(0, 7);
    C.by.forEach((b, i) => { const w = i ? C.by[i - 1] : B.by[11]; b.live = b.ym === cur; b.prev = w.ym; b.dl = b.ok && w.ok && b.ym < cur ? delta(b.save, w.save) : null; });
    C.last = C.by.reduce((l, b, i) => b.ok && b.ym < cur ? i : l, -1);
    // เทียบปีก่อนในช่วงเดือนเดียวกัน ต้องมีข้อมูลครบทุกเดือนทั้งสองปี
    const n = C.by.filter(b => b.ym < cur).length, sum = X => X.by.slice(0, n).reduce((a, b) => a + b.save, 0), full = X => n > 0 && X.by.slice(0, n).every(b => b.ok);
    C.yr = full(C) && full(B) ? { ...delta(sum(C), sum(B)), a: C.by[0].ym, z: C.by[n - 1].ym } : null;
    return C;
  }

  /* ---------- อ่านราคาจากไฟล์ของโรงพยาบาล ---------- */
  // ml = ไฟล์ตั้งราคาต่อซีซี ต้องคูณขนาดบรรจุ
  const FILE = { AB: /ampho\s*b.*eye/i, CZ: /ceftazidime.*eye/i, FZ: /fluconazole.*eye/i, VC: /vancomycin.*eye/i, GC: /ganciclovir.*eye/i, NC: /^3\s*%\s*nacl\s*eye/i, SB: /sodium bicarb.*ear/i, BA: /boric acid.*ear/i, GS: /^glycerine usp.*\b10 ml/i, LG: /^lugol/i, CH: /^chloral hydrate/i, JS: /^joulie/i };
  // วัตถุดิบตามสูตรผลิตในคู่มือสูตรตำรับ ธ.ค. 69: [ชื่อ, จำนวน, รูปแบบชื่อในไฟล์] ต่อจำนวนขวดที่ได้
  const SW = ["SWFI 10 mL", 1, /^sterile water for inj\b.*\b10 ml/i];
  const BOOK = {
    AB: { pg: 7, out: 1, i: [["Amphotericin B 50 mg", 1, /^ยาฉีด amphotericin b\b.*50 mg/i], SW] },
    CZ: { pg: 11, out: 2, i: [["Ceftazidime 1 g", 1, /^ยาฉีด ceftazidime.*1\s*gm/i], ["SWFI 10 mL", 2, SW[2]]] },
    VC: { pg: 13, out: 1, i: [["Vancomycin 500 mg", 1, /^ยาฉีด vancomycin.*500 mg/i], SW] },
    NC: { pg: 19, out: 10, i: [["3% NaCl 500 mL", 1, /^3\s*%\s*nacl(?!\s*eye).*500 ml/i]] },
    GC: { pg: 21, out: 2, i: [["Ganciclovir 500 mg", 1, /^ยาฉีด ganciclovir.*500 mg/i], ["BSS 500 mL", 1, /balanced salt.*500 ml/i]] },
  };
  const SIZE = s => +((String(s || "").match(/\d+(\.\d+)?/) || [0])[0]);
  function readFile(rows, P) {
    const t = v => String(v ?? "").trim(), h = rows.findIndex(r => r.some(c => t(c) === "ชื่อเวชภัณฑ์") && r.some(c => t(c) === "ราคาทุน"));
    if (h < 0) return null;
    const H = rows[h].map(t), n = H.indexOf("ชื่อเวชภัณฑ์"), c = H.indexOf("ราคาทุน"), o = H.findIndex(x => /^ราคา\s*\(OPD\)/.test(x));
    const L = rows.slice(h + 1).map(r => ({ n: t(r[n]).replace(/^\(ยาเตรียม\)\s*/, ""), c: num(r[c]) ?? (+r[c] > 0 ? +(+r[c]).toFixed(2) : ""), s: o < 0 ? "" : num(r[o]) })).filter(r => r.n && !/ยกเลิก/.test(r.n));
    const out = {}, mat = {};
    for (const p of P) {
      const code = String(p.p || "").toUpperCase(), re = FILE[code], hit = re && L.filter(r => re.test(r.n) && r.c > 0);
      if (hit && hit.length === 1) { const k = /ซีซี/.test(hit[0].n) ? SIZE(p.s) : 1; if (k) out[code] = { c: +(hit[0].c * k).toFixed(2), s: has(hit[0].s) ? +(hit[0].s * k).toFixed(2) : "" }; }
      const b = BOOK[code]; if (!b) continue;
      const pr = b.i.map(([, q, r]) => { const x = L.filter(l => r.test(l.n) && l.c > 0); return x.length === 1 ? x[0].c * q : NaN; }), sum = pr.reduce((a, x) => a + x, 0) / b.out;
      if (sum > 0) mat[code] = +sum.toFixed(2);
    }
    return { out, mat };
  }

  /* ---------- ตัวอย่าง: ตัวเลขสมมติทั้งหมด ---------- */
  function demo(P, today) {
    const S = [[120, 260, 300], [20, 75, 60], [60, 140, 120], [45, 110, 100], [15, 40, 30], [500, 900, 800], [15, 35, 30], [15, 30, 30]], y = {}, lots = [], w = {}, fy = fyOf(today);
    P.slice(0, 8).forEach((p, i) => { y[p.p] = { c: S[i][0], b: S[i][1], s: S[i][2], src: "ราคาสมมติ" }; });
    if (P[8]) y[P[8].p] = { c: 20, s: 30, x: 1 };
    monthsOf(fy).concat(monthsOf(fy - 1)).forEach((m, k) => P.slice(0, 9).forEach((p, i) => [5, 19].forEach(d => { const dd = `${m}-${String(d).padStart(2, "0")}`; if (dd <= today && (k + i + d) % 3) lots.push({ d: dd, n: p.n, s: p.s, lot: p.p + "001", q: String(6 + (k * 5 + i * 3 + d) % 11) }); })));
    for (const e of lots) if ((+e.d.slice(5, 7) + e.lot.length + qty(e.q)) % 5 === 0) w[e.d.slice(0, 7) + "|" + codeOf(e.lot)] = 2;
    return { lots, D: { y: { [fy]: y }, w } };
  }

  /* ---------- หน้าจอ ---------- */
  const CSS = `.cv{--pos:light-dark(#7e22ce,#b57bee);--neg:light-dark(#c2410c,#fb923c)}.cv-b{display:flex;flex-wrap:wrap;gap:10px;align-items:end;margin-bottom:14px}.cv-b label{display:grid;gap:2px;font-size:16px}.cv-b select{min-height:44px;font:inherit;font-size:18px}.cv-b .btn:first-of-type{margin-left:auto}
.cv-demo{background:var(--warn);border-radius:14px;padding:10px 16px;font-size:18px;margin:0 0 14px}.cv-n{color:var(--mute);font-size:17px;margin:6px 0 0;line-height:1.45}.cv-er{color:light-dark(#b91c1c,#fca5a5);font-weight:600}
.cv-top{display:grid;grid-template-columns:minmax(0,1.1fr) minmax(0,1fr);gap:20px 32px;align-items:center}.cv-top h3,.cv-g h3,.cv>div .panel>h3{margin:0;font-size:21px;line-height:1.3}.cv-h{font-size:clamp(46px,7vw,72px);font-weight:800;line-height:1.05;margin:4px 0;white-space:nowrap}.cv-h small{font-size:.4em;font-weight:600}
.cv-eq{margin:0;display:grid;gap:2px}.cv-eq div{display:flex;justify-content:space-between;gap:12px;padding:8px 0;border-bottom:1px solid var(--line);font-size:19px}.cv-eq div:last-child{border:0;border-top:2px solid var(--ink);font-weight:700}.cv-eq div:nth-last-child(2){border:0}.cv-eq dd{margin:0;font-variant-numeric:tabular-nums;white-space:nowrap;font-weight:600}
.cv-k{display:grid;grid-template-columns:repeat(auto-fit,minmax(190px,1fr));gap:0 28px;margin:16px 0 0;padding-top:12px;border-top:1px solid var(--line)}.cv-k div{display:flex;flex-direction:column-reverse}.cv-k dt{color:var(--mute);font-size:17px;line-height:1.3}.cv-k dd{margin:0;font-size:28px;font-weight:700;line-height:1.25;white-space:nowrap}.cv-k small{font-size:.62em;font-weight:500}
.cv-g{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:14px;margin:14px 0}.cv-c{position:relative;height:220px;margin:16px 0 30px 58px}.cv-c .gl{position:absolute;left:0;right:0;border-top:1px solid var(--line)}.cv-c .gl.z{border-color:var(--mute)}.cv-c .gl span{position:absolute;right:calc(100% + 8px);top:-.75em;font-size:15px;color:var(--mute);white-space:nowrap;font-variant-numeric:tabular-nums}
.cv-c .bs{position:absolute;inset:0;display:grid;grid-template-columns:repeat(12,minmax(0,1fr))}.cv-c button{position:relative;border:0;background:none;padding:0;font:inherit;color:inherit;cursor:pointer}.cv-c button:disabled{cursor:default}.cv-c button::before{content:"";position:absolute;left:50%;top:0;bottom:0;width:min(24px,70%);transform:translateX(-50%);background:var(--track);border-radius:12px;opacity:.75}.cv-c button i{position:absolute;left:50%;width:min(24px,70%);transform:translateX(-50%);background:color-mix(in oklab,var(--pos) 45%,var(--card));border-radius:12px;min-height:6px}.cv-c button i.n{background:color-mix(in oklab,var(--neg) 50%,var(--card))}.cv-c button[aria-pressed=true] i{background:var(--pos)}.cv-c button[aria-pressed=true] i.n{background:var(--neg)}.cv-c button[aria-pressed=true] span{color:var(--ink);font-weight:700}.cv-c button:disabled::before{opacity:.35}[data-motion=on] .cv-c:not(.still) i{animation:cvg .7s cubic-bezier(.22,1,.36,1) backwards;transform-origin:bottom}@keyframes cvg{from{clip-path:inset(100% 0 0 0)}}
.cv-mh{display:flex;flex-wrap:wrap;gap:4px 14px;align-items:center;margin:6px 0 30px}.cv-mh strong{font-size:34px;line-height:1.1}.cv-mh strong small{font-size:.55em;font-weight:600}.cv-mh p{margin:0;flex-basis:100%;color:var(--mute);font-size:17px}
.cv-d{display:inline-flex;align-items:center;gap:6px;border-radius:999px;padding:4px 12px;font-size:17px;font-weight:700;line-height:1.3;white-space:nowrap;background:light-dark(#e3f5ea,#12351f);color:light-dark(#166534,#86efac)}.cv-d.d{background:light-dark(#fdeaea,#431b1b);color:light-dark(#b91c1c,#fca5a5)}.cv-d.e{background:var(--soft);color:var(--ink)}.cv-hd{display:flex;flex-wrap:wrap;gap:4px 10px;align-items:center;margin:6px 0 0;font-size:17px;color:var(--mute)}
.cv-c button span{position:absolute;top:calc(100% + 4px);left:50%;transform:translateX(-50%);font-size:14px;color:var(--mute);white-space:nowrap}.cv-c button b{position:absolute;z-index:2;left:50%;transform:translate(-50%,-6px);font-size:16px;line-height:1.4;padding:2px 10px;border-radius:8px;background:light-dark(#1b1622,#f3edf8);color:light-dark(#fff,#1b1622);white-space:nowrap}.cv-c button:nth-child(1) b{left:0;transform:translateY(-6px)}.cv-c button:nth-child(12) b{left:auto;right:0;transform:translateY(-6px)}.cv-c button:is(:hover,:focus-visible) i{filter:brightness(1.15)}
.cv-t{position:absolute;z-index:3;pointer-events:none;background:var(--card);border:1px solid var(--line);border-radius:10px;box-shadow:var(--sh);padding:8px 12px;font-size:16px;line-height:1.35;white-space:nowrap}.cv-t b{display:block;font-size:19px}
.cv-l{list-style:none;margin:14px 0 0;padding:0;display:grid;gap:10px}.cv-l li{display:grid;grid-template-columns:minmax(0,1fr) auto;gap:3px 10px;font-size:18px;line-height:1.25}.cv-l b{font-variant-numeric:tabular-nums}.cv-l u{grid-column:1/-1;height:10px;display:block;text-decoration:none}.cv-l i{display:block;height:100%;width:var(--h);min-width:3px;background:var(--pos);border-radius:0 4px 4px 0}.cv-l i.n{background:var(--neg)}
.cv-w{width:100%;border-collapse:collapse;font-size:18px}.cv-w :is(th,td){padding:7px 8px;border-bottom:1px solid var(--line);text-align:left;vertical-align:top}.cv-w th{font-size:16px;color:var(--mute);font-weight:600;vertical-align:bottom}.cv-w .r{text-align:right;font-variant-numeric:tabular-nums;white-space:nowrap}.cv-w tfoot td{font-weight:700;border-top:2px solid var(--ink)}.cv-w small{display:block;color:var(--mute);font-size:15px;line-height:1.3}.cv-w input:not([type=checkbox]){font:inherit;min-height:44px;width:100%;min-width:88px}.cv-w input.src{min-width:190px}.cv-w input[type=checkbox]{width:24px;height:24px;margin:10px}.cv-w input[aria-invalid=true]{border-color:#dc2626;outline:2px solid #dc2626}
.cv details{margin-top:14px}.cv summary{cursor:pointer;min-height:44px;display:flex;align-items:center;font-size:19px;font-weight:700}.cv summary::before{content:"";width:8px;height:8px;margin:0 12px 0 4px;border:solid var(--mute);border-width:0 2.5px 2.5px 0;transform:rotate(-45deg);flex:none}.cv details[open]>summary::before{transform:rotate(45deg)}.cv-g details{margin-top:6px}.cv-g summary{font-size:17px;font-weight:600}
@media(max-width:900px){.cv-top,.cv-g{grid-template-columns:minmax(0,1fr)}.cv-b .btn:first-of-type{margin-left:0}}@media(max-width:560px){.cv-c{margin-left:50px}.cv-c button span{font-size:12px}.cv-c button:nth-child(even):not([aria-pressed=true]) span,.cv-c button[aria-pressed=true]+button span,.cv-c button:has(+[aria-pressed=true]) span{display:none}}
.cvh{display:grid;grid-template-columns:repeat(auto-fit,minmax(200px,1fr));gap:14px 32px;align-items:end}.cvh p{margin:4px 0 0}.cvh b{font-size:26px}.cvh .cv-d{margin-top:4px;font-size:16px}`;

  const store = A => A.ST.cost = Object.assign({ y: {}, w: {} }, A.ST.cost);
  const prods = A => { const P = (A.ST.plog || {}).prod; return Array.isArray(P) && P.length ? P : ((window.ARHF || {}).pl || {}).P0 || []; };
  const needP = A => prods(A).length ? null : A.loadMod ? A.loadMod("pl").catch(() => {}) : null;
  const can = () => !window.ARHC || window.ARHC.cost().admin;
  const S = { m: -1, fy: 0, demo: false, mat: {}, wm: "", msg: "" };
  const style = () => { if (document.getElementById("cv-css")) return; const s = document.createElement("style"); s.id = "cv-css"; s.textContent = CSS; document.head.appendChild(s); };

  const span = (fy, today) => { const M = monthsOf(fy), end = fyOf(today) === fy ? today.slice(0, 7) : M[11]; return `${monTh(M[0])} – ${monTh(end)}`; };
  const source = (A, dm) => { const t = A.todayISO(), d = dm && demo(prods(A), t); return d ? { lots: d.lots, D: d.D } : { lots: (A.ST.plog || {}).e || [], D: store(A) }; };

  function nice(v) { const p = 10 ** Math.floor(Math.log10(v)), n = v / p; return (n <= 1 ? 1 : n <= 2 ? 2 : n <= 2.5 ? 2.5 : n <= 5 ? 5 : 10) * p; }
  function scale(V) { const hi = Math.max(0, ...V), lo = Math.min(0, ...V), st = nice(Math.max((hi - lo) / 4, 1)), a = Math.floor(lo / st) * st, z = Math.max(Math.ceil(hi / st) * st, a + st), T = []; for (let t = a; t <= z + st / 2; t += st) T.push(t); return { a, z, T }; }
  const chip = d => d ? `<span class="cv-d ${d.k}"><span aria-hidden="true">${{ u: "▲", d: "▼", e: "=" }[d.k]}</span>${d.t}</span>` : "";
  function chart(C, still) {
    const V = C.by.map(b => b.save), { a, z, T } = scale(V), y = v => (z - v) / (z - a) * 100;
    if (!(C.by[S.m] || {}).ok) S.m = C.last >= 0 ? C.last : C.by.findIndex(b => b.ok);
    const x = C.by[S.m], why = x.live ? "เดือนนี้ยังไม่จบ จึงยังไม่เทียบ %" : x.dl ? `เทียบกับ ${monTh(x.prev)}` : `ไม่มียอดของ ${monTh(x.prev)} ให้เทียบ`;
    return `<div class="cv-mh"><strong>${baht(x.save)} <small>บาท</small></strong>${chip(x.dl)}<p>${monTh(x.ym)} · ${why}</p></div><div class="cv-c${still ? " still" : ""}" role="group" aria-label="ยอดประหยัดสุทธิรายเดือน เลือกเดือนเพื่อดูยอดและเปอร์เซ็นต์">${T.map(t => `<div class="gl${t ? "" : " z"}" style="top:${y(t)}%"><span>${baht(t)}</span></div>`).join("")}<div class="bs">${C.by.map((b, i) => {
      const s = b.save, top = y(Math.max(s, 0)), h = Math.abs(y(s) - y(0));
      return `<button type="button" data-m="${i}"${b.ok ? ` aria-pressed="${i === S.m}"` : " disabled"} aria-label="${monTh(b.ym)} ${b.ok ? `${baht(s)} บาท ${b.dl ? b.dl.t : ""}` : "ไม่มียอด"}">${b.ok ? `<i class="${s < 0 ? "n" : ""}" style="top:${top}%;height:${h}%;animation-delay:${i * 50}ms"></i>${i === S.m ? `<b style="bottom:${100 - top}%">${baht(s)}</b>` : ""}` : ""}<span>${MON[+b.ym.slice(5) - 1]}</span></button>`;
    }).join("")}</div></div>`;
  }
  let figC = null;
  const month = (C, today) => C.by.find(b => b.ym === today.slice(0, 7));

  function figures(A) {
    const { esc } = A, t = A.todayISO(), X = source(A, S.demo), C = figC = trend(X.lots, prods(A), X.D, S.fy, t), T = C.T, now = month(C, t);
    const made = C.R.filter(r => r.q), ok = made.filter(r => r.ok).sort((a, b) => b.save - a.save), no = made.filter(r => !r.ok && !r.p.x), x = made.filter(r => r.p.x), mx = Math.max(1, ...ok.map(r => Math.abs(r.save)));
    const loss = ok.filter(r => r.save < 0), from = [...new Set(ok.map(r => r.p.from).filter(y => y !== S.fy))];
    const hero = T.ok ? `<h3>${T.save < 0 ? "ผลิตเองแพงกว่าซื้อ" : "ประหยัดได้สุทธิ"} ปีงบ ${S.fy}</h3><p class="cv-h">${baht(Math.abs(T.save))} <small>บาท</small></p><p class="cv-n">${span(S.fy, t)}${now ? ` · เดือนนี้ ${now.ok ? baht(now.save) + " บาท" : "ยังไม่มียอด"}` : ""}</p><p class="cv-hd">${C.yr ? `${chip(C.yr)}เทียบปีงบ ${S.fy - 1} ช่วง ${MON[+C.yr.a.slice(5) - 1]} – ${MON[+C.yr.z.slice(5) - 1]}` : "ยังเทียบกับปีงบก่อนไม่ได้ เพราะข้อมูลไม่ครบทุกเดือน"}</p>`
      : `<h3>ยังคิดยอดประหยัดปีงบ ${S.fy} ไม่ได้</h3><p class="cv-n">${made.length ? "ต้องมีต้นทุน ราคาเทียบ และที่มาของราคาเทียบ อย่างน้อย 1 รายการ ใส่ได้ในส่วนตั้งราคาด้านล่าง" : "ยังไม่มีบันทึกการผลิตที่มีจำนวนในปีงบนี้"}</p>`;
    const notes = [
      made.length ? `ยอดประหยัดคิดจาก ${T.ok} ใน ${T.n} รายการที่ผลิต (${T.q ? Math.round(T.okq / T.q * 100) : 0}% ของจำนวน)` : "",
      no.length ? `ยังไม่ได้คิด: ${no.map(r => `${esc(r.n)} (ขาด${r.miss.join(" ")})`).join(", ")}` : "",
      x.length ? `ไม่มีจำหน่ายในท้องตลาด ไม่นำมาคิดยอดประหยัด: ${x.map(r => `${esc(r.n)} ${r.q.toLocaleString("th-TH")}`).join(", ")}` : "",
      from.length ? `บางรายการใช้ราคาของปีงบ ${from.join(", ")} เพราะปีงบ ${S.fy} ยังไม่ได้ใส่` : "",
      C.bad.length ? `${C.bad.length} Lot ไม่มีจำนวนในบันทึก จึงไม่ได้นับ: ${C.bad.slice(0, 6).map(esc).join(", ")}${C.bad.length > 6 ? " …" : ""}` : "",
    ].filter(Boolean);
    return `<div class="panel"><div class="cv-top"><div>${hero}</div>${T.ok ? `<dl class="cv-eq"><div><dt>ถ้าต้องซื้อจำนวนเท่านี้</dt><dd>${baht(T.buy)}</dd></div><div><dt>ต้นทุนผลิตเอง</dt><dd>− ${baht(T.cost)}</dd></div><div><dt>ส่วนต่าง (บาท)</dt><dd>${baht(T.save)}</dd></div></dl>` : ""}</div>
<dl class="cv-k"><div><dt>ผลิตได้ทั้งหมด ${T.lots.toLocaleString("th-TH")} Lot</dt><dd>${T.q.toLocaleString("th-TH")} <small>ขวด/กระปุก</small></dd></div><div><dt>มูลค่าตามราคาจำหน่ายในระบบ${T.sellN < T.n ? ` (${T.sellN} ใน ${T.n} รายการ)` : ""}</dt><dd>${T.sellN ? `${baht(T.sell)} <small>บาท</small>` : "–"}</dd></div><div><dt>ต้นทุนของยาที่ทิ้ง ${T.w.toLocaleString("th-TH")} ขวด/กระปุก</dt><dd>${baht(T.waste)} <small>บาท</small></dd></div></dl>
${notes.map(n => `<p class="cv-n">${n}</p>`).join("")}</div>
${T.ok ? `<div class="cv-g"><div class="panel"><h3>ยอดประหยัดสุทธิรายเดือน (บาท)</h3><div id="cvc">${chart(C)}</div><details><summary>ดูเป็นตาราง</summary><table class="cv-w"><thead><tr><th>เดือน</th><th class="r">ผลิต</th><th class="r">ประหยัด (บาท)</th><th class="r">เทียบเดือนก่อน</th></tr></thead><tbody>${C.by.filter(b => b.q).map(b => `<tr><td>${monTh(b.ym)}</td><td class="r">${b.q.toLocaleString("th-TH")}</td><td class="r">${b.ok ? baht(b.save) : "–"}</td><td class="r">${b.dl ? b.dl.t : b.live ? "ยังไม่จบเดือน" : "–"}</td></tr>`).join("")}</tbody></table></details></div>
<div class="panel"><h3>${ok.length > 10 ? "10 รายการที่ประหยัดมากที่สุด" : "ยอดประหยัดแต่ละรายการ"} (บาท)</h3><ul class="cv-l">${ok.slice(0, 10).map(r => `<li><span>${esc(r.n)}</span><b>${baht(r.save)}</b><u><i class="${r.save < 0 ? "n" : ""}" style="--h:${Math.abs(r.save) / mx * 100}%"></i></u></li>`).join("")}</ul>${loss.length ? `<p class="cv-n">ซื้อถูกกว่าผลิตเอง: ${loss.map(r => esc(r.n)).join(", ")}</p>` : ""}</div></div>
<div class="panel"><h3>รายละเอียดแต่ละรายการ</h3><div class="scroll">${table(C, esc)}</div></div>` : ""}`;
  }
  function table(C, esc) {
    const R = C.R.filter(r => r.q).sort((a, b) => (b.ok - a.ok) || (b.save || 0) - (a.save || 0) || b.q - a.q), T = C.T;
    return `<table class="cv-w"><thead><tr><th>รายการ</th><th class="r">ผลิต</th><th class="r">ทิ้ง</th><th class="r">ต้นทุน/หน่วย</th><th class="r">ราคาเทียบ/หน่วย</th><th class="r">ประหยัดสุทธิ</th></tr></thead><tbody>${R.map(r => `<tr><td>${esc(r.n)} ${esc(r.s)}${r.p.src && r.ok ? `<small>ราคาเทียบ: ${esc(r.p.src)}</small>` : ""}</td><td class="r">${r.q.toLocaleString("th-TH")}</td><td class="r">${r.w.toLocaleString("th-TH")}</td><td class="r">${unit(r.p.c)}</td><td class="r">${r.p.x ? "ไม่มีขาย" : unit(r.p.b)}</td><td class="r">${r.ok ? baht(r.save) : "–"}</td></tr>`).join("")}</tbody><tfoot><tr><td colspan="5">รวมรายการที่มีราคาครบ (บาท)</td><td class="r">${baht(T.save)}</td></tr></tfoot></table>`;
  }

  function settings(A) {
    const { esc } = A, D = store(A), lots = (A.ST.plog || {}).e || [], C = calc(lots, prods(A), D, S.fy), ed = can(), dis = ed ? "" : " disabled", sh = window.ARHC && window.ARHC.cost();
    const M = monthsOf(S.fy).filter(m => C.R.some(r => r.m[m])); if (!M.includes(S.wm)) S.wm = M[M.length - 1] || "";
    const f = (r, k, v, c = "") => `<input class="${c}" data-cv="${k}" data-c="${esc(r.code)}" value="${esc(v ?? "")}" ${k === "src" ? 'maxlength="120" placeholder="เช่น ใบเสนอราคา บริษัท… ม.ค. 70"' : 'inputmode="decimal"'} aria-label="${({ c: "ต้นทุน", b: "ราคาเทียบ", src: "ที่มาของราคาเทียบ", s: "ราคาในระบบ" })[k]} ${esc(r.n)}"${dis || (r.p.x && (k === "b" || k === "src") ? " disabled" : "")}>`;
    const R = C.R.slice().sort((a, b) => (b.q > 0) - (a.q > 0));
    return `<details id="cvp"><summary>ตั้งราคา ปีงบ ${S.fy}</summary>
<p class="cv-n"><b>ต้นทุน</b> คือค่าวัตถุดิบ ขวด ฉลาก และค่าแรงต่อ 1 ขวด/กระปุก · <b>ราคาเทียบ</b> คือราคาที่โรงพยาบาลต้องจ่ายถ้าไม่ผลิตเอง ต้องบอกที่มา เพื่อให้ตอบผู้บริหารได้ · <b>ราคาในระบบ</b> คือราคาจำหน่าย OPD</p>
<p class="cv-n" id="cvst">${!sh ? "ราคาเก็บในเครื่องนี้" : sh.err ? `<span class="cv-er">ราคายังอยู่ในเครื่องนี้เท่านั้น: ${esc(sh.err)}</span>` : ed ? "ทุกคนที่เข้าสู่ระบบเห็นราคาชุดนี้ แก้ได้เฉพาะผู้ดูแลระบบ" : "แก้ราคาได้เฉพาะผู้ดูแลระบบ"}${D.f ? ` · เติมจากไฟล์ ${esc(D.f.n)} (${A.thDate(D.f.d)})` : ""}</p>
${ed ? `<div class="cv-b" style="margin:10px 0"><button type="button" class="btn ghost" id="cvu" style="margin:0">เติมราคาจากไฟล์ยาของโรงพยาบาล</button><input type="file" id="cvf" accept=".xls,.xlsx,.csv" hidden></div>` : ""}<p class="cv-n" id="cvm" role="status">${esc(S.msg)}</p>
<div class="scroll"><table class="cv-w"><thead><tr><th>รายการ</th><th>ต้นทุน (บาท)</th><th>ราคาเทียบ (บาท)</th><th>ที่มาของราคาเทียบ</th><th>ราคาในระบบ (บาท)</th><th>ไม่มีขายในท้องตลาด</th></tr></thead><tbody>${R.map(r => {
      const b = BOOK[r.code], m = S.mat[r.code], low = m && has(r.p.c) && r.p.c < m;
      return `<tr><td>${esc(r.n)} ${esc(r.s)}<small>${[r.q ? `ผลิต ${r.q.toLocaleString("th-TH")} ในปีงบนี้` : "ยังไม่ผลิตในปีงบนี้", r.p.from !== S.fy ? `ใช้ราคาปีงบ ${r.p.from}` : ""].filter(Boolean).join(" · ")}</small>${m ? `<small${low ? ' class="cv-er"' : ""}>เฉพาะวัตถุดิบตามคู่มือหน้า ${b.pg}: ${unit(m)} บาท${low ? " สูงกว่าต้นทุนที่ใส่ ตรวจอีกครั้ง" : ""}</small>` : ""}${r.warn ? `<small class="cv-er">ต้นทุนกับราคาเทียบต่างกัน 10 เท่าขึ้นไป ตรวจอีกครั้ง</small>` : ""}</td><td>${f(r, "c", r.p.c)}</td><td>${f(r, "b", r.p.b)}</td><td>${f(r, "src", r.p.src, "src")}</td><td>${f(r, "s", r.p.s)}</td><td><input type="checkbox" data-cv="x" data-c="${esc(r.code)}" aria-label="${esc(r.n)} ไม่มีขายในท้องตลาด"${r.p.x ? " checked" : ""}${dis}></td></tr>`;
    }).join("")}</tbody></table></div></details>
<details id="cvw"><summary>บันทึกยาที่ทิ้ง (หมดอายุหรือเสียหาย)</summary>${M.length ? `<div class="cv-b" style="margin:6px 0"><label>ยาที่ผลิตในเดือน<select id="cvwm">${M.map(m => `<option value="${m}"${m === S.wm ? " selected" : ""}>${monTh(m)}</option>`).join("")}</select></label></div><p class="cv-n" id="cvwe" role="status"></p><table class="cv-w" style="max-width:640px"><thead><tr><th>รายการ</th><th class="r">ผลิต</th><th>ทิ้ง</th></tr></thead><tbody>${C.R.filter(r => r.m[S.wm]).map(r => { const k = S.wm + "|" + r.code; return `<tr><td>${esc(r.n)}${qty(D.w[k]) > r.m[S.wm].q ? `<small class="cv-er">จำนวนที่ทิ้งมากกว่าที่ผลิต ตรวจอีกครั้ง</small>` : ""}</td><td class="r">${r.m[S.wm].q.toLocaleString("th-TH")}</td><td><input data-w="${esc(k)}" data-max="${r.m[S.wm].q}" value="${esc(D.w[k] ?? "")}" inputmode="numeric" aria-label="จำนวนที่ทิ้ง ${esc(r.n)}"${dis}></td></tr>`; }).join("")}</tbody></table>` : `<p class="cv-n">ยังไม่มีบันทึกการผลิตในปีงบนี้</p>`}</details>`;
  }

  /* ---------- รายงาน A4 หน้าเดียว ---------- */
  function report(A) {
    const { esc } = A, t = A.todayISO(), X = source(A, S.demo), C = trend(X.lots, prods(A), X.D, S.fy, t), T = C.T;
    if (!T.q) return { empty: true };
    const V = C.by.map(b => b.save), { a, z, T: K } = scale(V), y = v => 20 + (z - v) / (z - a) * 106, no = C.R.filter(r => r.q && !r.ok && !r.p.x), x = C.R.filter(r => r.q && r.p.x), many = C.R.filter(r => r.q).length > 16;
    const svg = `<svg viewBox="0 0 680 150" width="100%">${K.map(k => `<line x1="60" x2="680" y1="${y(k)}" y2="${y(k)}" stroke="${k ? "#ddd" : "#555"}"/><text x="54" y="${y(k) + 5}" text-anchor="end">${baht(k)}</text>`).join("")}${C.by.map((b, i) => { const cx = 86 + i * 51.5; return `${b.ok ? `<rect x="${cx - 12}" width="24" y="${y(Math.max(b.save, 0))}" height="${Math.abs(y(b.save) - y(0))}" fill="${b.save < 0 ? "#c2410c" : "#633974"}"/>${b.dl ? `<text class="p" x="${cx}" y="${y(Math.max(b.save, 0)) - 4}" text-anchor="middle">${b.dl.p == null ? "" : `${b.dl.k === "u" ? "▲" : "▼"}${Math.min(999, Math.round(Math.abs(b.dl.p)))}%`}</text>` : ""}` : ""}<text x="${cx}" y="144" text-anchor="middle">${monTh(b.ym)}</text>`; }).join("")}</svg>`;
    return { name: `รายงานความคุ้มค่ายาผลิตเอง-ปีงบ${S.fy}${S.demo ? "-ตัวอย่าง" : ""}.html`, html: `<!DOCTYPE html><html lang=th><head><meta charset=utf-8><title>รายงานความคุ้มค่ายาผลิตเอง ปีงบ ${S.fy}</title><style>${A.PCSS}
@page{size:A4 portrait;margin:12mm 14mm}body{font-size:${many ? 12 : 14}pt;line-height:1.15}header{text-align:center;min-height:17mm}h1{font-size:20pt;margin:0;line-height:1.1}header p,.n{margin:0}.dm{border:1.2pt solid #000;text-align:center;font-weight:700;margin:1mm 0;padding:.5mm}.k{display:grid;grid-template-columns:1.25fr 1fr 1fr;gap:5mm;border-block:1pt solid #000;padding:2mm 0;margin:2mm 0}.k div{display:flex;flex-direction:column}.k b{font-size:20pt;line-height:1.1}.k div:first-child b{font-size:28pt;color:#633974}h2{font-size:15pt;margin:2mm 0 1mm}svg text{font:11px THSarabunX,sans-serif;font-size:15px}svg text.p{font-size:13px;font-weight:700}
table{width:100%;border-collapse:collapse}th,td{border-bottom:.5pt solid #999;padding:.5mm 1mm;text-align:left;vertical-align:top}th{border-bottom:1pt solid #000;vertical-align:bottom}.r{text-align:right;white-space:nowrap}td small{display:block;font-size:.8em;color:#333;line-height:1}tfoot td{font-weight:700;border-top:1pt solid #000}.n{font-size:.88em;margin-top:1mm}.sg{display:grid;grid-template-columns:1fr 1fr;text-align:center;margin-top:8mm}tr{break-inside:avoid}
@media screen{body{width:182mm;margin:8mm auto;max-width:96vw}}</style></head><body><header>${A.printLogo(16)}<h1>รายงานความคุ้มค่ายาผลิตเอง ปีงบประมาณ ${S.fy}</h1><p>งานผลิตยา กลุ่มงานเภสัชกรรม โรงพยาบาลอรัญประเทศ</p><p>${span(S.fy, t)} · พิมพ์ ${A.thDate(t)}</p></header>${S.demo ? `<div class=dm>ตัวเลขสมมติทั้งหมด ใช้ดูรูปแบบรายงานเท่านั้น</div>` : ""}
<div class=k><div>${T.ok ? `${T.save < 0 ? "ผลิตเองแพงกว่าซื้อ" : "ประหยัดได้สุทธิ"}<b>${baht(Math.abs(T.save))} บาท</b>` : `ยอดประหยัด<b>ยังคิดไม่ได้</b>`}</div><div>ถ้าต้องซื้อ<b>${T.ok ? baht(T.buy) : "–"}</b></div><div>ต้นทุนผลิตเอง<b>${T.ok ? baht(T.cost) : "–"}</b></div></div>
<p class=n>ผลิต ${T.q.toLocaleString("th-TH")} ขวด/กระปุก จาก ${T.lots.toLocaleString("th-TH")} Lot${T.sellN ? ` · มูลค่าตามราคาจำหน่ายในระบบ ${baht(T.sell)} บาท (${T.sellN} ใน ${T.n} รายการ)` : ""} · ต้นทุนของยาที่ทิ้ง ${baht(T.waste)} บาท${C.yr ? ` · ${C.yr.t} จากปีงบ ${S.fy - 1} ช่วง ${MON[+C.yr.a.slice(5) - 1]}–${MON[+C.yr.z.slice(5) - 1]}` : ""}</p>
${T.ok ? `<h2>ยอดประหยัดสุทธิรายเดือน (บาท) และ % เทียบเดือนก่อน</h2>${svg}` : ""}<h2>รายละเอียดแต่ละรายการ</h2>${table(C, esc)}
<p class=n>วิธีคิด: ประหยัดสุทธิ = ราคาเทียบ × (จำนวนผลิต − จำนวนทิ้ง) − ต้นทุน × จำนวนผลิต คิดจาก ${T.ok} ใน ${T.n} รายการที่มีราคาครบ</p>${no.length ? `<p class=n>ยังไม่ได้คิด: ${no.map(r => `${esc(r.n)} (ขาด${r.miss.join(" ")})`).join(", ")}</p>` : ""}${x.length ? `<p class=n>ไม่มีจำหน่ายในท้องตลาด โรงพยาบาลต้องผลิตเอง: ${x.map(r => `${esc(r.n)} ${r.q.toLocaleString("th-TH")}`).join(", ")}</p>` : ""}${C.bad.length ? `<p class=n>${C.bad.length} Lot ไม่มีจำนวนในบันทึก จึงไม่ได้นับ</p>` : ""}
<div class=sg><div>ลงชื่อ ........................................ ผู้จัดทำ</div><div>ลงชื่อ ........................................ ผู้ตรวจสอบ</div></div>${A.PJS}</body></html>` };
  }

  async function mount(el, A) {
    style(); await needP(A);
    const D0 = store(A), t = A.todayISO(), cur = fyOf(t), YS = () => [...new Set([cur, cur - 1, ...((A.ST.plog || {}).e || []).filter(e => isDay(e.d)).map(e => fyOf(e.d)), ...Object.keys(D0.y).map(Number)])].filter(y => y <= cur).sort((a, b) => b - a);
    S.fy = S.fy || cur;
    el.className = "cv";
    el.innerHTML = `<div class="cv-b"><label>ปีงบประมาณ<select id="cvy"></select></label><button type="button" class="btn" id="cvr"><svg class="i"><use href="#i-print"/></svg>พิมพ์รายงานผู้บริหาร</button><button type="button" class="btn ghost" id="cvk"><svg class="i"><use href="#i-save"/></svg>บันทึกไฟล์</button><button type="button" class="btn ghost" id="cvd" aria-pressed="false"></button></div><p class="cv-n" id="cvpm" role="status"></p><p class="cv-demo" id="cvdb"><b>ตัวอย่าง:</b> ราคาและจำนวนทั้งหมดในหน้านี้เป็นตัวเลขสมมติ ไม่ใช่ของโรงพยาบาล และไม่ถูกบันทึก</p><div id="cvx"></div><div class="panel" id="cvs" style="margin-top:14px"></div>`;
    const $ = s => el.querySelector(s);
    const fig = () => { $("#cvx").innerHTML = figures(A); };
    const set = () => { const o = ["cvp", "cvw"].filter(i => { const d = $("#" + i); return d && d.open; }); $("#cvs").innerHTML = settings(A); for (const i of o) $("#" + i).open = true; };
    const all = () => { $("#cvy").innerHTML = YS().map(y => `<option${y === S.fy ? " selected" : ""}>${y}</option>`).join(""); $("#cvd").textContent = S.demo ? "กลับไปข้อมูลจริง" : "ดูตัวอย่าง"; $("#cvd").setAttribute("aria-pressed", S.demo); $("#cvdb").hidden = !S.demo; $("#cvs").hidden = S.demo; fig(); set(); };
    // ข้อมูลจากเครื่องอื่นมาถึง: ไม่วาดช่องกรอกทับขณะกำลังพิมพ์
    el.paint = () => { if ($("#cvs").contains(document.activeElement) && /INPUT|SELECT/.test(document.activeElement.tagName)) fig(); else all(); };
    const done = () => { A.save(); fig(); A.renderOv(["m"]); };
    $("#cvy").onchange = e => { S.fy = +e.target.value; S.msg = ""; S.m = -1; all(); };
    $("#cvd").onclick = () => { S.demo = !S.demo; S.m = -1; if (S.demo) S.fy = cur; all(); };
    $("#cvr").onclick = () => A.printDocTo(report(A), $("#cvpm")); $("#cvk").onclick = () => A.printDocTo(report(A), $("#cvpm"), true);
    const tip = e => {
      const b = e.target.closest && e.target.closest(".cv-c button"), o = $(".cv-t"); if (o) o.remove(); if (!b || b.disabled || +b.dataset.m === S.m || e.type === "pointerout" || e.type === "focusout") return;
      const box = b.closest(".cv-c"), x = figC.by[+b.dataset.m], d = document.createElement("div"), v = document.createElement("b"); d.className = "cv-t";
      v.textContent = x.ok ? baht(x.save) + " บาท" : "ไม่มียอดที่คิดได้"; d.append(v, `${monTh(x.ym)} · ผลิต ${x.q.toLocaleString("th-TH")}${x.dl ? ` · ${x.dl.t}` : ""}`); box.append(d);
      d.style.left = Math.max(0, Math.min(box.clientWidth - d.offsetWidth, b.offsetLeft + b.offsetWidth / 2 - d.offsetWidth / 2)) + "px"; d.style.top = "-14px";
    };
    $("#cvx").addEventListener("click", e => { const b = e.target.closest(".cv-c button"); if (!b) return; S.m = +b.dataset.m; $("#cvc").innerHTML = chart(figC, 1); $(`.cv-c [data-m="${S.m}"]`).focus({ preventScroll: true }); });
    for (const t of ["pointerover", "pointerout", "focusin", "focusout"]) $("#cvx").addEventListener(t, tip);
    $("#cvs").addEventListener("change", async e => {
      const i = e.target, D = store(A);
      if (i.id === "cvwm") { S.wm = i.value; set(); return; }
      if (i.id === "cvf") { const f = i.files[0]; i.value = ""; if (f) await upload(f); return; }
      if (!can()) return;
      if (i.dataset.w) {
        const v = num(i.value), mx = +i.dataset.max, ok = v !== null && (v === "" || (v <= mx && Number.isInteger(v)));
        i.setAttribute("aria-invalid", !ok); $("#cvwe").innerHTML = ok ? "" : `<span class="cv-er">ยังไม่บันทึก: ใส่จำนวนเต็ม 0 ถึง ${mx}</span>`;
        if (ok) { if (v) D.w[i.dataset.w] = v; else delete D.w[i.dataset.w]; done(); } return;
      }
      const k = i.dataset.cv, c = i.dataset.c; if (!k) return;
      let v = k === "x" ? (i.checked ? 1 : "") : k === "src" ? i.value.trim().slice(0, 120) : num(i.value);
      const er = v === null ? "ใส่ตัวเลขไม่ติดลบ ทศนิยมไม่เกิน 2 ตำแหน่ง ไม่เกิน 1,000,000" : k === "b" && v === 0 ? "ราคาเทียบต้องมากกว่า 0" : "";
      if (k !== "x") i.setAttribute("aria-invalid", !!er); $("#cvm").innerHTML = er ? `<span class="cv-er">ยังไม่บันทึก: ${er}</span>` : ""; if (er) return;
      const o = priceOf(D, S.fy, c); delete o.from; if (v === "") delete o[k]; else o[k] = v;
      (D.y[S.fy] = D.y[S.fy] || {})[c] = o; done();
      const nx = document.activeElement, key = nx && nx.dataset && nx.dataset.cv ? [nx.dataset.cv, nx.dataset.c] : null; set();
      if (key) { const n = [...el.querySelectorAll("[data-cv]")].find(n => n.dataset.cv === key[0] && n.dataset.c === key[1]); if (n) n.focus(); }
    });
    $("#cvs").addEventListener("click", e => { if (e.target.closest("#cvu")) $("#cvf").click(); });
    async function upload(f) {
      const say = t => { S.msg = t; $("#cvm").textContent = t; }; say("กำลังอ่านไฟล์…");
      try {
        const r = readFile(await A.readRows(f), prods(A)); if (!r) return say("ไม่พบคอลัมน์ ชื่อเวชภัณฑ์ กับ ราคาทุน ในไฟล์นี้ ราคาเดิมไม่เปลี่ยน");
        const D = store(A), dif = []; let n = 0; S.mat = r.mat;
        for (const [c, x] of Object.entries(r.out)) {
          const o = priceOf(D, S.fy, c), own = o.from === S.fy; delete o.from; let ch = 0;
          for (const k of ["c", "s"]) if (has(x[k])) { if (!has(o[k]) || !own && o[k] !== x[k]) { o[k] = x[k]; n++; ch = 1; } else if (o[k] !== x[k]) dif.push(`${(prods(A).find(p => String(p.p).toUpperCase() === c) || {}).n} ${k === "c" ? "ต้นทุน" : "ราคาในระบบ"} ในไฟล์ ${unit(x[k])}`); }
          if (ch) (D.y[S.fy] = D.y[S.fy] || {})[c] = o;
        }
        if (n) D.f = { n: f.name.slice(0, 100), d: A.todayISO() };
        done(); set(); if (window.ARHC) window.ARHC.soon();
        const miss = prods(A).filter(p => p.p && !r.out[String(p.p).toUpperCase()]).map(p => p.n);
        say(`เติมราคา ${n} ช่อง จากไฟล์นี้${dif.length ? ` · ไม่แก้ค่าที่ใส่ไว้แล้ว: ${dif.join(", ")}` : ""}${miss.length ? ` · ไม่พบในไฟล์: ${miss.join(", ")}` : ""} · ราคาเทียบต้องใส่เอง`);
      } catch { say("อ่านไฟล์นี้ไม่ได้ ใช้ไฟล์ .xls, .xlsx หรือ .csv ราคาเดิมไม่เปลี่ยน"); }
    }
    all();
  }

  /* การ์ดหน้าหลัก */
  function card(A, dm) {
    style(); const t = A.todayISO(), X = source(A, dm), C = trend(X.lots, prods(A), X.D, fyOf(t), t), T = C.T, now = C.by[C.last], box = (l, v) => `<div><p class="sub">${l}</p><b>${v}</b></div>`;
    return T.ok ? `<div class="cvh"><div><p class="sub">${T.save < 0 ? "ผลิตเองแพงกว่าซื้อ" : "ประหยัดได้สุทธิ"} ปีงบ ${C.fy}</p><span class="num">${baht(Math.abs(T.save))}</span> บาท</div>${now ? `<div><p class="sub">${monTh(now.ym)}${now.dl ? " เทียบเดือนก่อน" : ""}</p><b>${baht(now.save)} บาท</b> ${chip(now.dl)}</div>` : box("เดือนที่จบแล้ว", "ยังไม่มียอด")}${box("ผลิตได้", T.q.toLocaleString("th-TH") + " ขวด/กระปุก")}${box("คิดจากรายการที่มีราคาครบ", `${T.ok} ใน ${T.n}`)}</div>`
      : `<p class="sub">${T.q ? `ผลิตแล้ว ${T.q.toLocaleString("th-TH")} ขวด/กระปุกในปีงบ ${C.fy} ใส่ต้นทุนและราคาเทียบเพื่อคิดยอดประหยัด` : `ยังไม่มีบันทึกการผลิตในปีงบ ${C.fy}`}</p>`;
  }
  (window.ARHF = window.ARHF || {}).cv = { mount, card, calc, delta, trend, priceOf, readFile, fyOf, monthsOf, num, demo, report: A => report(A), S };
})();
