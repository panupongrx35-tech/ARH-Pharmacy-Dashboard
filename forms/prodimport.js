/* นำเข้าบันทึกการผลิตเดิม: รายงานจากโปรแกรม Prepack ตาราง Excel หรือ CSV และเพิ่มแถวเอง
   ไฟล์อ่านในเบราว์เซอร์เท่านั้น ไม่มีอะไรถูกบันทึกจนกว่าจะกดนำเข้า */
(function () {
  "use strict";
  const DUP = "เลข Lot ซ้ำในบันทึกเดิม"; // ARH.dupLots() ใน index.html ใช้ข้อความนี้ด้วย
  const CSS = `.pli{margin-top:14px;border-top:1px solid var(--line);padding-top:12px}.pli h3{margin:0 0 4px;font-size:22px}.pli p{margin:6px 0}
.plit{width:100%;min-width:1040px;border-collapse:collapse;font-size:17px}.plit th,.plit td{border-bottom:1px solid var(--line);padding:4px 6px;text-align:left;vertical-align:middle}.plit th{color:var(--mute);font-size:16px;font-weight:600;white-space:nowrap}
.plit :is(input,select){width:100%;min-height:44px;font:inherit;font-size:17px}.plit input[type=checkbox]{width:24px;height:24px;min-height:24px;accent-color:var(--brand);display:block}
.plit td:has([data-k=lot]){min-width:140px}.plit td:has(select){min-width:250px}.plit .st{font-size:16px;min-width:190px;line-height:1.3}.plit .k-ok .st{color:var(--good)}.plit .k-same,.plit .k-empty{opacity:.6}.plit :is(.k-warn,.k-dup,.k-redo) .st{color:light-dark(#92400e,#fcd34d);font-weight:600}.plit .k-err .st{color:light-dark(#b91c1c,#fca5a5);font-weight:600}
.plin{display:flex;flex-wrap:wrap;gap:6px 14px;list-style:none;margin:6px 0;padding:0;font-size:17px}.plin b{color:var(--brand2)}.pli .pck{display:inline-flex;align-items:center;gap:8px;min-height:44px;font-size:17px}.pli .pck input{width:24px;height:24px;accent-color:var(--brand)}`;

  /* ---------- อ่านค่า ---------- */
  const MON = ["มค", "กพ", "มีค", "เมย", "พค", "มิย", "กค", "สค", "กย", "ตค", "พย", "ธค"];
  const MONF = ["มกราคม", "กุมภาพันธ์", "มีนาคม", "เมษายน", "พฤษภาคม", "มิถุนายน", "กรกฎาคม", "สิงหาคม", "กันยายน", "ตุลาคม", "พฤศจิกายน", "ธันวาคม"];
  function ymd(y, m, d) {
    y = +y; m = +m; d = +d;
    if (y < 100) y += y >= 43 ? 2500 : 2000; // 69 = พ.ศ. 2569, 26 = ค.ศ. 2026
    if (y > 2400) y -= 543;
    const t = new Date(Date.UTC(y, m - 1, d));
    return y >= 2000 && y < 2100 && t.getUTCMonth() === m - 1 && t.getUTCDate() === d ? t.toISOString().slice(0, 10) : "";
  }
  function toDate(v) {
    if (typeof v === "number" || /^\d{5,6}(\.\d+)?$/.test(String(v).trim())) {
      v = +v; if (v < 30000 || v > 400000) return "";
      const t = new Date(Date.UTC(1899, 11, 30) + Math.floor(v) * 864e5); // Excel day number
      return ymd(t.getUTCFullYear(), t.getUTCMonth() + 1, t.getUTCDate());
    }
    const s = String(v ?? "").replace(/[๐-๙]/g, c => "๐๑๒๓๔๕๖๗๘๙".indexOf(c)).trim();
    let m = s.match(/^(\d{4})-(\d{1,2})-(\d{1,2})/); if (m) return ymd(m[1], m[2], m[3]);
    m = s.match(/^(\d{1,2})\s*[/.\-]\s*(\d{1,2})\s*[/.\-]\s*(\d{4}|\d{2})(?!\d)/); if (m) return ymd(m[3], m[2], m[1]);
    m = s.match(/^(\d{1,2})\s*([ก-๙.]+)\s*(?:พ\.?ศ\.?\s*)?(\d{4}|\d{2})(?!\d)/);
    if (m) { const k = m[2].replace(/\./g, ""), i = Math.max(MON.indexOf(k), MONF.indexOf(k)); if (i >= 0) return ymd(m[3], i + 1, m[1]); }
    return "";
  }
  // ไฟล์ .xls รุ่นเก่าเก็บภาษาไทยแบบ TIS-620 ซึ่งตัวอ่านแสดงเป็นอักษรละติน
  const thai = s => /[\u0e00-\u0e7f]/.test(s) || !/[\u00a1-\u00fb]{2}/.test(s) ? s : s.replace(/[\u00a1-\u00fb]/g, c => String.fromCharCode(c.charCodeAt(0) + 0xd60));
  const cut = v => thai(String(v ?? "")).trim().replace(/\s+/g, " ").slice(0, 300);
  const lotOf = v => cut(v).replace(/\s/g, "").toUpperCase();

  // หัวคอลัมน์ของรายงาน Prepack: date time drugname total prepack amount_pack date_pack date_expire lot_no
  const HEAD = [["exp", /หมดอายุ|^exp|^date_?exp|ใช้ก่อน/i], ["d", /^วันที่(เตรียม|ผลิต|บรรจุ)?$|^วันผลิต|^วันเตรียม|^mfg|^date_pack$/i], ["lot", /^lot|ล็อต/i], ["q", /^จำนวน|^จน|^qty|^amount_pack$/i], ["s", /^prepack$|^ขนาด/i], ["at", /^date$/i], ["tm", /^time$/i], ["by", /ผู้เตรียม|ผู้ผลิต/], ["to", /ผู้รับ/], ["n", /รายการ|ชื่อยา|^ยา$|^drug/i], ["note", /หมายเหตุ|^note/i]];
  function parse(rows) {
    for (let h = 0; h < Math.min(rows.length, 40); h++) {
      const at = {};
      rows[h].forEach((v, j) => { const s = cut(v), k = s && s.length < 40 && HEAD.find(([, re]) => re.test(s)); if (k && at[k[0]] == null) at[k[0]] = j; });
      if (at.lot == null || (at.d == null && at.at == null)) continue;
      if (at.d == null) at.d = at.at;
      const prepack = at.tm != null && at.at != null, out = []; let last = "";
      for (const r of rows.slice(h + 1)) {
        const g = k => at[k] == null ? "" : r[at[k]], lot = lotOf(g("lot"));
        if (cut(g("d"))) last = toDate(g("d")); // เซลล์วันที่ที่ผสานไว้ ใช้วันของแถวบน
        if (!lot) continue;
        const sz = cut(g("s")).replace(/^(\d+)$/, "#$1");
        out.push({ d: last, exp: toDate(g("exp")), n: cut(g("n")), s: sz, lot, q: cut(g("q")), by: cut(g("by")), to: cut(g("to")), note: cut(g("note")), src: prepack ? "Prepack" : "ไฟล์", ts: prepack ? stamp(toDate(g("at")), g("tm")) : 0 });
      }
      return out;
    }
    return null;
  }
  function stamp(d, t) {
    const m = String(t).match(/^(\d{1,2}):(\d\d)(?::(\d\d))?/), sec = m ? m[1] * 3600 + m[2] * 60 + +(m[3] || 0) : typeof t === "number" ? t * 86400 : 0;
    return d ? Date.parse(d + "T00:00:00Z") + sec * 1000 : 0;
  }
  // หนึ่งแถวใน Prepack คือการสั่งพิมพ์ฉลากหนึ่งครั้ง: Lot วันเตรียม และยาเดียวกันจึงรวมเป็นแถวเดียว
  function merge(L) {
    const M = new Map();
    for (const r of L.slice().sort((a, b) => (a.ts || 0) - (b.ts || 0))) {
      const k = [r.lot, r.d, norm(r.n)].join("|"), o = M.get(k);
      if (o) { if (r.ts !== o.ts || !r.ts) { o.x.push(+r.q || 0); Object.assign(o, { exp: r.exp, q: r.q, s: r.s, ts: r.ts }); } } else M.set(k, { ...r, ts0: r.ts, x: [+r.q || 0] });
    }
    const out = [...M.values()];
    // พิมพ์เลขผิดแล้วพิมพ์ใหม่ทันที: ยาและวันเตรียมเดียวกัน คนละเลข ห่างกันไม่เกิน 5 นาที
    for (const a of out) if (a.ts) { const b = out.find(b => b !== a && b.ts0 > a.ts && b.ts0 - a.ts <= 3e5 && b.d === a.d && norm(b.n) === norm(a.n)); if (b) a.redo = b.lot; }
    return out;
  }

  /* ---------- เทียบรายการยา ---------- */
  const norm = s => String(s).toLowerCase().replace(/nahco3/g, "sodium bicarbonate").replace(/sodium chloride/g, "nacl").replace(/[^a-z0-9ก-๙]+/g, " ");
  const key = n => (norm(n).match(/[a-zก-๙]{4,}/) || [""])[0].slice(0, 5);
  // NaF gel ก่อนเปลี่ยนสูตรเป็น 1.1% ชั่งตามสูตร 1.23% จึงนำเข้าตามชื่อบนฉลาก และไม่เพิ่มกลับในรายการยาที่ใช้บันทึกใหม่
  const OLDNAF = "1.23% NaF Gel", isOld = n => /1\.23\s*%/.test(n) && /naf|sodium fluoride|ฟลูออไรด์/i.test(n);
  const pct = n => (String(n).match(/(\d+(?:\.\d+)?)\s*%/) || [])[1] || "";
  function match(prod, lot, name) {
    const pf = (lot.match(/^[A-Z]+/) || [""])[0], named = prod.filter(p => p.n), nn = norm(name);
    const byP = pf && named.find(p => String(p.p).toUpperCase() === pf), byN = nn.trim() && named.find(p => key(p.n) && nn.includes(key(p.n)));
    if (pf === "NAF" && !nn.trim()) return ""; // มีสองความแรง ให้คนเลือกตามฉลาก
    const p = byN || (!nn.trim() || (pct(name) && byP && pct(name) === pct(byP.n)) ? byP : null) || null;
    return p ? p.n : name;
  }

  const days = (a, b) => (Date.parse(b) - Date.parse(a)) / 864e5;
  // อายุยาของรายการใหม่ อ่านจากวันเตรียมถึงวันหมดอายุ
  function life(d, e) {
    if (!d || !e || e <= d) return { u: "m", b: 1 };
    const m = (e.slice(0, 4) - d.slice(0, 4)) * 12 + (e.slice(5, 7) - d.slice(5, 7));
    return m > 0 && e.slice(8) === d.slice(8) ? { u: "m", b: m } : { u: "d", b: days(d, e) };
  }

  /* ---------- หน้าจอ ---------- */
  function open(host, A, S, h) {
    const { esc } = A, today = A.todayISO(), since = A.logSince ? A.logSince() : "";
    if (!document.getElementById("pli-css")) { const st = document.createElement("style"); st.id = "pli-css"; st.textContent = CSS; document.head.appendChild(st); }
    let R = [];
    host.innerHTML = `<div class="pli"><h3>นำเข้าบันทึกเดิม</h3>
<p class="plm">ใช้ไฟล์รายงานจากโปรแกรม Prepack (.xls) ได้เลย หรือตาราง Excel/CSV ที่มีหัวคอลัมน์วันที่กับ Lot No. ยังไม่บันทึกจนกว่าจะกดนำเข้า และเลือกไฟล์เดิมซ้ำได้ Lot ที่มีแล้วจะถูกข้าม</p>
<div class="pla"><button type="button" class="btn" data-a="file">เลือกไฟล์</button><button type="button" class="btn ghost" data-a="rows">เพิ่มแถวเอง</button><button type="button" class="btn ghost" data-a="undo" hidden></button></div>
<input type="file" accept=".xlsx,.xls,.csv" multiple hidden>
<p class="msg" aria-live="polite"></p><div class="pbd"></div></div>`;
    const q = s => host.querySelector(s), msg = t => { q(".msg").textContent = t; };
    const opts = n => [...new Set([...S.prod.map(p => p.n), OLDNAF, n].filter(Boolean))];

    // ตรวจทุกแถวใหม่ทุกครั้งที่แก้ เพราะเลขซ้ำขึ้นกับแถวอื่นด้วย
    function check() {
      const have = {}; for (const e of S.e) (have[lotOf(e.lot)] = have[lotOf(e.lot)] || []).push(e);
      const seen = {};
      for (const r of R) {
        const t = [], p = S.prod.find(p => p.n === r.n); let k = "ok";
        const pf = (r.lot.match(/^[A-Z]+/) || [""])[0];
        const old1 = !p && isOld(r.n), isNew = r.n && !p && !old1 && pf.length > 1;
        r.exp2 = r.exp || (r.d && p ? h.addBud(r.d, p.u, p.b) : "");
        if (!r.lot || (r.kbd && /^[A-Z]*$/.test(r.lot))) { k = "empty"; t.push("ยังไม่ใส่ Lot"); }
        else if (!r.d) { k = "err"; t.push("อ่านวันที่เตรียมไม่ได้"); }
        else if (days(today, r.d) > 14) { k = "err"; t.push("วันที่เตรียมอยู่ในอนาคตเกิน 14 วัน"); }
        else if (since && r.d.slice(0, 7) < since) { k = "err"; t.push(`เก่ากว่าช่วงที่ระบบแสดง (ตั้งแต่ ${h.th(since + "-01")})`); }
        else if (!r.n) { k = "err"; t.push("ยังไม่เลือกรายการยา"); }
        else {
          const old = have[r.lot] || [], prev = seen[r.lot] || [];
          const same = e => e.d === r.d && (e.n === r.n || !e.n);
          if (old.some(same)) { k = "same"; t.push("มีในระบบแล้ว"); }
          else if (prev.some(same)) { k = "same"; t.push("ซ้ำกับอีกแถว"); }
          else {
            const o = old[0] || prev[0];
            if (o) { k = "dup"; t.push(`เลขซ้ำกับ ${h.th(o.d)}${o.n === r.n ? "" : " " + o.n}`); }
            if (r.redo && r.redo !== r.lot) { k = "redo"; t.push(`น่าจะพิมพ์เลขผิด เพราะพิมพ์ใหม่เป็น ${r.redo} ในไม่กี่นาที`); }
            if (r.x && r.x.length > 1 && !r.qe) t.push(`พิมพ์ฉลาก ${r.x.length} ครั้ง รวม ${r.x.reduce((a, b) => a + b, 0)} ใส่จำนวนของครั้งล่าสุด`);
            if (r.exp && r.exp < r.d) t.push("หมดอายุก่อนวันเตรียม");
            else if (r.exp && p && Math.abs(days(h.addBud(r.d, p.u, p.b), r.exp)) > 2) t.push(`หมดอายุไม่ตรงอายุยาที่ตั้งไว้ (${p.b} ${p.u === "d" ? "วัน" : "เดือน"})`);
            if (!p) t.push(old1 ? `สูตรเดิม 1.23% บันทึกตามฉลากเดิม${r.exp ? "" : " ใส่วันหมดอายุตามฉลากด้วย"}` : isNew ? "ยาใหม่ จะเพิ่มในรายการยาให้ด้วย" : "ไม่มีในรายการยาที่ตั้งค่าไว้");
            else if (pf !== String(p.p).toUpperCase()) t.push(`รหัส ${pf || "(ว่าง)"} ไม่ตรงกับ ${p.p || "(ว่าง)"} ในตั้งค่า`);
            if (r.d > today) t.push("วันที่เตรียมยังมาไม่ถึง");
            if (!r.lot.endsWith(r.d.slice(0, 4))) t.push(`ปีใน Lot ไม่ใช่ ${r.d.slice(0, 4)}`);
            if (k === "ok" && t.length) k = "warn";
          }
          if (k !== "same") (seen[r.lot] = prev).push(r);
        }
        r.k = k; r.t = t.join(" · ") || "พร้อมนำเข้า";
        // ฉลากถูกพิมพ์จริง เลขซ้ำจึงติ๊กไว้และจดในหมายเหตุ ส่วนเลขที่น่าจะพิมพ์ผิดไม่ติ๊ก
        r.on = k === "redo" ? r.sel === true : ["ok", "warn", "dup"].includes(k) && r.sel !== false;
      }
    }
    function fresh() {
      const M = new Map();
      for (const r of R) { const pf = (r.lot.match(/^[A-Z]+/) || [""])[0]; if (r.on && r.n && !isOld(r.n) && pf.length > 1 && !S.prod.some(p => p.n === r.n)) M.set(r.n, { n: r.n, p: pf, s: r.s || "", ...life(r.d, r.exp), next: "" }); }
      return [...M.values()];
    }
    // เลข Lot ถัดไปหลังนำเข้า ให้เทียบกับสมุดก่อนกด
    function nexts() {
      const y = today.slice(0, 4), E = S.e.concat(R.filter(r => r.on));
      const ps = S.prod.concat(fresh()).filter(p => p.n && p.p && R.some(r => r.on && r.n === p.n));
      return ps.map(p => `<li>${esc(p.n)} <b>${esc(p.p + h.nextRun(p, y, E) + y)}</b></li>`).join("");
    }
    function sync() {
      check();
      const cnt = k => R.filter(r => r.k === k).length, on = R.filter(r => r.on).length;
      R.forEach((r, i) => {
        const tr = q(`tr[data-i="${i}"]`); if (!tr) return;
        tr.className = "k-" + r.k; tr.querySelector(".st").textContent = r.t;
        const c = tr.querySelector("[type=checkbox]"); c.checked = r.on; c.disabled = !["ok", "warn", "dup", "redo"].includes(r.k);
        tr.hidden = !!(q("[data-only]") && q("[data-only]").checked) && ["ok", "same"].includes(r.k);
        const x = tr.querySelector("[data-k=exp]"); if (x !== document.activeElement) x.value = r.exp2;
      });
      const bits = [["redo", "น่าจะพิมพ์เลขผิด ไม่ติ๊กให้"], ["dup", "เลขซ้ำ"], ["warn", "ควรตรวจ"], ["err", "นำเข้าไม่ได้"], ["same", "มีอยู่แล้ว ข้ามให้"]].filter(([k]) => cnt(k)).map(([k, l]) => `${l} ${cnt(k)}`);
      q(".sum").textContent = `จะนำเข้า ${on} จาก ${R.filter(r => r.k !== "empty").length} Lot${bits.length ? " · " + bits.join(" · ") : ""}`;
      const n = nexts(); q(".nx").innerHTML = n ? `<p><b>หลังนำเข้า ระบบจะเสนอเลขถัดไปเป็น</b> เทียบกับฉลากหรือสมุดก่อนกด ถ้าน้อยเกินไป ให้เพิ่มแถว Lot ล่าสุดของยานั้น</p><ul class="plin">${n}</ul>` : "";
      const b = q("[data-a=save]"); b.disabled = !on; b.textContent = on ? `นำเข้า ${on} Lot` : "นำเข้า";
    }
    function draw() {
      if (!R.length) { q(".pbd").innerHTML = ""; return; }
      check();
      q(".pbd").innerHTML = `<p class="sum" aria-live="polite" style="font-weight:600"></p><label class="pck"><input type="checkbox" data-only${R.length > 15 && R.some(r => !["ok", "same"].includes(r.k)) ? " checked" : ""}>แสดงเฉพาะแถวที่ต้องตรวจ</label>
<div class="scroll" tabindex="0" role="region" aria-label="รายการที่จะนำเข้า"><table class="plit"><thead><tr><th>นำเข้า</th><th>Lot No.</th><th>ผลตรวจ</th><th>รายการยา</th><th>วันที่เตรียม</th><th>หมดอายุ</th><th>จำนวน</th></tr></thead><tbody>${R.map((r, i) => `<tr data-i="${i}"><td><input type="checkbox" aria-label="นำเข้า ${esc(r.lot)}"></td><td><input data-k="lot" value="${esc(r.lot)}" autocapitalize="characters" autocomplete="off" spellcheck="false" aria-label="Lot No."></td><td class="st"></td><td><select data-k="n" aria-label="รายการยา">${r.n ? "" : `<option value="">เลือก</option>`}${opts(r.n).map(n => `<option${n === r.n ? " selected" : ""}>${esc(n)}</option>`).join("")}</select></td><td><input type="date" data-k="d" value="${esc(r.d)}" aria-label="วันที่เตรียม"></td><td><input type="date" data-k="exp" aria-label="หมดอายุ"></td><td><input data-k="q" value="${esc(r.q)}" style="min-width:64px" aria-label="จำนวน"></td></tr>`).join("")}</tbody></table></div>
<p class="plm">วันหมดอายุที่ไม่มีในไฟล์ คำนวณให้จากอายุยาในตั้งค่า</p><div class="nx"></div>
<div class="pla"><button type="button" class="btn" data-a="save"></button><button type="button" class="btn ghost" data-a="clear">ล้างรายการ</button></div>`;
      sync();
    }
    function undoBtn() {
      const n = (S.imp || []).filter(i => S.e.some(e => e.id === i)).length, b = q("[data-a=undo]");
      b.hidden = !n; b.textContent = `ยกเลิกการนำเข้าล่าสุด (${n} Lot)`; delete b.dataset.c;
    }


    q("[type=file]").onchange = async ev => {
      const F = [...ev.target.files]; ev.target.value = ""; if (!F.length) return;
      msg("กำลังอ่านไฟล์…"); const bad = [], got = [];
      let X; try { X = await A.loadXl(); } catch { return msg("โหลดตัวอ่าน Excel ไม่สำเร็จ ตรวจอินเทอร์เน็ตแล้วลองใหม่"); }
      for (const f of F) try {
        const w = /\.csv$/i.test(f.name) ? X.read(await f.text(), { type: "string", raw: true }) : X.read(await f.arrayBuffer()), L = w.SheetNames.flatMap(s => parse(X.utils.sheet_to_json(w.Sheets[s], { header: 1, raw: true, defval: "" })) || []);
        if (L.length) got.push(...L); else bad.push(f.name);
      } catch { bad.push(f.name); }
      const M = merge(got); for (const r of M) r.n = match(S.prod, r.lot, r.n); R.push(...M);
      R.sort((a, b) => a.d < b.d ? -1 : a.d > b.d ? 1 : 0); draw();
      msg(`${got.length ? `อ่านได้ ${got.length} แถว รวมเป็น ${M.length} Lot` : ""}${bad.length ? `${got.length ? " · " : ""}ไม่พบ Lot ใน: ${bad.join(", ")}` : ""}`);
    };
    host.firstChild.addEventListener("input", e => {
      const tr = e.target.closest("tr[data-i]"), r = tr && R[tr.dataset.i], k = e.target.dataset.k;
      if (e.target.dataset.only != null) return sync();
      if (!r) return;
      if (e.target.type === "checkbox") r.sel = e.target.checked;
      else { r[k] = k === "lot" ? lotOf(e.target.value) : e.target.value; if (k === "q") r.qe = 1; if (k === "n" && r.kbd && /^[A-Z]*$/.test(r.lot)) { const p = S.prod.find(p => p.n === r.n); r.lot = p ? String(p.p).toUpperCase() : isOld(r.n) ? "NAF" : ""; tr.querySelector("[data-k=lot]").value = r.lot; } }
      sync();
    });
    host.firstChild.addEventListener("click", async e => {
      const b = e.target.closest("[data-a]"); if (!b) return;
      const a = b.dataset.a;
      if (a === "file") q("[type=file]").click();
      if (a === "clear") { R = []; draw(); msg(""); }
      if (a === "rows") { for (let i = 0; i < 5; i++) R.push({ d: "", exp: "", n: "", lot: "", q: "", by: "", to: "", note: "", kbd: 1, src: "การคีย์เอง" }); draw(); msg("แถวที่ไม่ใส่ Lot จะไม่ถูกนำเข้า กดเพิ่มแถวเองอีกครั้งถ้าไม่พอ"); }
      if (a === "undo") {
        if (!b.dataset.c) { b.dataset.c = 1; b.textContent = "กดอีกครั้งเพื่อยืนยัน"; setTimeout(() => { if (b.isConnected && b.dataset.c) undoBtn(); }, 4000); return; }
        const ids = new Set(S.imp || []), L = S.e.filter(x => ids.has(x.id) && (!A.canDel || A.canDel(x)));
        for (const x of L) { if (A.onDel) A.onDel(x); S.e.splice(S.e.indexOf(x), 1); }
        S.imp = []; A.save(); h.refresh(); undoBtn(); if (R.length) sync(); msg(`ยกเลิกแล้ว ${L.length} Lot`);
      }
      if (a === "save") {
        check(); const L = R.filter(r => r.on); if (!L.length) return;
        const P = fresh(); S.prod.push(...P);
        const new_ = L.map(r => ({ id: A.newId(), d: r.d, n: r.n, s: r.s || (S.prod.find(p => p.n === r.n) || {}).s || "", lot: r.lot, exp: r.exp2, q: r.q, by: r.by, to: r.to, note: [r.note, r.k === "dup" ? DUP : "", `นำเข้าจาก ${r.src}`].filter(Boolean).join(" · ").slice(0, 300) }));
        S.e.push(...new_); S.imp = new_.map(x => x.id); S.ym = new_.map(x => x.d).sort().pop().slice(0, 7); A.save();
        R = R.filter(r => !r.on && r.k !== "same" && r.k !== "empty"); draw(); h.refresh(); undoBtn();
        msg(`นำเข้าแล้ว ${new_.length} Lot${P.length ? ` เพิ่มรายการยา ${P.map(p => p.n).join(", ")}` : ""}${window.ARHC ? " กำลังส่งขึ้นระบบกลาง อย่าเพิ่งปิดหน้านี้จนกว่าป้ายชื่อคุณในหน้าหลักขึ้นว่า ข้อมูลตรงกันแล้ว" : ""}${R.length ? ` · เหลือ ${R.length} แถวที่ยังไม่นำเข้า` : ""}`);
      }
    });
    undoBtn();
  }
  window.ARHF = window.ARHF || {};
  window.ARHF.pli = { open, parse, merge, toDate, match };
})();
