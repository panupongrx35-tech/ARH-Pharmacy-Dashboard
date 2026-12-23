/* บัญชีรายคนและข้อมูลที่ใช้ร่วมกันทุกเครื่อง (Firebase) แบบเดียวกับ ARH Chemo Dose แต่แยกโปรเจกต์กัน
   ขั้นตอนตั้งค่าอยู่ใน README · กฎสิทธิ์อยู่ใน firestore.rules
   FB_CFG = null → ปิดระบบบัญชี หน้าเว็บเก็บข้อมูลในเครื่องอย่างเดียว
   โครงข้อมูล: log/{ปี-เดือน} · temp/{จุด_ปี-เดือน} · kv/chemo · users/{uid} · meta/owner
   ข้อมูลในเครื่อง (localStorage) เป็นที่พักสำหรับใช้ตอนออฟไลน์ เมื่อออกจากระบบจะลบส่วนที่ส่งขึ้นระบบแล้วออก */
(function () {
  "use strict";
  const FB_CFG = { /* ค่านี้ไม่ใช่รหัสลับ ความปลอดภัยอยู่ที่ firestore.rules */
    apiKey: "AIzaSyBZSlU4fDKZonQKKzFf-NtCG2FtYfXxLC0",
    authDomain: "arh-pharmacy-dashboard.firebaseapp.com",
    projectId: "arh-pharmacy-dashboard",
    storageBucket: "arh-pharmacy-dashboard.firebasestorage.app",
    messagingSenderId: "338323379638",
    appId: "1:338323379638:web:0bca5c7fdc63c2421e5d17",
  };
  const FB_VER = "10.14.1", DOMAIN = "dash.arh.example.com", IDLE_MIN = 15, MONTHS = { log: 37, temp: 13 };
  const A = window.ARH, ST = A.ST, { esc, $ } = A;
  // cloud-demo.js supplies a stand-in for the preview page; the web app never loads it.
  const makeApi = window.ARH_CLOUD_API || (FB_CFG && !/claude/.test(location.hostname) ? firebaseApi : null);
  if (ST.sync) { delete ST.sync; A.save(); } // old shared-passcode link
  if (!makeApi) return;

  const C = ST.cloud = Object.assign({ uid: null, ids: {}, t: {}, del: {}, hold: null }, ST.cloud);
  let api = null, me = null, fail = "", users = null, offs = [], ready = false, view = "", note = "", conflicts = [], lastAct = Date.now(), pushT = 0, owner = null, booting = false;
  const pend = { add: new Set(), del: new Set(), temp: {} };
  const TAB = "arh-dash-tab";
  const FIELDS = ["d", "n", "s", "lot", "exp", "q", "by", "to", "note"];
  const isDate = s => /^\d{4}-\d\d-\d\d$/.test(s || "");
  const uid = A.newId;
  const email = u => u.trim().toLowerCase() + "@" + DOMAIN;
  const since = k => { const d = new Date(); return ym(new Date(d.getFullYear(), d.getMonth() - MONTHS[k] + 1, 1)); };
  const ym = d => d.getFullYear() + "-" + String(d.getMonth() + 1).padStart(2, "0");
  const tab = v => { try { if (v === undefined) return sessionStorage.getItem(TAB); v ? sessionStorage.setItem(TAB, v) : sessionStorage.removeItem(TAB); } catch { return null; } };
  const logs = () => { const P = ST.plog = ST.plog || {}; return P.e = P.e || []; };

  const ERR = {
    "auth/invalid-credential": "ชื่อผู้ใช้หรือรหัสผ่านไม่ถูกต้อง", "auth/invalid-login-credentials": "ชื่อผู้ใช้หรือรหัสผ่านไม่ถูกต้อง",
    "auth/wrong-password": "ชื่อผู้ใช้หรือรหัสผ่านไม่ถูกต้อง", "auth/user-not-found": "ชื่อผู้ใช้หรือรหัสผ่านไม่ถูกต้อง", "auth/invalid-email": "ชื่อผู้ใช้ไม่ถูกต้อง",
    "auth/user-disabled": "บัญชีนี้ถูกปิด", "auth/too-many-requests": "ใส่รหัสผิดหลายครั้ง รอสักครู่แล้วลองใหม่",
    "auth/network-request-failed": "ต่ออินเทอร์เน็ตไม่ได้ ตรวจสอบเน็ตแล้วลองใหม่", "auth/email-already-in-use": "มีชื่อผู้ใช้นี้แล้ว ใช้ชื่ออื่น",
    "auth/weak-password": "รหัสผ่านต้องมีอย่างน้อย 8 ตัว", "auth/operation-not-allowed": "ยังไม่ได้เปิดการเข้าสู่ระบบแบบ Email/Password ใน Firebase",
    "permission-denied": "สิทธิ์ไม่พอ หรือยังไม่ได้วางกฎความปลอดภัยใน Firebase", unavailable: "ติดต่อระบบกลางไม่ได้ ข้อมูลยังอยู่ในเครื่องนี้ จะส่งใหม่เอง",
    "failed-precondition": "ยังไม่ได้สร้างฐานข้อมูล Firestore", "not-found": "ยังไม่ได้สร้างฐานข้อมูล Firestore", "resource-exhausted": "ใช้โควตาฟรีของวันนี้หมดแล้ว ข้อมูลยังอยู่ในเครื่องนี้ จะส่งใหม่เอง",
  };
  const errText = e => ERR[(e && e.code) || ""] || "ทำรายการไม่สำเร็จ ลองใหม่อีกครั้ง";

  /* ---------- Firebase ---------- */
  async function firebaseApi() {
    const load = n => new Promise((ok, no) => {
      const s = document.createElement("script");
      s.src = `vendor/firebase/${FB_VER}/firebase-${n}-compat.js`;
      s.onload = ok;
      s.onerror = () => { s.remove(); no({ code: "auth/network-request-failed" }); };
      document.head.appendChild(s);
    });
    if (!window.firebase) await load("app");
    if (!firebase.auth) await load("auth");
    if (!firebase.firestore) await load("firestore");
    const app = firebase.apps.find(a => a.name === "[DEFAULT]") || firebase.initializeApp(FB_CFG), auth = app.auth(), db = app.firestore();
    const now = firebase.firestore.FieldValue.serverTimestamp, gone = firebase.firestore.FieldValue.delete;
    return {
      onUser: cb => auth.onAuthStateChanged(u => cb(u ? u.uid : null)),
      login: async (e, p, keep) => {
        await auth.setPersistence(keep ? firebase.auth.Auth.Persistence.LOCAL : firebase.auth.Auth.Persistence.SESSION);
        return (await auth.signInWithEmailAndPassword(e, p)).user.uid;
      },
      signup: async (e, p) => (await auth.createUserWithEmailAndPassword(e, p)).user.uid,
      logout: () => auth.signOut(),
      // A second app instance creates the account, so the admin stays signed in.
      createOther: async (e, p) => {
        const a2 = (firebase.apps.find(a => a.name === "adm") || firebase.initializeApp(FB_CFG, "adm")).auth();
        await a2.setPersistence(firebase.auth.Auth.Persistence.NONE);
        try { return (await a2.createUserWithEmailAndPassword(e, p)).user.uid; } finally { await a2.signOut().catch(() => {}); }
      },
      changePw: async (o, n) => {
        const u = auth.currentUser;
        await u.reauthenticateWithCredential(firebase.auth.EmailAuthProvider.credential(u.email, o));
        await u.updatePassword(n);
      },
      get: async p => { const s = await db.doc(p).get(); return s.exists ? s.data() : null; },
      setOwner: (id, u) => { const b = db.batch(); b.set(db.doc("users/" + id), u); b.set(db.doc("meta/owner"), { uid: id, at: Date.now() }); return b.commit(); },
      setUser: (id, u) => db.doc("users/" + id).set(u),
      updUser: (id, u) => db.doc("users/" + id).update(u),
      addLog: (m, id, e) => db.doc("log/" + m).set({ ym: m, k: id, e: { [id]: { ...e, del: false, at: now() } } }, { merge: true }),
      delLog: (m, id, by) => db.doc("log/" + m).set({ ym: m, k: id, e: { [id]: { del: true, delBy: by, delAt: now() } } }, { merge: true }),
      setTemp: (loc, m, by, set) => {
        const o = { ym: m, uid: by, at: now() };
        for (const [k, x] of Object.entries(set)) { const [kind, slot] = k.split("|"); (o[kind] = o[kind] || {})[slot] = x || gone(); }
        return db.doc(`temp/${loc}_${m}`).set(o, { merge: true });
      },
      setChemo: (by, c) => db.doc("kv/chemo").set({ n: c.n, last: c.last, uid: by, at: now() }),
      listenMonths: (col, from, cb, er) => db.collection(col).where("ym", ">=", from).onSnapshot(s => cb(s.docChanges().filter(c => c.type !== "removed").map(c => ({ id: c.doc.id, data: c.doc.data(), pending: c.doc.metadata.hasPendingWrites })), s.metadata.fromCache), er),
      listenUsers: (cb, er) => db.collection("users").onSnapshot(s => cb(s.docs.map(d => ({ uid: d.id, ...d.data() }))), er),
      listenDoc: (p, cb, er) => db.doc(p).onSnapshot(s => { if (!s.metadata.fromCache || s.exists) cb(s.exists ? s.data() : null); }, er),
    };
  }

  /* ---------- ข้อมูลในเครื่อง ---------- */
  // "v|fridge|2026-12|1a" (ค่าอุณหภูมิ) หรือ "who|room|2026-12|1r" (ชื่อผู้บันทึก)
  function flatTemp() {
    const o = {}, T = ST.temp || {};
    for (const [k, src] of [["v", T.v], ["who", T.who]]) for (const [lm, m] of Object.entries(src || {})) for (const [s, x] of Object.entries(m || {})) if (String(x).trim()) o[`${k}|${lm}|${s}`] = String(x).trim().slice(0, 100);
    return o;
  }
  const TKEY = /^(v|who)\|(fridge|room)\|\d{4}-\d\d\|\d{1,2}[aprc]$/;
  function putTemp(k, x) {
    const [kind, loc, m, slot] = k.split("|"), T = ST.temp = ST.temp || {}, S = T[kind] = T[kind] || {}, M = S[loc + "|" + m] = S[loc + "|" + m] || {};
    if (x) M[slot] = x; else delete M[slot];
  }
  function diff() {
    const L = logs();
    for (const e of L) if (!/^[\w-]{8,40}$/.test(e.id || "")) e.id = uid();
    const hold = C.hold || { log: [], temp: [] }, hl = new Set(hold.log), ht = new Set(hold.temp), now = flatTemp(), temp = {};
    for (const k in now) if (TKEY.test(k) && C.t[k] !== now[k] && !ht.has(k) && pend.temp[k] !== now[k]) temp[k] = now[k];
    for (const k in C.t) if (!(k in now) && pend.temp[k] !== "") temp[k] = "";
    return {
      add: L.filter(e => !C.ids[e.id] && !hl.has(e.id) && !pend.add.has(e.id) && isDate(e.d)),
      // Only lots the person deleted. A lot that is merely missing here is fetched again, never deleted centrally.
      del: Object.keys(C.del).filter(i => !pend.del.has(i) && !pend.add.has(i)), temp,
    };
  }
  const unsent = () => { const d = diff(); return d.add.length + d.del.length + Object.keys(d.temp).length + pend.add.size + pend.del.size + Object.keys(pend.temp).length; };
  // Remove shared records from this device. Anything not sent yet stays, hidden until the next sign-in.
  function wipe() {
    const P = ST.plog, now = flatTemp();
    if (P && P.e) P.e = P.e.filter(e => !C.ids[e.id]);
    for (const k in C.t) if (now[k] === C.t[k]) putTemp(k, "");
    if (C.uid) C.pu = C.uid;
    Object.assign(C, { uid: null, name: "", role: "", u: "", ids: {}, t: {}, del: {}, keep: false });
    pend.add.clear(); pend.del.clear(); pend.temp = {};
    A.save();
  }

  /* ---------- รับและส่งข้อมูล ---------- */
  const str = v => String(v ?? "").slice(0, 300);
  function onLog(cs, cached) {
    if (!me) return;
    let ch = false;
    const L = logs();
    for (const c of cs) {
      if (c.pending) continue;
      for (const [id, r] of Object.entries(c.data.e || {})) {
        const at = L.findIndex(e => e.id === id);
        if (r.del) { if (at >= 0) { L.splice(at, 1); ch = true; } delete C.ids[id]; delete C.del[id]; pend.add.delete(id); continue; }
        if (at < 0 && !C.del[id] && isDate(r.d)) {
          const e = { id, own: r.uid };
          for (const k of FIELDS) e[k] = str(r[k]);
          if (e.exp && !isDate(e.exp)) e.exp = "";
          L.push(e); ch = true;
        } else if (at >= 0 && L[at].own !== r.uid) { L[at].own = r.uid; ch = true; }
        C.ids[id] = c.id;
      }
    }
    got("log", cached); A.save();
    if (ch) paint();
  }
  function onTemp(cs, cached) {
    if (!me) return;
    let ch = false;
    const now = flatTemp(), held = new Set((C.hold || {}).temp || []);
    for (const c of cs) {
      if (c.pending) continue;
      const [loc, m] = c.id.split("_"), srv = {};
      for (const kind of ["v", "who"]) for (const [slot, x] of Object.entries(c.data[kind] || {})) { const k = `${kind}|${loc}|${m}|${slot}`; if (TKEY.test(k)) srv[k] = String(x).slice(0, 100); }
      const keys = new Set([...Object.keys(srv), ...Object.keys(C.t).filter(k => k.includes(`|${loc}|${m}|`))]);
      for (const k of keys) {
        const mine = now[k] || "", base = C.t[k] || "", x = srv[k] || "";
        if (held.has(k)) { if (x && mine !== x) conflicts.push([k, mine, x]); held.delete(k); if (x !== mine) { putTemp(k, x); ch = true; } }
        else if (mine === base && mine !== x) { putTemp(k, x); ch = true; }
        if (x) C.t[k] = x; else delete C.t[k];
      }
    }
    if (C.hold) C.hold.temp = [...held];
    got("temp", cached); A.save();
    if (ch) paint();
  }
  const seen = {};
  function got(k, cached) {
    if (!cached) seen[k] = 1;
    if (!ready && seen.log && seen.temp) { ready = true; push(); }
    C.at = Date.now(); ui();
  }
  function paint() { A.refreshAlerts(); A.renderOv(["a", "b", "d"]); A.redrawForms(); }
  async function push() {
    if (!me || !ready || navigator.onLine === false) return ui();
    const d = diff(), by = me.uid;
    fail = "";
    A.save(); // ids are stored before sending, so a reload in between cannot send the same lot twice
    const jobs = [];
    for (const e of d.add) {
      const m = e.d.slice(0, 7), r = { uid: by };
      for (const k of FIELDS) r[k] = str(e[k]);
      if (!isDate(r.exp)) r.exp = "";
      pend.add.add(e.id);
      jobs.push(async () => {
        if (C.del[e.id]) { delete C.del[e.id]; pend.add.delete(e.id); return; } // removed again before it was sent
        try { await api.addLog(m, e.id, r); } catch (x) {
          if (!x || x.code !== "permission-denied") throw x;
          const s = await api.get("log/" + m); // sent earlier, but the answer never arrived
          if (!(s && s.e && s.e[e.id])) throw x;
        } finally { pend.add.delete(e.id); }
        if (me && me.uid === by) { C.ids[e.id] = m; e.own = e.own || by; }
      });
    }
    for (const id of d.del) {
      const m = C.del[id];
      pend.del.add(id);
      jobs.push(async () => {
        try { await api.delLog(m, id, by); delete C.ids[id]; delete C.del[id]; } catch (x) {
          if (!x || x.code !== "permission-denied") throw x;
          const s = await api.get("log/" + m), r = s && s.e && s.e[id];
          delete C.ids[id]; delete C.del[id];
          if (r && !r.del) { onLog([{ id: m, data: { e: { [id]: r } } }], false); throw x; }
        } finally { pend.del.delete(id); }
      });
    }
    const T = {};
    for (const k in d.temp) { const [kind, loc, m, slot] = k.split("|"); (T[loc + "|" + m] = T[loc + "|" + m] || {})[`${kind}|${slot}`] = d.temp[k]; }
    for (const [lm, set] of Object.entries(T)) {
      const [loc, m] = lm.split("|"), keys = Object.entries(set).map(([s, x]) => { const [kind, slot] = s.split("|"); return [`${kind}|${lm}|${slot}`, x]; });
      for (const [k, x] of keys) pend.temp[k] = x;
      jobs.push(async () => {
        try { await api.setTemp(loc, m, by, set); if (me && me.uid === by) for (const [k, x] of keys) x ? (C.t[k] = x) : delete C.t[k]; }
        finally { for (const [k, x] of keys) if (pend.temp[k] === x) delete pend.temp[k]; }
      });
    }
    if (!jobs.length) return ui();
    ui();
    // One write at a time: entries of one month share a document.
    for (const j of jobs) try { await j(); C.at = Date.now(); } catch (x) { fail = errText(x); }
    A.save(); ui();
    if (!fail && diff().del.length) soon(); // deleted while its own upload was still running
  }
  const soon = () => { if (!me) return; clearTimeout(pushT); pushT = setTimeout(push, 1500); };

  /* ---------- เข้าและออกจากระบบ ---------- */
  async function connect() { return api || (api = await makeApi()); }
  async function enter(id, name, fresh) {
    let p = null, offline = false;
    // Offline on a remembered device: open with the last known role; the server checks again once online.
    try { if (!fresh && C.uid === id && navigator.onLine === false) throw { code: "unavailable" }; p = await api.get("users/" + id); } catch (e) {
      if (!fresh && C.uid === id && e.code !== "permission-denied") { offline = true; p = { u: C.u, name: C.name, role: C.role, active: true }; } else throw e;
    }
    if (!p || p.active !== true) {
      wipe(); await api.logout().catch(() => {});
      throw { code: "", msg: p ? "บัญชีนี้ถูกปิดโดยผู้ดูแลระบบ" : "บัญชีนี้ยังไม่ได้รับอนุญาต ติดต่อผู้ดูแลระบบ" };
    }
    if (C.uid !== id) {
      if (C.uid) wipe();
      // Records made on this device before accounts, or left by another person, wait for a decision.
      const L = logs(); for (const e of L) if (!/^[\w-]{8,40}$/.test(e.id || "")) e.id = uid();
      const t = Object.keys(flatTemp()).filter(k => TKEY.test(k));
      if (C.pu !== id) C.hold = L.length || t.length ? { log: L.map(e => e.id), temp: t } : null;
      C.uid = id;
    }
    me = { uid: id, u: p.u, name: p.name, role: p.role };
    Object.assign(C, { name: p.name, role: p.role, u: p.u });
    ST.plog = ST.plog || {}; if (!ST.plog.by || fresh) ST.plog.by = p.name;
    ST.temp = ST.temp || {}; if (!ST.temp.by || fresh) ST.temp.by = p.name;
    A.save(); tab(id); lastAct = Date.now(); ready = false; delete seen.log; delete seen.temp; conflicts = [];
    const er = e => { fail = errText(e); ui(); };
    offs = [
      api.listenMonths("log", since("log"), onLog, er), api.listenMonths("temp", since("temp"), onTemp, er),
      api.listenDoc("kv/chemo", d => { if (d) A.setChemo({ n: d.n, last: d.last }); }, () => {}),
      api.listenDoc("users/" + id, d => {
        if (!d || d.active !== true) return leave("บัญชีนี้ถูกปิดโดยผู้ดูแลระบบ");
        if (!me || (d.role === me.role && d.name === me.name)) return;
        Object.assign(me, { role: d.role, name: d.name }); Object.assign(C, { role: d.role, name: d.name }); A.save();
        if (d.role === "admin") watchUsers(); else users = null;
        A.redrawForms(); ui(); if ($("sydlg").open) draw();
      }, () => {}),
    ];
    if (p.role === "admin") watchUsers();
    remount(); paint(); ui();
    if (offline) fail = "";
  }
  function watchUsers() {
    if (users) return;
    users = [];
    api.get("meta/owner").then(o => { owner = o && o.uid; }).catch(() => {});
    offs.push(api.listenUsers(l => { users = l.sort((a, b) => (a.at || 0) - (b.at || 0)); const a = document.activeElement; if ($("sydlg").open && view === "me" && !(a && a.closest("#sydlg") && a.tagName === "INPUT")) draw(); }, () => { users = null; }));
  }
  let leaving = false;
  async function leave(msg, ask) {
    if (!me || leaving) return;
    leaving = true;
    try {
      if (ask) {
        clearTimeout(pushT);
        await Promise.race([push(), new Promise(r => setTimeout(r, 4000))]);
        const n = unsent();
        if (n) msg = `ออกจากระบบแล้ว มี ${n} รายการที่ยังส่งไม่สำเร็จ เก็บไว้ในเครื่องนี้ จะส่งเองเมื่อคุณเข้าสู่ระบบอีกครั้ง`;
      }
      offs.forEach(f => f && f()); offs = [];
      me = null; users = null; owner = null; ready = false; fail = "";
      wipe(); tab(null);
      await api.logout().catch(() => {});
      note = msg || ""; remount(); paint(); ui();
      if (msg || $("sydlg").open) { view = "login"; draw(); if (msg && !$("sydlg").open) $("sydlg").showModal(); }
    } finally { leaving = false; }
  }
  // Forms read the records when they open, so they are opened again after signing in or out.
  function remount() {
    for (const k of ["pl", "tp"]) { const el = document.querySelector(`#dbody>[data-k=${k}]`); if (el) { el.remove(); A.unmount(k); } }
    gate();
    if (!$("v-docs").hidden && !locked()) A.reopen();
  }
  const locked = () => !me;
  function gate() {
    const b = $("dbody"), k = ST.dk, on = locked() && (k === "pl" || k === "tp");
    let g = $("cgate");
    if (!g) { g = document.createElement("div"); g.id = "cgate"; g.className = "panel"; g.innerHTML = `<h3>เข้าสู่ระบบก่อนเปิดบันทึก</h3><p>บันทึกการผลิตยาและอุณหภูมิใช้ร่วมกันทุกเครื่อง จึงเปิดได้เฉพาะผู้ที่มีบัญชี หน้าอื่นใช้ได้ตามปกติ</p><button type="button" class="btn" data-login>เข้าสู่ระบบ</button>`; b.before(g); }
    g.hidden = !on; b.hidden = on;
  }

  /* ---------- หน้าจอ ---------- */
  const css = document.createElement("style");
  css.textContent = `#sydlg{max-height:calc(100dvh - 32px);overflow:auto}#sydlg.wide{width:min(640px,calc(100% - 32px))}#sydlg h2{margin:0 0 6px}#sydlg h3{margin:20px 0 6px;font-size:21px}#sydlg label{display:block;margin:10px 0 0;font-size:17px}
#sydlg :is(input,select){width:100%;min-height:48px;font:inherit;font-size:18px}#sydlg input[type=checkbox]{width:24px;min-height:24px;height:24px;flex:none;margin:0;accent-color:var(--brand)}#sydlg .ck{display:flex;gap:10px;align-items:flex-start;margin-top:14px}#sydlg .ck small{display:block;color:var(--mute);font-size:16px}
#sydlg .er{color:light-dark(#b91c1c,#fca5a5);font-weight:600;min-height:1.5em;margin:10px 0 0}#sydlg .er.ok{color:var(--good)}#sydlg .box{background:var(--soft);border-radius:14px;padding:12px 14px;margin-top:14px}#sydlg .us{list-style:none;margin:0;padding:0}#sydlg .us li{display:flex;flex-wrap:wrap;gap:6px 10px;align-items:center;padding:10px 0;border-bottom:1px solid var(--line)}
#sydlg .us div{flex:1 1 170px}#sydlg .us small{display:block;color:var(--mute);font-size:16px}#sydlg .us select{width:auto;min-height:44px}#sydlg .us .btn{min-height:44px}#sydlg .g2{display:grid;grid-template-columns:repeat(auto-fit,minmax(200px,1fr));gap:0 12px}#sydlg details{margin-top:14px}#sydlg summary{cursor:pointer;min-height:44px;display:flex;align-items:center;font-weight:600;font-size:19px}#sydlg .syr{margin-top:14px}#sydlg summary::after{content:"";width:9px;height:9px;margin:-5px 6px 0 auto;border:solid var(--mute);border-width:0 2.5px 2.5px 0;transform:rotate(45deg)}#sydlg details[open]>summary::after{transform:rotate(225deg);margin-top:5px}#sydlg details{margin:0;border-bottom:1px solid var(--line)}#sydlg details[open]{padding-bottom:14px}
#cgate{margin-top:12px}#cgate h3{margin:0 0 6px;font-size:22px}#cgate p{margin:0 0 12px}#cgate[hidden],#dbody[hidden]{display:none}`;
  document.head.appendChild(css);
  const D = $("sydlg");
  function ui() {
    const b = $("syb"), dup = me ? A.dupLots() : [], n = me ? unsent() : 0, off = navigator.onLine === false;
    b.hidden = false; b.className = "syb" + (me && fail ? " bad" : me ? " ok" : "");
    b.textContent = me ? `${me.name} · ${fail ? "ส่งข้อมูลไม่สำเร็จ" : off ? (n ? `ออฟไลน์ รอส่ง ${n}` : "ออฟไลน์") : n ? `กำลังส่ง ${n}` : ready ? "ข้อมูลตรงกันแล้ว" : "กำลังโหลดข้อมูล"}` : booting ? "กำลังเข้าสู่ระบบ…" : "เข้าสู่ระบบ";
    $("sydup").hidden = !dup.length;
    $("sydup").textContent = dup.length ? `พบเลข Lot ซ้ำ: ${dup.slice(0, 4).join(", ")}${dup.length > 4 ? " …" : ""} โปรดตรวจในบันทึกการผลิต` : "";
    const s = $("cstat"); if (s) s.textContent = fail || (n ? `รอส่ง ${n} รายการ` : ready ? "ข้อมูลในเครื่องนี้ตรงกับระบบกลาง" : "กำลังโหลดข้อมูล");
  }
  const say = (t, ok) => { const e = $("cmsg"); if (e) { e.textContent = t; e.classList.toggle("ok", !!ok); } };
  const pwf = (id, l, ac) => `<label for="${id}">${l}</label><input id="${id}" type="password" required ${ac === "new-password" ? 'minlength="8" ' : ""}autocomplete="${ac}">`;
  const unf = `<label for="cu">ชื่อผู้ใช้</label><input id="cu" required autocomplete="username" autocapitalize="none" autocorrect="off" spellcheck="false" pattern="[A-Za-z0-9._\\-]{3,30}" title="a-z 0-9 . _ - ยาว 3–30 ตัว">`;
  const close = `<button type="button" class="btn ghost" data-close>ปิด</button>`;
  function draw() {
    D.classList.toggle("wide", view === "me");
    if (view === "wait") D.innerHTML = `<h2 id="syh">กำลังติดต่อระบบกลาง…</h2><div class="syr">${close}</div>`;
    else if (view === "off") D.innerHTML = `<h2 id="syh">ติดต่อระบบกลางไม่ได้</h2><p>${esc(note)}</p><div class="syr"><button type="button" class="btn" data-login>ลองใหม่</button>${close}</div>`;
    else if (view === "login") D.innerHTML = `<form id="cf"><h2 id="syh">เข้าสู่ระบบ</h2><p>ใช้บัญชีที่ผู้ดูแลระบบออกให้</p>${unf}${pwf("cp", "รหัสผ่าน", "current-password")}
<label class="ck"><input type="checkbox" id="ck"><span>จำการเข้าสู่ระบบในเครื่องนี้<small>เลือกเฉพาะมือถือหรือเครื่องส่วนตัวที่ตั้งรหัสล็อกไว้ ถ้าไม่เลือก ระบบจะออกเองเมื่อไม่ใช้งาน ${IDLE_MIN} นาที</small></span></label>
<p class="er" id="cmsg" aria-live="polite">${esc(note)}</p><div class="syr"><button class="btn">เข้าสู่ระบบ</button>${close}</div></form>`;
    else if (view === "setup") D.innerHTML = `<form id="cf"><h2 id="syh">สร้างผู้ดูแลระบบคนแรก</h2><p>บัญชีนี้เป็นผู้ดูแลหลัก ออกบัญชีและปิดบัญชีให้คนอื่นได้</p><label for="cn">ชื่อ-สกุล</label><input id="cn" required maxlength="100" autocomplete="name">${unf}${pwf("cp", "รหัสผ่าน (อย่างน้อย 8 ตัว)", "new-password")}${pwf("cp2", "ยืนยันรหัสผ่าน", "new-password")}
<p class="er" id="cmsg" aria-live="polite">${esc(note)}</p><div class="syr"><button class="btn">สร้างบัญชี</button>${close}</div></form>`;
    else drawMe();
    note = "";
  }
  function drawMe() {
    const ad = me.role === "admin", h = C.hold, hn = h ? h.log.filter(i => logs().some(e => e.id === i)).length : 0, ht = h ? h.temp.length : 0;
    const TN = { fridge: "ตู้เย็น", room: "ห้องยา" };
    D.innerHTML = `<h2 id="syh">${esc(me.name)}</h2><p>${esc(me.u)} · ${ad ? "ผู้ดูแลระบบ" : "ผู้ใช้"}<br><span id="cstat"></span></p>
${hn || ht ? `<div class="box"><b>เครื่องนี้มีบันทึกเดิมที่ยังไม่อยู่ในระบบกลาง</b><p>${[hn ? `ผลิตยา ${hn} Lot` : "", ht ? `อุณหภูมิ ${ht} ช่อง` : ""].filter(Boolean).join(" · ")} ตรวจก่อนว่าเป็นบันทึกจริงของงานผลิตยา</p><button type="button" class="btn" data-up>นำขึ้นระบบกลาง</button></div>` : ""}
${conflicts.length ? `<div class="box"><b>อุณหภูมิ ${conflicts.length} ช่องไม่ตรงกับระบบกลาง ใช้ค่าจากระบบกลาง</b><p>ค่าเดิมในเครื่องนี้: ${conflicts.slice(0, 20).map(([k, a, b]) => { const [, l, m, s] = k.split("|"); return esc(`${TN[l]} ${parseInt(s)}/${m.slice(5)} ${s.endsWith("a") ? "เช้า" : s.endsWith("p") ? "บ่าย" : "ชื่อ"} ${a} (ระบบกลาง ${b})`); }).join(", ")}</p></div>` : ""}
<p class="er" id="cmsg" aria-live="polite">${esc(note)}</p>
${ad ? `<h3>บัญชีผู้ใช้</h3><ul class="us">${(users || []).map(u => { const fix = u.uid === owner || u.uid === me.uid; return `<li><div><b>${esc(u.name)}</b><small>${esc(u.u)}${u.active ? "" : " · ปิดแล้ว"}${u.uid === me.uid ? " · คุณ" : ""}</small></div>${fix ? "<span>ผู้ดูแลระบบ</span>" : `<select data-role="${esc(u.uid)}" aria-label="สิทธิ์ของ ${esc(u.name)}"><option value="user">ผู้ใช้</option><option value="admin"${u.role === "admin" ? " selected" : ""}>ผู้ดูแลระบบ</option></select><button type="button" class="btn ghost" data-act="${esc(u.uid)}">${u.active ? "ปิดบัญชี" : "เปิดบัญชี"}</button>`}</li>`; }).join("")}</ul>
<details id="cnew"><summary>เพิ่มผู้ใช้</summary><form id="cadd" autocomplete="off"><div class="g2"><div><label for="nn">ชื่อ-สกุล</label><input id="nn" required maxlength="100"></div><div><label for="nu">ชื่อผู้ใช้</label><input id="nu" required autocapitalize="none" spellcheck="false" pattern="[A-Za-z0-9._\\-]{3,30}" title="a-z 0-9 . _ - ยาว 3–30 ตัว"></div><div>${pwf("np", "รหัสผ่านเริ่มต้น (อย่างน้อย 8 ตัว)", "new-password")}</div><div><label for="nr">สิทธิ์</label><select id="nr"><option value="user">ผู้ใช้</option><option value="admin">ผู้ดูแลระบบ</option></select></div></div><div class="syr"><button class="btn">เพิ่มผู้ใช้</button></div></form><p>ถ้าลืมรหัสผ่าน ให้ปิดบัญชีเดิมแล้วสร้างบัญชีใหม่ด้วยชื่อผู้ใช้อื่น</p></details>
<details><summary>อัปเดตจำนวนเคมีบำบัดต่อเดือน</summary><p>เลือกไฟล์ Chemo Prep Record (.xlsx) ที่ดาวน์โหลดจาก Google Sheet ระบบนับจากคอลัมน์ A ในเครื่องนี้ และส่งเฉพาะยอดนับ ไม่ส่งชื่อหรือ HN</p><input type="file" id="cfile" accept=".xlsx,.xls" aria-label="ไฟล์ Chemo Prep Record"></details>` : ""}
<details><summary>เปลี่ยนรหัสผ่าน</summary><form id="cpw"><input value="${esc(me.u)}" autocomplete="username" hidden>${pwf("po", "รหัสผ่านเดิม", "current-password")}${pwf("pn", "รหัสผ่านใหม่ (อย่างน้อย 8 ตัว)", "new-password")}${pwf("pn2", "ยืนยันรหัสผ่านใหม่", "new-password")}<div class="syr"><button class="btn">เปลี่ยนรหัสผ่าน</button></div></form></details>
<div class="syr">${close}<button type="button" class="btn ghost" data-out>ออกจากระบบ</button></div>`;
    ui();
  }
  async function open() {
    if (!D.open) D.showModal();
    if (me) { view = "me"; return draw(); }
    view = "wait"; draw();
    try {
      await connect();
      if (me) { view = "me"; return draw(); }
      let first = false;
      try { first = (await api.get("meta/owner")) === null; } catch (e) { if (e.code === "permission-denied") throw e; }
      view = first ? "setup" : "login";
    } catch (e) { view = "off"; note = errText(e); }
    draw();
  }
  const reason = e => (e && e.msg) || errText(e);
  async function busy(form, fn) {
    const b = form.querySelector(".btn:not([type=button])");
    b.disabled = true; say("กำลังตรวจสอบ…", true);
    try { await fn(); } catch (e) { say(reason(e)); } finally { if (b.isConnected) b.disabled = false; }
  }
  D.addEventListener("submit", e => {
    e.preventDefault();
    const f = e.target, v = id => $(id).value;
    if (f.id === "cf") return busy(f, async () => {
      const u = v("cu").trim().toLowerCase(), pw = v("cp"), setup = view === "setup";
      let id;
      booting = true;
      try {
        if (setup) {
          if (pw !== v("cp2")) return say("รหัสผ่านทั้งสองช่องไม่ตรงกัน");
          try { id = await api.signup(email(u), pw); } catch (x) { if (x.code !== "auth/email-already-in-use") throw x; id = await api.login(email(u), pw, false); }
          await api.setOwner(id, { u, name: v("cn").trim(), role: "admin", active: true, at: Date.now(), by: id });
          C.keep = false;
        } else { const keep = $("ck").checked; id = await api.login(email(u), pw, keep); if (C.uid !== id) wipe(); C.keep = keep; }
        const keep = C.keep; await enter(id, u, true); C.keep = keep; A.save();
      } finally { booting = false; ui(); }
      if (C.hold || setup) { view = "me"; draw(); } else D.close();
    });
    if (f.id === "cadd") return busy(f, async () => {
      const u = v("nu").trim().toLowerCase(), nm = v("nn").trim(), role = v("nr");
      if ((users || []).some(x => x.u === u)) return say("มีชื่อผู้ใช้นี้แล้ว ใช้ชื่ออื่น");
      const id = await api.createOther(email(u), v("np"));
      await api.setUser(id, { u, name: nm, role, active: true, at: Date.now(), by: me.uid });
      note = ""; document.activeElement.blur(); drawMe(); say(`เพิ่ม ${nm} แล้ว แจ้งชื่อผู้ใช้ ${u} กับรหัสเริ่มต้นให้เจ้าตัว แล้วให้เปลี่ยนรหัสเอง`, true);
    });
    if (f.id === "cpw") return busy(f, async () => {
      if (v("pn") !== v("pn2")) return say("รหัสผ่านใหม่ทั้งสองช่องไม่ตรงกัน");
      try { await api.changePw(v("po"), v("pn")); } catch (x) { if (/invalid|wrong/.test(x.code || "")) return say("รหัสผ่านเดิมไม่ถูกต้อง"); throw x; }
      f.reset(); say("เปลี่ยนรหัสผ่านแล้ว", true);
    });
  });
  D.addEventListener("click", async e => {
    const b = e.target.closest("button"); if (!b) return;
    if ("close" in b.dataset) return D.close();
    if ("out" in b.dataset) { b.disabled = true; b.textContent = "กำลังส่งข้อมูลที่ค้าง…"; await leave("", true); return void (D.open && !note && view === "login" && D.close()); }
    if ("up" in b.dataset) { C.hold = null; A.save(); drawMe(); say("กำลังนำขึ้นระบบกลาง", true); await push(); return say(fail || "นำบันทึกเดิมขึ้นระบบกลางแล้ว", !fail); }
    const id = b.dataset.act, u = id && (users || []).find(x => x.uid === id);
    if (!u) return;
    if (u.active && !b.dataset.sure) { b.dataset.sure = 1; b.textContent = "ยืนยันปิดบัญชี"; return; }
    try { await api.updUser(id, { active: !u.active }); note = ""; drawMe(); say(`${u.active ? "ปิด" : "เปิด"}บัญชี ${u.name} แล้ว`, true); } catch (x) { say(reason(x)); }
  });
  D.addEventListener("change", async e => {
    const id = e.target.dataset.role;
    if (id) { try { await api.updUser(id, { role: e.target.value }); say("เปลี่ยนสิทธิ์แล้ว", true); } catch (x) { say(reason(x)); drawMe(); } }
    if (e.target.id === "cfile" && e.target.files[0]) {
      say("กำลังนับ…", true);
      try {
        const X = await A.loadXl(), w = X.read(await e.target.files[0].arrayBuffer()), nm = w.SheetNames.find(n => /chemo prep/i.test(n));
        if (!nm) return say("ไม่พบแท็บ Chemo Prep Record ในไฟล์นี้");
        // Only column A leaves this function. Excel keeps dates as day numbers since 1899-12-30.
        const rows = X.utils.sheet_to_json(w.Sheets[nm], { header: 1, raw: true, defval: "" }).map(r => { const v = r[0]; if (typeof v !== "number" || v < 30000) return [v]; const d = new Date(Date.UTC(1899, 11, 30) + Math.floor(v) * 864e5); return [`${d.getUTCDate()}/${d.getUTCMonth() + 1}/${d.getUTCFullYear()}`]; });
        const c = A.chemoCount(rows);
        if (!c.last || !Object.keys(c.n).length) return say("อ่านวันที่ในคอลัมน์ A ไม่ได้ ยังไม่ได้เปลี่ยนตัวเลข");
        await api.setChemo(me.uid, c); say(`อัปเดตแล้ว ข้อมูลถึง ${A.thDate(c.last)}`, true);
      } catch (x) { say(reason(x)); } finally { e.target.value = ""; }
    }
  });
  $("syb").addEventListener("click", open);
  document.addEventListener("click", e => { if (e.target.closest("[data-login]")) open(); });

  /* ---------- เริ่มทำงาน ---------- */
  A.onDel = e => { if (me && (C.ids[e.id] || pend.add.has(e.id))) C.del[e.id] = e.d.slice(0, 7); };
  // Two tabs share one storage slot and the last save wins, so take over what the other tab has not sent yet.
  addEventListener("storage", ev => {
    if (!me || ev.key !== "arh-pharm-v1" || !ev.newValue) return;
    let o; try { o = JSON.parse(ev.newValue); } catch { return; }
    const X = o.cloud || {}; if (X.uid !== me.uid) return;
    const L = logs(), have = new Set(L.map(e => e.id)); let ch = false;
    for (const e of (o.plog || {}).e || []) if (e.id && !have.has(e.id) && !(X.ids || {})[e.id] && !C.ids[e.id]) { L.push(e); ch = true; }
    for (const [id, m] of Object.entries(X.del || {})) if (!C.del[id]) { C.del[id] = m; const i = L.findIndex(e => e.id === id); if (i >= 0) { L.splice(i, 1); ch = true; } }
    const mine = flatTemp(), T = o.temp || {};
    for (const kind of ["v", "who"]) for (const [lm, M] of Object.entries(T[kind] || {})) for (const [slot, x] of Object.entries(M || {})) {
      const k = `${kind}|${lm}|${slot}`, b = C.t[k] || "";
      if (TKEY.test(k) && x && x !== ((X.t || {})[k] || "") && (mine[k] || "") === b && x !== b) { putTemp(k, String(x)); ch = true; }
    }
    if (ch) { A.save(); paint(); soon(); }
  });
  A.logSince = () => since("log");
  A.canDel = e => !e.own || !me || e.own === me.uid || me.role === "admin";
  window.ARHC = { locked, gate };
  for (const t of ["input", "click", "change"]) addEventListener(t, e => { if (e.target.closest && e.target.closest("#dbody")) soon(); });
  addEventListener("online", () => push()); addEventListener("offline", ui);
  document.addEventListener("visibilitychange", () => { if (!document.hidden) { idle(); push(); } });
  for (const t of ["pointerdown", "keydown", "wheel", "touchmove"]) addEventListener(t, () => { if (idle()) lastAct = Date.now(); }, { passive: true, capture: true });
  setInterval(() => { if (idle()) push(); }, 60000);
  // Returns false once the session has timed out. Checked on return to the page too, because phones pause timers.
  function idle() {
    if (!me || C.keep || Date.now() - lastAct < IDLE_MIN * 60000) return true;
    leave(`ออกจากระบบแล้ว เพราะไม่ได้ใช้งาน ${IDLE_MIN} นาที`); return false;
  }
  async function resume() {
    if (!C.uid) return;
    // A shared computer: closing the tab ends the session, so its copy goes before anything is shown.
    if (!C.keep && tab() !== C.uid) return wipe();
    booting = true; ui();
    try {
      await connect();
      const id = await new Promise(ok => { const off = api.onUser(u => { setTimeout(() => off && off()); ok(u); }); });
      if (!id) wipe(); else await enter(id);
    } catch (e) { note = e && e.msg ? e.msg : ""; if (note) { view = "login"; draw(); D.showModal(); } else fail = errText(e); }
    booting = false;
  }
  resume().finally(() => {
    remount(); paint(); ui();
    if (api) watchAuth();
  });
  // Signing out in another tab signs out here as well.
  let watching = false;
  function watchAuth() { if (watching || !api) return; watching = true; api.onUser(u => { if (!u && me && !booting) leave("ออกจากระบบแล้ว"); }); }
  D.addEventListener("close", watchAuth);
  gate(); paint(); ui();
})();
