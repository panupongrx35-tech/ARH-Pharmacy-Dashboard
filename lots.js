/* อายุยาแต่ละ Lot: คิดสถานะสีจากวันเตรียมและวันหมดอายุในบันทึกการผลิต ใช้ร่วมกันในการ์ดหน้าหลักและหน้าบันทึกการผลิต
   ไม่แก้ข้อมูลในบันทึก อ่านอย่างเดียว */
(function () {
  "use strict";
  // เกณฑ์สีแยกตามกลุ่มอายุยา: max = อายุยาไม่เกินกี่วันจึงอยู่กลุ่มนี้, c = เหลือไม่เกินกี่วันจึงเป็น [แดง, ส้ม, เหลือง] มากกว่านั้นเป็นเขียว
  const BAND = [
    { t: "อายุ 7 วัน", max: 10, c: [1, 3, 5] },
    { t: "อายุ 14 วัน", max: 20, c: [3, 7, 10] },
    { t: "อายุ 1 เดือน", max: 45, c: [7, 14, 21] },
    { t: "อายุ 3 เดือน", max: 100, c: [14, 30, 60] },
    { t: "อายุมากกว่า 3 เดือน", max: Infinity, c: [35, 60, 120] },
  ];
  const bandOf = days => BAND.findIndex(b => days <= b.max);
  const NAME = { r: "เร่งด่วน", o: "เฝ้าระวัง", y: "ติดตาม", g: "เหลืออีกนาน", c: "ต้องตรวจ", x: "หมดอายุแล้ว" };
  const COLOR = { r: "แดง", o: "ส้ม", y: "เหลือง", g: "เขียว" };
  const PAST = 7, OLD = 180, AHEAD = 7; // วัน: แสดง Lot ที่หมดแล้ว / แสดง Lot ที่วันที่ผิด / ยอมให้ลงวันเตรียมล่วงหน้า

  const at = s => { const [y, m, d] = s.split("-").map(Number); return Date.UTC(y, m - 1, d) / 864e5; };
  const isDay = s => /^\d{4}-\d\d-\d\d$/.test(s || "") && new Date(at(s) * 864e5).toISOString().slice(0, 10) === s;
  const TH = ["ม.ค.", "ก.พ.", "มี.ค.", "เม.ย.", "พ.ค.", "มิ.ย.", "ก.ค.", "ส.ค.", "ก.ย.", "ต.ค.", "พ.ย.", "ธ.ค."];
  const day = (s, yr) => { const [y, m, d] = s.split("-").map(Number); return `${d} ${TH[m - 1]}${yr ? " " + String(y + 543).slice(2) : ""}`; };
  const code = lot => (String(lot || "").trim().toUpperCase().match(/^[A-Z]+(?=\d)/) || [""])[0];

  const prods = () => { const P = (window.ARH.ST.plog || {}).prod; return Array.isArray(P) && P.length ? P : ((window.ARHF || {}).pl || {}).P0 || []; };
  const budDays = p => p && +p.b > 0 ? (p.u === "m" ? Math.ceil(+p.b * 30.67) : +p.b) : 0;

  /* สถานะของ Lot หนึ่ง: k = r/o/y/g ตามอายุที่เหลือ, x = หมดอายุแล้ว, c = ต้องตรวจก่อนเชื่อสี */
  function life(e, today, P) {
    if (!isDay(e.exp)) return { k: "c", bad: 1, why: e.exp ? "วันหมดอายุไม่ถูกต้อง" : "ไม่มีวันหมดอายุในบันทึก" };
    const n = at(e.exp) - at(today);
    if (!isDay(e.d)) return n < 0 ? { k: "x", n } : { k: "c", bad: 1, n, why: "ไม่มีวันที่เตรียมในบันทึก" };
    const all = at(e.exp) - at(e.d), used = at(today) - at(e.d);
    if (all < 0) return { k: "c", bad: 1, n, why: "วันหมดอายุอยู่ก่อนวันที่เตรียม" };
    if (n < 0) return { k: "x", n, all };
    if (-used > AHEAD) return { k: "c", bad: 1, n, why: `วันที่เตรียมล่วงหน้า ${-used} วัน` };
    // กลุ่มมาจากอายุยาที่ตั้งไว้ในรายการยา ถ้าไม่มีในรายการจึงใช้อายุตามฉลาก
    const p = P.find(p => p.p && String(p.p).toUpperCase() === code(e.lot)), b = budDays(p), band = bandOf(b || all);
    const left = Math.min(n, all), hit = BAND[band].c.findIndex(c => left <= c);
    const L = { k: hit < 0 ? "g" : "roy"[hit], band, n, all, used: Math.max(0, used), pct: all ? left / all * 100 : 0 };
    // ฉลากให้อายุยาวกว่าที่ตั้งไว้ในรายการยา: อย่าแสดงว่ายังใหม่ ให้คนตรวจก่อน (เผื่อ 1 วัน เพราะฉลาก Prepack นับยา 7 วันเป็น 8)
    if (b && all > b + 1 && L.k !== "r") { L.k = "c"; L.why = `ฉลากให้อายุ ${all} วัน ยาวกว่าอายุยาที่ตั้งไว้ (${p.b} ${p.u === "m" ? "เดือน" : "วัน"})`; }
    return L;
  }

  // ยาตัวเดียวกันแต่คนละความแรง (เช่น NaF gel 1.23% กับ 1.1%) แยกกลุ่มกัน
  const keyOf = e => { const s = (String(e.n || "").match(/\d+(\.\d+)?(?=\s*%)/) || [""])[0], c = code(e.lot); return c ? c + "|" + s : String(e.n || "").trim().toLowerCase(); };

  function groups(E, today) {
    const P = prods(), t = at(today), M = new Map(), past = [], cnt = { r: 0, o: 0, y: 0, g: 0, c: 0, x: 0 };
    for (const e of E) {
      const L = life(e, today, P);
      if (L.k === "x" ? L.n < -PAST : L.bad && isDay(e.d) && t - at(e.d) > OLD) continue;
      cnt[L.k]++;
      if (L.k === "x") { past.push([e, L]); continue; }
      const k = keyOf(e); if (!M.has(k)) M.set(k, []); M.get(k).push([e, L]);
    }
    const ord = L => L.bad ? -1 : L.n, rank = R => Math.min(...R.map(([, L]) => L.bad ? 0 : "rocyg".indexOf(L.k) + 1));
    const G = [...M.values()].map(R => {
      R.sort((a, b) => ord(a[1]) - ord(b[1]) || String(a[0].d).localeCompare(String(b[0].d)));
      const newest = R.reduce((a, b) => String(b[0].d) > String(a[0].d) ? b : a);
      const red = R.some(r => r[1].k === "r"), rest = R.filter(r => r[1].k !== "r" && r[1].k !== "o"), fresh = rest.filter(r => r[1].k !== "c").pop();
      const banded = R.filter(r => r[1].band != null), p = P.find(p => p.p && String(p.p).toUpperCase() === code(newest[0].lot));
      return { name: newest[0].n, rows: R, rank: rank(R), band: budDays(p) ? bandOf(budDays(p)) : banded.length ? banded[banded.length - 1][1].band : BAND.length, need: red && !rest.length, fresh: red && fresh ? fresh[0].lot : "" };
    }).sort((a, b) => a.rank - b.rank || ord(a.rows[0][1]) - ord(b.rows[0][1]) || String(a.name).localeCompare(String(b.name)));
    past.sort((a, b) => b[1].n - a[1].n);
    return { G, past, cnt };
  }

  const css = `.ll{--r:light-dark(#be123c,#f04452);--o:light-dark(#f98a16,#fb8c1e);--y:light-dark(#fcd62d,#fde047);--g:light-dark(#15803d,#22a35a);--c:var(--mute);--x:light-dark(#3b3344,#cfc6da)}
.ll-k{display:flex;flex-wrap:wrap;gap:6px 14px;margin:0;padding:0;list-style:none;font-size:16px}.ll-k li{display:inline-flex;align-items:center;gap:6px;white-space:nowrap}.ll-k b{font-variant-numeric:tabular-nums}
.ll-k i,.ll-b i{background:var(--q)}.ll-k i{width:14px;height:14px;border-radius:4px;box-shadow:inset 0 0 0 1px rgba(0,0,0,.18)}.ll [data-lk=r],.ll[data-lk=r]{--q:var(--r);--qt:light-dark(#fff,#1a0508)}.ll [data-lk=o],.ll[data-lk=o]{--q:var(--o);--qt:#1f1300}.ll [data-lk=y],.ll[data-lk=y]{--q:var(--y);--qt:#1f1a00}.ll [data-lk=g],.ll[data-lk=g]{--q:var(--g);--qt:light-dark(#fff,#04140a)}.ll [data-lk=x],.ll[data-lk=x]{--q:var(--x);--qt:light-dark(#fff,#1b1622)}
.ll [data-lk=c],.ll[data-lk=c]{--q:repeating-linear-gradient(-45deg,var(--c) 0 3px,transparent 3px 7px);--qt:var(--ink)}
.ll-p{display:inline-block;background:var(--q);color:var(--qt);border-radius:8px;padding:6px 9px 1px;font-weight:700;font-size:17px;line-height:1.4;white-space:nowrap;font-variant-numeric:tabular-nums}[data-lk=c]>.ll-p,.ll-p[data-lk=c]{background:none;box-shadow:inset 0 0 0 1.5px var(--mute)}
.ll-b{display:block;height:12px;border-radius:12px;background:var(--track);overflow:hidden;box-shadow:inset 0 0 0 1px light-dark(rgba(60,30,80,.12),rgba(255,255,255,.1))}.ll-b i{display:block;height:100%;width:var(--h);border-radius:12px;box-shadow:inset 0 0 0 1px rgba(0,0,0,.14)}
.ll-s{margin-top:22px}.ll-s>header{display:flex;flex-wrap:wrap;gap:4px 18px;align-items:baseline;border-bottom:2px solid var(--line);padding-bottom:6px}.ll-s h3{margin:0;font-size:21px}.ll-s .ll-k{color:var(--mute)}.ll-t th .ll-p{font-size:16px}
.ll-g{display:grid;grid-template-columns:repeat(auto-fill,minmax(min(100%,330px),1fr));gap:14px;margin-top:14px;align-items:start}.ll-d{border:1px solid var(--line);border-radius:14px;padding:12px 14px;display:grid;gap:12px;align-content:start}.ll-d h4{margin:0;font-size:19px;line-height:1.25}.ll-d .nw{margin:-8px 0 0;font-size:16px;color:var(--mute)}.ll-d .nw.no{color:light-dark(#b91c1c,#fca5a5);font-weight:700}
.ll-r{display:grid;grid-template-columns:minmax(0,1fr) auto;gap:4px 10px;align-items:center;font-size:18px}.ll-r .ll-b,.ll-r small{grid-column:1/-1}.ll-r small{color:var(--mute);font-size:16px;line-height:1.35}.ll-r small b{color:var(--ink)}.ll-r .lt{font-weight:700;overflow-wrap:anywhere}.ll-r em{font-style:normal;font-size:15px;font-weight:600;background:var(--soft);color:var(--brand2);border-radius:6px;padding:1px 7px;margin-left:6px;white-space:nowrap}
.ll details{margin-top:12px}.ll summary{cursor:pointer;min-height:44px;display:flex;align-items:center;font-size:17px;font-weight:600}.ll summary::before{content:"";width:8px;height:8px;margin:0 12px 0 4px;border:solid var(--mute);border-width:0 2.5px 2.5px 0;transform:rotate(-45deg);flex:none}.ll details[open]>summary::before{transform:rotate(45deg)}.ll-t{border-collapse:collapse;font-size:17px}.ll-t th,.ll-t td{border-bottom:1px solid var(--line);padding:6px 14px 6px 0;text-align:left}.ll-t th{color:var(--mute);font-size:16px}
.ll-h{display:grid;gap:14px}.ll-h>div{display:grid;gap:6px}.ll-h h4{margin:0;font-size:18px;line-height:1.25;font-weight:600}.ll-c{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:10px}.ll-c>div{display:grid;gap:3px;align-content:start;font-size:15px;line-height:1.3}.ll-c .lt{color:var(--mute);overflow-wrap:anywhere}.ll-c .ll-p{justify-self:start;font-size:16px;padding:6px 8px 1px}`;
  const st = document.createElement("style"); st.textContent = css; document.head.appendChild(st);

  const esc = s => window.ARH.esc(s == null ? "" : s);
  const said = L => L.k === "c" ? NAME.c : L.n < 0 ? `หมดแล้ว ${-L.n} วัน` : L.n === 0 ? "หมดวันนี้" : `เหลือ ${L.n} วัน`;
  const pill = L => `<span class="ll-p">${said(L)}</span>`;
  const bar = L => `<span class="ll-b" aria-hidden="true"><i style="--h:${L.pct == null ? 100 : Math.max(3, L.pct).toFixed(1)}%"></i></span>`;
  const spans = c => [`0–${c[0]}`, `${c[0] + 1}–${c[1]}`, `${c[1] + 1}–${c[2]}`, `มากกว่า ${c[2]}`];
  const scale = c => `<ul class="ll-k">${spans(c).map((x, i) => { const k = "royg"[i]; return `<li data-lk="${k}"><i></i>${COLOR[k]} ${x} วัน</li>`; }).join("")}</ul>`;
  const legend = (cnt, ks) => `<ul class="ll-k">${ks.map(k => `<li data-lk="${k}"><i></i>${NAME[k]} <b>${cnt[k]}</b></li>`).join("")}</ul>`;

  function row([e, L], today) {
    const dates = [isDay(e.d) ? `เตรียม ${day(e.d, 1)}` : "", isDay(e.exp) ? `หมดอายุ <b>${day(e.exp, 1)}</b>` : ""].filter(Boolean).join(" · ");
    const more = [L.used != null && L.all ? `ผ่านมา ${L.used} จาก ${L.all} วัน` : "", L.k === "c" && L.n > 0 && !L.bad ? `ฉลากเหลือ ${L.n} วัน` : "", e.q ? `จำนวน ${esc(e.q)}` : ""].filter(Boolean).join(" · ");
    return `<div class="ll-r" data-lk="${L.k}"><span class="lt">${esc(e.lot || "ไม่ระบุ Lot")}${e.d === today ? "<em>เตรียมวันนี้</em>" : ""}</span>${pill(L)}${bar(L)}<small>${[dates, more].filter(Boolean).join("<br>")}${L.why ? `<br><b>${esc(L.why)}</b>` : ""}</small></div>`;
  }

  /* กราฟเต็มในหน้าบันทึกการผลิต */
  function panel(E) {
    const t = window.ARH.todayISO(), { G, past, cnt } = groups(E, t);
    const drug = g => `<article class="ll-d"><h4>${esc(g.name)}</h4>${g.need ? `<p class="nw no">${g.rows.length > 1 ? "ทุก Lot ใกล้หมดอายุ" : "ยังไม่มี Lot ใหม่"}</p>` : g.fresh ? `<p class="nw">มี Lot ใหม่แล้ว ${esc(g.fresh)}</p>` : ""}${g.rows.map(r => row(r, t)).join("")}</article>`;
    const sect = (b, i) => { const D = G.filter(g => g.band === i); return D.length ? `<div class="ll-s"><header><h3>${b.t}</h3>${b.c ? scale(b.c) : ""}</header><div class="ll-g">${D.map(drug).join("")}</div></div>` : ""; };
    const rule = `<details><summary>เกณฑ์สีของทุกกลุ่ม (จำนวนวันที่เหลือ)</summary><div class="scroll"><table class="ll-t"><thead><tr><th>กลุ่มยา</th>${["r", "o", "y", "g"].map(k => `<th data-lk="${k}"><span class="ll-p">${COLOR[k]}</span> ${NAME[k]}</th>`).join("")}</tr></thead><tbody>${BAND.map(b => `<tr><td>${b.t}</td>${spans(b.c).map(x => `<td>${x} วัน</td>`).join("")}</tr>`).join("")}</tbody></table></div><p class="sub">กลุ่มมาจากอายุยา (BUD) ที่ตั้งไว้ในรายการยา · แถบลายทาง คือ Lot ที่ต้องตรวจวันที่ก่อน · สีบอกอายุตามบันทึกเท่านั้น ระบบไม่รู้ว่ายาหมดจากชั้นแล้วหรือยัง</p></details>`;
    return `<b>อายุยาแต่ละ Lot</b> <span class="sub">ณ วันที่ ${day(t, 1)} แถบสียิ่งสั้น ยิ่งใกล้หมดอายุ</span><div style="margin-top:8px">${legend(cnt, ["r", "o", "y", "g"].concat(cnt.c ? "c" : [], cnt.x ? "x" : []))}</div>
${G.length ? BAND.concat({ t: "ยังจัดกลุ่มไม่ได้ ตรวจวันที่ก่อน" }).map(sect).join("") : `<p class="sub" style="margin-top:10px">ยังไม่มี Lot ที่ยังไม่หมดอายุ กราฟจะขึ้นเองเมื่อบันทึก Lot</p>`}
${past.length ? `<details><summary>หมดอายุใน ${PAST} วันที่ผ่านมา ${past.length} Lot ตรวจว่าเก็บออกจากชั้นแล้ว</summary><div class="ll-g" style="margin-top:0">${past.map(([e, L]) => `<div class="ll-r" data-lk="x"><span class="lt">${esc(e.lot || "ไม่ระบุ Lot")}</span>${pill(L)}<small>${esc(e.n)} · หมดอายุ ${day(e.exp, 1)}</small></div>`).join("")}</div></details>` : ""}${rule}`;
  }

  /* การ์ดหน้าหลัก: ยาละแถว เห็น Lot เก่าและ Lot ใหม่ข้างกัน */
  const MAX = 4;
  function card(E) {
    const { G, cnt } = groups(E, window.ARH.todayISO()), more = G.length - MAX;
    return G.length ? `<div class="ll ll-h">${legend(cnt, ["r", "o", "y", "g"].concat(cnt.c ? "c" : []))}${G.slice(0, MAX).map(g => {
      const n = g.rows.length, R = n > 3 ? [...g.rows.slice(0, 2), g.rows[n - 1]] : g.rows;
      return `<div><h4>${esc(g.name)}${n > 3 ? ` <span class="sub">อีก ${n - 3} Lot</span>` : ""}</h4><div class="ll-c">${R.map(([e, L]) => `<div data-lk="${L.k}">${bar(L)}<span class="lt">${esc(e.lot || "ไม่ระบุ Lot")}</span>${pill(L)}</div>`).join("")}</div></div>`;
    }).join("")}</div>${more > 0 ? `<p class="sub">และยาอีก ${more} รายการ</p>` : ""}` : `<p class="sub">ไม่มี Lot ที่ยังไม่หมดอายุ จากบันทึกบนเครื่องนี้</p>`;
  }

  /* ป้ายสีในตารางรายเดือน */
  const tag = e => { const L = life(e, window.ARH.todayISO(), prods()); return L.k === "x" ? `<div class="plm">หมดอายุแล้ว</div>` : `<div class="ll" data-lk="${L.k}">${pill(L)}</div>`; };

  window.ARHL = { life, groups, panel, card, tag };

  // หน้าที่เปิดค้างข้ามคืนต้องไม่แสดงสีของเมื่อวาน
  let shown = "";
  const roll = () => { const A = window.ARH; if (!A || !A.renderOv) return; const t = A.todayISO(); if (shown && shown !== t) { A.renderOv(["a", "b", "d"]); for (const b of document.querySelectorAll("[data-lots]")) if (b.paint) b.paint(); } shown = t; };
  setInterval(roll, 60000); document.addEventListener("visibilitychange", () => { if (!document.hidden) roll(); }); addEventListener("load", roll);
})();
