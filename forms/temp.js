/* แบบบันทึกอุณหภูมิประจำเดือน แยกตู้เย็น / ห้องยา */
(function(){
const CSS=`.tpbar{display:flex;flex-wrap:wrap;gap:10px 16px;align-items:flex-end;margin-bottom:10px}.tpbar label{display:flex;flex-direction:column;font-size:14px;gap:2px}.tpbar input{min-height:44px}.tpbar input.sm{width:84px}
.tpt{border-collapse:collapse;font-size:14px}.tpt th,.tpt td{border:1px solid var(--line);padding:0;text-align:center}.tpt th{color:var(--mute);font-weight:600;padding:3px 4px;background:var(--card)}.tpt td:first-child,.tpt th:first-child{position:sticky;left:0;background:var(--card);z-index:1;padding:0 6px;white-space:nowrap}
.tpt input{width:58px;min-height:38px;border:0;background:transparent;text-align:center;font:inherit;color:var(--ink);border-radius:0}.tpt input.bad{background:light-dark(#fde2e2,#4a1219);color:light-dark(#b91c1c,#fecaca);font-weight:700}.tpt input.nm{width:84px;font-size:13px}
.tpt tr.today td{background:var(--soft)}.tpsum{margin:8px 0;font-weight:700}.tpsum.bad{color:light-dark(#b91c1c,#fca5a5)}.tpm{font-size:14px;color:var(--mute)}.tpa{display:flex;flex-wrap:wrap;gap:8px;margin:10px 0}.tpn{width:100%;min-height:90px;font:inherit;font-size:14px}`;
const TH=["มกราคม","กุมภาพันธ์","มีนาคม","เมษายน","พฤษภาคม","มิถุนายน","กรกฎาคม","สิงหาคม","กันยายน","ตุลาคม","พฤศจิกายน","ธันวาคม"];
const NOTES={fridge:"1. การบันทึก: บันทึกอุณหภูมิทุกวัน วันละ 2 ครั้ง เช้า (ช) เวลา 09.00 น. และ บ่าย (บ) เวลา 15.00 น. โดยระบุค่าเป็นตัวเลขหรือกาเครื่องหมายให้ตรงกับค่าที่อ่านได้\n2. กรณีที่อุณหภูมิไม่อยู่ในช่วง {lo} °C – {hi} °C (พื้นที่แถบสีแดงอ่อน) ให้ตรวจสอบเทอร์โมมิเตอร์และการปิดประตูตู้ แล้วแจ้งเภสัชกรผู้รับผิดชอบตามแนวทางของหน่วยงาน",
 room:"1. การบันทึก: บันทึกอุณหภูมิทุกวัน วันละ 2 ครั้ง เช้า (ช) เวลา 09.00 น. และ บ่าย (บ) เวลา 15.00 น. โดยระบุค่าเป็นตัวเลขหรือกาเครื่องหมายให้ตรงกับค่าที่อ่านได้\n2. กรณีที่อุณหภูมิไม่อยู่ในช่วง {lo} °C – {hi} °C (พื้นที่แถบสีแดงอ่อน) ให้ปฏิบัติดังนี้: ให้ตรวจสอบเทอร์โมมิเตอร์ โดยนำเทอร์โมมิเตอร์อีกอันมาวางใกล้ๆ และรอประมาณ 10 นาทีจึงอ่านค่า หากค่าตรงกัน แสดงว่าอุณหภูมิไม่อยู่ในช่วงปกติ ให้แก้ไขที่เครื่องปรับอากาศ แล้วบันทึกอุณหภูมิใหม่หลังแก้ไขเครื่องปรับอากาศแล้วประมาณ 20 นาที หากค่ายังเกินช่วงที่กำหนด ให้รีบติดต่อช่างเพื่อตรวจสอบเครื่องปรับอากาศทันที"};
window.ARHF=window.ARHF||{};window.ARHF.tp={mount(el,A){
 const {esc}=A,ST=A.ST;
 if(!document.getElementById("tp-css")){const st=document.createElement("style");st.id="tp-css";st.textContent=CSS;document.head.appendChild(st)}
 const T=ST.temp=ST.temp||{};T.v=T.v||{};T.cfg=T.cfg||{};T.who=T.who||{};T.notes=T.notes||{};
 let loc=T.loc||"fridge",ym=A.todayISO().slice(0,7);
 const cfg=k=>Object.assign({},A.TLOC[k],T.cfg[k]||{});
 el.innerHTML=`<div class="panel"><div class="seg" id="tploc"><button type="button" data-l="fridge">ตู้เย็นเก็บยา</button><button type="button" data-l="room">ห้องยา</button></div>
 <div class="tpbar" style="margin-top:10px"><label>เดือน<input type="month" id="tpym"></label><label>หน่วยงาน / ห้อง<input id="tpnm"></label><label>ต่ำสุด (°C)<input class="sm" id="tplo" inputmode="decimal"></label><label>สูงสุด (°C)<input class="sm" id="tphi" inputmode="decimal"></label></div>
 <p class="tpsum" id="tpsum" aria-live="polite"></p>
 <div class="scroll"><table class="tpt"><thead><tr><th>วันที่</th><th>เช้า (ช)<br><small>09.00 น.</small></th><th>บ่าย (บ)<br><small>15.00 น.</small></th><th>ผู้บันทึก</th><th>ผู้ตรวจสอบ</th></tr></thead><tbody id="tpb"></tbody></table></div>
 <div class="tpa"><button type="button" class="btn" id="tpp"><svg class="i"><use href="#i-print"/></svg>พิมพ์ A4 (แนวนอน)</button></div>
 <details><summary class="tpm">ข้อปฏิบัติท้ายแบบฟอร์ม (แก้ไขได้)</summary><textarea class="tpn" id="tpnote"></textarea></details>
 <p class="tpm">ค่านอกช่วงขึ้นสีแดง และขึ้นแจ้งเตือนที่ด้านบนของแดชบอร์ดตลอดเดือนนั้น · ช่วงเริ่มต้น ตู้เย็น 2–8 °C, ห้องยา 20–30 °C ตามแบบฟอร์ม แก้ได้ในช่องต่ำสุด/สูงสุด</p><p class="tpm" id="tpmsg" aria-live="polite"></p></div>`;
 const $=s=>el.querySelector(s);
 const key=()=>loc+"|"+ym,vals=()=>T.v[key()]=T.v[key()]||{},who=()=>T.who[key()]=T.who[key()]||{};
 const days=()=>{const [y,m]=ym.split("-").map(Number);return new Date(y,m,0).getDate()};
 const bad=x=>{const c=cfg(loc),n=parseFloat(x);return Number.isFinite(n)&&(n<c.lo||n>c.hi)};
 function sum(){const v=vals(),c=cfg(loc),out=Object.entries(v).filter(([,x])=>bad(x));const s=$("#tpsum");
  s.className="tpsum"+(out.length?" bad":"");s.textContent=out.length?`⚠ นอกช่วง ${c.lo}–${c.hi} °C ${out.length} ครั้ง: `+out.slice(0,6).map(([k,x])=>`วันที่ ${parseInt(k)} ${k.endsWith("a")?"เช้า":"บ่าย"} ${x} °C`).join(", ")+(out.length>6?" …":""):`อยู่ในช่วง ${c.lo}–${c.hi} °C ทุกค่าที่บันทึก (${Object.values(v).filter(x=>String(x).trim()).length} ค่า)`;A.refreshAlerts()}
 function render(){
  for(const b of $("#tploc").children)b.setAttribute("aria-pressed",String(b.dataset.l===loc));
  const c=cfg(loc);$("#tpym").value=ym;$("#tpnm").value=c.n;$("#tplo").value=c.lo;$("#tphi").value=c.hi;$("#tpnote").value=(T.notes[loc]||NOTES[loc]);
  const v=vals(),w=who(),today=A.todayISO();let h="";
  for(let d=1;d<=days();d++){const iso=ym+"-"+String(d).padStart(2,"0");h+=`<tr class="${iso===today?"today":""}"><td>${d}</td>${["a","p"].map(s=>`<td><input data-s="${d}${s}" inputmode="decimal" value="${esc(v[d+s]||"")}" class="${bad(v[d+s])?"bad":""}" aria-label="วันที่ ${d} ${s==="a"?"เช้า":"บ่าย"}"></td>`).join("")}${["r","c"].map(s=>`<td><input class="nm" data-w="${d}${s}" value="${esc(w[d+s]||"")}" aria-label="วันที่ ${d} ${s==="r"?"ผู้บันทึก":"ผู้ตรวจสอบ"}"></td>`).join("")}</tr>`}
  $("#tpb").innerHTML=h;sum()}
 el.addEventListener("input",e=>{const t=e.target;
  if(t.dataset.s){const v=vals();t.value.trim()?v[t.dataset.s]=t.value.trim():delete v[t.dataset.s];t.classList.toggle("bad",bad(t.value));A.save();sum();return}
  if(t.dataset.w){const w=who();t.value.trim()?w[t.dataset.w]=t.value:delete w[t.dataset.w];A.save();return}
  if(t.id==="tpym"&&t.value){ym=t.value;render();return}
  if(t.id==="tpnm"||t.id==="tplo"||t.id==="tphi"){const c=T.cfg[loc]=T.cfg[loc]||{};if(t.id==="tpnm")c.n=t.value;else{const n=parseFloat(t.value);if(Number.isFinite(n))c[t.id==="tplo"?"lo":"hi"]=n}A.save();for(const i of el.querySelectorAll("[data-s]"))i.classList.toggle("bad",bad(i.value));sum();return}
  if(t.id==="tpnote"){T.notes[loc]=t.value;A.save()}});
 $("#tploc").addEventListener("click",e=>{const b=e.target.closest("button");if(!b)return;loc=T.loc=b.dataset.l;A.save();render()});
 $("#tpp").onclick=()=>{const c=cfg(loc),v=vals(),w=who(),n=days(),[y,m]=ym.split("-").map(Number);
  const top=loc==="room"?39:Math.ceil(c.hi)+7,bot=loc==="room"?18:Math.floor(c.lo)-3,rows=[];for(let t=top;t>=bot;t--)rows.push(t);
  const cell=(d,s)=>{const x=parseFloat(v[d+s]);return Number.isFinite(x)?x:null};
  const mark=(d,s,t)=>{const x=cell(d,s);if(x==null)return"";const r=Math.max(bot,Math.min(top,Math.round(x)));if(r!==t)return"";const o=x<c.lo||x>c.hi;return`<b class="${o?"o":""}">${x<bot?"▼":x>top?"▲":"●"}</b>`};
  const hdr=Array.from({length:n},(_,i)=>`<th colspan=2>${i+1}</th>`).join(""),sub=Array.from({length:n},()=>"<th>ช</th><th>บ</th>").join("");
  const body=rows.map(t=>{const inb=t>=c.lo&&t<=c.hi,edgeT=t===Math.floor(c.hi),edgeB=t===Math.ceil(c.lo);return`<tr class="${inb?"bd":""}${edgeT?" et":""}${edgeB?" eb":""}"><th class=tl>${t} °C</th>${Array.from({length:n},(_,i)=>`<td>${mark(i+1,"a",t)}</td><td>${mark(i+1,"p",t)}</td>`).join("")}</tr>`}).join("");
  const valRow=`<tr class=vr><th class=tl>ค่าที่อ่าน</th>${Array.from({length:n},(_,i)=>["a","p"].map(s=>{const x=cell(i+1,s);return`<td class="${x!=null&&(x<c.lo||x>c.hi)?"o":""}">${x==null?"":esc(String(v[(i+1)+s]))}</td>`}).join("")).join("")}</tr>`;
  const nmRow=(lab,k)=>`<tr class=nr><th class=tl>${lab}</th>${Array.from({length:n},(_,i)=>`<td colspan=2>${esc(w[(i+1)+k]||"")}</td>`).join("")}</tr>`;
  const notes=(T.notes[loc]||NOTES[loc]).replace(/\{lo\}/g,c.lo).replace(/\{hi\}/g,c.hi);
  A.printDocTo({name:`บันทึกอุณหภูมิ-${loc==="room"?"ห้องยา":"ตู้เย็น"}-${ym}.html`,html:`<!DOCTYPE html><html lang=th><head><meta charset=utf-8><title>แบบบันทึกอุณหภูมิ ${esc(c.n)} ${TH[m-1]} ${y+543}</title><style>${A.PCSS}
@page{size:A4 landscape;margin:7mm 8mm}body{font-size:12pt;line-height:1.1}h1{font-size:18pt;text-align:center;margin:0}.sub{text-align:center;margin:0 0 4px;font-size:14pt}.sub span{display:inline-block;min-width:40mm;border-bottom:1px dotted #000}
table{width:100%;border-collapse:collapse;table-layout:fixed}th,td{border:.6pt solid #1e293b;padding:0;text-align:center;height:5.6mm;font-size:8.5pt}thead th{background:#eef1f6;font-size:9pt}th.tl{width:15mm;background:#eef1f6;font-size:9pt;text-align:center}
tr.bd td{background:#fdecec}tr.et td,tr.et th{border-top:1.6pt solid #d32f2f!important}tr.eb td,tr.eb th{border-bottom:1.6pt solid #d32f2f!important}b{font-size:8pt;color:#111}b.o,td.o{color:#d32f2f;font-weight:700}tr.vr td{font-size:6.5pt;height:5mm}tr.nr td{height:6mm;font-size:7pt}
.nt{border-left:3pt solid #1e293b;background:#f6f8fb;margin-top:4mm;padding:2mm 4mm;font-size:10pt;white-space:pre-wrap;line-height:1.25}
@media screen{body{background:#888}.sheet{background:#fff;width:297mm;min-height:210mm;margin:10mm auto;padding:7mm 8mm;box-shadow:0 2px 12px #0005}}</style></head><body><div class=sheet>
<h1>แบบบันทึกอุณหภูมิ ประจำเดือน <u>${TH[m-1]}</u></h1><p class=sub>หน่วยงาน / ห้อง: <span>${esc(c.n)}</span> &nbsp; พ.ศ. <span style="min-width:20mm">${y+543}</span> &nbsp; ช่วงที่กำหนด ${c.lo}–${c.hi} °C</p>
<table><colgroup><col style="width:15mm">${"<col>".repeat(n*2)}</colgroup><thead><tr><th class=tl rowspan=2>อุณหภูมิ<br>(°C)</th>${hdr}</tr><tr>${sub}</tr></thead><tbody>${body}${valRow}${nmRow("ผู้บันทึก","r")}${nmRow("ผู้ตรวจสอบ","c")}</tbody></table>
<div class=nt>${esc(notes)}</div></div>${A.PJS}</body></html>`},$("#tpmsg"))};
 render();
}};
})();
