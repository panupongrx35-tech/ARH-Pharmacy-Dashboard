/* น้องพร้อม: ผู้ช่วยค้นข้อมูลและแจ้งเตือนใน dashboard
   - ค้นเฉพาะข้อมูลที่มีในระบบ (สูตรตำรับ เจือจางยา ขนาดยาเด็ก ARV บัญชียา ลิงก์ คู่มือ บันทึกการผลิต อุณหภูมิ ใบเบิก)
     ทำงานในเบราว์เซอร์ทั้งหมด ไม่ส่งคำถามออกไปที่ไหน และไม่เก็บประวัติแชท
   - ข้อความทางคลินิกแสดงตามต้นฉบับพร้อมที่มา ไม่มีข้อมูล = บอกว่าไม่มี ไม่คำนวณขนาดยาในแชท แต่เปิดเครื่องคำนวณเดิมให้
   - Lot อุณหภูมิ ยอดผลิต และใบเบิก ตอบเฉพาะเมื่อเข้าสู่ระบบแล้ว
   - ARHP.answer(คำถาม) แยกจากหน้าจอ ถ้าจะต่อ AI ภายหลังให้เสียบที่จุดนี้ */
(function () {
  "use strict";
  const A = window.ARH, ST = A.ST, esc = A.esc, $ = A.$, doc = document;
  const locked = () => !!(window.ARHC && window.ARHC.locked());
  const low = s => String(s ?? "").replace(/ํา/g, "ำ").toLowerCase();
  const TH = "\u0E00-\u0E7F", isTh = s => /[\u0E00-\u0E7F]/.test(s);
  const REF = "ต้องตรวจสอบกับเอกสารอ้างอิง/Monograph ล่าสุด";

  /* ---------- ชื่อยา ---------- */
  // Words that do not name a drug by themselves. Names made only of these match as a whole phrase.
  const GEN = new Set(`acid acids acidic acetate acetonide activated adult alfa alfadex and base basic besilate besylate bicarbonate biphasic bitartrate blood blue branch bromide butylbromide calcium capsule caproate carbonate cell chain chewable chloride citrate complex compound concentrate concentrated conjugated continuous cream cryoprecipitate crystalline dental dinitrate dipotassium disoproxil drop drops ear electrolytes elixir enzymes eye for formula fortified free fresh frozen fumarate furoate gel gluconate glucose granule hcl hemihydrate horse human hydrate hydrobromide hydrochloride hydroxide hyclate infant infusion injection intravenous iodide irrigation iusulin kit leaf liquefied magnesium maleate mesilate mesylate methylsulfate micronised mofetil monohydrate nebule nitrate normal ocular oil oral oral-solution otic out oxide packed paste peroxide phosphate phosphates plasma plus potassium preservative propionate protein purified red regular rehydration salt salts sachet serum silver single sodium sol soluble solution spray sterile strong succinate sugar sulfate sulfonate sulphate suppo suspension syr syrup tab tablet tartrate the toxin trihydrate trinitrate use usp vaccine vitamin water whole with without zinc iron aluminium alum amino gen mini neb disodium hydrogen lysine`.split(" "));
  // Interchangeable names (INN, BAN, brand or abbreviation used on the ward). The first one is the main name.
  const SAME = [["paracetamol", "acetaminophen"], ["epinephrine", "adrenaline"], ["norepinephrine", "noradrenaline", "levophed"], ["acyclovir", "aciclovir"], ["zidovudine", "azt"], ["lamivudine", "3tc"], ["nevirapine", "nvp"], ["nitroglycerin", "nitroglycerine", "glyceryl trinitrate", "ntg"], ["acetylcysteine", "nac"], ["potassium chloride", "kcl"], ["magnesium sulfate", "mgso4"], ["sodium chloride", "nacl"], ["sodium bicarbonate", "nahco3"], ["sodium fluoride", "naf"], ["chlorpheniramine", "cpm"], ["cephalexin", "cefalexin"], ["amoxicillin", "amoxycillin"], ["leucovorin", "calcium folinate", "folinate"], ["fluorouracil", "5-fu", "5fu"], ["valproate", "depakine"], ["glycerin", "glycerine"], ["famotidine", "fomotidine"], ["furosemide", "lasix"], ["phenytoin", "dilantin"], ["levetiracetam", "keppra"], ["metoclopramide", "plasil"], ["tranexamic", "transamin"], ["succinylcholine", "suxamethonium"], ["thiamazole", "methimazole"], ["co-trimoxazole", "sulfamethoxazole", "bactrim"], ["phenobarbital", "phenobarb", "phenobarbitone"], ["piperacillin", "tazocin"], ["cefoperazone", "sulperazone"], ["augmentin", "clavulanate", "clavulanic"], ["joulie", "joulies", "joulie's"], ["lugol", "lugols", "lugol's"]];
  // Thai spellings that mean one drug only
  const THAI = { "พาราเซตามอล": "paracetamol", "พารา": "paracetamol", "ไอบูโพรเฟน": "ibuprofen", "แวนโคมัยซิน": "vancomycin", "แวนโค": "vancomycin", "เจนตามัยซิน": "gentamicin", "อะมิคาซิน": "amikacin", "อะมิกาซิน": "amikacin", "เซฟไตรอะโซน": "ceftriaxone", "เซฟตาซิดีม": "ceftazidime", "เซฟาโซลิน": "cefazolin", "อะม็อกซีซิลลิน": "amoxicillin", "อะม็อกซิซิลลิน": "amoxicillin", "อะมอกซีซิลลิน": "amoxicillin", "มอร์ฟีน": "morphine", "เฟนทานิล": "fentanyl", "อะดรีนาลีน": "epinephrine", "เฮปาริน": "heparin", "ลาซิก": "furosemide", "ลาซิกซ์": "furosemide", "ไดแลนติน": "phenytoin", "โอเมพราโซล": "omeprazole", "ออนดาเซตรอน": "ondansetron", "พลาซิล": "metoclopramide", "ทรานซามิน": "tranexamic", "คลอรัล": "chloral", "ลูกอล": "lugol", "จูลี": "joulie", "จูลี่": "joulie", "จูลีส์": "joulie", "อินซูลิน": "insulin", "กลีเซอรีน": "glycerin", "ฟลูออไรด์": "sodium fluoride", "กรดบอริก": "boric acid", "คลอร์เฮกซิดีน": "chlorhexidine" };

  const words = s => low(s).split(/[^a-z0-9\-']+/).map(w => w.replace(/^[-']+|[-']+$/g, "")).filter(w => w.length > 2 && /[a-z]/.test(w));
  const phrase = s => low(s).replace(/\(.*?\)/g, " ").replace(/[^a-z0-9\-]+/g, " ").trim();
  // The hospital list was read from a PDF, so some names carry the condition text after them.
  function fmName(r) {
    let s = String(r[2]).replace(/\s+/g, " ").trim();
    if (/^[A-Za-z0-9(]/.test(s)) s = s.split(new RegExp(`\\s*(?=[${TH}])`))[0].replace(/\s+\d+\.$/, "").trim();
    const m = s.match(/^(.+?) \1$/i);
    return m ? m[1] : s;
  }

  let K = null, KEY = "", FM = null, IDX = null;
  // Everything searchable, rebuilt when the page's own data changes (the sheet can refresh it).
  function kb() {
    const d = A.kb(), sig = [d.LINKS.length, d.DIL.length, d.PD.dose.length, d.PD.atb.length, d.FORM.length, !!FM, !!IDX].join();
    if (K && KEY === sig && K.d.DIL === d.DIL && K.d.LINKS === d.LINKS) return K;
    const E = [], add = (t, x, name, more = "") => E.push({ t, x, name, w: new Set(words(name + " " + more)), p: " " + phrase(name) + " " + phrase(more) + " " });
    for (const f of d.FORM) add("form", f, f[2]);
    for (const r of d.DIL) add("dil", r, r[0]);
    const peds = pedGroups(d.PD);
    for (const g of peds) add("ped", g, g.name, g.more);
    for (const n of new Set(d.ARV.flatMap(g => g[1].map(x => x[0])))) add("arv", n, n);
    for (const r of FM || []) add("fm", r, fmName(r));
    const V = new Map(), main = new Map();
    for (const e of E) for (const w of e.w) if (!GEN.has(w)) V.set(w, (V.get(w) || 0) + 1);
    for (const L of SAME) for (const w of L) { main.set(w, L); if (!/ /.test(w)) V.set(w, V.get(w) || 1); }
    // two-word names such as "calcium gluconate"
    const P = new Set();
    for (const e of E) { const w = phrase(e.name).split(" "); if (w.length > 1 && w.slice(0, 2).every(x => GEN.has(x) && x.length > 2)) P.add(w[0] + " " + w[1]); }
    for (const w of main.keys()) if (/ /.test(w)) P.add(w);
    const T = new Map(Object.entries(THAI));
    for (const f of d.FORM) { const t = f[3].split(/\s|\(/)[0], k = words(f[2]).find(w => !GEN.has(w)); if (t.length > 4 && isTh(t) && k) T.set(low(t), k); }
    // the patient guide writes "Doxorubicin (ด็อกโซรูบิซิน)", which also covers chemo drugs missing from the tables
    for (const d of (IDX || []).filter(d => d.i === 3)) for (const m of d.x.matchAll(/([a-z]{5,}) ?\(([ก-๙]{5,})\)/g)) if (!GEN.has(m[1]) && !/^ยา/.test(m[2])) { T.set(m[2], m[1]); V.set(m[1], V.get(m[1]) || 1); }
    KEY = sig;
    return K = { d, E, V, P, T, main, peds };
  }
  // The paediatric sheet spreads one drug over several rows; a new name in column B starts the next drug.
  function pedGroups(PD) {
    const out = [];
    for (const tab of ["dose", "atb"]) {
      let sec = "", g = null, open = false;
      for (const raw of PD[tab] || []) {
        const r = Array.from({ length: 14 }, (_, i) => String(raw[i] ?? "").trim());
        if (r[7] === "Min" && r[8] === "Max") { const n = r[13].replace(/^←\s*/, ""); sec = low(n) === low(r[1]) ? r[1] : r[1] + " " + n; g = null; continue; }
        if (!r.slice(1).some(Boolean)) continue;
        if (r[1]) {
          const base = r[1].replace(/\b(kit|syrup|tablet|drop|iv)\b/gi, "").replace(/\s+/g, " ").trim();
          const more = g && (open || /^(\(|plus |salt )/.test(r[1])), same = g && !more && g.base === base;
          if (more) g.more += " " + r[1]; else if (!same) out.push(g = { tab, sec, base, name: base, more: "", rows: [] });
          open = /\/$/.test(r[1]);
          if (more && !/^\(/.test(r[1])) g.name += " " + r[1];
        }
        if (g) g.rows.push({ n: r[1], prep: r[2], dose: r[3], age: r[4], how: r[5], note: r[13] || r[12] });
      }
    }
    return out;
  }
  const same = k => (kb().main.get(k) || [k]);
  const has = (e, k) => same(k).some(w => / /.test(w) ? e.p.includes(" " + w + " ") : e.w.has(w));
  const find = (t, ks) => kb().E.filter(e => e.t === t && ks.every(k => has(e, k))).map(e => e.x);
  const nice = k => { const b = kb(), e = b.E.find(e => e.t !== "fm" && e.w.has(k)) || b.E.find(e => e.w.has(k)), m = e && (e.name + " " + (e.x.more || "")).match(new RegExp("(^|[^A-Za-z0-9])(" + k.replace(/[^a-z0-9]/g, "\\$&") + "(?: (?:acid|hydrate)\\b)?)(?![A-Za-z0-9])", "i")); return m ? m[2] : k.length < 5 ? k.toUpperCase() : k[0].toUpperCase() + k.slice(1); };

  const names = (p, sep = " + ") => p.keys.map(k => nice(p.as[k] || k)).join(sep);

  /* ---------- สะกดใกล้เคียง: ใช้เสนอให้ผู้ใช้ยืนยันเท่านั้น (LASA) ---------- */
  function dist(a, b) {
    const D = Array.from({ length: a.length + 1 }, (_, i) => [i, ...Array(b.length).fill(0)]); for (let j = 1; j <= b.length; j++) D[0][j] = j;
    for (let i = 1; i <= a.length; i++) for (let j = 1; j <= b.length; j++) {
      D[i][j] = Math.min(D[i - 1][j] + 1, D[i][j - 1] + 1, D[i - 1][j - 1] + (a[i - 1] !== b[j - 1]));
      if (i > 1 && j > 1 && a[i - 1] === b[j - 2] && a[i - 2] === b[j - 1]) D[i][j] = Math.min(D[i][j], D[i - 2][j - 2] + 1);
    }
    return D[a.length][b.length];
  }
  // consonant sounds, so a Thai spelling can be compared with an English name
  const TC = { "กขคฆ": "K", "ง": "N", "จ": "J", "ฉชฌ": "C", "ซศษส": "S", "ดฎตฏถทธฐฑฒ": "T", "ณน": "N", "บปผพภ": "P", "ฝฟ": "F", "ม": "M", "ร": "R", "ลฬ": "L", "ว": "W", "หฮ": "H" };
  const sndTh = s => [...s.replace(/[ก-ฮ]์/g, "")].map(c => { for (const k in TC) if (k.includes(c)) return TC[k]; return ""; }).join("").replace(/(.)\1+/g, "$1");
  const sndEn = s => s.replace(/ph/g, "f").replace(/th/g, "t").replace(/ch(?=[lr])/g, "k").replace(/ch/g, "C").replace(/c(?=[eiy])/g, "s").replace(/x/g, "ks").replace(/[cq]/g, "k").replace(/g(?=[eiy])/g, "J").replace(/ng/g, "n")
    .replace(/^h/, "H").replace(/[aeiouyh\-']/g, "").replace(/g/g, "k").replace(/d/g, "t").replace(/b/g, "p").replace(/v/g, "w").replace(/z/g, "s").toUpperCase().replace(/[^A-Z]/g, "").replace(/(.)\1+/g, "$1");
  function near(tok) {
    const V = [...kb().V.keys()].filter(k => k.length > 3), out = [];
    if (isTh(tok)) {
      const s = sndTh(tok); if (s.length < 3) return [];
      for (const k of V) { const e = sndEn(k), n = Math.max(e.length, s.length), x = e.length < 3 ? 9 : dist(s, e) / n; if (x <= (n > 4 ? .26 : 0)) out.push([x, k]); }
    } else {
      if (tok.length < 4) return [];
      for (const k of V) { const x = k.startsWith(tok) ? .1 : dist(tok, k); if (x < 1 || x <= (tok.length > 7 ? 2 : 1)) out.push([x, k]); }
    }
    const seen = new Set();
    return out.sort((a, b) => a[0] - b[0] || a[1].length - b[1].length).map(x => x[1]).filter(k => { const m = same(k)[0]; return !seen.has(m) && seen.add(m); }).slice(0, 4);
  }

  /* ---------- แยกคำถาม ---------- */
  const SEG = window.Intl && Intl.Segmenter ? new Intl.Segmenter("th", { granularity: "word" }) : null;
  const cut = s => (SEG ? [...SEG.segment(s)].map(x => x.segment) : s.split(/(\s+)/));
  const STOP = new Set("ครับ คับ ค่ะ คะ จ้า จ้ะ จ๊ะ นะ น่ะ หน่อย ที ได้ ไหม มั้ย มัย ไม หรือ เปล่า อะไร ยังไง อย่างไร อย่างไง ยัง ไง เท่าไหร่ เท่าไร เท่า ไหร่ ไร กี่ ต้อง ทำ คือ เป็น มี ที่ ของ ใน และ กับ ให้ จะ อยาก รู้ ช่วย บอก ขอ ดู หา ค้นหา ค้น พี่ น้อง พร้อม ผม หนู เรา ฉัน แล้ว ด้วย บ้าง ไป มา ว่า ถ้า เมื่อ ตอน วิธี การ ใช้ จาก แบบ อย่าง ก็ เลย นี้ นั้น ไหน เขา มัน ควร ข้อมูล เรื่อง เกี่ยวกับ เปิด หน้า ตัว อัน ทั้งหมด ยา ห้าม หลัง วัน เดือน ปี ทุก ครั้ง สูตร สูงสุด ต่ำสุด มากสุด น้อยสุด".split(" "));
  const NOTDRUG = new Set("d5w d10w d5 d10 nss nss2 lr bud iv im sc po kg mg mcg ml mol lot exp sop hn ned ppe usp ref sheet link line app web chemo dose dilute stability compatibility y-site ysite iso eye ear drops drop syrup cleanroom clean room spill kit laf bsc qc r2 ed b s ex ok emr dashboard pdf print label sticker opd ipd infusion rate mkdose mkday max arv hiv temp auc bsa crcl calvert".split(" "));
  // Intent words are cut out before looking for a Thai drug name or searching the manuals.
  const I = {
    dil: /ผสม|เจือจาง|ละลาย|สารน้ำ|ตัวทำละลาย|ความเข้มข้น|dilut|reconst|\bconc|d5w|d10w|\bnss\b|หยดเข้า|หยดยา|หยดนาน|\bdrip|infus/,
    bud: /\bbud\b|อายุยา|เก็บ(รักษา|ได้|กี่|ที่|ใน|นาน|ไว้|ยังไง|อย่างไร)|กี่วัน|กี่เดือน|นานแค่ไหน|นานเท่า|ความคงตัว|คงตัว|stabilit|หมดอายุ/,
    form: /สูตร|ตำรับ|ส่วนประกอบ|วิธีเตรียม|เตรียม(ยัง|อย่าง)|สติกเกอร์|ฉลาก/,
    dose: /ขนาด|โดส|\bdose|กี่\s*(mg|มก|ml|ซีซี|cc|เม็ด|ช้อน)|กินเท่า|ให้เท่า|เด็ก|\bkg\b|กก|กิโล|ป้อน/,
    fm: /บัญชี|มี(ใช้|ไหม|มั้ย|ไม|ยา)|เงื่อนไข|สั่งใช้|สั่งได้|\bned\b|ในโรงพยาบาล|รูปแบบ|ความแรง|formulary/,
    lot: /\blot\b|ล็อต|ล็อท|ผลิต(วัน|ไป|กี่|อะไร|ล่าสุด|เดือน|เมื่อ|ครั้ง)|บันทึกการผลิต/,
    req: /เบิก/,
    mix: /เข้ากัน|y[\s-]?site|compat|ผสมรวม|ให้ร่วม|ร่วมกัน|สายเดียว/,
  };
  const NAME = { dil: "การเจือจาง", bud: "อายุยา (BUD) และการเก็บรักษา", form: "สูตรตำรับ", dose: "ขนาดยา", fm: "บัญชียาโรงพยาบาล", lot: "Lot ที่ผลิต", req: "ใบเบิก" };

  // Patient identifiers are hidden before anything is shown or searched.
  function scrub(s) {
    const t = s.replace(/\b(hn|an|vn)\s*[:.\-#]?\s*\d{3,}(?:[\/\-]\d+)?/gi, "$1 ●●●").replace(/\b\d[\s-]?\d{4}[\s-]?\d{5}[\s-]?\d{2}[\s-]?\d\b/g, "●●●")
      .replace(/(นางสาว|น\.\s?ส\.|นาย(?!แพทย์|ก|ทะเบียน)|นาง(?!พยาบาล|สาว)|ด\.\s?[ชญ]\.|เด็กชาย|เด็กหญิง)\s*([ก-๙]{2,}\s+[ก-๙]{2,})/g, "$1 ●●●");
    return [t, t !== s];
  }

  function parse(q0) {
    const b = kb(); let q = low(q0).replace(/[๐-๙]/g, c => "๐๑๒๓๔๕๖๗๘๙".indexOf(c)).replace(/(\S+\s)?●+/g, " ").replace(/คีโม(บำบัด)?/g, "เคมีบำบัด").replace(/\s+/g, " ").trim();
    const p = { q, keys: [], un: [], it: new Set(), as: {} };
    for (const k in I) if (I[k].test(q)) p.it.add(k);
    if (p.it.has("mix")) p.it.delete("dil");
    const w = q.match(/(\d+(?:\.\d+)?)\s*(kg|กก|กิโล|โล(?![ก-๙]))/); if (w && +w[1] > 0) p.kg = +w[1];
    const m = q.match(/\b([a-z]{1,4}\d{5,8})\b/); if (m) p.lot = m[1].toUpperCase();
    let rest = " " + q + " ", key = k => { const x = same(k)[0]; if (!p.keys.includes(x)) p.keys.push(x); if (k.length > 4) p.as[x] = p.as[x] || k; };
    // whole names first, longest first
    for (const x of [...b.P].sort((a, z) => z.length - a.length)) if (rest.includes(x)) { key(x); rest = rest.replace(x, " "); }
    for (const [t, k] of [...b.T].sort((a, z) => z[0].length - a[0].length)) if (rest.includes(t)) { key(k); rest = rest.replace(t, " "); }
    rest = rest.replace(/[a-z0-9][a-z0-9\-']*/g, x => { const y = x.replace(/[-']+$/, ""); if (b.V.has(y)) { key(y); return " "; } if (y.length > 2 && /[a-z]{3}/.test(y) && !NOTDRUG.has(y) && !GEN.has(y) && y.toUpperCase() !== p.lot) p.un.push(y); return x; });
    // left-over Thai chunks that could be a drug name
    let t = rest; for (const k in I) t = t.replace(new RegExp(I[k].source, "g"), " ");
    let c = ""; const flush = () => { if (c.length > 4) p.un.push(c); c = ""; };
    for (const s of cut(t)) isTh(s) && !STOP.has(s) ? c += s : flush(); flush();
    p.tok = [...new Set(cut(q).map(s => s.trim()).filter(s => (isTh(s) ? s.length > 1 : /^[a-z0-9.\-]{2,}$/.test(s) && /[a-z]/.test(s)) && !STOP.has(s)))];
    return p;
  }

  /* ---------- เปิดหน้าในระบบ ---------- */
  const wait = (fn, ms = 15000) => new Promise(r => { const t0 = Date.now(); (function s() { const v = fn(); v || Date.now() - t0 > ms ? r(v) : setTimeout(s, 80); })(); });
  const go = h => { if (location.hash !== "#" + h) location.hash = h; };
  const type = (id, v) => { const e = typeof id === "string" ? $(id) : id; e.value = v; e.dispatchEvent(new Event("input", { bubbles: true })); };
  const show = el => el && el.scrollIntoView({ block: "center", behavior: doc.documentElement.dataset.motion === "on" ? "smooth" : "auto" });
  const open = {
    form(code) { go("formula"); setTimeout(() => { A.openForm(code); show($("fdet")); }, 60); },
    async sticker(code) { this.form(code); const b = await wait(() => doc.querySelector('#fdet .ftabs [data-t="l"]')); if (b) b.click(); },
    // Fills the log form only. Lot and expiry come from the form's own rules, and a person presses save.
    async log(f, code, q) {
      go("docs/pl"); const at = i => doc.querySelector(`#dbody>[data-k=pl] #${i}`), sel = await wait(() => at("plp")); if (!sel) return;
      const i = ST.plog.prod.findIndex(x => x.p === code), qty = at("plq"), msg = at("pladm"); show(at("plf"));
      if (qty.value.trim()) return msg.textContent = "มีรายการที่กรอกค้างอยู่ น้องพร้อมจึงไม่ใส่ทับ";
      if (i < 0) return msg.textContent = `ไม่พบรหัส ${code} ในรายการยาของบันทึกการผลิต`;
      sel.value = i; at("pld").value = A.todayISO(); sel.dispatchEvent(new Event("change", { bubbles: true })); if (q) qty.value = q;
      const book = expiry(f[4]), exp = at("ple").value, long = book && isD(exp) && left(exp) - left(book) > 1;
      msg.innerHTML = (long ? `<strong style="color:light-dark(#b91c1c,#fca5a5)">ตรวจวันหมดอายุก่อนบันทึก: ค่าที่ตั้งไว้คือ ${dShort(exp)} ยาวกว่าคู่มือ (BUD ${esc(f[4])} = ${dShort(book)})</strong><br>` : "") + "ใส่รายการให้แล้ว ตรวจ Lot วันหมดอายุ และจำนวน แล้วกด + บันทึก";
    },
    dil(n) { go("dilute"); type("dq", n); setTimeout(() => { const d = [...doc.querySelectorAll("#dl details")].find(e => e.querySelector("b").textContent === n); if (d) { d.open = true; show(d); } }, 80); },
    ped(g, kg) { go("peds"); const b = $("pseg").querySelector(`[data-t=${g.tab}]`); if (b) b.click(); if (kg) type("pw", kg); type("pq", g.rows[0].n.replace(/\s*\/$/, "").split(" ")[0]); setTimeout(() => show($("pw")), 80); }, // the weight stays in view above the results
    arv(kg) { go("arv"); if (kg) type("w", kg); },
    async page(i, n) { A.openSop(i); go("sop"); await wait(() => $("sp" + n)); setTimeout(() => { show($("sopv")); A.sopGo(n); }, 60); },
    async fm(n) { go("docs/fm"); const e = await wait(() => doc.getElementById("fmq")); if (e) type(e, n); },
    req(kind) { if (kind === "cs") return go("docs/cs"); go("req"); A.req.show(kind); },
  };

  /* ---------- การ์ดคำตอบ ---------- */
  const acts = new Map(); let an = 0;
  // stay: the button works inside the chat. Others open a page, and on a phone the chat steps aside for it.
  const btn = (t, fn, stay) => { const id = "p" + ++an; acts.set(id, fn); return `<button type="button" class="pmx" data-act="${id}"${stay ? " data-stay" : ""}>${t}</button>`; };
  const login = () => `<button type="button" class="pmx" data-login>เข้าสู่ระบบ</button>`;
  const card = o => `<div class="pmc"><small>${esc(o.k)}</small><h4>${esc(o.h)}</h4>${o.s ? `<p class="sb">${esc(o.s)}</p>` : ""}${(o.r || []).filter(x => x && x[1]).map(([l, v]) => `<div class="rw"><b>${l}</b><div>${v}</div></div>`).join("")}${o.html || ""}${o.src ? `<p class="src">ที่มา: ${esc(o.src)}</p>` : ""}${o.b ? `<div class="bt">${o.b}</div>` : ""}</div>`;
  const list = a => `<ul>${a.map(x => `<li>${x}</li>`).join("")}</ul>`;
  const dShort = s => /^\d{4}-\d\d-\d\d/.test(s || "") ? new Date(s.slice(0, 10) + "T00:00").toLocaleDateString("th-TH", { day: "numeric", month: "short", year: "2-digit" }) : "ไม่ระบุ";

  const cForm = f => card({ k: "สูตรตำรับ · " + f[1], h: f[2], s: f[3], r: [["BUD", `<strong>${esc(f[4])}</strong>`], ["เก็บรักษา", esc(f[5])], ["รหัส", esc(f[0])]], src: `คู่มือสูตรตำรับยาเตรียม 2569 หน้า ${f[6].join("–")}`, b: btn("เปิดสูตรและสติกเกอร์", () => open.form(f[0])) });
  const cDil = r => card({ k: "เจือจางยาฉีดสำหรับเด็ก", h: r[0], r: [["สารละลายที่ใช้ได้", kb().d.dil(r[1] || "ยังไม่มีข้อมูล", /\n/)], ["ความเข้มข้น", kb().d.dil(r[2] || "ยังไม่มีข้อมูล", /;\s*|\n/)], ["ข้อควรระวัง", r[3] && kb().d.dil(r[3], /\n/)]], src: "ตารางเจือจางยาฉีดสำหรับเด็กในระบบ", b: btn("เปิดในตาราง", () => open.dil(r[0])) });
  function cPed(g, kg) {
    const rows = g.rows.map(r => [r.n && r.n !== g.base ? r.n : "", r.prep, [r.dose, r.age, /^\d+ kg = /.test(r.how) ? "" : r.how].filter(Boolean).join(" · "), r.note]).filter(r => r[1] || r[2] || r[3]);
    const ok = kg >= .5 && kg <= 100;
    return card({ k: "ขนาดยาเด็ก · " + g.sec, h: g.name, s: (g.more.match(/\((.+?)\)/) || [])[1], html: `<table><thead><tr><th>รูปแบบ</th><th>ขนาดตามตาราง</th></tr></thead><tbody>${rows.map(r => `<tr><td>${esc(r[1] || r[0])}</td><td>${esc(r[2])}${r[3] ? `<em>${esc(r[3])}</em>` : ""}</td></tr>`).join("")}</tbody></table><p class="src">mkDose = mg/kg/dose · mkDay = mg/kg/day</p>`, src: g.tab === "atb" ? "ตาราง Pediatric ATB" : "ตาราง Pediatric Dose", b: btn(ok ? `คำนวณที่น้ำหนัก ${kg} kg` : "คำนวณตามน้ำหนัก", () => open.ped(g, ok ? kg : 0)) });
  }
  function cArv(n, kg) {
    const L = kb().d.ARV.flatMap(([g, a]) => a.filter(x => x[0] === n).map(x => `${esc(g)}: <strong>${x[1]} mg/kg/dose ทุก ${x[2]} ชม.</strong>`)), ok = kg >= .3 && kg <= 20;
    return card({ k: "ARV ทารกที่คลอดจากมารดาติดเชื้อ HIV", h: n, html: list(L), src: "ตาราง ARV ทารกในระบบ", b: btn(ok ? `คำนวณที่น้ำหนัก ${kg} kg` : "คำนวณจำนวนขวด", () => open.arv(ok ? kg : 0)) });
  }
  const ACC = { b: "บัญชียาพื้นฐาน", s: "บัญชียาทางเลือก", ex: "บัญชียาเฉพาะโรค", ed: "ในบัญชียาหลัก", ned: "นอกบัญชียาหลัก (NED)", r2: "R2" };
  function cFm(R, name) {
    const one = r => { const n = fmName(r), over = String(r[2]).replace(/\s+/g, " ").trim().slice(n.length).trim(), c = [over && !low(n).includes(low(over)) ? over : "", r[5]].filter(Boolean).join("\n");
      return `<div class="fm"><h5>${esc(n)}</h5>${list((r[4] || []).map(x => esc([x[0], x[1]].filter(Boolean).join(" ")) + `<em>${esc([ACC[low(x[2]).trim()] || x[2], x[3] && "บัญชี " + x[3], x[4]].filter(Boolean).join(" · "))}</em>`))}${c ? `<details><summary>เงื่อนไข / คำเตือน</summary><p>${esc(c)}</p></details>` : ""}</div>`; };
    return card({ k: "บัญชียา รพ.อรัญประเทศ ปีงบ 69", h: `พบ ${R.length} รายการ`, html: R.slice(0, 4).map(one).join(""), src: "ถอดข้อความจาก PDF บัญชียา หน้า " + [...new Set(R.slice(0, 4).map(r => r[6]))].join(", "), b: btn(R.length > 4 ? `ดูทั้งหมด ${R.length} รายการ` : "เปิดในบัญชียา", () => open.fm(name)) });
  }
  function cLink([l, u]) {
    const b = /^https:/.test(u) ? `<a class="pmx" href="${esc(u)}" target="_blank" rel="noopener">เปิดลิงก์</a>` : u ? btn("คัดลอกลิงก์", async e => { try { await navigator.clipboard.writeText(u); e.textContent = "คัดลอกแล้ว"; } catch { e.textContent = u; } }, 1) : "";
    return `<li><span>${esc(l)}</span>${b || "<em>ยังไม่มีลิงก์</em>"}</li>`;
  }
  const cLinks = L => `<div class="pmc"><small>ลิงก์งาน</small><ul class="lk">${L.map(cLink).join("")}</ul></div>`;
  const link = re => kb().d.LINKS.filter(([l]) => re.test(l));
  const mono = n => `<a class="pmx" href="https://dailymed.nlm.nih.gov/dailymed/search.cfm?query=${encodeURIComponent(n)}" target="_blank" rel="noopener">ค้น ${esc(n)} ใน DailyMed</a>`;

  /* ---------- บันทึกการผลิต อุณหภูมิ ใบเบิก (ต้องเข้าสู่ระบบ) ---------- */
  const today = () => A.todayISO(), left = s => Math.round((new Date(s + "T00:00") - new Date(today() + "T00:00")) / 864e5), isD = s => /^\d{4}-\d\d-\d\d$/.test(s || "");
  const lots = () => ((ST.plog || {}).e || []).slice().sort((a, b) => String(b.d).localeCompare(String(a.d)));
  const when = n => n < 0 ? `หมดอายุแล้ว ${-n} วัน` : n === 0 ? "หมดอายุวันนี้" : `เหลือ ${n} วัน`;
  const lotRow = e => `<strong>${esc(e.lot || "ไม่ระบุ Lot")}</strong> ${esc(e.n)}<em>เตรียม ${dShort(e.d)} · หมดอายุ ${dShort(e.exp)}${isD(e.exp) ? ` (${when(left(e.exp))})` : ""}${e.q ? ` · จำนวน ${esc(e.q)}` : ""}</em>`;
  const cLots = (h, L, max = 6) => card({ k: "บันทึกการผลิตยา", h, html: list(L.slice(0, max).map(lotRow)) + (L.length > max ? `<p class="src">และอีก ${L.length - max} Lot</p>` : ""), b: btn("เปิดบันทึกการผลิต", () => go("docs/pl")) });
  const TP = ["fridge", "room"], SLOT = { a: "เช้า 09.00 น.", p: "บ่าย 15.00 น." };
  const tcfg = k => Object.assign({}, A.TLOC[k], ((ST.temp || {}).cfg || {})[k] || {});
  const tval = (k, d, s) => { const x = (((ST.temp || {}).v || {})[k + "|" + d.slice(0, 7)] || {})[+d.slice(8) + s]; return x == null ? "" : String(x).trim(); };
  const tbad = (k, x) => { const n = parseFloat(x), c = tcfg(k); return Number.isFinite(n) && (n < c.lo || n > c.hi); };

  // What needs doing now. "hot" items count on the badge.
  function alerts() {
    if (locked()) return [];
    const out = [], h = new Date().getHours(), t = today(), due = h >= 15 ? ["a", "p"] : h >= 9 ? ["a"] : [], used = TP.some(k => Object.keys(((ST.temp || {}).v || {})[k + "|" + t.slice(0, 7)] || {}).length);
    const toTemp = ["ไปหน้าอุณหภูมิ", () => go("docs/tp")], toLot = ["เปิดบันทึกการผลิต", () => go("docs/pl")];
    for (const k of TP) for (const s of ["a", "p"]) { const x = tval(k, t, s); if (x && tbad(k, x)) out.push({ hot: 1, bad: 1, id: k + s + x, t: `อุณหภูมิ${tcfg(k).n}รอบ${SLOT[s]} อ่านได้ ${x} °C อยู่นอกช่วง ${tcfg(k).lo}–${tcfg(k).hi} °C`, b: toTemp }); }
    const miss = due.flatMap(s => { const L = TP.filter(k => !tval(k, t, s)).map(k => tcfg(k).n); return L.length ? [`${L.join("และ")} รอบ${SLOT[s]}`] : []; });
    if (miss.length) out.push({ hot: used, id: "m" + t + miss.join(), t: `วันนี้ยังไม่ได้ลงอุณหภูมิ ${miss.join(" กับ ")}`, b: toTemp });
    const o = A.tempOut(), n = o.fridge + o.room; if (n > out.filter(a => a.bad).length) out.push({ bad: 1, id: "o" + n, t: `เดือนนี้มีอุณหภูมินอกช่วง ${n} ครั้ง`, b: toTemp });
    const E = lots().filter(e => isD(e.exp)), soon = E.filter(e => left(e.exp) >= 0 && left(e.exp) <= 7).sort((a, b) => a.exp.localeCompare(b.exp)), past = E.filter(e => left(e.exp) < 0 && left(e.exp) >= -7);
    const h3 = soon.filter(e => left(e.exp) <= 3);
    if (h3.length) out.push({ hot: 1, id: "e" + t + h3.length, t: `มี ${h3.length} Lot ที่หมดอายุภายใน 3 วัน`, x: list(h3.slice(0, 5).map(lotRow)), l: h3.map(e => e.lot), b: toLot });
    if (soon.length > h3.length) out.push({ id: "s" + t, t: `มีอีก ${soon.length - h3.length} Lot ที่หมดอายุภายใน 4–7 วัน`, b: toLot });
    if (past.length) out.push({ id: "p" + t, t: `${past.length} Lot หมดอายุไปในสัปดาห์นี้ ตรวจว่าเก็บออกจากชั้นแล้ว`, x: list(past.slice(0, 5).map(lotRow)), l: past.map(e => e.lot), b: toLot });
    const dup = A.dupLots(); if (dup.length) out.push({ hot: 1, id: "d" + dup.join(), t: `พบเลข Lot ซ้ำ ${dup.slice(0, 4).join(", ")}`, b: toLot });
    const s = $("syb"); if (s && s.classList.contains("bad")) out.push({ hot: 1, bad: 1, id: "sync", t: "มีข้อมูลที่ยังส่งขึ้นระบบกลางไม่สำเร็จ", b: ["ดูสถานะ", () => s.click()] });
    return out;
  }
  const needLogin = t => ({ m: "sorry", t: `${t} เป็นข้อมูลที่ใช้ร่วมกันในทีม พี่ต้องเข้าสู่ระบบก่อน ผมถึงจะเปิดให้ดูได้ครับ`, b: login() });

  function digest() {
    if (locked()) return needLogin("งานที่ต้องเตือน");
    const L = alerts();
    if (!L.length) { const h = new Date().getHours(); return { m: "hi", t: `เช็กให้แล้วครับพี่ ตอนนี้ไม่มีเรื่องค้าง ${h < 9 ? "ยังไม่ถึงรอบลงอุณหภูมิ 09.00 น." : `อุณหภูมิ${h < 15 ? "รอบเช้า" : ""}ลงครบแล้ว`} และไม่มี Lot ที่หมดอายุภายใน 7 วันครับ` }; }
    return { m: "warn", t: `มีเรื่องที่พี่ควรดู ${L.length} เรื่องครับ${L.some(a => /^m\d/.test(a.id)) ? "<br>ลงอุณหภูมิตรงนี้ได้เลย พิมพ์เช่น ตู้เย็น 4.5 ห้องยา 25" : ""}`, c: L.map(a => `<div class="pmc al${a.bad ? " bad" : ""}"><p>${esc(a.t)}</p>${a.x || ""}<div class="bt">${btn(a.b[0], a.b[1])}</div></div>`) };
  }
  function temps(p) {
    const range = TP.map(k => `${esc(A.TLOC[k].n)} ${tcfg(k).lo}–${tcfg(k).hi} °C`).join(" · ");
    if (locked()) return { ...needLogin("ค่าอุณหภูมิที่บันทึก"), t: `ช่วงที่กำหนดในแบบบันทึกคือ ${range} ลงวันละ 2 รอบ 09.00 น. และ 15.00 น. ครับ ส่วนค่าที่บันทึกไว้ พี่ต้องเข้าสู่ระบบก่อนนะครับ` };
    if (/กราฟ|แนวโน้ม|ย้อนหลัง|เดือน/.test(p.q) || MON.some(m => m.test(p.q))) return tempStat(p);
    const y = /เมื่อวาน/.test(p.q), D = new Date(); if (y) D.setDate(D.getDate() - 1);
    const d = `${D.getFullYear()}-${String(D.getMonth() + 1).padStart(2, "0")}-${String(D.getDate()).padStart(2, "0")}`, o = A.tempOut(), n = o.fridge + o.room;
    return { m: n ? "warn" : "hi", cx: { k: "day", w: "อุณหภูมิ" }, t: `อุณหภูมิ${y ? "เมื่อวาน" : "วันนี้"} ${dShort(d)} ครับ`, c: [card({ k: "บันทึกอุณหภูมิ", h: range, r: TP.map(k => [esc(tcfg(k).n), ["a", "p"].map(s => { const x = tval(k, d, s); return `${SLOT[s]} ${x ? `<strong class="${tbad(k, x) ? "bad" : ""}">${esc(x)} °C${tbad(k, x) ? " นอกช่วง" : ""}</strong>` : "ยังไม่ลง"}`; }).join("<br>")]), html: `<p class="src">เดือนนี้อยู่นอกช่วง ${n} ครั้ง</p>`, b: btn("เปิดแบบบันทึกอุณหภูมิ", () => go("docs/tp")) })] };
  }
  // "ตู้เย็น 4.5 ห้องยา 25": readings to write down, or null when the sentence is a question
  function readings(p) {
    if (p.keys.length || /ไหม|มั้ย|กี่|ทำไม|ยังไง|อย่างไร|หรือ|เกิน|ต่ำกว่า|สูงกว่า|ช่วง|คือ|\d\s*[-–]\s*\d/.test(p.q)) return null;
    const q = p.q.replace(/\b(0?9|15)[.:]00(\s*น\.?)?/g, " "), num = "[^\\d\\-ก-๙]*(?:เก็บยา|อุณหภูมิ|อ่านได้|ได้|เป็น|รอบ|เช้า|บ่าย|วันนี้|เมื่อวาน|[^\\d\\-ก-๙])*(-?\\d{1,2}(?:\\.\\d{1,2})?)(?![\\d.]|\\s*(?:วัน|เดือน|ชม|ชั่วโมง|นาที|เครื่อง|ตู้|ขวด|kg|กก|mg|ml))";
    const v = {}; for (const [k, w] of [["fridge", "(?:ตู้เย็น|fridge)"], ["room", "(?:ห้องยา|ห้อง|room)"]]) { const m = q.match(new RegExp(w + num)); if (m) v[k] = m[1]; }
    return Object.keys(v).length ? v : null;
  }
  const dayISO = back => { const d = new Date(); d.setDate(d.getDate() - back); return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`; };
  // Nothing is written until the person presses the button under the values read back to them.
  function logTemp(v, q) {
    if (locked()) return needLogin("ค่าอุณหภูมิ");
    const y = /เมื่อวาน/.test(q), d = dayISO(y ? 1 : 0), ks = TP.filter(k => k in v), h = new Date().getHours();
    const s = /เช้า/.test(q) ? "a" : /บ่าย|(รอบ|ตอน)เย็น/.test(q) ? "p" : !y && h < 15 && (h < 12 || ks.some(k => !tval(k, d, "a"))) ? "a" : "p";
    const odd = ks.find(k => !(+v[k] >= -30 && +v[k] <= 60));
    if (odd) return { m: "sorry", t: `${esc(v[odd])} °C ไม่น่าใช่อุณหภูมิของ${esc(tcfg(odd).n)}ครับ ผมจึงยังไม่บันทึก พี่ดูจุดทศนิยมแล้วพิมพ์ใหม่นะครับ เช่น ตู้เย็น 4.5` };
    const was = ks.map(k => tval(k, d, s)), old = ks.filter((k, i) => was[i] && was[i] !== v[k]), out = ks.filter(k => tbad(k, v[k])), n = k => esc(tcfg(k).n);
    const save = b => {
      if (locked()) return put(`<div class="pmm bot">พี่ออกจากระบบแล้ว ผมจึงยังไม่ได้บันทึกครับ</div>`);
      if (d !== dayISO(y ? 1 : 0) || ks.some((k, i) => tval(k, d, s) !== was[i])) { b.disabled = true; put(`<div class="pmm bot">ข้อมูลเปลี่ยนไปหลังจากที่ผมถาม จึงยังไม่ได้บันทึกครับ พี่พิมพ์ค่าอีกครั้งนะครับ</div>`); return end(); }
      const T = ST.temp = ST.temp || {}, D = +d.slice(8); T.v = T.v || {}; T.who = T.who || {};
      for (const k of ks) { const m = k + "|" + d.slice(0, 7), w = T.who[m] = T.who[m] || {}; (T.v[m] = T.v[m] || {})[D + s] = v[k]; if (T.by && !w[D + "r"]) w[D + "r"] = T.by; }
      A.save(); window.ARHC.soon(); A.redrawForms(); A.refreshAlerts(); check(); // soon() sends it to the other devices
      b.closest(".bt").innerHTML = "<strong>บันทึกแล้ว</strong>"; mood(out.length ? "warn" : "hi");
      put(`<div class="pmm bot">บันทึกอุณหภูมิแล้วครับ${out.length ? `<br>${out.map(n).join("และ")}อยู่นอกช่วง ให้ทำตามข้อปฏิบัติท้ายแบบบันทึก และแจ้งเภสัชกรผู้รับผิดชอบครับ` : ""}</div>`); put(`<div class="pmq">${btn("เปิดแบบบันทึกอุณหภูมิ", () => go("docs/tp"))}</div>`); end();
    };
    return { m: out.length || old.length ? "warn" : "think", cx: { k: "tlog", v, s, y }, t: `ผมทวนค่าให้ก่อนนะครับ ถ้าถูกต้อง กดบันทึกได้เลยครับ${!y && h < (s === "a" ? 8 : 14) ? `<br>ตอนนี้ยังไม่ถึงรอบ${SLOT[s]} ดูรอบให้ตรงก่อนนะครับ` : ""}${ks.some(k => +v[k] > tcfg(k).hi + 12 || +v[k] < tcfg(k).lo - 12) ? "<br>ค่าห่างจากช่วงที่กำหนดมาก ดูจุดทศนิยมอีกครั้งนะครับ" : ""}`, c: [card({ k: "ลงอุณหภูมิ", h: `${dShort(d)} รอบ${SLOT[s]}`,
      r: ks.map((k, i) => [n(k), `<strong class="${tbad(k, v[k]) ? "bad" : ""}">${esc(v[k])} °C${tbad(k, v[k]) ? " นอกช่วง" : ""}</strong><em>ช่วงที่กำหนด ${tcfg(k).lo}–${tcfg(k).hi} °C${was[i] && was[i] !== v[k] ? ` · จะแทนค่าเดิม ${esc(was[i])} °C` : ""}</em>`]),
      b: btn(old.length ? "บันทึกแทนค่าเดิม" : "บันทึก", save, 1) + btn(`เปลี่ยนเป็นรอบ${s === "a" ? "บ่าย" : "เช้า"}`, () => say(`${y ? "เมื่อวาน " : ""}รอบ${s === "a" ? "บ่าย" : "เช้า"} ${ks.map(k => `${k === "fridge" ? "ตู้เย็น" : "ห้องยา"} ${v[k]}`).join(" ")}`), 1) })] };
  }

  /* ---------- BSA ---------- */
  // Mosteller on actual weight, shown with 2 decimals: the default of ARH Chemo Dose, so both apps give the same value.
  const mosteller = (h, w) => Math.sqrt(h * w / 3600);
  // {h: cm, w: kg, sure}. A value is null when it is missing or could be read two ways; sure = both were labelled.
  function body(q) {
    const t = q.replace(/m2|m²|ตร\.?\s*ม\.?|ตารางเมตร/g, " "), N = "(\\d{1,3}(?:\\.\\d{1,2})?)(?!\\d|\\.\\d)", all = [...t.matchAll(/\d+(?:\.\d+)?/g)];
    const pick = (...L) => { const m = new Map(); for (const x of L) for (const k of t.matchAll(new RegExp(x, "g"))) m.set(k.index + k[0].indexOf(k[1]), +k[1]); return [...m]; };
    const cm = x => x < 3 ? Math.round(x * 1e4) / 100 : x; // 1.6 m
    if (!/\d\s*[\/x×*,–-]\s*\d/.test(t) && !/ปอนด์|ฟุต|นิ้ว|\b(lbs?|ft|inch|in)\b/.test(t)) {
      const H = pick(`(?:สูง|\\bht|\\bheight)\\s*[:=]?\\s*${N}`, `(?<![\\d.])${N}\\s*(?:cm|ซม|เซน|ซ\\.ม)`), W = pick(`(?:หนัก|นน\\.?|\\bwt|\\bbw|\\bweight)\\s*[:=]?\\s*${N}`, `(?<![\\d.])${N}\\s*(?:kg|กก|ก\\.ก|กิโล|โล)`);
      const one = L => L.length === 1 ? L[0][1] : null, h = one(H), w = one(W);
      if (H.length && W.length && H.some(x => W.some(y => y[0] === x[0]))) return { h: null, w: null }; // "สูง 60 กก."
      if (H.length || W.length) return { h: h && cm(h), w, sure: !!(h && w) };
    } else if (/ปอนด์|ฟุต|นิ้ว|\b(lbs?|ft|inch|in)\b/.test(t)) return { h: null, w: null, unit: 1 };
    const v = all.map(x => +x[0]); if (v.length !== 2) return { h: null, w: null };
    const [a, b] = v[0] > v[1] ? v : [v[1], v[0]]; return a >= 100 && a <= 230 && b < 100 ? { h: a, w: b } : { h: null, w: null };
  }
  const bsaForm = (t, h, w) => ({ m: "think", cx: { k: "bsa", h, w }, t, c: [`<div class="pmc bf"><h5>คำนวณ BSA</h5><label>ส่วนสูง (ซม.)<input inputmode="decimal" autocomplete="off" maxlength="6" value="${h || ""}"></label><label>น้ำหนักจริง (กก.)<input inputmode="decimal" autocomplete="off" maxlength="6" value="${w || ""}"></label><div class="bt">${btn("คำนวณ", b => { const [x, y] = [...b.closest(".pmc").querySelectorAll("input")].map(i => i.value.trim()); say(`BSA สูง ${x || "?"} หนัก ${y || "?"}`); }, 1)}</div></div>`] });
  function bsa(p) {
    const { h, w, sure, unit } = body(p.q), dose = p.keys.length || /ขนาด|โดส|dose|\bmg\b|\bauc\b|calvert|crcl/.test(p.q);
    if (unit) return bsaForm("ผมคิดจากเซนติเมตรกับกิโลกรัมครับ พี่แปลงหน่วยแล้วใส่ตรงนี้นะครับ");
    if (!h || !w) return bsaForm(/\d/.test(p.q) ? "ผมอ่านส่วนสูงหรือน้ำหนักได้ไม่ครบ พี่ใส่ตรงนี้นะครับ" : "ใส่ส่วนสูงกับน้ำหนักได้เลยครับ", h, w);
    if (!sure) return bsaForm("ผมไม่แน่ใจว่าตัวเลขไหนเป็นส่วนสูง พี่ตรวจให้ถูกก่อนกดคำนวณนะครับ", h, w);
    const bmi = w / (h / 100) ** 2;
    if (h < 40 || h > 230 || w < 1 || w > 250 || bmi < 8 || bmi > 100) return { ...bsaForm(`ส่วนสูง ${h} ซม. น้ำหนัก ${w} กก. ไม่น่าเป็นไปได้ ผมจึงไม่คำนวณ พี่ดูว่าสลับช่องหรือจุดทศนิยมผิดไหมครับ`), m: "warn" };
    const x = h * w / 3600, b = mosteller(h, w), odd = [];
    if (bmi < 12 || bmi > 50) odd.push(`BMI ${bmi.toFixed(1)} ผิดปกติมาก ตรวจส่วนสูงและน้ำหนักอีกครั้ง`);
    if (h < 100 || h > 220 || w < 20) odd.push("ค่านี้อยู่นอกช่วงที่แอป ARH Chemo Dose รับ (สูง 100–220 ซม. หนัก 20–250 กก.)");
    if (b > 2) odd.push("BSA เกิน 2.0 m² ผมแสดงค่าจริง ไม่ได้จำกัดที่ 2.0 ให้ดูตามโปรโตคอลและคำสั่งแพทย์");
    return { m: odd.length ? "warn" : "hi", cx: { k: "bsa", h, w }, t: `BSA เท่ากับ <strong>${b.toFixed(2)} m²</strong> ครับ${dose ? "<br>ขนาดยาเคมีบำบัดและ AUC ให้คำนวณในแอป ARH Chemo Dose นะครับ" : ""}`,
      c: [card({ k: "BSA · สูตร Mosteller", h: `${b.toFixed(2)} m²`, r: [["ส่วนสูง", `<strong>${h}</strong> ซม.`], ["น้ำหนักจริง", `<strong>${w}</strong> กก.`], ["วิธีคิด", `√(${h} × ${w} ÷ 3600)<br>= √${x.toFixed(4)}<br>= ${b.toFixed(4)} ปัดเป็น <strong>${b.toFixed(2)}</strong>`]], html: odd.map(o => `<p class="wn">${o}</p>`).join("") + `<p class="src">สูตรตั้งต้นเดียวกับ ARH Chemo Dose · เภสัชกรตรวจซ้ำก่อนใช้</p>`, b: btn("แก้ตัวเลข", () => { const f = bsaForm("", h, w); put(f.c[0]); end(); }, 1) }), ...(dose ? [cLinks(link(/chemo dose/i))] : [])] };
  }

  /* ---------- ชื่อที่ให้เรียก ---------- */
  // Every sentence is written with "พี่"; a signed-in person can choose another name. Kept on this device, one per account.
  const NK = "arh-pm-call", NOK = /^[ก-๙a-z][ก-๙a-z .]{1,23}$/i, uid = () => locked() ? "" : (ST.cloud || {}).uid || "";
  const calls = () => { try { const o = JSON.parse(localStorage.getItem(NK) || "{}"); return o && typeof o === "object" ? o : {}; } catch { return {}; } };
  function nick() {
    const u = uid(), n = u && calls()[u], a = u ? String(ST.cloud.name || "").trim() : "";
    return n && NOK.test(n) ? n : !n && /^เภสัช(?!กร)[ก-๙]{1,12}$/.test(a) ? a : "พี่"; // an account named like "เภสัช…" is already how that person is called
  }
  const polite = t => t.replace(/พี่/g, nick());
  function callMe(q) {
    const m = q.match(/^(?:ช่วย|ต่อไป)?\s*เรียก\s*(?:ผม|ฉัน|ดิฉัน|พี่|เรา|หนู)?\s*ว่า\s*(.*)$/); if (!m) return null;
    if (!uid()) return { m: "sorry", t: "ชื่อที่ให้ผมเรียกจำแยกตามบัญชี พี่เข้าสู่ระบบก่อนนะครับ", b: login() };
    const n = m[1].replace(/\s*(นะครับ|นะคะ|ครับ|ค่ะ|คะ|นะ|จ้า|ได้ไหม|ก็ได้)+\s*$/, "").replace(/\s+/g, " ").trim();
    if (!NOK.test(n)) return { m: "sorry", t: "ชื่อที่ให้ผมเรียกใช้ตัวอักษรไทยหรืออังกฤษ 2–24 ตัวนะครับ เช่น เรียกผมว่าเภสัชเอ" };
    const o = calls(); o[uid()] = n; try { localStorage.setItem(NK, JSON.stringify(o)); } catch { return { m: "sorry", t: "เครื่องนี้ไม่ยอมให้ผมจำชื่อครับ" }; }
    return { m: "hi", t: "ได้ครับพี่ ต่อไปผมจะเรียกแบบนี้ในเครื่องนี้นะครับ" };
  }

  /* ---------- สรุปส่งเวร ---------- */
  async function clip(t, b) {
    let ok = true; try { await navigator.clipboard.writeText(t); } catch { const x = doc.createElement("textarea"); x.value = t; x.style.cssText = "position:fixed;opacity:0"; P.append(x); x.select(); try { ok = doc.execCommand("copy"); } catch { ok = false; } x.remove(); b.focus(); }
    const old = b.dataset.t = b.dataset.t || b.textContent; b.textContent = ok ? "คัดลอกแล้ว" : "คัดลอกไม่ได้ กดค้างที่ข้อความแทน"; clearTimeout(b.tm); b.tm = setTimeout(() => b.textContent = old, 2500);
  }
  // Lot receivers and notes are left out: people type names there.
  function handover(q) {
    if (locked()) return needLogin("สรุปส่งเวร");
    const y = /เมื่อวาน/.test(q), d = dayISO(y ? 1 : 0), H = window.ARHH, now = new Date(), T = ["สรุปส่งเวร งานผลิตยา", `${dShort(d)}${y ? "" : ` เวลา ${String(now.getHours()).padStart(2, "0")}.${String(now.getMinutes()).padStart(2, "0")} น.`}`], sec = (h, L, no) => T.push("", h, ...(L.length ? L.map(x => "- " + x) : ["- " + no]));
    const E = lots().filter(e => e.d === d), sl = H ? H.KS.flatMap(k => Object.keys(H.box(k)).filter(x => x.slice(0, 10) === d).sort().map(x => [k, H.box(k)[x]])) : [], qty = { chemo: 3, sal: 3, cs: 4 };
    sec(`ผลิตยา ${E.length} Lot`, E.map(e => `${e.n} Lot ${e.lot || "ไม่ได้ระบุ"}${e.q ? ` จำนวน ${e.q}` : ""} หมดอายุ ${dShort(e.exp)}`), "ไม่มีบันทึก");
    sec("อุณหภูมิ", TP.map(k => `${tcfg(k).n} ${["a", "p"].map(s => { const x = tval(k, d, s); return `${s === "a" ? "เช้า" : "บ่าย"} ${x ? `${x} °C${tbad(k, x) ? " (นอกช่วง)" : ""}` : "ยังไม่ลง"}`; }).join(", ")}`), "");
    const rows = sl.map(([k, r]) => [k, (r.i || []).filter(x => A.nv(x[qty[k]]) > 0)]).filter(x => x[1].length);
    sec("ใบเบิก", rows.map(([k, L]) => `${H.KIND[k].replace("ใบเบิก", "")} ${L.length} รายการ: ${L.slice(0, 12).map(x => `${x[0]} ${x[qty[k]]}`).join(", ")}${L.length > 12 ? ` และอีก ${L.length - 12} รายการ` : ""}`), "ไม่มีใบเบิก");
    if (!y) sec("เรื่องที่ต้องติดตาม", alerts().map(a => a.t + (a.l ? `: ${a.l.join(", ")}` : "")), "ไม่มีเรื่องค้างในระบบ");
    const t = T.join("\n"), of = b => b.closest(".pmc").querySelector("textarea").value;
    return { m: "hi", cx: { k: "day", w: "สรุปส่งเวร" }, t: "สรุปให้แล้วครับ พี่แก้หรือเติมข้อความก่อนคัดลอกได้เลย ผมไม่ได้เก็บข้อความนี้ไว้ และอย่าใส่ชื่อหรือ HN ผู้ป่วยนะครับ", c: [`<div class="pmc"><textarea aria-label="ข้อความสรุปส่งเวร" rows="${Math.min(18, T.length + 3)}">${esc(t)}</textarea><div class="bt">${btn("คัดลอก", b => clip(of(b), b), 1)}${navigator.share ? btn("แชร์", b => navigator.share({ text: of(b) }).catch(() => {}), 1) : ""}</div></div>`], b: y ? ask("สรุปส่งเวร") : ask("สรุปส่งเวรเมื่อวาน") };
  }

  /* ---------- คำถามที่ตอบไม่ได้ ---------- */
  // Kept on this device only, 90 days, 100 questions at most. Anything that may name a patient waits for the person to say so.
  const QK = "arh-pm-ask", asked = () => { try { const c = dayISO(90), L = JSON.parse(localStorage.getItem(QK) || "[]"); return Array.isArray(L) ? L.filter(x => x && typeof x.q === "string" && x.d >= c) : []; } catch { return []; } };
  const keepQ = L => { try { L.length ? localStorage.setItem(QK, JSON.stringify(L.slice(0, 100))) : localStorage.removeItem(QK); return true; } catch { return false; } };
  const dropQ = q => keepQ(asked().filter(x => low(x.q) !== low(q)));
  const noteQ = q => { const L = asked(), o = L.find(x => low(x.q) === low(q)); return keepQ([{ q, d: dayISO(0), n: (o ? o.n : 0) + 1 }, ...L.filter(x => x !== o)]); };
  function jot(q, hid) {
    if (hid || q.length < 4 || q.length > 160) return;
    const row = (t, b) => `<p>${t}</p>${b}`, done = () => row("จดคำถามนี้ไว้ในเครื่องนี้แล้ว เภสัชกรจะได้รู้ว่าควรเติมเรื่องไหน", btn("ไม่ต้องจด", b => { dropQ(q); b.parentNode.innerHTML = row("ลบคำถามนี้ออกแล้ว", ""); }, 1));
    if (/คนไข้|ผู้ป่วย|เคส|คุณ|ชื่อ|\d{5}/.test(q)) put(`<div class="pmn">${row("ถ้าไม่มีชื่อหรือ HN ผู้ป่วยในคำถาม ผมจดไว้ให้เภสัชกรดูได้ครับ", btn("จดคำถามนี้", b => { if (noteQ(q)) b.parentNode.innerHTML = done(); }, 1))}</div>`);
    else if (noteQ(q)) put(`<div class="pmn">${done()}</div>`);
  }
  function askedList() {
    if (locked()) return { m: "sorry", t: "รายการคำถามที่ผมตอบไม่ได้ เปิดดูได้หลังเข้าสู่ระบบครับ", b: login() };
    const L = asked().sort((a, b) => b.n - a.n || b.d.localeCompare(a.d)); if (!L.length) return { m: "hi", t: "ยังไม่มีคำถามที่จดไว้ในเครื่องนี้ครับ" };
    const redo = b => { b.closest(".pmc").remove(); const r = askedList(); for (const c of r.c || [`<div class="pmm bot">${r.t}</div>`]) put(c); };
    return { m: "think", t: `มี ${L.length} คำถามที่ผมตอบไม่ได้ครับ เก็บในเครื่องนี้ 90 วัน เครื่องอื่นมีรายการของตัวเอง`, c: [`<div class="pmc"><ul class="aq">${L.slice(0, 30).map(x => `<li><span>${esc(x.q)}<em>${x.n > 1 ? `ถาม ${x.n} ครั้ง · ` : ""}ล่าสุด ${dShort(x.d)}</em></span>${btn("ลบ", b => { dropQ(x.q); redo(b); }, 1)}</li>`).join("")}</ul>${L.length > 30 ? `<p class="src">และอีก ${L.length - 30} คำถาม อยู่ในข้อความที่คัดลอก</p>` : ""}<div class="bt">${btn("คัดลอกรายการ", b => clip(L.map((x, i) => `${i + 1}. ${x.q}${x.n > 1 ? ` (${x.n} ครั้ง)` : ""}`).join("\n"), b), 1)}${btn("ลบทั้งหมด", b => { if (!b.dataset.ok) { b.dataset.ok = 1; b.textContent = `กดอีกครั้งเพื่อลบ ${L.length} คำถาม`; return; } keepQ([]); redo(b); }, 1)}</div></div>`] };
  }

  /* ---------- ช่วยเตรียมยาตามสูตร ---------- */
  // Product codes in the production log and their formulas. FAP is the oral paste, not the solution (ARH-DEN-02).
  const PROD = { AB: ["ARH-OPH-01"], FZ: ["ARH-OPH-02"], CZ: ["ARH-OPH-03"], VC: ["ARH-OPH-04"], NC: ["ARH-OPH-07"], GC: ["ARH-OPH-08"], SB: ["ARH-EAR-01"], BA: ["ARH-EAR-02"], GS: ["ARH-EAR-03"], CH: ["ARH-ORL-01"], JS: ["ARH-ORL-02"], LG: ["ARH-ORL-03"], FAP: ["ARH-DEN-03", "ARH-DEN-04"], NAF: ["ARH-DEN-01"] };
  function expiry(bud) {
    const m = String(bud).match(/^(\d+)\s*(วัน|เดือน)$/); if (!m) return "";
    const d = new Date(today() + "T00:00"); if (m[2] === "วัน") d.setDate(d.getDate() + +m[1]); else { const n = d.getDate(); d.setDate(1); d.setMonth(d.getMonth() + +m[1]); d.setDate(Math.min(n, new Date(d.getFullYear(), d.getMonth() + 1, 0).getDate())); }
    return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
  }
  const PREP = /(จะ|ขอ|ช่วย|เริ่ม|อยาก|ต้องการ)\s*(เตรียม|ผลิต)|^(เตรียม|ผลิต)|(เตรียม|ผลิต).*\d\s*(ขวด|หลอด|กระปุก)/;
  function prep(p) {
    const code = p.q.match(/arh-[a-z]{3}-\d\d/), cat = FC.find(x => x[0].test(p.q)), [, q, u] = p.q.match(/(\d{1,4})\s*(ขวด|หลอด|กระปุก)/) || [], F = kb().d.FORM;
    let L = code ? F.filter(f => low(f[0]) === code[0]) : p.keys.length ? find("form", p.keys) : []; if (cat && L.length > 1) { const x = L.filter(f => f[1] === cat[1]); if (x.length) L = x; }
    if (!L.length) return null;
    if (L.length > 1) return { m: "think", opts: L.map(f => `จะเตรียม ${f[0]}${q ? ` ${q} ${u}` : ""}`), t: "มีหลายสูตรครับ พี่จะเตรียมสูตรไหน", b: L.map(f => btn(esc(f[2]), () => say(`จะเตรียม ${f[0]}${q ? ` ${q} ${u}` : ""}`), 1)).join("") };
    const f = L[0], pc = Object.keys(PROD).find(k => PROD[k].includes(f[0])), e = expiry(f[4]);
    const step = (t, n, fn) => `<li><span>${t}</span>${btn(n, b => { b.closest("li").classList.add("dn"); return fn(); })}</li>`;
    return { m: "hi", cx: { k: "prep", code: f[0], name: f[2], q, u, keys: p.keys.length ? p.keys : parse(f[2]).keys, as: p.as, it: [] }, t: `ได้ครับพี่ ผมเรียงขั้นตอนไว้ให้แล้ว เปิดทีละข้อได้เลยครับ`, c: [card({ k: "ช่วยเตรียมยา · " + f[0], h: f[2], r: [["จำนวน", q && `<strong>${q}</strong> ${u}`], ["BUD", `<strong>${esc(f[4])}</strong>${e ? `<em>เตรียมวันนี้ หมดอายุ ${dShort(e)} ตามคู่มือ</em>` : ""}`], ["เก็บรักษา", esc(f[5])]],
      html: `<ol class="st">${step("อ่านสูตรผลิต ขั้นตอน และ PPE", "เปิดสูตร", () => open.form(f[0]))}${step("พิมพ์สติกเกอร์", "เปิดสติกเกอร์", () => open.sticker(f[0]))}${pc ? (locked() ? `<li><span>ลงบันทึกการผลิต (ต้องเข้าสู่ระบบก่อน)</span>${login()}</li>` : step(`ลงบันทึกการผลิต ผมใส่รายการให้ แล้ว${nick()}กดบันทึกเอง`, "เตรียมแบบบันทึก", () => open.log(f, pc, q))) : `<li><span>สูตรนี้ยังไม่มีในรายการยาของบันทึกการผลิต เพิ่มได้ที่ "ตั้งค่า" ในหน้านั้น</span>${btn("เปิดบันทึกการผลิต", () => go("docs/pl"))}</li>`}</ol><p class="src">เภสัชกรตรวจซ้ำสูตร จำนวน Lot และวันหมดอายุก่อนจ่าย</p>`, src: `คู่มือสูตรตำรับยาเตรียม 2569 หน้า ${f[6].join("–")}` })] };
  }

  /* ---------- กราฟในแชท ----------
     นับจากข้อมูลในหน้านี้ทั้งหมด ไม่ใช้ AI และไม่ส่งข้อมูลออก · วันที่หรือค่าที่ผิดไม่ถูกนับ แต่บอกจำนวนให้ตรวจ */
  const MON = [["มกรา(?:คม)?", "ม\\.?ค\\."], ["กุมภา(?:พันธ์)?", "ก\\.?พ\\."], ["มีนา(?:คม)?", "มี\\.?ค\\."], ["เมษา(?:ยน)?", "เม\\.?ย\\."], ["พฤษภา(?:คม)?", "พ\\.?ค\\."], ["มิถุนา(?:ยน)?", "มิ\\.?ย\\."], ["กรกฎา(?:คม)?", "ก\\.?ค\\."], ["สิงหา(?:คม)?", "ส\\.?ค\\."], ["กันยา(?:ยน)?", "ก\\.?ย\\."], ["ตุลา(?:คม)?", "ต\\.?ค\\."], ["พฤศจิกา(?:ยน)?", "พ\\.?ย\\."], ["ธันวา(?:คม)?", "ธ\\.?ค\\."]].map(a => new RegExp(`(?:${a.join("|")})\\s*(?:ปี\\s*)?(25\\d\\d|\\d\\d(?!\\d))?`));
  const GRAPH = /กราฟ|สถิติ|แนวโน้ม|รายเดือน|(ต่อ|แต่ละ|ทุก|ละ)\s*เดือน|เดือนละ|เทียบ|ย้อนหลัง|\d\s*เดือน|ปีนี้|ทั้งปี|1\s*ปี/;
  const ymOf = (y, m) => { const d = new Date(y, m, 1); return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}`; };
  const ymAdd = (k, n) => ymOf(+k.slice(0, 4), +k.slice(5) - 1 + n);
  const ymTh = (k, long) => new Date(k + "-01T00:00").toLocaleDateString("th-TH", long ? { month: "long", year: "2-digit" } : { month: "short" });
  const days = k => new Date(+k.slice(0, 4), +k.slice(5), 0).getDate();
  const realD = s => isD(s) && +s.slice(5, 7) >= 1 && +s.slice(5, 7) <= 12 && +s.slice(8) >= 1 && +s.slice(8) <= days(s.slice(0, 7));
  // The month a question is about. A month name without a year means the latest one that has started.
  function monthOf(q) {
    const now = today().slice(0, 7);
    if (/เดือน\s*(ก่อน|ที่แล้ว|ที่ผ่านมา)/.test(q)) return ymAdd(now, -1);
    for (let i = 0; i < 12; i++) { const m = q.match(MON[i]); if (!m) continue;
      if (m[1]) return ymOf(m[1].length === 4 ? +m[1] - 543 : 1957 + +m[1], i);
      const k = ymOf(+now.slice(0, 4), i); return k > now ? ymAdd(k, -12) : k; }
    const n = q.match(/เดือน\s*(?:ที่\s*)?(\d{1,2})(?!\s*(?:\d|วัน|เดือน|lot))/);
    if (n && +n[1] >= 1 && +n[1] <= 12) { const k = ymOf(+now.slice(0, 4), +n[1] - 1); return k > now ? ymAdd(k, -12) : k; }
    return now;
  }
  const num = n => Number(n).toLocaleString("th-TH");
  const tiles = L => `<div class="pmk">${L.map(([v, t]) => `<div><b>${esc(v)}</b><span>${esc(t)}</span></div>`).join("")}</div>`;
  // rows: [label, value or null when there is no data, is the current month]
  const cols = (R, label) => { const mx = Math.max(1, ...R.map(r => r[1] || 0)); return `<div class="bars${R.length > 6 ? " y" : ""}" role="img" aria-label="${esc(label + " " + R.map(r => `${r[0]} ${r[1] == null ? "ไม่มีข้อมูล" : r[1]}`).join(", "))}">${R.map(([t, v, now]) => `<div class="${now ? "now" : ""}" style="--h:${v ? Math.max(3, v / mx * 100).toFixed(1) : 0}%"><b>${v == null ? "–" : num(v)}</b><u><i${v ? "" : ` style="min-height:0"`}></i></u><span>${esc(t)}</span></div>`).join("")}</div>`; };
  const hbar = R => { const mx = Math.max(1, ...R.map(r => r[1])); return `<ul class="hb">${R.map(([t, v]) => `<li style="--h:${Math.max(2, v / mx * 100).toFixed(1)}%"><span>${esc(t)}</span><b>${num(v)}</b><u><i></i></u></li>`).join("")}</ul>`; };

  function prodStat(p) {
    if (locked()) return needLogin("ยอดผลิต");
    const q = p.q, t = today(), now = t.slice(0, 7), all = lots().filter(e => !p.keys.length || p.keys.some(k => same(k).some(w => (" " + phrase(e.n) + " ").includes(" " + w + " "))));
    const E = all.filter(e => realD(e.d) && e.d <= t), bad = all.length - E.length, who = p.keys.length ? names(p, ", ") : "";
    const warn = bad ? `<p class="src">มีอีก ${num(bad)} Lot ที่วันที่เตรียมผิดหรือเป็นวันในอนาคต จึงไม่ได้นับ ควรเปิดบันทึกตรวจ</p>` : "", go1 = btn("เปิดบันทึกการผลิต", () => go("docs/pl")), src = "บันทึกการผลิตยา (นับเป็น Lot)";
    const first = lots().filter(e => realD(e.d)).reduce((a, e) => e.d < a ? e.d : a, t).slice(0, 7); // before the first record there is no data, which is not the same as zero
    const n = k => k < first ? null : E.filter(e => e.d.startsWith(k)).length, cnt = v => v == null ? "–" : num(v);
    if (!E.length) return { m: "sorry", t: `ยังไม่มีบันทึกการผลิต${who ? "ของ " + esc(who) : ""}ที่นับได้ครับ`, c: warn ? [card({ k: "ยอดผลิต", h: "ต้องตรวจวันที่", html: warn, b: go1 })] : [], b: warn ? "" : go1 };
    if (GRAPH.test(q) || p.keys.length && !/เดือน/.test(q)) {
      const N = /ปี/.test(q) ? 12 : Math.min(12, Math.max(2, +(q.match(/(\d{1,2})\s*เดือน/) || [])[1] || 6)), K = Array.from({ length: N }, (_, i) => ymAdd(now, i - N + 1)), R = K.map(k => [ymTh(k), n(k), k === now]), sum = R.reduce((a, r) => a + (r[1] || 0), 0), none = R.some(r => r[1] == null);
      return { m: "hi", cx: p.keys.length ? null : { k: "day", w: "ผลิตอะไร" }, t: `${N} เดือนล่าสุดผลิต${who ? " " + esc(who) : ""} ${num(sum)} Lot ครับ`, c: [card({ k: "ยอดผลิตต่อเดือน", h: who || "ทุกรายการ", html: cols(R, "จำนวน Lot ต่อเดือน") + `<p class="src">${esc(ymTh(now))} นับถึงวันนี้ ยังไม่เต็มเดือน${none ? " · – คือยังไม่มีบันทึกในระบบ" : ""}</p>` + warn, src, b: go1 })], b: ask("เดือนนี้ผลิตอะไรไปบ้าง") };
    }
    const k = monthOf(q), L = E.filter(e => e.d.startsWith(k)), pre = ymAdd(k, -1), M = new Map(), cur = k === now, name = cur ? "เดือนนี้" : ymTh(k, 1) + " ";
    const nav = [k !== now ? "เดือนนี้ผลิตอะไรไปบ้าง" : "เดือนก่อนผลิตอะไรไปบ้าง", "ยอดผลิต 6 เดือนย้อนหลัง", "Lot ไหนใกล้หมดอายุ"].map(ask).join(""), cx = p.keys.length ? null : { k: "day", w: "ผลิตอะไร" };
    if (!L.length) return { m: "hi", cx, t: `${name}ยังไม่มีบันทึกการผลิต${who ? " " + esc(who) : ""}ครับ`, c: warn ? [card({ k: "ยอดผลิต", h: "ต้องตรวจวันที่", html: warn, b: go1 })] : [], b: nav };
    for (const e of L) { const x = String(e.n || "").replace(/\s+/g, " ").trim() || "ไม่ระบุชื่อยา", y = low(x), v = M.get(y); if (v) v[1]++; else M.set(y, [x, 1]); }
    const R = [...M.values()].sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0])), rest = R.slice(8);
    return { m: "hi", cx, t: `${name}บันทึกการผลิต${who ? " " + esc(who) : ""}ไว้ ${num(L.length)} Lot ครับ`, c: [card({ k: "ยอดผลิต", h: ymTh(k, 1) + (cur ? " (ถึงวันนี้)" : ""),
      html: tiles([[num(L.length), "Lot"], [num(R.length), "รายการยา"], [cnt(n(pre)), `Lot ใน ${ymTh(pre)} ทั้งเดือน`]]) + hbar(R.slice(0, 8)) + (rest.length ? `<p class="src">และอีก ${rest.length} รายการ รวม ${num(rest.reduce((a, r) => a + r[1], 0))} Lot</p>` : "") + `<details><summary>ดูเลข Lot</summary>${list(L.slice(0, 30).map(lotRow))}${L.length > 30 ? `<p class="src">และอีก ${L.length - 30} Lot</p>` : ""}</details>` + warn, src, b: go1 })], b: nav };
  }

  // Same colours and rules as the shelf-life chart on the front page (lots.js).
  function expStat(p, E) {
    const H = window.ARHL, m = p.q.match(/(\d{1,3})\s*วัน/), N = m ? Math.min(90, Math.max(1, +m[1])) : 30;
    if (!H) return null;
    const A = H.groups(E, today()).G.flatMap(g => g.rows), bad = A.filter(([, L]) => L.n == null).length, R = A.filter(([, L]) => L.n >= 0 && L.n <= N).sort((a, b) => a[1].n - b[1].n);
    const warn = bad ? `<p class="src">มีอีก ${num(bad)} Lot ที่ไม่มีวันหมดอายุหรือวันผิด คิดอายุไม่ได้ ควรเปิดบันทึกตรวจ</p>` : "", b = btn("เปิดบันทึกการผลิต", () => go("docs/pl")), nav = ["เดือนนี้ผลิตอะไรไปบ้าง", "ยอดผลิต 6 เดือนย้อนหลัง"].map(ask).join("");
    if (!R.length) return { m: bad ? "warn" : "hi", t: `ไม่มี Lot ที่จะหมดอายุใน ${N} วันครับ`, c: warn ? [card({ k: "อายุยาแต่ละ Lot", h: "ต้องตรวจวันที่", html: warn, b })] : [], b: nav };
    const row = ([e, L]) => `<div class="ll-r" data-lk="${L.k}"><span class="lt">${esc(e.n)}</span><span class="ll-p">${L.n ? `เหลือ ${L.n} วัน` : "หมดวันนี้"}</span><span class="ll-b" aria-hidden="true"><i style="--h:${Math.max(3, L.pct == null ? 100 : L.pct).toFixed(1)}%"></i></span><small>Lot ${esc(e.lot || "ไม่ระบุ")} · หมดอายุ <b>${dShort(e.exp)}</b>${L.why ? `<br><b>ต้องตรวจ: ${esc(L.why)}</b>` : ""}</small></div>`;
    return { m: R[0][1].n <= 3 ? "warn" : "hi", t: `มี ${R.length} Lot ที่จะหมดอายุใน ${N} วันครับ`, c: [card({ k: "อายุยาแต่ละ Lot", h: "เรียงจากใกล้หมดอายุก่อน", html: `<div class="ll pml">${R.slice(0, 10).map(row).join("")}</div>${R.length > 10 ? `<p class="src">และอีก ${R.length - 10} Lot</p>` : ""}<p class="src">แถบยิ่งสั้นยิ่งใกล้หมด สีใช้เกณฑ์เดียวกับกราฟหน้าหลัก</p>${warn}`, src: "บันทึกการผลิตยา", b })], b: nav };
  }

  function tempStat(p) {
    const q = p.q, k = monthOf(q), t = today(), now = t.slice(0, 7), h = new Date().getHours(), D = days(k), last = k === now ? +t.slice(8) : k > now ? 0 : D, both = /ตู้เย็น/.test(q) === /ห้อง/.test(q), KS = TP.filter(x => both || (x === "fridge" ? /ตู้เย็น/ : /ห้อง/).test(q));
    let tot = 0, any = 0;
    const C = KS.map(loc => {
      const c = tcfg(loc), P = [], odd = []; let due = 0;
      for (let d = 1; d <= last; d++) for (const s of ["a", "p"]) {
        const x = tval(loc, `${k}-${String(d).padStart(2, "0")}`, s); if (d < last || k !== now || h >= (s === "a" ? 9 : 15) || x) due++;
        if (!x) continue; if (/^-?\d+(\.\d+)?$/.test(x)) P.push({ d, s, v: +x, i: (d - 1) * 2 + (s === "p" ? 1 : 0), bad: +x < c.lo || +x > c.hi }); else odd.push([d, s, x]);
      }
      const out = P.filter(x => x.bad), W = 360, H = 176, L = 34, T = 10, B = 26, span = c.hi - c.lo, lim = Math.max(4, span), lo = Math.max(c.lo - lim, Math.min(c.lo - 1, ...P.map(x => x.v))), hi = Math.min(c.hi + lim, Math.max(c.hi + 1, ...P.map(x => x.v)));
      const X = i => +(L + 6 + i / (D * 2 - 1) * (W - L - 14)).toFixed(1), Y = v => +(T + (hi - Math.min(hi, Math.max(lo, v))) / (hi - lo) * (H - T - B)).toFixed(1);
      tot += out.length; any += P.length + odd.length;
      // a missing reading breaks the line, so a gap is never drawn as a measured value
      let path = "", at = -9; for (const x of P) { path += `${x.i === at + 1 ? "L" : "M"}${X(x.i)} ${Y(x.v)}`; at = x.i; }
      const svg = P.length ? `<svg class="pmt" viewBox="0 0 ${W} ${H}" role="img" aria-label="อุณหภูมิ${esc(c.n)} ${esc(ymTh(k, 1))} ช่วงที่กำหนด ${c.lo} ถึง ${c.hi} องศา ต่ำสุด ${Math.min(...P.map(x => x.v))} สูงสุด ${Math.max(...P.map(x => x.v))} นอกช่วง ${out.length} ครั้ง"><rect class="ok" x="${L}" y="${Y(c.hi)}" width="${W - L - 2}" height="${(Y(c.lo) - Y(c.hi)).toFixed(1)}"/>${[c.hi, c.lo].map(v => `<path class="ax" d="M${L} ${Y(v)}H${W - 2}"/><text x="${L - 6}" y="${Y(v) + 5}" text-anchor="end">${v}</text>`).join("")}${[1, 10, 20, D].map(d => `<text x="${X((d - 1) * 2)}" y="${H - 6}" text-anchor="${d === D ? "end" : "middle"}">${d}</text>`).join("")}<path class="ln" d="${path}"/>${P.map(x => x.bad ? `<path class="no" d="M${X(x.i)} ${Y(x.v) - 6}l6 6-6 6-6-6z"/>` : `<circle cx="${X(x.i)}" cy="${Y(x.v)}" r="2.4"/>`).join("")}</svg>` : `<p class="src">ยังไม่มีค่าที่บันทึก</p>`;
      const say1 = x => `วันที่ ${x.d} ${x.s === "a" ? "เช้า" : "บ่าย"} <strong class="bad">${x.v} °C</strong>`;
      return card({ k: "อุณหภูมิ · " + ymTh(k, 1), h: c.n, s: `ช่วงที่กำหนด ${c.lo}–${c.hi} °C`, html: tiles([[`${P.length + odd.length}/${due}`, "ค่าที่ลงแล้ว"], [num(out.length), "ครั้งนอกช่วง"], [P.length ? `${Math.min(...P.map(x => x.v))}–${Math.max(...P.map(x => x.v))}` : "–", "ต่ำสุดถึงสูงสุด °C"]]) + svg
        + (out.length ? `<p>นอกช่วง: ${out.slice(0, 6).map(say1).join(", ")}${out.length > 6 ? ` และอีก ${out.length - 6} ครั้ง` : ""}</p>` : "") + (odd.length ? `<p class="src">มี ${odd.length} ค่าที่อ่านเป็นตัวเลขไม่ได้ (${odd.slice(0, 3).map(x => `วันที่ ${x[0]} “${esc(x[2])}”`).join(", ")}) ไม่ได้ใส่ในกราฟ ควรแก้ในแบบบันทึก</p>` : "") + (P.length ? `<p class="src">แถบสีคือช่วงที่กำหนด เส้นขาดคือช่วงที่ไม่ได้ลงค่า</p>` : ""), src: "แบบบันทึกอุณหภูมิ", b: btn("เปิดแบบบันทึกอุณหภูมิ", () => go("docs/tp")) });
    });
    const name = k === now ? "เดือนนี้" : ymTh(k, 1) + " ";
    return { m: tot ? "warn" : "hi", cx: { k: "day", w: "อุณหภูมิ" }, t: !any ? `${name}ยังไม่มีค่าอุณหภูมิในบันทึกครับ` : tot ? `${name}มีอุณหภูมินอกช่วง ${tot} ครั้งครับ` : `${name}ค่าที่ลงไว้อยู่ในช่วงทั้งหมดครับ`, c: any ? C : [], b: ask(k === now ? "กราฟอุณหภูมิเดือนก่อน" : "กราฟอุณหภูมิเดือนนี้") };
  }

  function lotAns(p) {
    if (locked()) return needLogin("Lot ที่ผลิต");
    const E = lots(), q = p.q;
    if (p.lot) { const L = E.filter(e => low(e.lot).replace(/\s/g, "") === low(p.lot)); return L.length ? { m: "hi", t: `เจอ Lot ${esc(p.lot)} แล้วครับ`, c: [cLots("รายละเอียด Lot", L)] } : { m: "sorry", t: `ผมหา Lot ${esc(p.lot)} ในบันทึกการผลิตไม่เจอครับ พี่ลองตรวจตัวอักษรและปีท้าย Lot อีกครั้งนะครับ`, b: btn("เปิดบันทึกการผลิต", () => go("docs/pl")) }; }
    if (!E.length) return { m: "sorry", t: "ยังไม่มีบันทึกการผลิตในระบบครับ", b: btn("ไปบันทึก Lot แรก", () => go("docs/pl")) };
    if (p.keys.length && GRAPH.test(q) && !/หมดอายุ/.test(q)) return prodStat(p);
    if (p.keys.length) {
      const L = E.filter(e => p.keys.some(k => same(k).some(w => (" " + phrase(e.n) + " ").includes(" " + w + " "))));
      return L.length ? { m: "hi", t: `${esc(names(p, ", "))} มี ${L.length} Lot ในบันทึกครับ`, c: [cLots("Lot ล่าสุด", L)] } : { m: "sorry", t: `ยังไม่มี Lot ของ ${esc(names(p, ", "))} ในบันทึกการผลิตครับ`, b: btn("เปิดบันทึกการผลิต", () => go("docs/pl")) };
    }
    if (/หมดอายุ|ใกล้หมด|\bexp\b/.test(q)) { const r = expStat(p, E); if (r) return r; const L = E.filter(e => isD(e.exp) && left(e.exp) >= 0 && left(e.exp) <= 30).sort((a, b) => a.exp.localeCompare(b.exp)); return L.length ? { m: left(L[0].exp) <= 3 ? "warn" : "hi", t: `มี ${L.length} Lot ที่จะหมดอายุใน 30 วันครับ`, c: [cLots("เรียงจากใกล้หมดอายุก่อน", L, 8)] } : { m: "hi", t: "ไม่มี Lot ที่จะหมดอายุใน 30 วันครับ" }; }
    if (/เดือน/.test(q) || MON.some(m => m.test(q)) || GRAPH.test(q)) return prodStat(p);
    const y = /เมื่อวาน/.test(q), t = y ? dayISO(1) : today(), mo = false, L = E.filter(e => mo ? String(e.d).startsWith(t.slice(0, 7)) : e.d === t), cx = { k: "day", w: "ผลิตอะไร" }, dy = y ? "เมื่อวาน" : "วันนี้";
    if (!L.length && y) return { m: "hi", cx, t: "เมื่อวานไม่มีบันทึกการผลิตครับ" };
    if (!L.length && !mo) return { m: "hi", cx, t: "วันนี้ยังไม่มีบันทึกการผลิตครับ Lot ล่าสุดคือ", c: [cLots("Lot ล่าสุด", E, 3)] };
    return { m: "hi", cx, t: `${mo ? "เดือนนี้" : dy}บันทึกการผลิตไว้ ${L.length} Lot ครับ`, c: L.length ? [cLots("ผลิต" + (mo ? "เดือนนี้" : dy), L)] : [] };
  }
  function slips(p) {
    const H = window.ARHH, kind = /น้ำเกลือ|saline/.test(p.q) ? "sal" : /จ่ายกลาง|cssd|ซัพพลาย/.test(p.q) ? "cs" : /เคมี|chemo/.test(p.q) || p.keys.length ? "chemo" : "";
    if (!H || (!p.keys.length && !/ล่าสุด|ก่อน|ประวัติ|เดิม|เมื่อ|เดือน/.test(p.q))) return { m: "hi", t: kind ? "ได้เลยครับพี่" : "จะเปิดใบเบิกหน้าไหนดีครับ", b: [["chemo", "ใบเบิกยาเคมี"], ["sal", "ใบเบิกน้ำเกลือ"], ["cs", "ใบเบิกหน่วยจ่ายกลาง"]].filter(x => !kind || x[0] === kind).map(x => btn(x[1], () => open.req(x[0]))).join("") + (locked() ? "" : ask("ใบเบิกยาเคมีล่าสุด")) };
    if (locked()) return needLogin("ประวัติใบเบิก");
    const qty = { chemo: 3, sal: 3, cs: 4 }, all = H.KS.filter(k => !kind || k === kind).flatMap(k => Object.entries(H.box(k)).map(([d, r]) => ({ k, d, r }))).sort((a, b) => b.d.localeCompare(a.d));
    const rows = s => (s.r.i || []).filter(x => A.nv(x[qty[s.k]]) > 0 && (!p.keys.length || p.keys.some(k => same(k).some(w => (" " + phrase(x[0]) + " ").includes(" " + w + " ")))));
    const L = all.map(s => ({ ...s, i: rows(s) })).filter(s => s.i.length).slice(0, 3);
    if (!L.length) return { m: "sorry", t: p.keys.length ? `ผมไม่เจอ ${esc(names(p, ", "))} ในใบเบิกที่เก็บไว้ครับ` : "ยังไม่มีใบเบิกในประวัติครับ", b: btn("เปิดใบเบิก", () => open.req(kind || "chemo")) };
    return { m: "hi", t: p.keys.length ? `${esc(names(p, ", "))} อยู่ในใบเบิกเหล่านี้ครับ` : "ใบเบิกล่าสุดครับ", cx: p.keys.length ? null : { k: "slip" }, c: L.slice(0, p.keys.length ? 3 : 1).map(s => card({ k: H.KIND[s.k], h: dShort(s.d), html: list(s.i.slice(0, 12).map(x => `${esc(x[0])} <strong>${esc(x[qty[s.k]])}</strong> ${esc(s.k === "cs" ? "" : x[1])}`)) + (s.i.length > 12 ? `<p class="src">และอีก ${s.i.length - 12} รายการ</p>` : ""), b: btn("เปิดใบเบิก", () => open.req(s.k)) })) };
  }
  // chemo.n: "YYYY-MM" = count. With n.t the counts are visits from ARH Chemo Dose, plus "vYYYY-MM" vials and "xYYYY-MM" visits without a dose.
  function chemoCount() {
    const { n, last } = A.kb().chemo, own = +n.t > 0, u = own ? "visit" : "รายการเตรียมยา", now = today().slice(0, 7), K = Array.from({ length: 6 }, (_, i) => ymAdd(now, i - 5)), R = K.map(k => [ymTh(k), n[k] == null ? null : +n[k], k === now]), got = R.filter(r => r[1] != null), miss = own ? K.reduce((a, x) => a + (n["x" + x] || 0), 0) : 0;
    if (!got.length) return { m: "sorry", t: "ยังไม่มียอดเคมีบำบัดใน 6 เดือนล่าสุดครับ" };
    const v = K.map(k => n["v" + k]).filter(x => x != null);
    return { m: "hi", t: `จำนวน${own ? " visit " : "รายการเตรียมยา"}เคมีบำบัดต่อเดือนครับ`, c: [card({ k: "เคมีบำบัดต่อเดือน", h: `ข้อมูลถึง ${dShort(last)}`,
      html: cols(R, `จำนวน${u}ต่อเดือน`) + (own && v.length ? `<p>${K.filter(k => n["v" + k] != null).map(k => `${esc(ymTh(k))} ${num(n["v" + k])} vial`).join(" · ")}</p>` : "") + `<p class="src">นับเป็น${own ? " visit" : "รายการเตรียมยา"} ไม่ใช่จำนวนคน · ${esc(ymTh(now))} ยังไม่เต็มเดือน${got.length < 6 ? " · – คือไม่มีข้อมูล" : ""}</p>` + (miss ? `<p class="src">ยังไม่รวม vial ของ ${miss} visit ที่ไม่มีขนาดยา</p>` : ""), src: own ? "ARH Chemo Dose (นับเฉพาะจำนวน)" : "Chemo Prep Record (นับเฉพาะจำนวน)", b: btn("ดูกราฟหน้าหลัก", () => go("links")) })] };
  }

  /* ---------- ค้นในคู่มือ ---------- */
  const BOOK = { 0: "SOP เตรียมยาปราศจากเชื้อ", 1: "คู่มือสูตรตำรับ 2569", 3: "คู่มือยาเคมีบำบัดสำหรับผู้ป่วย" };
  const MORE = [[/หก|spill/, ["หก", "spill"]], [/ถุงมือ|ppe|ชุดป้องกัน/, ["ppe", "ถุงมือ"]], [/แต่งกาย|แต่งตัว|ใส่ชุด/, ["แต่งกาย", "สวม"]], [/ขยะ|ของเสีย/, ["ของเสีย", "ขยะ"]], [/cleanroom|clean room|ห้องสะอาด/, ["cleanroom", "ห้องสะอาด"]], [/ล้างมือ/, ["ล้างมือ"]], [/chemo/, ["เคมีบำบัด"]]];
  let ip = null;
  // a Thai sentence that wraps in the PDF continues without a space
  const glue = s => s.replace(/([^\n]{50,}[ก-๙])\n(?=[ก-๙])/g, "$1");
  const loadIdx = () => ip = ip || fetch("data/docs-index.json").then(r => { if (!r.ok) throw new Error("idx"); return r.json(); }).then(j => { IDX = j.docs.flatMap(d => d.p.map(([n, x]) => ({ i: d.i, n, L: x.split("\n"), x: low(glue(x)) }))); if (SEG) for (const d of IDX) d.w = new Set(cut(d.x)); }).catch(() => { ip = null; });
  const loadFm = () => FM ? Promise.resolve() : A.getFormulary().then(j => { FM = j.d; }).catch(() => {});
  // only: search these words instead of the whole question. must: words a page has to contain.
  function books(p, only, must = []) {
    if (!IDX) return [];
    const own = only || p.tok, add = new Set(own.flatMap(t => same(t).slice(1))); if (!only) for (const [re, w] of MORE) if (re.test(p.q)) w.forEach(x => own.includes(x) || add.add(x));
    const T = [...new Set([...own, ...own.map(t => same(t)[0]), ...add])].filter(t => t.length > 1); if (!T.length) return [];
    // short Thai words must match a whole word: ตก is not in แตก
    const inP = (d, t) => d.w && isTh(t) && t.length < 5 ? d.w.has(t) : d.x.includes(t);
    const N = IDX.length, W = T.map(t => { const n = IDX.filter(d => inP(d, t)).length; return { t, w: Math.log(1 + N / (n || 1)) * (/^(เคมี|บำบัด|เคมีบำบัด|ผู้ป่วย|คนไข้|กิน)$/.test(t) && T.length > 2 ? .3 : 1), n }; }), core = W.filter(x => x.n), mx = Math.max(0, ...core.map(x => x.w));
    const all = W.filter(x => x.n || !add.has(x.t)).reduce((a, x) => a + x.w, 0), key = new Set(must.flatMap(same)), rest = core.filter(x => !key.has(x.t));
    if (mx < 1) return []; // only words that are on nearly every page
    return IDX.map(d => { let s = 0, hit = 0; for (const { t, w } of core) { const c = inP(d, t) ? d.x.split(t).length - 1 : 0; if (c) { s += w * (1 + Math.log(c)); hit += w; } } return { d, s: s + hit * 2, hit }; })
      .filter(r => must.every(k => same(k).some(t => r.d.x.includes(t))) && (!key.size || !rest.length && !only.some(t => !key.has(t)) || rest.some(x => inP(r.d, x.t))) && r.hit >= Math.max(key.size ? 0 : mx, all * .5)).sort((a, b) => b.s - a.s).slice(0, 3).map(r => ({ ...r.d, ...snip(r.d, rest.length ? rest : core) }));
  }
  function snip(d, W) {
    let b = 0, bs = -1; const L = d.L.map(low);
    L.forEach((l, i) => { const x = glue(l + "\n" + (L[i + 1] || "")), s = W.reduce((a, { t, w }) => a + (x.includes(t) ? w : 0) + (l.includes(t) ? w * .5 : 0), 0); if (s > bs) { bs = s; b = i; } });
    let s = glue(d.L.slice(b, b + 3).join("\n")).replace(/\n/g, " "); if (s.length > 230) s = s.slice(0, 230) + "…";
    const re = new RegExp(W.map(x => x.t.replace(/[^\w\u0E00-\u0E7F]/g, "\\$&")).sort((a, z) => z.length - a.length).join("|"), "gi"); let h = "", at = 0;
    for (const m of s.matchAll(re)) { h += esc(s.slice(at, m.index)) + `<mark>${esc(m[0])}</mark>`; at = m.index + m[0].length; }
    let head = d.i ? d.L[0].replace(/\s*BUD$/, "") : ""; if (!d.i) for (let i = b; i >= 0 && !head; i--) if (/^\d{1,2}\.\s?\D.{3,80}$/.test(d.L[i])) head = d.L[i];
    return { h: h + esc(s.slice(at)), head: head.length > 90 ? "" : head };
  }
  const cBook = r => card({ k: BOOK[r.i], h: `หน้า ${r.n}${r.head ? " · " + r.head : ""}`, html: `<p class="sn">${r.h}</p>`, b: btn(`เปิดหน้า ${r.n}`, () => open.page(r.i, r.n)) });

  /* ---------- ตอบ ---------- */
  const ask = t => `<button type="button" class="pmx q" data-q="${esc(t)}">${esc(t)}</button>`;
  const HELP = ["วันนี้มีอะไรต้องเตือน", "จะเตรียม Vancomycin หยอดตา", "Vancomycin เจือจางด้วยอะไร", "ยาหกต้องทำอย่างไร", "คำนวณ BSA"];
  const PAGES = [[/อุณหภูมิ/, "docs/tp", "บันทึกอุณหภูมิ"], [/บันทึก(การ)?ผลิต|ลง\s*lot/, "docs/pl", "บันทึกการผลิตยา"], [/จ่ายกลาง|cssd/, "docs/cs", "ใบเบิกหน่วยจ่ายกลาง"], [/กรณีพิเศษ|ขออนุมัติ/, "docs/sp", "ขออนุมัติยากรณีพิเศษ"], [/บัญชียา/, "docs/fm", "บัญชียา ปีงบ 69"], [/สูตรตำรับ|สติกเกอร์|ฉลาก/, "formula", "สูตรตำรับและสติกเกอร์"], [/\bsop\b|คู่มือ/, "sop", "SOP / คู่มือ"], [/ใบเบิก/, "req", "ใบเบิกยาเคมี/น้ำเกลือ"], [/น้ำเกลือ|สารน้ำ/, "saline", "คำนวณน้ำเกลือ"], [/\barv\b|ทารก/, "arv", "ARV ทารก"], [/เจือจาง/, "dilute", "เจือจางยาฉีด"], [/ขนาดยา|ตามน้ำหนัก/, "peds", "ขนาดยาเด็กตามน้ำหนัก"], [/ลิงก์|ลิ้งค์|ลิงค์/, "links", "ลิงก์งาน"]];
  const FC = [[/หยอดตา|\beye\b/, "ยาหยอดตาปราศจากเชื้อ"], [/หยอดหู|\bear\b/, "ยาหยอดหู"], [/รับประทาน|ไซรัป|น้ำเชื่อม|ยาน้ำ|syrup/, "ยารับประทานชนิดน้ำ"], [/ภายนอก|ฆ่าเชื้อ/, "ยาใช้ภายนอก / น้ำยาฆ่าเชื้อ"], [/ทันต|ฟัน|dental/, "ยาเตรียมทางทันตกรรม"]];
  const FOUND = "น่าจะอยู่ในหน้าเหล่านี้ครับ ข้อความเป็นบางส่วน พี่เปิดอ่านทั้งหน้าก่อนใช้นะครับ";
  const none = (name, x = {}) => ({ m: "sorry", na: 1, t: `ผมหา${name ? ` “${esc(name)}” ` : "เรื่องนี้"}ในระบบไม่เจอครับ เรื่องยาผมไม่เดาให้นะครับ ${REF} หรือถามเภสัชกรผู้รับผิดชอบ`, ...x });

  function drug(p) {
    const ks = p.keys, it = p.it, name = names(p), c = [], b = [], miss = [];
    if (it.has("mix")) return { m: "sorry", na: 1, t: `ในระบบยังไม่มีตารางความเข้ากันได้ (Y-site) ของ ${esc(name)} ครับ ผมไม่เดาให้ ${REF} ก่อนให้ยาร่วมสายครับ`, c: ks.slice(0, 3).flatMap(k => find("dil", [k]).slice(0, 1).map(cDil)), b: ks.slice(0, 3).map(mono).join("") };
    const all = {}; for (const t of ["form", "dil", "ped", "arv", "fm"]) all[t] = find(t, ks);
    const got = k => all[k].length;
    // two different drugs in one question
    if (ks.length > 1 && !Object.values(all).some(a => a.length)) {
      const L = ks.slice(0, 3).map(k => drug({ ...p, keys: [k], it: new Set(it) }));
      return { m: L.some(x => x.m === "sorry") ? "sorry" : "hi", na: L.some(x => x.na), t: L.map(x => x.t).join("<br>"), c: L.flatMap(x => (x.c || []).slice(0, 2)), b: L.map(x => x.b || "").join("") };
    }
    if (it.has("lot") || (/หมดอายุ/.test(p.q) && !got("form"))) return lotAns(p);
    if (it.has("req")) return slips(p);
    if (/ผู้ใหญ่|adult/.test(p.q)) { it.delete("dose"); miss.push("ขนาดยาผู้ใหญ่"); }

    const want = { form: it.has("form") || it.has("bud"), dil: it.has("dil"), ped: it.has("dose"), arv: it.has("dose"), fm: it.has("fm") }, any = Object.values(want).some(Boolean);
    const lab = { form: "สูตรตำรับและ BUD ", dil: "เจือจาง ", ped: "ขนาดยาเด็ก ", arv: "ขนาดยา ARV ", fm: "บัญชียา " }, on = new Set(); // on = already on screen
    const put = k => { on.add(k); c.push(...{ form: () => all.form.slice(0, 4).map(cForm), dil: () => all.dil.slice(0, 2).map(cDil), ped: () => all.ped.slice(0, 3).map(g => cPed(g, p.kg)), arv: () => all.arv.map(n => cArv(n, p.kg)), fm: () => [cFm(all.fm, ks[0])] }[k]()); };
    for (const k in want) if (want[k] && got(k)) put(k);
    if (want.form && !got("form")) miss.push(it.has("bud") ? NAME.bud : NAME.form);
    if (want.dil && !got("dil")) miss.push(NAME.dil);
    if (want.ped && !got("ped") && !got("arv")) miss.push(NAME.dose);
    if (want.fm && !got("fm")) miss.push(NAME.fm);
    // "docetaxel ผมร่วงไหม": none of the tables cover it, so look for the drug and the other words together in the manuals
    const oth = p.tok.filter(t => isTh(t) && !Object.values(I).some(x => x.test(t)) && !FC.some(x => x[0].test(t)) && !kb().T.has(t));
    const tab = Object.keys(lab).some(got);
    const R = any || (miss.length && tab) ? [] : tab ? (oth.length ? books(p, [...ks, ...oth], ks) : []) : books(p, ks, ks); // a drug that is only in the manuals
    if (R.length) c.push(...R.map(cBook));
    else if (!any && !miss.length) for (const k in lab) if (got(k) && c.length < 3 && (k !== "fm" || !c.length)) put(k);

    if (miss.length) b.push(mono(ks[0]));
    for (const k in lab) if (got(k) && !on.has(k)) b.push(ask(lab[k] + name));
    if (!R.length && books(p, ks).length) b.push(ask("ค้นคู่มือ " + name));
    if (!locked() && !it.size) b.push(ask("Lot " + name));
    let t = R.length ? (tab ? "" : `${esc(name)} ไม่มีในตารางของระบบ แต่มีชื่ออยู่ในคู่มือครับ `) + FOUND : c.length ? `เจอข้อมูลของ ${esc(name)} แล้วครับพี่` : "";
    if (it.has("bud") && got("form") && got("dil")) t += ` BUD ในการ์ดเป็นของสูตรที่ รพ. เตรียมเองเท่านั้น ส่วนอายุหลังผสมของยาฉีด ${REF}`;
    if (on.has("ped") && it.has("dose") && !/เด็ก|ทารก/.test(p.q)) t += " ในระบบมีเฉพาะขนาดยาเด็กนะครับ";
    if (miss.length) t += `${t ? "<br>" : ""}ในระบบยังไม่มีข้อมูล${miss.join("และ")}ของ ${esc(name)} ผมไม่เดาให้ครับ ${REF}`;
    if (!c.length && !miss.length) return none(name, { b: b.join("") + mono(ks[0]) });
    return { m: miss.length ? "sorry" : "hi", na: miss.length, t, c, b: b.join("") };
  }

  /* ---------- คุยต่อจากเรื่องเดิม ---------- */
  // cx = what the last answer was about. Only in memory, for 10 minutes; a new chat or a change of account clears it.
  // A follow-up is rewritten into a full question, and the rewritten question is always shown above the answer.
  let cx = null; const CX_MIN = 10;
  const CUE = /^(แล้ว|งั้น|ถ้า|ส่วน|เปลี่ยน|เพิ่ม|ลด|แก้|ปรับ|เป็น(?=\s*\d)|ขอเป็น|เอาเป็น|เหลือ|อยากได้)|(ล่ะ|หละ|ละ)\s*(ครับ|คับ|คะ|ค่ะ)?\s*\??$/;
  const core = q => q.replace(/[?？!]/g, " ").replace(/^(แล้ว|งั้น|ถ้า|ส่วน)+\s*/, "").replace(/เปลี่ยน|เพิ่ม(ขึ้น)?|ลด(ลง)?|แก้(ไข)?|ปรับ|ต้องการ|อยากได้|เหลือ|ดีกว่า|ก็พอ|ขอ(?!ง)|เอา|(เป็น|ให้|แทน|หน่อย|ด้วย(?!อะไร)|นะ|ครับ|คับ|ค่ะ|คะ|ล่ะ|หละ|ละ(?!ลาย)|แล้ว|ถ้า)(?=\s|$|\d|[a-z]|ครับ|คับ|ค่ะ|คะ|ตู้|ห้อง|รอบ|หนัก|สูง)/g, " ").replace(/\s+/g, " ").trim();
  // Words that no rule explains. Anything here means the sentence has its own subject.
  const extra = q => { let t = core(q); for (const k in I) t = t.replace(new RegExp(I[k].source, "g"), " "); return cut(t).map(x => x.trim()).filter(x => x && !STOP.has(x) && !/^([\d.,%()\-+]+|ยา|วัน|นี้|ใช้|นาน|แค่|ไหน|ใส่|ตัว|กัน|ล่าสุด)$/.test(x)); };
  const WORD = { dil: "เจือจาง", bud: "BUD", form: "สูตรตำรับ", dose: "ขนาดยาเด็ก", fm: "บัญชียา", lot: "Lot" };
  const about = c => c.k === "saline" ? "น้ำเกลือ " + c.name : c.k === "bsa" ? "BSA" : c.k === "tlog" || c.w === "อุณหภูมิ" ? "อุณหภูมิ" : c.k === "prep" ? "เตรียม " + c.name : c.keys ? names(c, " + ") : c.w || "ใบเบิก";
  const unsure = (c, b) => ({ r: { m: "think", keep: 1, t: c ? `ต่อจากเรื่อง ${esc(about(c))} ใช่ไหมครับ ผมยังไม่แน่ใจว่าให้เปลี่ยนค่าไหน ${b ? "เลือกได้เลยครับ" : "พี่พิมพ์เพิ่มอีกนิดนะครับ"}` : "ผมไม่มีเรื่องก่อนหน้าให้ต่อครับ พี่พิมพ์เต็ม ๆ อีกครั้งนะครับ เช่น D10N/2 1000 ml", b: b || "" } });
  const pick = L => L.map(([t, q]) => btn(esc(t), () => say(q), 1)).join("");
  const sText = (D, n, v) => [`D${D || 0}${n === "w" ? "W" : n ? " " + n.toUpperCase() : ""}`, v && v + " ml"].filter(Boolean).join(" ");

  function follow(q0) {
    const c = cx && Date.now() - cx.at < CX_MIN * 6e4 ? cx : null, p = parse(q0), q = p.q, cue = CUE.test(q), k = core(q), num = (k.match(/^(\d+(?:\.\d+)?)\s*%?$/) || [])[1], up = /เพิ่ม/.test(q), dn = /ลด/.test(q);
    if (!q || p.lot) return null;
    if (!c) return num && cue || /^(เพิ่ม|ลด|เปลี่ยน|ปรับ|แก้)?\s*(เป็น)?$/.test(q) ? unsure(null) : null;
    if (c.opts) {
      const n = /^(ใช่|ถูก|yes|ok|โอเค)/.test(q) && c.opts.length === 1 ? 1 : /^(ตัว|อัน|ข้อ|สูตร|ยา)(ที่)?\s*แรก/.test(q) ? 1 : +(q.match(/^(?:ตัว|อัน|ข้อ|สูตร)\s*(?:ที่)?\s*(\d)(?!\d)/) || [])[1];
      if (n && c.opts[n - 1]) return { q: c.opts[n - 1] };
      if (/^(ใช่|ถูก|yes|ok|โอเค)/.test(q)) return { r: { m: "think", keep: 1, t: "มีหลายตัวที่ชื่อคล้ายกัน พี่กดเลือกจากปุ่ม หรือพิมพ์ ตัวที่ 1 ได้เลยครับ" } };
    }
    if (/^ไม่ใช่/.test(q) && !p.keys.length) return { r: { m: "think", t: "ขอโทษครับ พี่พิมพ์ชื่อยาหรือเรื่องที่ต้องการอีกครั้งนะครับ" } };

    if (c.k === "saline" && !p.keys.length) {
      let { D, n, v } = c, t = " " + k + " ", m;
      if (num) {
        if (/%/.test(k)) return +num <= 50 ? { q: sText(num, n, v) } : unsure(c);
        const x = +num, L = [];
        if (x <= 50 && x !== +D && (!up || x > +D) && (!dn || x < +D)) L.push([`Dextrose ${num}%`, sText(num, n, v)]);
        if (x >= 50 && x !== +v && (!up || !v || x > +v) && (!dn || !v || x < +v)) L.push([`ปริมาตร ${num} mL`, sText(D, n, num)]);
        return L.length === 1 && cue ? { q: L[0][1] } : unsure(c, pick(L));
      }
      if (m = t.match(/(\d{2,4})\s*(ml|cc|ซีซี|มล\.?)/)) { v = m[1]; t = t.replace(m[0], " "); }
      if (m = t.match(/\bd\s?(\d+(?:\.\d+)?)\s*(w)?|(?:dextrose|เดกซ์โทรส)\s*(\d+(?:\.\d+)?)\s*%?|(\d+(?:\.\d+)?)\s*%/)) { D = m[1] || m[3] || m[4]; if (m[2]) n = "w"; t = t.replace(m[0], " "); }
      if (m = t.match(/n?(?:ss|s)?\s*\/\s*([2-5])/)) { n = "nss/" + m[1]; t = t.replace(m[0], " "); } else if (m = t.match(/\bnss?\b/)) { n = "nss"; t = t.replace(m[0], " "); }
      t = t.replace(/ปริมาตร|น้ำเกลือ|ความเข้มข้น|dextrose/g, " ").trim();
      if (!t && (D !== c.D || n !== c.n || v !== c.v)) return +D > 50 ? unsure(c) : { q: sText(D, n, v) };
    }
    if (c.k === "bsa" && !p.keys.length) {
      const b = body(q), h = b.h, w = b.w, one = /สูง|หนัก|\b(ht|wt|bw)\b|kg|กก|กิโล|cm|ซม/.test(q);
      if (num || (one && !(h && w) && (h || w || cue) && !extra(q.replace(/สูง|(น้ำ)?หนัก|ส่วน|kg|กก\.?|กิโล(กรัม)?|cm|ซม\.?|\b(ht|wt|bw)\b/g, " ")).length)) {
        const H = num ? (+num >= 100 && +num <= 230 ? +num : c.h) : h || c.h, W = num ? (+num < 100 ? +num : c.w) : w || c.w;
        return !num && cue && H && W ? { q: `BSA สูง ${H} หนัก ${W}` } : { r: { ...bsaForm("ผมใส่ค่าเดิมกับค่าใหม่ไว้ให้ ตรวจว่าเป็นคนเดียวกันก่อนกดคำนวณนะครับ", H, W), cx: { k: "bsa", h: H, w: W } } };
      }
    }
    if (c.k === "tlog" && !p.keys.length) {
      const L = { fridge: "ตู้เย็น", room: "ห้องยา" }, T = (v, x) => TP.filter(a => a in v).map(a => `${L[a]} ${v[a]}`).join(" ") + ` รอบ${x.s === "a" ? "เช้า" : "บ่าย"}${x.y ? " เมื่อวาน" : ""}`;
      const day = k.replace(/\s/g, "").match(/^(เมื่อวาน(?:นี้)?|วันนี้)?(?:รอบ|ตอน)?(เช้า|บ่าย)?$/), ks = Object.keys(c.v);
      if (k && day) return { q: T(c.v, { s: day[2] ? (day[2] === "เช้า" ? "a" : "p") : c.s, y: day[1] ? /เมื่อวาน/.test(day[1]) : c.y }) };
      if (num) return ks.length === 1 ? { q: T({ [ks[0]]: num }, c) } : unsure(c, pick(ks.map(a => [`${L[a]} ${num} °C`, T({ ...c.v, [a]: num }, c)])));
      const v = cue && readings(p); if (v) return { q: T({ ...c.v, ...v }, /เช้า|บ่าย|เมื่อวาน/.test(q) ? { s: /บ่าย/.test(q) ? "p" : /เช้า/.test(q) ? "a" : c.s, y: /เมื่อวาน/.test(q) || c.y } : c) };
    }
    if (c.k === "day") {
      const d = k.replace(/\s|ของ/g, "").match(/^(เมื่อวาน|วันนี้|เดือนนี้|เดือนก่อน|เดือนที่แล้ว)(นี้)?$/); if (d) return { q: c.w + d[1] };
      if (cue && c.w === "ผลิตอะไร" && p.keys.length && !p.it.size && !extra(q).filter(x => !p.keys.some(y => y.includes(x))).length) return { q: "Lot " + names(p) };
    }
    if (c.k === "slip" && cue) { const d = /น้ำเกลือ/.test(q) ? "น้ำเกลือ" : /จ่ายกลาง/.test(q) ? "หน่วยจ่ายกลาง" : /เคมี/.test(q) ? "ยาเคมี" : ""; if (d) return { q: `ใบเบิก${d}ล่าสุด` }; }
    if (c.k === "prep") {
      const m = k.match(/^(\d{1,4})\s*(ขวด|หลอด|กระปุก)?$/); if (m && +m[1] && (cue || m[2])) return { q: `จะเตรียม ${c.code} ${m[1]} ${m[2] || c.u || "ขวด"}` };
      if (cue && p.keys.length && !p.it.size) return { q: `จะเตรียม ${names(p)}${c.q ? ` ${c.q} ${c.u}` : ""}` };
    }
    if (c.keys && c.keys.length) {
      const nm = names(c, " + "), it = [...p.it], ref = /(ยา|ตัว|อัน)(นี้|เดิม|เดียวกัน)/;
      if (p.it.has("mix") && p.keys.length === 1 && c.keys.length === 1 && !c.keys.includes(p.keys[0])) return { q: `${nm} เข้ากันกับ ${names(p)} ไหม` };
      if (p.keys.length) { const w = c.it.filter(x => WORD[x]).map(x => WORD[x]); return cue && !it.length && w.length && !/\d/.test(q) ? { q: `${w.join(" ")} ${names(p)}${c.kg && c.it.includes("dose") ? ` ${c.kg} กิโล` : ""}` } : null; }
      if (ref.test(q) && !extra(q).some(x => /[a-z]{4}/.test(x))) return { q: `${nm} ${q.replace(ref, " ").replace(/^(แล้ว|ส่วน)\s*/, "").replace(/\s+/g, " ").trim()}` };
      if (p.kg && !extra(q.replace(/(น้ำ)?หนัก|เด็ก|กรัม|ตัว/g, " ")).length) return { q: `ขนาดยาเด็ก ${nm} ${p.kg} กิโล` };
      if (/เก็บ(ใน|ที่)?\s*(ตู้เย็น|อุณหภูมิห้อง|นอกตู้)/.test(q) && !extra(q.replace(/เก็บ(ใน|ที่)?\s*(ตู้เย็น|อุณหภูมิห้อง|นอกตู้(เย็น)?)/, " ")).length) return { q: `BUD ${nm}` };
      if (num && cue) return unsure(c, c.kg ? pick([[`น้ำหนัก ${num} กก.`, `ขนาดยาเด็ก ${nm} ${num} กิโล`]]) : "");
      if (it.length && !extra(q).length && (cue || (it.some(x => /dil|bud|dose|mix/.test(x)) && !/หมดอายุ|lot|เบิก/.test(q)) || /^มี.*(ไหม|มั้ย|ไม)$/.test(k))) return p.it.has("mix") ? { r: { m: "think", keep: 1, t: `ให้ดูว่า ${esc(nm)} เข้ากันกับยาตัวไหนครับ` } } : { q: `${it.filter(x => WORD[x]).map(x => WORD[x]).join(" ") || k} ${nm}` };
    }
    return cue && (num || !k || (!p.keys.length && !p.it.size && !extra(q).length)) ? unsure(c) : null;
  }

  async function answer(q0) {
    const [q1, hid] = scrub(q0); await Promise.all([loadFm(), loadIdx()]);
    const call = !hid && callMe(q1.trim()), f = call ? null : follow(q1), q2 = f && f.q || q1, r = call || (f && f.r) || await think(q2);
    // A failed search keeps the subject, but never a drug: the next question could land on the wrong one.
    if (!call && !r.keep && !(r.na && cx && !cx.keys && !parse(q2).keys.length)) { const p = parse(q2), c = r.cx || (p.keys.length ? { k: "drug", keys: p.keys, as: p.as, it: [...p.it], kg: p.kg } : r.opts ? { k: "drug" } : null); cx = c && { ...c, opts: r.opts, at: Date.now() }; } else if (cx) cx.at = Date.now();
    if (f && f.q) r.t = `<span class="cx">ต่อจากเดิม ผมอ่านเป็น “${esc(q2)}”</span>${r.t}`;
    if (hid) r.t = `ผมปิดชื่อหรือเลขประจำตัวผู้ป่วยไว้ให้แล้ว คราวหน้าไม่ต้องพิมพ์มานะครับ<br>${r.t}`;
    return { ...r, t: polite(r.t), shown: q2, hid };
  }
  async function think(q0) {
    await Promise.all([loadFm(), loadIdx()]);
    const b = kb(), p = parse(q0), q = p.q, it = p.it, short = q.length < 26 && !p.keys.length;
    if (!q) return { m: "hi", t: "พิมพ์ชื่อยา หรือเรื่องที่อยากค้นได้เลยครับ", b: HELP.map(ask).join("") };
    if (short && /^(สวัสดี|หวัดดี|ดีครับ|ดีค่ะ|ดีจ้า|hello|hi\b|hey)/.test(q)) return { m: "hi", keep: 1, t: "สวัสดีครับพี่ วันนี้ให้ผมช่วยค้นอะไรดีครับ", b: HELP.map(ask).join("") };
    if (short && /ขอบคุณ|ขอบใจ|thank|เก่งมาก|น่ารัก/.test(q)) return { m: "hi", keep: 1, t: "ยินดีครับพี่ มีอะไรเรียกผมได้ตลอดเลยครับ" };
    if (/^(น้อง|หนู|เธอ|พร้อม|คุณ)?.{0,8}(ชื่ออะไร|เป็นใคร|คือใคร|กี่ขวบ|อายุเท่า)/.test(q) && short) return { m: "hi", t: "ผมชื่อพร้อม อายุ 10 ขวบครับ เป็นผู้ช่วยของงานผลิตยา รพ.อรัญประเทศ ผมค้นข้อมูลที่มีในหน้านี้ให้ได้ แต่ไม่ได้ตัดสินใจแทนเภสัชกรนะครับ", b: HELP.map(ask).join("") };
    if (/ทำอะไรได้|ช่วยอะไรได้|ใช้ยังไง|ใช้อย่างไร|วิธีใช้(น้อง|แชท|ระบบ)?$|^help$/.test(q) && !p.keys.length) return { m: "hi", t: "ผมช่วยได้ตามนี้ครับ", c: [`<div class="pmc">${list(["<strong>ดูกราฟ</strong> พิมพ์เช่น เดือนนี้ผลิตอะไรไปบ้าง, ยอดผลิต 6 เดือนย้อนหลัง, Lot ไหนใกล้หมดอายุ, กราฟอุณหภูมิเดือนนี้ (ต้องเข้าสู่ระบบ) หรือ เคมีบำบัดต่อเดือน", "<strong>ลงอุณหภูมิ</strong> พิมพ์เช่น ตู้เย็น 4.5 ห้องยา 25 ผมทวนให้ก่อนบันทึก (ต้องเข้าสู่ระบบ)", "<strong>ช่วยเตรียมยา</strong> พิมพ์เช่น จะเตรียม Vancomycin หยอดตา 10 ขวด", "<strong>ถามต่อจากเรื่องเดิมได้</strong> เช่น D10N/2 1000 ml แล้วพิมพ์ เพิ่มเป็น 20", "<strong>คำนวณ BSA</strong> พิมพ์เช่น สูง 160 หนัก 60 BSA เท่าไร", "<strong>สรุปส่งเวร</strong> พร้อมปุ่มคัดลอก (ต้องเข้าสู่ระบบ)", "<strong>คำถามที่ตอบไม่ได้</strong> ผมจดไว้ให้เภสัชกรดูว่าควรเติมเรื่องไหน", "<strong>ตั้งชื่อที่ให้ผมเรียก</strong> พิมพ์เช่น เรียกผมว่าเภสัชเอ (ต้องเข้าสู่ระบบ)", "ค้น<strong>สูตรตำรับ BUD</strong> และการเก็บรักษา 22 สูตร", "ค้น<strong>การเจือจางยาฉีด ขนาดยาเด็ก ARV ทารก</strong> แล้วเปิดเครื่องคำนวณพร้อมใส่น้ำหนักให้", "ค้น<strong>บัญชียา</strong>และเงื่อนไขการสั่งใช้", "ค้นข้อความใน <strong>SOP และคู่มือ</strong> แล้วเปิดหน้านั้นให้", "หา<strong>ลิงก์งาน</strong>และพาไปหน้าต่าง ๆ", "เมื่อเข้าสู่ระบบ: เตือน<strong>อุณหภูมิที่ยังไม่ลง Lot ใกล้หมดอายุ</strong> และค้น Lot หรือใบเบิก"])}</div>`], b: HELP.map(ask).join("") };
    if (/ติดต่อ|คุยกับ(คน|เภสัช|เจ้าหน้าที่)|เบอร์โทร|โทรศัพท์|แอดมิน/.test(q) && !p.keys.length) return { m: "hi", t: "ในระบบมีลิงก์เบอร์โทรศัพท์สถานพยาบาลครับ ถ้าเร่งด่วนให้โทรหาเภสัชกรผู้รับผิดชอบโดยตรงนะครับ ผมส่งข้อความแทนไม่ได้", c: [cLinks(link(/โทรศัพท์/))] };
    if (short && /กินข้าว|ทานข้าว/.test(q)) return { m: "hi", keep: 1, t: "กินแล้วครับพี่ พี่อย่าลืมพักกินข้าวด้วยนะครับ" };
    if (/\bbsa\b|bsa(?![a-z])|พื้นที่ผิว/.test(q)) return bsa(p);
    if (!p.keys.length && /สูง/.test(q) && /หนัก/.test(q)) { const b = body(q); if (b.h && b.w) return bsa(p); }
    if (/ราคา|กี่บาท|มูลค่า/.test(q)) return { m: "sorry", t: "ผมไม่มีข้อมูลราคายาครับ ราคาไม่ได้อยู่บนเว็บสาธารณะ พี่อัปโหลดไฟล์ราคาได้ที่หน้าใบเบิกยาเคมี ข้อมูลจะอยู่เฉพาะในเครื่องนั้นครับ", b: btn("เปิดใบเบิกยาเคมี", () => open.req("chemo")) };
    if (/extravas|รั่ว(ซึม)?(ออก)?.{0,4}(นอก|เส้น|หลอด)|ยารั่ว/.test(q)) { const R = books(p, ["รั่วออกนอกเส้นเลือด", ...p.keys], p.keys); return { m: "warn", na: 1, t: `ในระบบยังไม่มีขั้นตอนจัดการยารั่วออกนอกหลอดเลือด (extravasation) สำหรับเจ้าหน้าที่ครับ ผมไม่เดาให้ ถ้ากำลังเกิดเหตุ ให้แจ้งแพทย์และทำตามแนวทางของโรงพยาบาลทันที${R.length ? "<br>มีเฉพาะคำแนะนำในคู่มือผู้ป่วยครับ" : ""}`, c: R.map(cBook), b: "" }; }
    if (p.lot) return lotAns(p);
    if (/(ส่ง|สรุป|รับ)เวร|สรุปงาน(วันนี้|เมื่อวาน)|สรุปเมื่อวาน/.test(q) && !/sop|คู่มือ/.test(q)) return handover(q);
    if (/คำถาม.*(ตอบไม่ได้|ค้าง|จด)|(ตอบ|หา)ไม่ได้.*(อะไร|เรื่อง|คำถาม)/.test(q) && !p.keys.length) return askedList();
    const rd = readings(p); if (rd) return logTemp(rd, q);
    if (PREP.test(q) && !/อะไร|กี่|เมื่อ|ล่าสุด|ยังไง|อย่างไร|เดือน|bud|lot|เตรียมตัว/.test(q)) { const r = prep(p); if (r) return r; }
    if (!p.keys.length && /เตือน|แจ้งเตือน|สรุปวันนี้|งานวันนี้|ค้างอะไร|มีอะไรค้าง|เรื่องค้าง|วันนี้มีอะไร|วันนี้ต้องทำ/.test(q)) return digest();
    if (/ผลิต/.test(q) && !p.lot && (GRAPH.test(q) || /เดือน/.test(q) || MON.some(m => m.test(q))) && !["req", "bud", "form", "dil"].some(k => it.has(k)) && !/เคมี|chemo|น้ำเกลือ|ต้นทุน|วิธี|ขั้นตอน|sop|คู่มือ|อุณหภูมิ/.test(q)) return prodStat(p);
    if (!p.keys.length && /(กี่|จำนวน|เท่าไ|ยอด|สถิติ|กราฟ|แนวโน้ม).*(เคมี|chemo)|(เคมี|chemo).*(กี่|จำนวน|เท่าไ|ยอด|สถิติ|กราฟ|แนวโน้ม|ต่อเดือน|รายเดือน|เดือนละ)/.test(q) && !it.has("req") && !/ชั้น|ชั่วโมง|วัน(?!นี้)|นาที|องศา|สี/.test(q)) return chemoCount();
    if (/อุณหภูมิ|ตู้เย็น|องศา/.test(q) && !p.keys.length && !it.has("bud") && !/ห้องสะอาด|clean|buffer|ante|ความชื้น|sop|คู่มือ|เก็บยา(ได้|กี่|อะไร)/.test(q) && (/ตู้เย็น|ห้องยา|วันนี้|เมื่อวาน|เดือน|ลง|บันทึก|ครบ|นอกช่วง|ล่าสุด|เช็[กค]/.test(q) || short)) return /^(เปิด|ไป|ขอ)/.test(q) ? page(p) : temps(p);
    if (/\bauc\b|calvert|crcl/.test(q)) return { m: "hi", t: "ขนาดยาเคมีบำบัด AUC และ CrCl คำนวณในแอป ARH Chemo Dose ครับ ในแชทผมคำนวณให้เฉพาะ BSA", c: [cLinks(link(/chemo dose/i))] };
    const nav = /^(ช่วย)?(เปิด|ไปที่|ไปหน้า|พาไป|ขอลิ|หาลิ|ลิงก์|ลิ้งค์|ลิงค์|link)/.test(q);
    if (nav && it.has("req") && !p.keys.length && /น้ำเกลือ|เคมี|จ่ายกลาง/.test(q)) return slips(p);
    if (nav) { const L = linkHits(p); if (L.length || page(p)) return { m: "hi", t: "ได้เลยครับพี่", c: L.length ? [cLinks(L)] : [], b: (page(p) || {}).b || "" }; }
    if (/^ค้นคู่มือ/.test(q)) { const R = books(p, p.keys.length ? p.keys : p.tok.filter(t => t !== "คู่มือ")); if (R.length) return found(R); }
    if (p.keys.length) { const r = drug(p); if (!p.keys.length || r.c || r.b) return r; }
    const sal = q.match(/d\s?(\d+(?:\.\d+)?)\s*[-\/ ]?\s*(nss|ns|n|w)?\s*(?:\/\s*([2-5]))?/);
    if ((sal && (it.has("dil") || /น้ำเกลือ|คำนวณ|\d\s*(ml|cc|ซีซี|มล)/.test(q))) || /น้ำเกลือ|dextrose|osmolar/.test(q) && !it.has("req")) return saline(q, sal);
    if (it.has("lot") || (/หมดอายุ/.test(q) && !/เก็บ|กำหนด|อย่างไร|ยังไง/.test(q) && !FC.some(x => x[0].test(q)))) return lotAns(p);
    if (it.has("req")) return slips(p);
    // groups of formulas, or a formula found by its ingredient
    const F = FC.find(x => x[0].test(q)); if (F && (it.has("bud") || it.has("form") || short)) { const L = b.d.FORM.filter(f => f[1] === F[1]); return { m: "hi", t: `${esc(F[1])}มี ${L.length} สูตรครับ`, c: [card({ k: "สูตรตำรับ", h: F[1], html: list(L.map(f => `${esc(f[2])}<em>BUD ${esc(f[4])} · ${esc(f[5])}</em>`)), src: "คู่มือสูตรตำรับยาเตรียม 2569", b: L.map(f => btn(esc(f[2].replace(/\s*\(.*$/, "")), () => open.form(f[0]))).join("") })] }; }
    const S = [...new Set(b.peds.map(g => g.sec))].find(s => s.split(/[\s/]+/).filter(w => isTh(w) && w.length > 2).map(w => w.replace(/^ยา/, "").replace(/^(แก้|ลด|โรค|กัน)(?=.{3})/, "")).some(w => q.includes(w) && (/เด็ก/.test(q) || new RegExp("^ยา(แก้|ลด|กัน|รักษา)?(โรค)?" + w).test(q))));
    if (S) { const L = b.peds.filter(g => g.sec === S); return { m: "hi", t: `กลุ่ม ${esc(S)} ในตารางขนาดยาเด็กมี ${L.length} รายการครับ เลือกได้เลย`, c: [`<div class="pmc"><div class="bt">${L.map(g => btn(esc(g.name), () => say(`ขนาดยาเด็ก ${g.rows[0].n.replace(/\s*\/$/, "")}`), 1)).join("")}</div></div>`] }; }
    // herbal and antivenom items have Thai names in the hospital list
    const hb = (FM || []).filter(r => isTh(r[2][0]) && p.un.some(u => isTh(u) && u.length > 5 && (r[2].includes(u) || u.includes(r[2].replace(/^ยา/, "").split(" ")[0]))));
    if (hb.length) return { m: "hi", t: "เจอในบัญชียาครับ", c: [cFm(hb, hb[0][2].split(" ")[0])] };
    const L = linkHits(p), R = books(p), lat = p.un.filter(u => !isTh(u)), sug = (lat.length ? lat : p.un).flatMap(u => near(u).map(k => [u, k])), pg = page(p);
    if (sug.length && (!R.length || !isTh(sug[0][0]) || sndTh(sug[0][0]) === sndEn(sug[0][1]))) {
      const ks = [...new Set(sug.map(x => x[1]))].slice(0, 4), rest = Object.keys(NAME).filter(k => it.has(k)).map(k => NAME[k])[0] || "";
      return { m: "think", opts: ks.map(k => rest ? `${nice(k)} ${rest}` : nice(k)), t: `พี่หมายถึงยาตัวนี้ใช่ไหมครับ ชื่อยาคล้ายกันเยอะ ผมขอให้พี่เลือกเองนะครับ`, b: ks.map(k => btn(esc(nice(k)), () => say(rest ? `${nice(k)} ${rest}` : nice(k)), 1)).join("") + (R.length ? ask("ค้นคู่มือ " + sug[0][0]) : "") };
    }
    const nm = lat.find(u => u.length > 4);
    if (L.length && (!R.length || L[0].hit >= 1)) return { m: "hi", t: "เจอลิงก์ที่ตรงกันครับ", c: [cLinks(L), ...R.slice(0, 1).map(cBook)], b: pg ? pg.b : "" };
    if (R.length) return found(R, pg);
    if (pg) return pg;
    return none(nm || "", { b: (nm ? mono(nm) : "") + btn("เปิด SOP / คู่มือ", () => go("sop")) + ask("ทำอะไรได้บ้าง") });
  }
  const found = (R, pg) => ({ m: "hi", t: FOUND, c: R.map(cBook), b: pg ? pg.b : "" });
  const page = p => { const L = PAGES.filter(x => x[0].test(p.q)).slice(0, 3); return L.length ? { m: "hi", t: "ไปหน้านี้ได้เลยครับ", b: L.map(x => btn("เปิดหน้า " + x[2], () => go(x[1]))).join("") } : null; };
  function linkHits(p) {
    const any = p.tok.filter(t => t.length > 2), T = any.filter(t => !/^(ลิงก์|ลิงค์|ลิ้งค์|link|บันทึก|โปรแกรม|เอกสาร|แบบฟอร์ม|เตรียม|ผลิต|ระบบ|รพ|โรงพยาบาล|เคมี|บำบัด|ปฏิบัติ|แนวทาง)$/.test(t));
    if (!T.length) return [];
    const L = kb().d.LINKS.map(l => { const x = low(l[0]), n = T.filter(t => x.includes(t)).length; return Object.assign([l[0], l[1]], { hit: n && (n / T.length + any.filter(t => x.includes(t)).length / 50) }); }).filter(l => l.hit > 0).sort((a, b) => b.hit - a.hit);
    return L.filter(l => l.hit >= Math.max(.5, L[0].hit)).slice(0, 5); // best matches only
  }
  function saline(q, m) {
    const N = { "": null, 2: "0.45", 3: "0.3", 4: "0.225", 5: "0.18" }, v = q.match(/(\d{2,4})\s*(ml|cc|ซีซี|มล)/), D = m && +m[1] <= 50 ? m[1] : "", n = !m ? null : m[2] === "w" ? "0" : m[3] ? N[m[3]] : /^(nss|ns)$/.test(m[2] || "") ? "0.9" : null;
    const name = D ? `D${D}${n === "0" ? "W" : n ? "NSS" + (m[3] ? "/" + m[3] : "") : ""}` : "";
    return { m: "hi", cx: { k: "saline", D, n: n === "0" ? "w" : n === "0.9" ? "nss" : n ? "nss/" + m[3] : "", v: v ? v[1] : "", name: [name, v && v[1] + " mL"].filter(Boolean).join(" ") }, t: name || v ? `ผมเปิดเครื่องคำนวณน้ำเกลือแล้วใส่ค่า ${[name, v && v[1] + " mL"].filter(Boolean).join(" ")} ให้ได้ครับ พี่ตรวจค่าอื่นและ Osmolarity ที่หน้านั้นก่อนใช้นะครับ` : "เรื่องผสมน้ำเกลือ ใช้เครื่องคำนวณในระบบได้เลยครับ", b: btn("เปิดเครื่องคำนวณน้ำเกลือ", () => { go("saline"); if (D) type("sd", D); if (n != null) type("sn", n); if (v) type("sv", v[1]); }) + ask("ใบเบิกน้ำเกลือล่าสุด") };
  }

  /* ---------- ตัวละคร ---------- */
  const boy = m => `<svg class="pm" data-m="${m}" viewBox="0 0 120 120" aria-hidden="true">
<path d="M20 121c0-20 15-32 40-32s40 12 40 32z" fill="#fff"/><path d="M46 90h28l-14 19z" fill="#7e22ce"/><path d="M46 89 36 95l15 22 9-9zM74 89l10 6-15 22-9-9z" fill="#efe6f7"/><rect x="72" y="106" width="15" height="9" rx="2.500" fill="#db2777"/><path d="M76 110.500h7" stroke="#fff" stroke-width="2" stroke-linecap="round"/>
<path d="M51 76h18v13q-9 8-18 0z" fill="#efb98f"/><circle cx="27.500" cy="55" r="7" fill="#f5c49c"/><circle cx="92.500" cy="55" r="7" fill="#f5c49c"/>
<path d="M29 46c0-18 13-29 31-29s31 11 31 29v9c0 17-13 28-31 28S29 72 29 55z" fill="#fbd3ae"/>
<path d="M26 53C19 25 36 8 60 8c26 0 41 17 34 45-4-3-6-8-7-13-9 1-17-2-23-7-7 6-17 9-28 8-1 5-5 10-10 12z" fill="#2d1f38"/><path d="M56 10c-3-5 0-9 6-9-3 2-3 5 0 8z" fill="#2d1f38"/><path d="M44 17c5-3 12-4 18-3" stroke="#6b4b80" stroke-width="3" stroke-linecap="round" fill="none"/>
<g class="ey"><g class="v hi warn sorry"><ellipse cx="47" cy="56" rx="4.800" ry="6" fill="#2d1f38"/><ellipse cx="73" cy="56" rx="4.800" ry="6" fill="#2d1f38"/><circle cx="48.800" cy="53.500" r="1.800" fill="#fff"/><circle cx="74.800" cy="53.500" r="1.800" fill="#fff"/></g><g class="v think"><ellipse cx="49" cy="53" rx="4.800" ry="6" fill="#2d1f38"/><ellipse cx="75" cy="53" rx="4.800" ry="6" fill="#2d1f38"/><circle cx="51" cy="50.500" r="1.800" fill="#fff"/><circle cx="77" cy="50.500" r="1.800" fill="#fff"/></g></g>
<g fill="none" stroke="#2d1f38" stroke-width="2.600" stroke-linecap="round"><path class="v hi think" d="M42 46q5-3 10-1M68 45q5-2 10 1"/><path class="v warn" d="M42 43q5-3 10 0M68 43q5-3 10 0"/><path class="v sorry" d="M42 47q5-1 9-4M69 43q4 3 9 4"/></g>
<ellipse cx="38.500" cy="66" rx="5" ry="3.200" fill="#f59ba7" opacity=".6"/><ellipse cx="81.500" cy="66" rx="5" ry="3.200" fill="#f59ba7" opacity=".6"/>
<g class="v hi"><path d="M50 66q10 3 20 0-1 11-10 11t-10-11z" fill="#8f2545"/><path d="M54 74q6-4 12 0-3 3-6 3t-6-3z" fill="#f58ba0"/></g><ellipse class="v warn" cx="60" cy="71" rx="4" ry="4.800" fill="#8f2545"/><path class="v think" d="M55 71q5-2 9 0" stroke="#8f2545" stroke-width="2.600" stroke-linecap="round" fill="none"/><path class="v sorry" d="M53 73q7-5 14 0" stroke="#8f2545" stroke-width="2.600" stroke-linecap="round" fill="none"/>
<g class="wv v hi"><path d="M97 121c4-10 6-17 7-24" stroke="#efe6f7" stroke-width="15" stroke-linecap="round"/><circle cx="105" cy="85" r="8.500" fill="#fbd3ae"/><path d="M99 82l-3-7M103 77l-1-8M108 77l2-8M112 81l5-6" stroke="#fbd3ae" stroke-width="4.600" stroke-linecap="round"/></g></svg>`;

  /* ---------- หน้าจอแชท ---------- */
  const css = doc.createElement("style");
  css.textContent = `.pm{display:block;width:100%;height:100%;overflow:visible}.pm .v{display:none}.pm[data-m=hi] .hi,.pm[data-m=think] .think,.pm[data-m=warn] .warn,.pm[data-m=sorry] .sorry{display:inline}.pm .ey{transform-origin:60px 56px}.pm .wv{transform-origin:98px 118px}
#pmb{position:fixed;right:max(20px,env(safe-area-inset-right));bottom:20px;z-index:19;width:84px;height:84px;padding:0;border:0;background:none;cursor:pointer;font:inherit}#pmb .f{position:absolute;inset:0;border-radius:50%;background:linear-gradient(150deg,#8b3fd0,#633974 70%);box-shadow:0 0 0 4px var(--card),0 10px 26px rgba(40,15,55,.35)}#pmb .h{position:absolute;inset:-10px 2px 0;border-radius:0 0 40px 40px;overflow:hidden}#pmb .n{position:absolute;left:50%;bottom:-9px;transform:translateX(-50%);background:var(--card);color:var(--brand2);font-size:15px;font-weight:700;line-height:1.3;white-space:nowrap;border-radius:99px;padding:2px 10px;box-shadow:0 2px 8px rgba(40,15,55,.25)}
#pmb .bd{position:absolute;right:-4px;top:-2px;min-width:28px;height:28px;border-radius:99px;background:#db2777;color:#fff;font-size:16px;font-weight:700;line-height:28px;text-align:center;padding:0 7px;box-shadow:0 0 0 3px var(--card)}#pmb .bd[hidden],#pmb[hidden],#pms[hidden]{display:none}#pmb:focus-visible{outline:3px solid var(--acc);outline-offset:6px;border-radius:50%}
#pms{position:fixed;right:max(20px,env(safe-area-inset-right));bottom:126px;z-index:19;width:min(320px,calc(100vw - 40px));background:var(--card);border:1px solid var(--line);border-radius:20px 20px 6px 20px;box-shadow:0 14px 36px rgba(40,15,55,.28);padding:12px 14px}#pms p{margin:0 34px 8px 0;line-height:1.4}#pms .cl{position:absolute;right:4px;top:4px}
.pmcl{width:44px;height:44px;border:0;border-radius:50%;background:none;color:inherit;font:inherit;font-size:26px;line-height:1;cursor:pointer}
#pmp{position:fixed;right:max(20px,env(safe-area-inset-right));bottom:20px;z-index:21;width:min(440px,calc(100vw - 40px));height:min(700px,calc(100dvh - 40px));display:flex;flex-direction:column;background:var(--bg);color:var(--ink);border-radius:26px;overflow:hidden;box-shadow:0 0 0 1px var(--line),0 24px 60px rgba(40,15,55,.4)}#pmp[hidden]{display:none}
#pmp header{display:flex;align-items:center;gap:12px;background:linear-gradient(120deg,#633974,#7e2fb8);color:#fff;padding:10px 8px 0 14px;flex:none}#pmp header .av{width:66px;height:66px;flex:none;overflow:hidden}#pmp header h3{margin:0;font-size:23px;line-height:1.2;color:#fff}#pmp header p{margin:0;font-size:16px;opacity:.9;line-height:1.3}#pmp header>div:nth-child(2){flex:1}#pmp header .nw{border:1px solid rgba(255,255,255,.45);background:none;color:#fff;font:inherit;font-size:16px;border-radius:99px;min-height:44px;padding:4px 14px;cursor:pointer;white-space:nowrap}#pmp header button:focus-visible{outline-color:#fff}
#pml{flex:1;overflow-y:auto;overscroll-behavior:contain;padding:16px 14px 8px;display:flex;flex-direction:column;gap:10px}#pml>*{flex:none}
.pmm{max-width:92%;border-radius:20px;padding:10px 14px;line-height:1.5;overflow-wrap:anywhere}.pmm.me{align-self:flex-end;background:var(--brand);color:#fff;border-bottom-right-radius:6px;max-width:84%}.pmm.bot{align-self:flex-start;background:var(--card);border-bottom-left-radius:6px}.pmm.dots i{display:inline-block;width:8px;height:8px;margin:0 2px;border-radius:50%;background:var(--brand2)}
.pmc{background:var(--card);border:1px solid var(--line);border-radius:18px;padding:12px 14px;align-self:stretch;overflow-wrap:anywhere}.pmc small{color:var(--brand2);font-size:16px;font-weight:600;line-height:1.35;display:block}.pmc h4{margin:0;font-size:21px;line-height:1.3}.pmc h5{margin:10px 0 2px;font-size:18px}.pmc p{margin:6px 0 0}.pmc .sb{margin:0;color:var(--mute);font-size:17px}.pmc .src{color:var(--mute);font-size:16px;line-height:1.35}.pmc .sn{background:var(--soft);border-radius:12px;padding:8px 12px}.pmc mark{background:light-dark(#fbcfe8,#7a1f52);color:inherit;border-radius:4px;padding:0 2px}
.pmc .rw{display:grid;grid-template-columns:104px minmax(0,1fr);gap:10px;padding:7px 0;border-bottom:1px solid var(--line)}.pmc .rw>b{color:var(--mute);font-weight:600;font-size:16px;line-height:1.35;padding-top:2px}.pmc .rw strong{font-size:20px}.pmc a:not(.pmx){color:var(--brand2);font-weight:600}.pmc strong.bad{color:light-dark(#b91c1c,#fca5a5)}
.pmc ul{margin:6px 0 0;padding:0;list-style:none}.pmc li{padding:7px 0;border-bottom:1px solid var(--line)}.pmc li:last-child{border:0}.pmc em{display:block;font-style:normal;color:var(--mute);font-size:16px;line-height:1.35}.pmc .lk li{display:flex;gap:10px;align-items:center;justify-content:space-between}.pmc .lk .pmx{flex:none}
.pmc table{width:100%;border-collapse:collapse;margin-top:6px;font-size:17px}.pmc th{color:var(--mute);font-size:16px;font-weight:600;text-align:start}.pmc :is(th,td){padding:6px 8px 6px 0;border-bottom:1px solid var(--line);vertical-align:top;width:58%}.pmc :is(th,td):first-child{width:42%}.pmc details summary{cursor:pointer;color:var(--brand2);font-weight:600;min-height:40px;display:flex;align-items:center}.pmc details p{white-space:pre-line;margin:0;background:var(--warn);border-radius:12px;padding:8px 12px}
.pmk{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:8px;margin:10px 0}.pmk div{background:var(--soft);border-radius:14px;padding:8px 10px}.pmk b{display:block;font-size:25px;line-height:1.2;color:var(--brand2);font-variant-numeric:tabular-nums}.pmk span{display:block;font-size:15px;line-height:1.3}
.pmc .bars{height:200px;min-height:0;gap:8px;margin-top:10px}.pmc .bars b{font-size:17px}.pmc .bars.y{gap:3px}.pmc .bars.y b{font-size:14px}.pmc .bars.y span{font-size:12px}.pmc .hb{margin-top:12px}.pmc .hb li{padding:0;border:0}.pmc .pml{display:grid;gap:14px;margin-top:10px}.pmc details ul{margin:0}
.pmt{display:block;width:100%;height:auto;margin-top:6px}.pmt text{font-size:13px;fill:var(--mute)}.pmt .ok{fill:light-dark(#d9f2e4,#17382a)}.pmt .ax{stroke:light-dark(#5aa27c,#4c9a72);stroke-dasharray:4 4;fill:none}.pmt .ln{fill:none;stroke:var(--brand2);stroke-width:1.800}.pmt circle{fill:var(--brand2)}.pmt .no{fill:light-dark(#dc2626,#f87171)}
.pmc.al{border-inline-start:5px solid var(--brand2)}.pmc.al.bad{border-inline-start-color:light-dark(#dc2626,#f87171)}.pmc.al>p:first-child{margin:0;font-weight:600}
.pmc .st{margin:10px 0 0;padding:0;list-style:none;counter-reset:s}.pmc .st li{counter-increment:s;display:grid;grid-template-columns:34px 1fr;gap:6px 10px;align-items:start;padding:10px 0;border-top:1px solid var(--line);line-height:1.4}.pmc .st li::before{content:counter(s);grid-row:span 2;width:32px;height:32px;border-radius:50%;background:var(--soft);color:var(--brand2);font-weight:700;display:grid;place-items:center}.pmc .st li.dn::before{content:"✓";background:var(--brand);color:#fff}.pmc .st .pmx{justify-self:start}
.pmc textarea{width:100%;font:inherit;font-size:17px;line-height:1.5;padding:10px 12px;border:1px solid var(--line);border-radius:12px;background:var(--card,Canvas);color:inherit;resize:vertical;max-height:46vh}.pmc.bf label{display:block;margin-top:8px;font-size:17px;font-weight:600}.pmc.bf input{display:block;width:100%;min-height:48px;margin-top:4px;padding:6px 12px;font:inherit;font-size:20px;color:inherit;background:var(--card,Canvas);border:1px solid var(--line);border-radius:12px}.pmc .wn{margin:10px 0 0;padding:8px 12px;border-radius:12px;font-weight:600;line-height:1.4;background:light-dark(#fff4e0,#3a2a10);color:light-dark(#7a3d00,#ffd9a0)}.pmm .cx{display:block;margin-bottom:6px;padding-bottom:6px;border-bottom:1px solid var(--line);font-size:16px;line-height:1.4;color:var(--mute)}.pmc .aq li{display:flex;gap:10px;align-items:center;justify-content:space-between}.pmc .aq span{min-width:0;overflow-wrap:anywhere}.pmc .aq .pmx{flex:none}
.pmn{display:flex;flex-wrap:wrap;align-items:center;gap:6px 12px;padding:2px 4px;color:var(--mute);font-size:16px;line-height:1.4}.pmn p{margin:0;flex:1 1 200px}
.pmc .bt,.pmq{display:flex;flex-wrap:wrap;gap:8px;margin-top:10px}.pmq{margin:0}.pmx{display:inline-flex;align-items:center;font:inherit;font-size:17px;font-weight:600;line-height:1.3;min-height:44px;padding:6px 14px;border-radius:14px;border:1px solid var(--brand);background:var(--brand);color:#fff;cursor:pointer;text-decoration:none;text-align:start}.pmx.q,.pmc .bt .pmx~.pmx{background:var(--card);color:var(--brand2);border-color:var(--brand2)}
#pmf{flex:none;display:flex;gap:8px;padding:10px 12px 6px;background:var(--card);border-top:1px solid var(--line)}#pmf input{flex:1;min-height:50px;font:inherit;font-size:18px;border-radius:16px;padding:6px 14px}#pmf button{flex:none;width:60px;border:0;border-radius:16px;background:var(--brand);color:#fff;cursor:pointer;display:grid;place-items:center}#pmf svg{width:24px;height:24px}#pmn{flex:none;background:var(--card);color:var(--mute);font-size:15px;line-height:1.35;margin:0;padding:0 14px 10px;text-align:center}
@media(max-width:760px){#pmb{width:66px;height:66px;right:14px;bottom:calc(92px + env(safe-area-inset-bottom,0px))}#pmb .n{font-size:14px;bottom:-10px;padding:1px 8px}#pms{right:14px;bottom:calc(178px + env(safe-area-inset-bottom,0px))}body.kb :is(#pmb,#pms){display:none}#pmb.tk:not(:focus-visible){opacity:0;pointer-events:none}[data-motion=on] #pmb{transition:opacity .2s}body{padding-bottom:calc(128px + env(safe-area-inset-bottom,0px))}
 #pmp{inset:0;width:auto;height:var(--pmh,100dvh);top:var(--pmt,0);bottom:auto;border-radius:0;box-shadow:none}#pmp header{padding-top:calc(8px + env(safe-area-inset-top,0px))}#pmn{padding-bottom:calc(8px + env(safe-area-inset-bottom,0px))}body.kb #pmn{display:none}}
@media print{#pmb,#pms,#pmp{display:none!important}}
[data-motion=on] .pm .ey{animation:pmbl 4.600s infinite}[data-motion=on] #pmp header .wv{animation:pmwv .5s 4 alternate ease-in-out}[data-motion=on] #pmp:not([hidden]){animation:pmup .32s var(--ez)}[data-motion=on] #pms:not([hidden]){animation:pmup .4s var(--ez)}[data-motion=on] #pmb .h{transition:transform .25s var(--ez)}[data-motion=on] #pmb:hover .h{transform:translateY(-4px)}[data-motion=on] .dots i{animation:pmdt 1s infinite alternate}[data-motion=on] .dots i:nth-child(2){animation-delay:.2s}[data-motion=on] .dots i:nth-child(3){animation-delay:.4s}
@keyframes pmbl{0%,95%,100%{transform:none}97.500%{transform:scaleY(.08)}}@keyframes pmwv{to{transform:rotate(16deg)}}@keyframes pmup{from{opacity:0;transform:translateY(18px)}}@keyframes pmdt{from{opacity:.25}}`;
  doc.head.appendChild(css);
  const root = doc.createElement("div");
  root.innerHTML = `<div id="pms" role="status" hidden></div><button type="button" id="pmb" aria-haspopup="dialog" aria-label="คุยกับน้องพร้อม"><span class="f"></span><span class="h">${boy("hi").replace(/<g class="wv[\s\S]*?<\/g>/, "")}</span><span class="n">น้องพร้อม</span><span class="bd" hidden></span></button>
<div id="pmp" role="dialog" aria-label="น้องพร้อม ผู้ช่วยค้นข้อมูล" hidden><header><div class="av">${boy("hi")}</div><div><h3>น้องพร้อม</h3><p>ผู้ช่วยงานผลิตยา</p></div><button type="button" class="nw">เริ่มใหม่</button><button type="button" class="pmcl" aria-label="ปิดแชท">×</button></header>
<div id="pml" role="log" aria-live="polite" tabindex="0" aria-label="บทสนทนา"></div>
<form id="pmf"><input id="pmi" type="text" maxlength="200" autocomplete="off" enterkeyhint="send" placeholder="พิมพ์ชื่อยา หรือเรื่องที่อยากค้น" aria-label="พิมพ์คำถามถึงน้องพร้อม"><button aria-label="ส่ง"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.400" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 20V5M5 11l7-7 7 7"/></svg></button></form><p id="pmn">ค้นจากข้อมูลในระบบนี้ ตรวจซ้ำกับคำสั่งแพทย์และเอกสารอ้างอิงก่อนใช้</p></div>`;
  doc.body.append(...root.children);
  const B = $("pmb"), P = $("pmp"), S = $("pms"), LG = $("pml"), IN = $("pmi"), av = P.querySelector(".pm"), bd = B.querySelector(".bd");
  const phone = matchMedia("(max-width:760px)"), mood = m => { av.dataset.m = m; };
  let run = 0, who = null;
  const put = h => { if (h.startsWith(`<div class="pmm bot">`)) h = polite(h); LG.insertAdjacentHTML("beforeend", h); return LG.lastElementChild; };
  const end = () => LG.scrollTo({ top: LG.scrollHeight, behavior: doc.documentElement.dataset.motion === "on" ? "smooth" : "auto" });
  function hello() {
    LG.innerHTML = ""; acts.clear(); cx = null; mood("hi");
    const n = alerts().filter(a => a.hot).length;
    put(`<div class="pmm bot">สวัสดีครับพี่ ผมชื่อพร้อม ให้ผมค้นสูตรตำรับ การเจือจางยา บัญชียา SOP หรือลิงก์งานได้เลยครับ${n ? `<br>ตอนนี้มีเรื่องต้องดู <strong>${n} เรื่อง</strong>ครับ` : ""}</div>`);
    put(`<div class="pmq">${[...HELP, "เคมีบำบัดต่อเดือน", ...(locked() ? [] : ["เดือนนี้ผลิตอะไรไปบ้าง", "Lot ไหนใกล้หมดอายุ", "กราฟอุณหภูมิเดือนนี้", "สรุปส่งเวร"])].map(ask).join("")}</div>`);
  }
  async function say(q) {
    q = q.trim(); if (!q) return;
    const me = ++run, u = put(`<div class="pmm me"></div>`); u.textContent = scrub(q)[0]; mood("think");
    const d = put(`<div class="pmm bot dots" aria-label="กำลังค้น"><i></i><i></i><i></i></div>`); LG.scrollTop = LG.scrollHeight;
    const t0 = Date.now(); let r;
    try { r = await answer(q); } catch (e) { console.error(e); r = { m: "sorry", t: "ผมค้นเรื่องนี้ไม่สำเร็จครับ พี่ลองพิมพ์ใหม่สั้น ๆ หรือค้นจากเมนูได้เลยครับ" }; }
    await new Promise(f => setTimeout(f, Math.max(0, 260 - (Date.now() - t0))));
    if (!d.isConnected) return;
    d.remove(); if (me === run) mood(r.m || "hi");
    put(`<div class="pmm bot">${r.t}</div>`); for (const c of r.c || []) put(c); if (r.b) put(`<div class="pmq">${r.b}</div>`); if (r.na) jot(r.shown, r.hid);
    LG.scrollTo({ top: u.offsetTop - LG.offsetTop - 12, behavior: doc.documentElement.dataset.motion === "on" ? "smooth" : "auto" });
  }
  function toggle(on) {
    P.hidden = !on; B.hidden = on; hush();
    if (on) { if (!LG.children.length) hello(); loadFm(); loadIdx(); fit(); if (!matchMedia("(pointer:coarse)").matches) IN.focus(); else P.querySelector(".pmcl").focus({ preventScroll: true }); }
    else B.focus({ preventScroll: true });
  }
  // keep the input above the on-screen keyboard
  const vv = window.visualViewport;
  function fit() { if (P.hidden || !vv) return; P.style.setProperty("--pmh", vv.height + "px"); P.style.setProperty("--pmt", vv.offsetTop + "px"); }
  if (vv) for (const e of ["resize", "scroll"]) vv.addEventListener(e, fit);
  B.onclick = () => toggle(true);
  // On a phone the button leaves while the page scrolls down, so it never sits on a dose, and returns on the way up.
  let y0 = 0; addEventListener("scroll", () => { const y = scrollY; if (Math.abs(y - y0) < 24) return; B.classList.toggle("tk", y > y0 && y > 200 && phone.matches && S.hidden); y0 = y; }, { passive: true });
  P.querySelector(".pmcl").onclick = () => toggle(false); P.querySelector(".nw").onclick = () => { run++; hello(); };
  P.addEventListener("keydown", e => { if (e.key === "Escape") toggle(false); else if (e.key === "Enter" && !e.isComposing && e.target.matches(".bf input")) e.target.closest(".bf").querySelector(".pmx").click(); });
  $("pmf").addEventListener("submit", e => { e.preventDefault(); const q = IN.value; IN.value = ""; say(q); });
  P.addEventListener("click", e => {
    const q = e.target.closest("[data-q]"), a = e.target.closest("[data-act]");
    if (q) say(q.dataset.q);
    else if (a) { const f = acts.get(a.dataset.act); if (f) { f(a); if (phone.matches && !("stay" in a.dataset)) toggle(false); } }
    else if (e.target.closest("[data-login]") && phone.matches) toggle(false);
  });

  /* ---------- แจ้งเตือน ---------- */
  function hush() { S.hidden = true; }
  const seen = () => { try { return JSON.parse(sessionStorage.getItem("arh-pm") || "[]"); } catch { return []; } };
  function bubble(t, b) {
    if (!P.hidden || $("sydlg").open || doc.body.classList.contains("kb")) return false;
    S.innerHTML = `<button type="button" class="pmcl cl" aria-label="ปิดข้อความ">×</button><p>${polite(t)}</p>${b}`; S.hidden = false; S.querySelector(".cl").onclick = hush; B.classList.remove("tk"); clearTimeout(bubble.t); bubble.t = setTimeout(function f() { S.matches(":hover,:focus-within") ? bubble.t = setTimeout(f, 4000) : hush(); }, 15000); return true; // the badge stays
  }
  function check() {
    const on = !locked(); if (who !== null && who !== on) { run++; cx = null; if (P.hidden) LG.innerHTML = ""; else hello(); hush(); } who = on; // records seen after signing in never stay on screen after signing out
    const H = alerts().filter(a => a.hot), id = H.map(a => a.id);
    bd.hidden = !H.length; bd.textContent = H.length; B.setAttribute("aria-label", "คุยกับน้องพร้อม" + (H.length ? ` มีเรื่องเตือน ${H.length} เรื่อง` : ""));
    const old = seen(), fresh = H.filter(a => !old.includes(a.id));
    if (fresh.length && bubble(`พี่ครับ ${esc(fresh[0].t)}${H.length > 1 ? ` และมีอีก ${H.length - 1} เรื่องครับ` : ""}`, `<button type="button" class="pmx">ดูเรื่องที่ต้องเตือน</button>`)) {
      S.querySelector(".pmx").onclick = () => { toggle(true); say("วันนี้มีอะไรต้องเตือน"); };
      try { sessionStorage.setItem("arh-pm", JSON.stringify([...new Set([...old, ...id])].slice(-60))); } catch {}
    } else if (!H.length && !(ST.pm || {}).hi && bubble("สวัสดีครับพี่ ผมน้องพร้อม ถามหายา สูตรตำรับ หรือ SOP กับผมได้เลยครับ", "")) { ST.pm = { hi: 1 }; A.save(); }
  }
  setTimeout(check, 3500); setInterval(() => { if (!doc.hidden) check(); }, 20000);
  doc.addEventListener("visibilitychange", () => { if (!doc.hidden) check(); });
  const sb = $("syb"); if (sb) new MutationObserver(() => { clearTimeout(check.t); check.t = setTimeout(check, 1200); }).observe(sb, { childList: true, attributes: true, attributeFilter: ["class"] });

  window.ARHP = { answer, parse, near, alerts, say, toggle };
})();
