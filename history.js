/* ประวัติใบเบิก: ยาเคมี (chemo) น้ำเกลือ (sal) และหน่วยจ่ายกลาง (cs) เก็บแยกตามวันที่เบิก
   ST.rold[ชนิด][กุญแจ] = ใบเบิก · กุญแจ = "2026-12-23" หรือ "2026-12-23_2" เมื่อวันนั้นมีใบที่ 2
   v = เลขรุ่นล่าสุดที่รู้จากระบบกลาง · d = 1 คือแก้แล้วยังไม่ได้ส่ง · ไม่มี v = ยังไม่เคยขึ้นระบบกลาง
   การส่งและรับกับระบบกลางอยู่ใน cloud.js ราคายาไม่อยู่ในใบเบิกที่เก็บ จึงไม่ออกจากเครื่อง */
(function () {
  "use strict";
  const KIND = { chemo: "ใบเบิกยาเคมี", sal: "ใบเบิกน้ำเกลือ", cs: "ใบเบิกหน่วยจ่ายกลาง" }, KS = Object.keys(KIND);
  const COLS = { chemo: ["n", "u", "rem", "q", "max", "rate", "min"], sal: ["n", "u", "rem", "q", "max"], cs: ["n", "max", "rem", "send", "req", "give"] };
  const NUMS = { chemo: ["rem", "q"], sal: ["rem", "q"], cs: ["rem", "send", "req", "give"] };
  const KEY = /^\d{4}-\d\d-\d\d(_\d{1,2})?$/, DAY = /^2\d{3}-\d\d-\d\d$/;
  const A = window.ARH, ST = A.ST, esc = A.esc, uis = [], note = {};
  const str = (v, n = 100) => String(v ?? "").slice(0, n), txt = v => str(v).trim(), has = v => A.nv(v) > 0;
  const box = kind => { const R = ST.rold = ST.rold || {}; return R[kind] = R[kind] || {}; };
  const gone = () => ST.rx = ST.rx || {};
  const cloud = () => (ST.cloud || {}), cc = () => window.ARHC || null;
  const form = kind => kind === "cs" ? ST.cssd : (ST.req || {})[kind];
  const get = (kind, key) => box(kind)[key];
  const seq = k => +(k.split("_")[1] || 1);
  const order = (a, b) => a.slice(0, 10) === b.slice(0, 10) ? seq(b) - seq(a) : b.localeCompare(a); // newest first
  const keys = kind => Object.keys(box(kind)).filter(k => KEY.test(k)).sort(order);
  const on = (kind, day) => keys(kind).filter(k => k.slice(0, 10) === day);
  const label = key => A.thDate(key.slice(0, 10)) + (seq(key) > 1 ? ` (ใบที่ ${seq(key)})` : "");
  // A slip waiting to be deleted centrally still owns its key.
  const free = (kind, day) => { let n = 1, k = day; while (get(kind, k) || gone()[kind + "|" + k]) k = day + "_" + ++n; return k; };
  const month = day => new Date(day + "T00:00").toLocaleDateString("th-TH", { month: "long", year: "numeric" });

  /* ---------- รูปแบบใบเบิกที่เก็บ ---------- */
  // Fixed field order and lengths, so two copies of one slip always give the same text. Also cleans what arrives from the server.
  function norm(kind, r) {
    const n = COLS[kind].length, o = { i: (Array.isArray(r.i) ? r.i : []).filter(Array.isArray).slice(0, 100).map(x => Array.from({ length: n }, (_, c) => str(x[c]))) };
    if (Array.isArray(r.s)) o.s = r.s.filter(Array.isArray).slice(0, 6).map(x => [0, 1, 2].map(c => str(x[c])));
    for (const k of ["m", "dept", "a", "b", "f"]) if (r[k]) o[k] = str(r[k]);
    return o;
  }
  const pack = (kind, r) => JSON.stringify(norm(kind, r));
  function unpack(kind, j) { try { const o = JSON.parse(j); return o && typeof o === "object" ? norm(kind, o) : null; } catch { return null; } }
  const nums = (kind, r) => { const C = COLS[kind], N = NUMS[kind].map(k => C.indexOf(k)); return r.i.some(x => N.some(c => txt(x[c]))); };
  function read(kind) {
    const d = form(kind), r = { i: d.items.filter(it => COLS[kind].some(k => txt(it[k]))).map(it => COLS[kind].map(k => it[k])) };
    return norm(kind, kind === "cs" ? { ...r, dept: d.dept, a: d.sender, b: d.receiver } : { ...r, s: d.sign, m: d.month });
  }

  /* ---------- ใส่ใบเบิกลงฟอร์ม ---------- */
  const same = s => txt(s).toLowerCase().replace(/\([^)]*\)/g, "").replace(/grove/g, "glove").replace(/gloves/g, "glove").replace(/\bsize\b/g, "").replace(/ชุป/g, "ชุบ").replace(/[^a-z0-9ก-๙/.%]/g, "");
  const match = (kind, n) => (kind === "chemo" && A.req && A.req.drugKey(n)) || same(n);
  function rows(kind, L) {
    const old = form(kind).items; // unit prices live only on this device
    return L.map(x => {
      const it = {}; COLS[kind].forEach((k, c) => { it[k] = x[c] ?? ""; });
      if (kind === "chemo") { const p = old.find(o => o.n === it.n); it.price = p ? p.price || "" : String((A.req && A.req.priceOf(it.n)) || ""); }
      return it;
    });
  }
  const strip = (kind, items) => items.filter(it => !it.x).map(it => { const o = { ...it }; for (const k of NUMS[kind]) o[k] = ""; return o; });
  // The list, Max and signatures of the newest slip are the pattern for the next one.
  function blank(kind) {
    const d = form(kind), k = keys(kind).find(k => !get(kind, k).f), r = k && get(kind, k);
    d.items = strip(kind, r ? rows(kind, r.i) : d.items);
    if (r) people(kind, r);
  }
  function people(kind, r) {
    const d = form(kind);
    if (kind === "cs") Object.assign(d, { dept: r.dept || "", sender: r.a || "", receiver: r.b || "" });
    else if (r.s && r.s.length) d.sign = r.s.map(x => [...x]);
  }
  function load(kind, key) {
    const d = form(kind), r = get(kind, key);
    if (r.f) { // from a file: put the numbers into the usual list, because the file has no rate or min
      blank(kind); const used = new Set();
      for (const [n, u, rem, q, max] of r.i) {
        const it = d.items.find(x => !used.has(x) && match(kind, x.n) === match(kind, n));
        if (it) { used.add(it); it.rem = rem; it.q = q; }
        else if (has(rem) || has(q)) d.items.push({ ...rows(kind, [[n, u, rem, q, max]])[0], x: 1 });
      }
    } else { d.items = rows(kind, r.i); people(kind, r); }
    d.key = key; d.date = key.slice(0, 10); d.fresh = false; d.sig = pack(kind, r);
    if (kind === "chemo") d.month = r.m || month(d.date);
  }

  /* ---------- เก็บ เปิด เริ่มใหม่ ลบ ---------- */
  const changed = () => { A.save(); const c = cc(); if (c && c.soon) c.soon(); };
  function put(kind, key, r) {
    const o = get(kind, key), n = norm(kind, r), h = cloud().hold, id = kind + "|" + key;
    if (o && pack(kind, o) === JSON.stringify(n)) return;
    n.d = 1; n.by = str(cloud().name);
    if (o) { n.v = o.v; n.own = o.own; }
    if (h && h.req) h.req = h.req.filter(x => x !== id);
    box(kind)[key] = n; changed();
  }
  function touch(kind) { // after every edit in the form
    const d = form(kind), r = read(kind);
    if (!DAY.test(d.date || "")) return draw();
    if (!nums(kind, r)) {
      const o = d.key && get(kind, d.key);
      if (!o || !(o.v || (cloud().rs || {})[kind + "|" + d.key])) { if (o) delete box(kind)[d.key]; d.key = ""; A.save(); return draw(); }
    }
    if (!d.key) { d.key = free(kind, d.date); d.fresh = false; }
    if (note[kind] && note[kind].move) delete note[kind];
    put(kind, d.key, r); d.sig = pack(kind, get(kind, d.key)); A.save(); draw();
  }
  function start(kind, day, fresh) {
    const d = form(kind); blank(kind);
    Object.assign(d, { key: "", sig: "", date: day || A.todayISO(), fresh: !!fresh, pick: A.todayISO() });
    if (kind === "chemo") d.month = month(d.date);
    A.save();
  }
  function open(kind, key) { if (!get(kind, key) || !form(kind)) return; load(kind, key); form(kind).pick = A.todayISO(); A.save(); render(kind); }
  function setDay(kind, day) {
    const d = form(kind), from = d.key; if (!DAY.test(day) || day === d.date) return;
    const there = on(kind, day)[0];
    delete note[kind];
    if (there) { load(kind, there); if (from) note[kind] = { from }; }
    else if (from) { start(kind, day); note[kind] = { from, move: true }; }
    else { d.date = day; if (kind === "chemo") d.month = month(day); }
    d.pick = A.todayISO(); A.save(); render(kind);
  }
  function remove(kind, key) {
    const r = get(kind, key), day = key.slice(0, 10), d = form(kind); if (!r) return;
    if (r.v || (cloud().rs || {})[kind + "|" + key]) gone()[kind + "|" + key] = r.v || 1;
    delete box(kind)[key];
    if (kind === "chemo" && ST.rlog && !on(kind, day).length) { delete ST.rlog[day]; if (A.req) A.req.chart(); }
    if (d && d.key === key) start(kind, "", true);
    changed();
  }
  function move(kind, from, day) {
    const r = get(kind, from); if (!r) return;
    const n = norm(kind, r), to = free(kind, day); if (kind === "chemo") n.m = month(day);
    put(kind, to, n); remove(kind, from); delete note[kind]; open(kind, to);
  }
  // Two people wrote different slips for the same day: both are kept, this device's one gets the next number.
  function clash(kind, key, theirs) {
    const mine = get(kind, key), d = form(kind), h = cloud().hold, id = kind + "|" + key;
    box(kind)[key] = theirs;
    const to = free(kind, key.slice(0, 10)), n = { ...mine, d: 1 }; delete n.v; delete n.own;
    box(kind)[to] = n;
    if (h && h.req) h.req = h.req.map(x => x === id ? kind + "|" + to : x);
    if (d && d.key === key) { d.key = to; note[kind] = { from: key, clash: true }; }
    changed(); return to;
  }
  // A form filled in on an earlier day is already in the history, so a new day starts with an empty one.
  function settle(kind) {
    const d = form(kind), today = A.todayISO(); if (!d || !Array.isArray(d.items)) return false;
    let ch = false;
    if (!DAY.test(d.date || "")) d.date = today;
    if (!d.key && nums(kind, read(kind))) { // filled in before the history existed
      const o = get(kind, d.date), key = o && o.f ? d.date : free(kind, d.date);
      if (key !== d.date || !o) put(kind, key, read(kind));
      d.key = key; d.sig = pack(kind, get(kind, key));
    }
    if (d.date < today && d.pick !== today) {
      if (d.key) note[kind] = { from: d.key }; 
      start(kind, today); ch = true;
    }
    if (d.key) {
      const r = get(kind, d.key);
      if (!r) { start(kind, d.date); ch = true; } else if (d.sig !== pack(kind, r)) { load(kind, d.key); ch = true; }
    }
    if (!d.key && !d.fresh && on(kind, d.date).length && !nums(kind, read(kind))) { load(kind, on(kind, d.date)[0]); ch = true; }
    return ch;
  }
  function refresh() { let any = false; for (const k of KS) if (settle(k)) { any = true; render(k); } if (any) A.save(); draw(); }
  // Sign-out: drop what the server already has. Unsent slips stay on this device.
  function wipe() {
    for (const kind of KS) {
      const d = form(kind), B = box(kind); let hit = false;
      if (d && Array.isArray(d.items) && d.key && B[d.key] && B[d.key].v && !B[d.key].d) { start(kind); hit = true; }
      for (const k of Object.keys(B)) if (B[k].v && !B[k].d) delete B[k];
      delete note[kind]; if (hit) render(kind);
    }
    ST.rx = {}; draw();
  }

  /* ---------- หน้าจอ ---------- */
  const auto = it => txt(it[1]) !== "" && txt(it[2]) !== "" ? Math.max(0, A.nv(it[1]) - A.nv(it[2])) : "";
  function sum(kind, r) {
    const nm = x => x[0].replace(/\s*\([^)]*\)/, ""), list = (t, c) => { const L = r.i.map(x => [nm(x), c(x)]).filter(x => has(x[1])); return L.length ? `${t} ${L.length} รายการ: ${L.map(x => `${x[0]} = ${x[1]}`).join(", ")}` : ""; };
    const p = kind === "cs" ? [list("เบิก", x => txt(x[4]) || auto(x)), list("ส่ง", x => x[3]), list("จ่าย", x => x[5])] : [list("ขอเบิก", x => x[3]) || list("คงเหลือ", x => x[2])];
    return p.filter(Boolean).join(" · ") || "ยังไม่มีจำนวน";
  }
  const css = document.createElement("style");
  css.textContent = `.hst{margin:0 0 12px;display:flex;flex-wrap:wrap;gap:8px 12px;align-items:center;font-size:18px}.hst p{margin:0;flex:1 1 280px}.hst b{color:var(--brand2)}.hst .btn{flex:none}.hst .nt{flex:1 1 100%;display:flex;flex-wrap:wrap;gap:8px 12px;align-items:center;background:var(--soft);border-radius:12px;padding:10px 14px}.hst .nt span{flex:1 1 260px}.panel>.hst:only-child{margin:0}
.hls{margin:14px 0}.hls header{display:flex;flex-wrap:wrap;gap:8px 14px;align-items:center}.hls h3{margin:0;font-size:22px;flex:1 1 220px}.hls select{width:auto;min-height:44px;font:inherit;font-size:18px}.hls>p{margin:8px 0 0;color:var(--mute);font-size:17px}
.hls ul{list-style:none;margin:8px 0 0;padding:0;max-height:430px;overflow:auto}.hls li{display:flex;flex-wrap:wrap;gap:6px 10px;align-items:center;border-top:1px solid var(--line);padding:10px 6px}.hls li>div{flex:1 1 260px;min-width:0}.hls li b{font-size:19px}.hls li small{display:block;font-size:17px;line-height:1.35;color:var(--mute);overflow-wrap:anywhere}.hls li[aria-current]{background:var(--soft);border-radius:10px}`;
  document.head.appendChild(css);
  const can = r => { const c = cc(); return !c || !c.canDel || c.canDel(r); };
  function state(kind) {
    const d = form(kind), r = d.key && get(kind, d.key), c = cc(), s = c && c.req ? c.req() : null;
    if (!r) return ["ใบใหม่ เก็บให้เองเมื่อกรอกจำนวน", s && !s.me && "เข้าสู่ระบบ"];
    if (!s) return ["เก็บในเครื่องนี้แล้ว"];
    if (!s.me) return ["เก็บในเครื่องนี้แล้ว เข้าสู่ระบบเพื่อให้เห็นทุกเครื่อง", "เข้าสู่ระบบ"];
    if (((cloud().hold || {}).req || []).includes(kind + "|" + d.key)) return ["เก็บในเครื่องนี้แล้ว ใบนี้ทำก่อนเข้าสู่ระบบ จึงยังไม่ขึ้นระบบกลาง", "ตรวจและนำขึ้น"];
    if (s.err) return [`เก็บในเครื่องนี้แล้ว แต่ยังส่งขึ้นระบบกลางไม่ได้: ${s.err}`];
    return [r.v && !r.d ? "เก็บขึ้นระบบกลางแล้ว เห็นได้ทุกเครื่อง" : "เก็บในเครื่องนี้แล้ว กำลังส่งขึ้นระบบกลาง"];
  }
  function draw() {
    for (const u of uis) {
      const kind = u.kind(), d = form(kind); if (!d || !u.status.isConnected) continue;
      const [t, login] = state(kind), n = note[kind];
      const h = `<p><b>${esc(d.key ? label(d.key) : A.thDate(d.date) || "ยังไม่ได้เลือกวันที่")}</b> · ${esc(t)}</p>${login ? `<button type="button" class="btn ghost" data-login>${login}</button>` : ""}<button type="button" class="btn ghost" data-h="new">+ ใบใหม่</button>` +
        (n && get(kind, n.from) ? `<div class="nt"><span>${n.clash ? `มีคนบันทึกใบวันที่ ${esc(label(n.from))} พร้อมกัน ใบของคุณเก็บแยกเป็นอีกใบ` : `ใบวันที่ ${esc(label(n.from))} อยู่ในประวัติแล้ว`}</span>${n.move ? `<button type="button" class="btn ghost" data-h="move">ย้ายใบนั้นมาวันที่นี้</button>` : ""}<button type="button" class="btn ghost" data-h="back">เปิดใบนั้น</button></div>` : "");
      if (u.sh !== h) u.status.innerHTML = u.sh = h;
      const K = keys(kind), M = [...new Set(K.map(k => k.slice(0, 7)))];
      if (!M.includes(u.m[kind])) delete u.m[kind];
      const m = u.m[kind] || (d.key ? d.key.slice(0, 7) : M[0]), L = K.filter(k => k.startsWith(m || "-"));
      const l = `<header><h3>ประวัติ${KIND[kind]}${K.length ? ` (${K.length} ใบ)` : ""}</h3>${M.length ? `<select aria-label="เดือน">${M.map(x => `<option value="${x}" ${x === m ? "selected" : ""}>${esc(month(x + "-01"))} (${K.filter(k => k.startsWith(x)).length})</option>`).join("")}</select>` : ""}</header>` +
        (L.length ? `<ul>${L.map(k => { const r = get(kind, k); return `<li${k === d.key ? ' aria-current="true"' : ""}><div><b>${esc(label(k))}</b><small>${esc(sum(kind, r))}</small>${r.by || r.f ? `<small>${esc([r.by && `แก้ล่าสุดโดย ${r.by}`, r.f && `จากไฟล์ ${r.f}`].filter(Boolean).join(" · "))}</small>` : ""}</div>${k === d.key ? "<span>กำลังเปิด</span>" : `<button type="button" class="btn ghost" data-h="open" data-k="${k}">เปิด</button>`}${can(r) ? `<button type="button" class="btn ghost" data-h="del" data-k="${k}" aria-label="ลบใบ ${esc(label(k))}">ลบ</button>` : ""}</li>`; }).join("")}</ul>` : "<p>ยังไม่มีใบเบิกในประวัติ</p>");
      if (u.lh !== l) u.list.innerHTML = u.lh = l;
    }
  }
  // Repaint a form and put the cursor back where it was.
  function render(kind) {
    for (const u of uis) if (u.kind() === kind && u.status.isConnected) {
      const a = document.activeElement, f = a && u.root.contains(a) && a.matches("input"), at = f && (a.id ? "#" + a.id : Object.entries(a.dataset).map(([k, v]) => `[data-${k}="${v}"]`).join(""));
      u.render(); if (at) { const e = u.root.querySelector("input" + at); if (e && e !== document.activeElement) e.focus(); }
    }
    draw();
  }
  // u: kind() · root (form) · status, list (elements) · date (date input) · render()
  function mount(u) {
    for (let i = uis.length; i--;) if (!uis[i].status.isConnected) uis.splice(i, 1);
    u.m = {}; uis.push(u); u.status.classList.add("hst"); u.list.classList.add("panel", "hls");
    // Typing a date passes through other valid dates, so wait until it is finished.
    let t = 0; const go = () => { if (!t) return; clearTimeout(t); t = 0; setDay(u.kind(), u.date.value); };
    u.date.addEventListener("input", () => { clearTimeout(t); t = setTimeout(go, 1200); });
    u.date.addEventListener("blur", go);
    const click = e => {
      const b = e.target.closest("[data-h]"); if (!b) return;
      const kind = u.kind(), n = note[kind], key = b.dataset.k;
      if (b.dataset.h === "del" && !b.dataset.c) { b.dataset.c = 1; b.textContent = "กดอีกครั้งเพื่อลบ"; setTimeout(() => { delete b.dataset.c; b.textContent = "ลบ"; }, 3000); return; }
      if (b.dataset.h === "move") return move(kind, n.from, form(kind).date);
      delete note[kind];
      if (b.dataset.h === "new") { start(kind, "", true); render(kind); }
      if (b.dataset.h === "back") open(kind, n.from);
      if (b.dataset.h === "open") { open(kind, key); u.status.scrollIntoView({ block: "center" }); }
      if (b.dataset.h === "del") { remove(kind, key); render(kind); }
    };
    u.status.addEventListener("click", click); u.list.addEventListener("click", click);
    u.list.addEventListener("change", e => { if (e.target.matches("select")) { u.m[u.kind()] = e.target.value; draw(); } });
    settle(u.kind()); u.render(); draw();
  }
  document.addEventListener("visibilitychange", () => { if (!document.hidden) refresh(); });
  window.ARHH = { KIND, KS, box, gone, get, put, on, free, pack, unpack, touch, start, open, clash, refresh, wipe, draw, mount };
})();
