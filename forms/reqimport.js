/* ใบเบิกเดิม: อ่านใบเบิกยาเคมี (.xlsx) และใบเบิกน้ำเกลือ (.docx) จากไฟล์ในเครื่องหรือโฟลเดอร์ใน Google Drive
   ไฟล์อ่านในเบราว์เซอร์เท่านั้น ไม่มีอะไรถูกบันทึกจนกว่าจะกดนำเข้า และเก็บไว้เฉพาะในเครื่องนี้ (ST.rold) */
(function () {
  "use strict";
  // OAuth client ID ของเว็บนี้ (ไม่ใช่รหัสลับ) ว่างไว้ = ซ่อนปุ่มดึงจากไดรฟ์
  const DRIVE_CLIENT = "338323379638-u0fth4iieqb9qbo0u9kddjina5bi31sk.apps.googleusercontent.com";
  const KIND = { chemo: "ใบเบิกยาเคมี", sal: "ใบเบิกน้ำเกลือ" };
  const CSS = `#rold{margin-bottom:14px}#rold h3{margin:0;font-size:22px}#rold p{margin:6px 0}#rold .rob{display:flex;flex-wrap:wrap;gap:8px;align-items:center}#rold .rob select{width:auto;min-width:min(260px,100%);flex:0 1 auto}#rold .rob input{flex:1 1 260px;width:auto}
.rol{list-style:none;margin:10px 0;padding:0}.rol li{display:grid;grid-template-columns:32px minmax(0,1fr) 190px;gap:4px 12px;align-items:start;border-top:1px solid var(--line);padding:10px 0}.rol input[type=checkbox]{width:24px;height:24px;min-height:24px;accent-color:var(--brand);margin:2px 0 0}.rol b{overflow-wrap:anywhere}.rol small{display:block;font-size:17px;color:var(--mute);line-height:1.35}.rol .nt{color:light-dark(#92400e,#fcd34d);font-weight:600}.rol .no{opacity:.65}.rol .mv{display:flex;gap:8px;align-items:center;min-height:44px;font-size:17px}
@media(max-width:600px){.rol li{grid-template-columns:32px minmax(0,1fr)}.rol li>input[type=date]{grid-column:2}}`;
  const txt = v => String(v ?? "").replace(/\s+/g, " ").trim();
  let A, host, R = [], prev = null, token = null;

  /* ---------- อ่านไฟล์ ---------- */
  function docxRows(X, buf) {
    const e = X.CFB.find(X.CFB.read(new Uint8Array(buf), { type: "array" }), "/word/document.xml");
    if (!e) throw new Error("docx");
    const doc = new DOMParser().parseFromString(new TextDecoder().decode(new Uint8Array(e.content)), "application/xml");
    const all = (n, t) => [...n.getElementsByTagNameNS("*", t)], up = (n, t) => { while ((n = n.parentNode) && n.localName !== t); return n; };
    const num = (n, t) => { const x = all(n, t)[0]; return x ? +(x.getAttribute("w:val") || 0) : 0; };
    return all(doc, "tbl").flatMap(tb => all(tb, "tr").filter(r => up(r, "tbl") === tb).map(r => {
      const out = Array(num(r, "gridBefore")).fill("");
      for (const c of all(r, "tc").filter(c => up(c, "tr") === r)) { out.push(all(c, "t").map(t => t.textContent).join("")); for (let i = num(c, "gridSpan"); i > 1; i--) out.push(""); }
      return out;
    }));
  }
  async function rowsOf(f) {
    const X = await A.loadXl(), buf = await f.arrayBuffer();
    if (/\.docx$/i.test(f.name)) return docxRows(X, buf);
    const w = X.read(buf);
    return w.SheetNames.flatMap(n => X.utils.sheet_to_json(w.Sheets[n], { header: 1, raw: true, defval: "" }));
  }
  // จำนวนต้องเป็นตัวเลขล้วน "2 ลัง" จึงไม่ถูกอ่านเป็น 2
  function qty(v) {
    const s = txt(v).replace(/[๐-๙]/g, c => "๐๑๒๓๔๕๖๗๘๙".indexOf(c));
    if (/^[-–—.]*$/.test(s)) return "";
    return /^\d[\d,]*(\.\d+)?$/.test(s) ? String(+s.replace(/,/g, "")) : null;
  }
  function serialDay(v) {
    if (typeof v !== "number" || v < 40000 || v > 260000) return "";
    const t = new Date(Date.UTC(1899, 11, 30) + Math.floor(v) * 864e5), y = t.getUTCFullYear();
    return (y > 2400 ? y - 543 : y) + t.toISOString().slice(4, 10);
  }
  function parse(rows) {
    const h = rows.findIndex(r => r.some(c => /^รายการ/.test(txt(c))) && r.some(c => /^ขอเบิก/.test(txt(c))));
    if (h < 0) return null;
    const H = rows[h].map(txt), at = re => H.findIndex(c => re.test(c)), cn = at(/^รายการ/), cu = at(/^หน่วย/), cm = at(/^max/i), cr = at(/^คงเหลือ/), cq = at(/^ขอเบิก/);
    const kind = /^maximum/i.test(H[cm] || "") || H[cu] === "หน่วยเบิก" ? "sal" : "chemo", i = [], bad = [];
    for (const r of rows.slice(h + 1)) {
      if (!/^\d+$/.test(txt(r[0])) || !txt(r[cn])) continue;
      const v = c => { if (c < 0) return ""; const q = qty(r[c]); if (q === null) bad.push(`${txt(r[cn])} "${txt(r[c])}"`); return q || ""; };
      i.push([txt(r[cn]), cu < 0 ? "" : txt(r[cu]), v(cr), v(cq), kind === "sal" ? v(cm) : ""]);
    }
    let day = ""; for (const r of rows.slice(0, h)) for (const c of r) day = day || serialDay(c);
    return i.length ? { kind, i, bad, day } : null;
  }

  /* ---------- จับคู่กับรายการในฟอร์ม ---------- */
  const norm = s => txt(s).toLowerCase().replace(/\([^)]*\)/g, "").replace(/grove/g, "glove").replace(/gloves/g, "glove").replace(/\bsize\b/g, "").replace(/ชุป/g, "ชุบ").replace(/[^a-z0-9ก-๙/.%]/g, "");
  const key = (kind, n) => (kind === "chemo" && A.req.drugKey(n)) || norm(n);
  const has = v => A.nv(v) > 0;
  function openOld(kind, day) {
    const o = A.ST.rold[kind][day], d = A.ST.req[kind], extra = [];
    prev = { kind, d: JSON.parse(JSON.stringify(d)) };
    for (const it of d.items) { it.rem = ""; it.q = ""; }
    const used = new Set();
    for (const [n, u, rem, q, max] of o.i) {
      const k = key(kind, n), it = d.items.find(x => !used.has(x) && key(kind, x.n) === k);
      if (it) { used.add(it); it.rem = rem; it.q = q; }
      else if (has(rem) || has(q)) { extra.push(n); d.items.push(kind === "chemo" ? { n, u, rate: "", min: "", max: "", price: String(A.req.priceOf(n) || ""), rem, q } : { n, u, max, rem, q }); }
    }
    d.date = day;
    if (kind === "chemo") d.month = new Date(day + "T00:00").toLocaleDateString("th-TH", { month: "long", year: "numeric" });
    A.save(); A.req.show(kind); draw(day);
    msg(`เปิดใบเบิกวันที่ ${A.thDate(day)} แล้ว` + (extra.length ? ` · เพิ่มรายการที่ไม่มีในฟอร์ม: ${extra.join(", ")}` : "") + " · ถ้าจะใช้ทำใบใหม่ ให้เปลี่ยนวันที่เบิกก่อนพิมพ์");
  }

  /* ---------- ตรวจก่อนนำเข้า ---------- */
  const items = r => r.mv ? r.i.map(([n, u, rem, , max]) => [n, u, "", rem, max]) : r.i;
  function check() {
    const seen = {};
    for (const r of R) {
      const I = items(r), q = I.filter(x => has(x[3])), rem = I.filter(x => has(x[2])), old = r.d && ((A.ST.rold || {})[r.kind] || {})[r.d], id = r.kind + r.d, same = o => JSON.stringify(o) === JSON.stringify(I);
      r.nt = []; r.off = false;
      r.sum = [KIND[r.kind], q.length && `ขอเบิก ${q.length} รายการ: ${q.map(x => `${x[0].replace(/\s*\([^)]*\)/, "")} = ${x[3]}`).join(", ")}`, rem.length && `คงเหลือ ${rem.length} รายการ: ${rem.map(x => `${x[0].replace(/\s*\([^)]*\)/, "")} = ${x[2]}`).join(", ")}`].filter(Boolean).join(" · ");
      if (!q.length && !rem.length) { r.off = true; r.nt.push("ใบเปล่า ไม่มีจำนวน"); }
      else if (!r.d) { r.off = true; r.nt.push("ชื่อไฟล์ไม่มีวันที่ ใส่วันที่เบิกก่อน"); }
      else if (old && same(old.i)) { r.off = true; r.nt.push("นำเข้าไว้แล้ว"); }
      else if (seen[id] && same(seen[id])) { r.off = true; r.nt.push("ซ้ำกับอีกไฟล์"); }
      else {
        if (seen[id]) { r.off = true; r.nt.push("วันที่ซ้ำกับอีกไฟล์แต่จำนวนไม่เหมือนกัน แก้วันที่หรือเอาอีกไฟล์ออกก่อน"); }
        else if (old) r.nt.push("จะแทนใบเดิมของวันนี้");
        if (r.day && r.d !== r.day) r.nt.push(`วันที่ในไฟล์คือ ${A.thDate(r.day)}`);
        if (r.sel !== false && !r.off) seen[id] = I;
      }
      if (r.bad.length) r.nt.push(`อ่านจำนวนไม่ได้ จะเว้นว่าง: ${r.bad.join(", ")}`);
      if (r.swap && !r.mv) r.nt.push("ตัวเลขทั้งใบอยู่ในช่องคงเหลือ ไม่มีในช่องขอเบิก");
      r.on = !r.off && r.sel !== false;
    }
  }
  async function take(files) {
    const bad = []; R = []; draw(); msg("กำลังอ่านไฟล์…");
    for (const f of files) {
      let p = null; try { p = parse(await rowsOf(f)); } catch { }
      if (!p) { bad.push(f.name); continue; }
      const swap = !p.i.some(x => has(x[3])) && p.i.some(x => has(x[2]));
      R.push({ ...p, swap, mv: false, f: f.name, d: A.req.reqDay(f.name) || p.day });
    }
    R.sort((a, b) => b.d.localeCompare(a.d)); draw();
    msg((R.length ? `อ่านได้ ${R.length} ไฟล์ ตรวจแล้วกดนำเข้า` : "ไม่พบใบเบิกในไฟล์ที่เลือก") + (bad.length ? ` · อ่านไม่ได้: ${bad.join(", ")} (ใช้ได้เฉพาะ .xlsx, .xls และ .docx ที่มีตารางใบเบิก)` : ""));
  }
  function commit() {
    check(); const L = R.filter(r => r.on); if (!L.length) return;
    const O = A.ST.rold = A.ST.rold || {};
    for (const r of L) {
      const I = items(r); (O[r.kind] = O[r.kind] || {})[r.d] = { i: I, f: r.f };
      if (r.kind === "chemo") { const q = I.filter(x => has(x[3])).map(x => [x[0], A.nv(x[3]), A.req.priceOf(x[0])]), G = A.ST.rlog = A.ST.rlog || {}; if (q.length) G[r.d] = { i: q }; else delete G[r.d]; }
    }
    A.save(); A.req.chart(); R = [];
    if (L.length === 1) return openOld(L[0].kind, L[0].d);
    if (!L.some(r => r.kind === A.req.kind)) A.req.show(L[0].kind);
    draw(); msg(`นำเข้าแล้ว ${L.length} ใบ เลือกวันที่แล้วกดเปิดในฟอร์ม` + (L.some(r => r.kind === "chemo") ? " · ยาเคมีเพิ่มเข้ากราฟมูลค่าแล้ว" : ""));
  }

  /* ---------- Google Drive ---------- */
  const folderId = s => (txt(s).match(/folders\/([\w-]{10,})/) || txt(s).match(/[?&]id=([\w-]{10,})/) || [])[1] || "";
  const gis = () => window.google && google.accounts && google.accounts.oauth2 ? Promise.resolve() : new Promise((ok, no) => { const s = document.createElement("script"); s.src = "https://accounts.google.com/gsi/client"; s.onload = ok; s.onerror = () => { s.remove(); no(new Error("net")); }; document.head.appendChild(s); });
  async function signIn() {
    if (token && token.end > Date.now()) return token.t;
    await gis();
    return new Promise((ok, no) => google.accounts.oauth2.initTokenClient({
      client_id: DRIVE_CLIENT, scope: "https://www.googleapis.com/auth/drive.readonly",
      callback: r => r.access_token ? (token = { t: r.access_token, end: Date.now() + (r.expires_in - 60) * 1000 }, ok(token.t)) : no(new Error("auth")),
      error_callback: () => no(new Error("auth")),
    }).requestAccessToken());
  }
  async function gapi(path, q) {
    const r = await fetch(`https://www.googleapis.com/drive/v3/files${path}?${new URLSearchParams({ supportsAllDrives: "true", ...q })}`, { headers: { Authorization: "Bearer " + token.t } });
    if (r.status === 401) token = null;
    if (!r.ok) throw new Error(r.status === 404 ? "404" : "api");
    return r;
  }
  const GD = { "application/vnd.google-apps.spreadsheet": [".xlsx", "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet"], "application/vnd.google-apps.document": [".docx", "application/vnd.openxmlformats-officedocument.wordprocessingml.document"] };
  async function pull(id) {
    msg("กำลังต่อ Google Drive…");
    try {
      await signIn(); const L = []; let p = "";
      do { const j = await (await gapi("", { q: `'${id}' in parents and trashed = false`, fields: "nextPageToken,files(id,name,mimeType)", pageSize: "200", includeItemsFromAllDrives: "true", ...(p && { pageToken: p }) })).json(); L.push(...j.files); p = j.nextPageToken; } while (p);
      const F = L.filter(f => GD[f.mimeType] || /\.(xlsx?|docx)$/i.test(f.name)), out = [];
      if (!F.length) return msg("ไม่พบไฟล์ใบเบิกในโฟลเดอร์นี้");
      for (const f of F) {
        msg(`กำลังโหลด ${out.length + 1}/${F.length} ไฟล์…`);
        const g = GD[f.mimeType], buf = await (await (g ? gapi(`/${f.id}/export`, { mimeType: g[1] }) : gapi(`/${f.id}`, { alt: "media" }))).arrayBuffer();
        out.push({ name: f.name + (g ? g[0] : ""), arrayBuffer: async () => buf });
      }
      await take(out);
    } catch (e) { msg({ auth: "ยังไม่ได้อนุญาตให้อ่านไดรฟ์ กดดึงจากไดรฟ์อีกครั้ง", net: "ต่ออินเทอร์เน็ตไม่ได้", 404: "เปิดโฟลเดอร์นี้ไม่ได้ ตรวจลิงก์และบัญชี Google ที่ใช้" }[e.message] || "ดึงจากไดรฟ์ไม่สำเร็จ ลองใหม่อีกครั้ง"); }
  }

  /* ---------- หน้าจอ ---------- */
  const q = s => host.querySelector(s), msg = t => { q(".msg").textContent = t; };
  function draw(sel) {
    sel = sel || (q("select") || {}).value;
    const k = A.req.kind, D = Object.keys((A.ST.rold || {})[k] || {}).sort().reverse(), e = A.esc; check();
    const n = R.filter(r => r.on).length, box = q(".bd");
    box.innerHTML = (R.length ? `<ul class="rol">${R.map((r, i) => `<li class="${r.off ? "no" : ""}"><input type="checkbox" data-i="${i}" data-k="sel" ${r.on ? "checked" : ""} ${r.off ? "disabled" : ""} aria-label="นำเข้า ${e(r.f)}"><div><b>${e(r.f)}</b><small>${e(r.sum)}</small>${r.nt.length ? `<small class="nt">${e(r.nt.join(" · "))}</small>` : ""}${r.swap ? `<label class="mv"><input type="checkbox" data-i="${i}" data-k="mv" ${r.mv ? "checked" : ""}> ย้ายตัวเลขไปช่องขอเบิก</label>` : ""}</div><input type="date" data-i="${i}" data-k="d" value="${e(r.d)}" aria-label="วันที่เบิก ${e(r.f)}"></li>`).join("")}</ul>
<div class="rob"><button type="button" class="btn" data-a="go" ${n ? "" : "disabled"}>นำเข้า ${n} ใบ</button><button type="button" class="btn ghost" data-a="no">ยกเลิก</button></div>` : "") +
      (!R.length && D.length ? `<div class="rob"><select aria-label="${KIND[k]}เดิม">${D.map(d => `<option value="${e(d)}" ${d === sel ? "selected" : ""}>${e(A.thDate(d))}</option>`).join("")}</select><button type="button" class="btn ghost" data-a="open">เปิดในฟอร์ม</button><button type="button" class="btn ghost" data-a="del">ลบใบนี้</button>${prev && prev.kind === k ? `<button type="button" class="btn ghost" data-a="undo">ย้อนกลับก่อนเปิด</button>` : ""}</div>` : "");
    q("h3").textContent = `${KIND[k]}เดิม` + (D.length ? ` (${D.length} ใบ)` : "");
  }
  function mount(el, api) {
    if (host) return;
    A = api; host = el;
    const st = document.createElement("style"); st.textContent = CSS; document.head.appendChild(st);
    el.innerHTML = `<h3></h3><p class="lead">เลือกไฟล์ใบเบิกเก่าได้หลายไฟล์พร้อมกัน ทั้งยาเคมี (.xlsx) และน้ำเกลือ (.docx) เก็บเฉพาะในเครื่องนี้</p>
<div class="rob"><button type="button" class="btn" data-a="file">เลือกไฟล์ใบเบิกเดิม</button>${DRIVE_CLIENT ? `<button type="button" class="btn ghost" data-a="drive">ดึงจากไดรฟ์</button><button type="button" class="btn ghost" data-a="link">เปลี่ยนโฟลเดอร์</button>` : ""}<input type="file" accept=".xlsx,.xls,.docx" multiple hidden></div>
<form class="rob lk" hidden><input type="url" required placeholder="วางลิงก์โฟลเดอร์ใน Google Drive" aria-label="ลิงก์โฟลเดอร์ใน Google Drive"><button class="btn">บันทึกและดึง</button></form>
<p class="msg saved" aria-live="polite"></p><div class="bd"></div>`;
    const file = q("input[type=file]"), lk = q(".lk");
    file.onchange = () => { const F = [...file.files]; file.value = ""; if (F.length) take(F); };
    lk.onsubmit = ev => { ev.preventDefault(); const id = folderId(lk.elements[0].value); if (!id) return msg("ลิงก์นี้ไม่ใช่โฟลเดอร์ใน Google Drive"); (A.ST.rdrv = A.ST.rdrv || {})[A.req.kind] = id; A.save(); lk.hidden = true; pull(id); };
    el.addEventListener("change", ev => {
      const t = ev.target, r = R[t.dataset.i]; if (!r) return;
      r[t.dataset.k] = t.type === "checkbox" ? t.checked : t.value; draw();
      const f = q(`[data-i="${t.dataset.i}"][data-k="${t.dataset.k}"]`); if (f) f.focus();
    });
    el.addEventListener("click", ev => {
      const b = ev.target.closest("[data-a]"); if (!b) return;
      const k = A.req.kind, sel = q("select"), id = (A.ST.rdrv || {})[k];
      switch (b.dataset.a) {
        case "file": file.click(); break;
        case "drive": if (id) pull(id); else { lk.hidden = false; lk.elements[0].focus(); msg(`วางลิงก์โฟลเดอร์ของ${KIND[k]}ครั้งเดียว เครื่องนี้จะจำไว้`); } break;
        case "link": lk.hidden = !lk.hidden; if (!lk.hidden) lk.elements[0].focus(); break;
        case "go": commit(); break;
        case "no": R = []; draw(); msg(""); break;
        case "open": openOld(k, sel.value); break;
        case "undo": A.ST.req[k] = prev.d; prev = null; A.save(); A.req.show(k); draw(); msg("คืนค่าฟอร์มก่อนเปิดใบเดิมแล้ว"); break;
        case "del":
          if (!b.dataset.c) { b.dataset.c = 1; b.textContent = "กดอีกครั้งเพื่อลบ"; setTimeout(() => { delete b.dataset.c; b.textContent = "ลบใบนี้"; }, 3000); break; }
          { const d = sel.value; delete A.ST.rold[k][d]; if (k === "chemo" && A.ST.rlog) delete A.ST.rlog[d]; A.save(); A.req.chart(); draw(); msg(`ลบใบเบิกวันที่ ${A.thDate(d)} ออกจากเครื่องนี้แล้ว`); }
      }
    });
    draw();
  }
  window.ARHF = window.ARHF || {};
  window.ARHF.ri = { mount, sync() { if (host) draw(); } };
})();
