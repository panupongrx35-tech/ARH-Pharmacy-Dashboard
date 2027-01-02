/* แบบบันทึกอุณหภูมิประจำเดือน แยกตู้เย็น / ห้องยา */
(function(){
const CSS=`.tpbar{display:flex;flex-wrap:wrap;gap:10px 16px;align-items:flex-end;margin:12px 0 10px}.tpbar label{display:flex;flex-direction:column;font-size:16px;gap:2px;margin:0}.tpbar input{min-height:44px}.tpbar input.sm{width:92px}
.tpq{margin-bottom:18px}.tpqh{display:flex;flex-wrap:wrap;gap:8px 16px;align-items:end;margin-bottom:12px}.tpqh h3{margin:0;font-size:22px;flex:1 1 200px;align-self:center}.tpqh label{display:flex;flex-direction:column;font-size:16px;gap:2px;margin:0}.tpqh input{min-height:48px;width:190px}
.tpqg{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:14px}.tpqc{background:var(--bg);border-radius:18px;padding:14px 16px}.tpqc>b{display:block;font-size:20px;margin-bottom:8px}.tpqc>b small{font-weight:400;color:var(--mute);font-size:17px}.tpqc>div{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:12px}
.tpqc label{margin:0;font-size:17px;display:grid;gap:4px}.tpqc input{font-size:30px;font-weight:700;text-align:center;min-height:64px;border-width:2px;padding:4px}.tpqc input.ok{border-color:var(--good);color:var(--good)}.tpqc label.due span::after{content:" · ถึงเวลาบันทึก";color:var(--acc);font-weight:700}
.tpq input.bad,.tpt input.bad{background:light-dark(#fde2e2,#4a1219);color:light-dark(#b91c1c,#fecaca);font-weight:700}.tpqc input.bad{border-color:light-dark(#dc2626,#f87171)}
.tpt{border-collapse:collapse;width:100%;table-layout:fixed;margin-bottom:14px;font-size:17px}.tpt th,.tpt td{border:1px solid var(--line);padding:0;text-align:center}.tpt th{font-weight:600;color:var(--mute);height:36px}.tpt tr>:first-child{width:104px;text-align:start;padding:0 8px;background:var(--card);color:var(--ink);font-size:16px;line-height:1.15}.tpt tr>:first-child small{display:block;color:var(--mute);font-weight:400;font-size:15px}
.tpt thead th{font-size:18px;color:var(--ink);background:var(--bg)}.tpt input{width:100%;min-height:46px;padding:0;border:0;background:transparent;text-align:center;font:inherit;font-size:20px;font-weight:700;color:var(--ink);border-radius:0}.tpt input.nm{font-size:16px;font-weight:400;min-height:40px}.tpt .td{background:var(--soft)}.tpt thead .td{background:var(--brand);color:#fff}.tpt .no{background:var(--bg)}.tpt thead small{display:block;font-size:14px;font-weight:400;line-height:1.35;padding-bottom:2px}.tpt .hd{background:repeating-linear-gradient(135deg,var(--bg) 0 6px,var(--line) 6px 7px)}.tpck{display:inline-flex!important;flex-direction:row!important;align-items:center;gap:8px;min-height:44px;font-size:17px;cursor:pointer}.tpck input{width:22px;height:22px;min-height:0}
.tpsum{margin:8px 0;font-weight:700;font-size:19px}.tpsum.bad{color:light-dark(#b91c1c,#fca5a5)}.tpm{font-size:16px;color:var(--mute)}.tpa{display:flex;flex-wrap:wrap;gap:8px;margin:10px 0}.tpn{width:100%;min-height:90px;font:inherit;font-size:16px}
@media(max-width:640px){.tpqg{grid-template-columns:minmax(0,1fr)}.tpqh label{flex:1 1 130px}.tpqh input{width:100%}.tpt tr>:first-child{width:62px;padding:0 4px;font-size:15px}.tpt input{font-size:18px}.tpt input.nm{font-size:14px}.tpt tr>:first-child small{font-size:13px}.tpqc label.due span::after{content:" · ตอนนี้"}}`;
const TH=["มกราคม","กุมภาพันธ์","มีนาคม","เมษายน","พฤษภาคม","มิถุนายน","กรกฎาคม","สิงหาคม","กันยายน","ตุลาคม","พฤศจิกายน","ธันวาคม"];
const NOTES={fridge:"1. การบันทึก: บันทึกอุณหภูมิทุกวันทำการ (ไม่รวมวันเสาร์ วันอาทิตย์ และวันหยุดราชการ) วันละ 2 ครั้ง เช้า (ช) เวลา 09.00 น. และ บ่าย (บ) เวลา 15.00 น. โดยระบุค่าเป็นตัวเลขหรือกาเครื่องหมายให้ตรงกับค่าที่อ่านได้\n2. กรณีที่อุณหภูมิไม่อยู่ในช่วง {lo} °C – {hi} °C (พื้นที่แถบสีแดงอ่อน) ให้ตรวจสอบเทอร์โมมิเตอร์และการปิดประตูตู้ แล้วแจ้งเภสัชกรผู้รับผิดชอบตามแนวทางของหน่วยงาน",
 room:"1. การบันทึก: บันทึกอุณหภูมิทุกวันทำการ (ไม่รวมวันเสาร์ วันอาทิตย์ และวันหยุดราชการ) วันละ 2 ครั้ง เช้า (ช) เวลา 09.00 น. และ บ่าย (บ) เวลา 15.00 น. โดยระบุค่าเป็นตัวเลขหรือกาเครื่องหมายให้ตรงกับค่าที่อ่านได้\n2. กรณีที่อุณหภูมิไม่อยู่ในช่วง {lo} °C – {hi} °C (พื้นที่แถบสีแดงอ่อน) ให้ปฏิบัติดังนี้: ให้ตรวจสอบเทอร์โมมิเตอร์ โดยนำเทอร์โมมิเตอร์อีกอันมาวางใกล้ๆ และรอประมาณ 10 นาทีจึงอ่านค่า หากค่าตรงกัน แสดงว่าอุณหภูมิไม่อยู่ในช่วงปกติ ให้แก้ไขที่เครื่องปรับอากาศ แล้วบันทึกอุณหภูมิใหม่หลังแก้ไขเครื่องปรับอากาศแล้วประมาณ 20 นาที หากค่ายังเกินช่วงที่กำหนด ให้รีบติดต่อช่างเพื่อตรวจสอบเครื่องปรับอากาศทันที"};
window.ARHF=window.ARHF||{};window.ARHF.tp={mount(el,A){
 const {esc}=A,ST=A.ST;
 if(!document.getElementById("tp-css")){const st=document.createElement("style");st.id="tp-css";st.textContent=CSS;document.head.appendChild(st)}
 const T=ST.temp=ST.temp||{};T.v=T.v||{};T.cfg=T.cfg||{};T.who=T.who||{};T.notes=T.notes||{};
 let loc=T.loc||"fridge",ym=A.todayISO().slice(0,7);
 const cfg=k=>Object.assign({},A.TLOC[k],T.cfg[k]||{});
 const SL=[["a","เช้า","09.00 น."],["p","บ่าย","15.00 น."]],LOCS=["fridge","room"];
 el.innerHTML=`<div class="panel tpq" id="tpq"><div class="tpqh"><h3>ลงอุณหภูมิประจำวัน</h3><label>วันที่<input type="date" id="tpqd"></label><label>ผู้บันทึก<input id="tpby" autocomplete="off" placeholder="ชื่อผู้บันทึก"></label></div>
 <p class="tpm" id="tpqo" style="margin:0 0 10px" hidden></p><div class="tpqg">${LOCS.map(k=>`<div class="tpqc"><b></b><div>${SL.map(([s,n,h])=>`<label><span>${n} ${h}</span><input data-q="${k}|${s}" inputmode="decimal" autocomplete="off" placeholder="°C"></label>`).join("")}</div></div>`).join("")}</div>
 <p class="tpm" id="tpqm" aria-live="polite" style="margin:10px 0 0">พิมพ์ค่าแล้วเก็บให้ทันที กด Enter เพื่อไปช่องถัดไป</p></div>
 <div class="panel"><div class="seg" id="tploc"><button type="button" data-l="fridge">ตู้เย็นเก็บยา</button><button type="button" data-l="room">ห้องยา</button></div>
 <div class="tpbar"><label>เดือน<input type="month" id="tpym"></label><label>หน่วยงาน / ห้อง<input id="tpnm"></label><label>ต่ำสุด (°C)<input class="sm" id="tplo" inputmode="decimal"></label><label>สูงสุด (°C)<input class="sm" id="tphi" inputmode="decimal"></label></div>
 <p class="tpsum" id="tpsum" aria-live="polite"></p>
 <p class="tpm" id="tpcnt" style="margin:0"></p><label class="tpck"><input type="checkbox" id="tpall">แสดงวันหยุดในตาราง</label>
 <div id="tpb"></div>
 <div class="tpa"><button type="button" class="btn" id="tpp"><svg class="i"><use href="#i-print"/></svg>พิมพ์ A4 (แนวนอน)</button><button type="button" class="btn ghost" id="tps"><svg class="i"><use href="#i-save"/></svg>บันทึกไฟล์</button></div><p class="tpm" id="tpmsg" aria-live="polite"></p>
 <details><summary class="tpm">ข้อปฏิบัติท้ายแบบฟอร์ม (แก้ไขได้)</summary><textarea class="tpn" id="tpnote"></textarea></details>
 <p class="tpm">ค่านอกช่วงขึ้นสีแดง และขึ้นแจ้งเตือนที่ด้านบนของแดชบอร์ดตลอดเดือนนั้น · ช่วงเริ่มต้น ตู้เย็น 2–8 °C, ห้องยา 20–30 °C ตามแบบฟอร์ม แก้ได้ในช่องต่ำสุด/สูงสุด</p></div>`;
 const $=s=>el.querySelector(s);
 const key=()=>loc+"|"+ym,vals=()=>T.v[key()]=T.v[key()]||{},who=()=>T.who[key()]=T.who[key()]||{};
 const offDay=A.offDay||(()=>""),iso=d=>ym+"-"+String(d).padStart(2,"0"),off=d=>offDay(iso(d)),WD=["อา","จ","อ","พ","พฤ","ศ","ส"];
 // Days off leave the table unless something was written on them or the person asks to see them
 const has=(o,d)=>["a","p","r","c"].some(s=>String(o[d+s]??"").trim()),cols=()=>Array.from({length:days()},(_,i)=>i+1).filter(d=>T.all||!off(d)||has(vals(),d)||has(who(),d));
 function count(){const v=vals(),S=A.tempSlots?A.tempSlots(ym):[],got=S.filter(s=>String(v[s]??"").trim()).length,all=Array.from({length:days()},(_,i)=>i+1),hol=all.filter(d=>off(d)&&!/^วัน(เสาร์|อาทิตย์)$/.test(off(d)));
  $("#tpcnt").textContent=`วันทำการ ${all.filter(d=>!off(d)).length} วัน · ${S.length?`ลงแล้ว ${got} จาก ${S.length} ค่าที่ถึงกำหนด${got<S.length?` (ขาด ${S.length-got})`:""}`:"ยังไม่ถึงวันทำการที่ต้องลง"} · ไม่นับเสาร์ อาทิตย์${hol.length?` และวันหยุดราชการ: ${hol.map(d=>`${d} ${off(d)}`).join(", ")}`:""}${A.HOL&&!A.HOL[ym.slice(0,4)]?` · ยังไม่มีรายการวันหยุดราชการปี ${+ym.slice(0,4)+543} ในระบบ จึงตัดเฉพาะเสาร์ อาทิตย์`:""}`}
 const days=()=>{const [y,m]=ym.split("-").map(Number);return new Date(y,m,0).getDate()};
 const bad=(x,k=loc)=>{const c=cfg(k),n=parseFloat(x);return Number.isFinite(n)&&(n<c.lo||n>c.hi)};
 function sum(){const v=vals(),c=cfg(loc),out=Object.entries(v).filter(([,x])=>bad(x));const s=$("#tpsum");
  s.className="tpsum"+(out.length?" bad":"");s.textContent=out.length?`⚠ นอกช่วง ${c.lo}–${c.hi} °C ${out.length} ครั้ง: `+out.slice(0,6).map(([k,x])=>`วันที่ ${parseInt(k)} ${k.endsWith("a")?"เช้า":"บ่าย"} ${x} °C`).join(", ")+(out.length>6?" …":""):`อยู่ในช่วง ${c.lo}–${c.hi} °C ทุกค่าที่บันทึก (${Object.values(v).filter(x=>String(x).trim()).length} ค่า)`;count();A.refreshAlerts()}
 function render(){
  for(const b of $("#tploc").children)b.setAttribute("aria-pressed",String(b.dataset.l===loc));
  const c=cfg(loc);$("#tpym").value=ym;$("#tpnm").value=c.n;$("#tplo").value=c.lo;$("#tphi").value=c.hi;$("#tpall").checked=!!T.all;$("#tpnote").value=(T.notes[loc]||NOTES[loc]);
  table();quick();sum()}
 // month table: days run across, split into bands that fit the screen
 const per=()=>innerWidth<=640?7:16;let shown=0;
 function table(){const v=vals(),w=who(),today=A.todayISO(),L=cols(),P=shown=per();let h="";
  const row=(from,head,cell)=>{let r=`<tr><th scope="row">${head}</th>`;for(let i=from;i<from+P;i++)r+=i<L.length?cell(L[i]):'<td class="no"></td>';return r+"</tr>"},td=d=>{const c=[iso(d)===today?"td":"",off(d)?"hd":""].filter(Boolean).join(" ");return c?` class="${c}"`:""};
  for(let from=0;from<L.length;from+=P)h+=`<table class="tpt"><thead>${row(from,"วันที่",d=>`<th scope="col"${td(d)} title="${esc(off(d))}">${d}<small>${WD[new Date(iso(d)+"T00:00").getDay()]}</small></th>`)}</thead><tbody>${SL.map(([s,x,t])=>row(from,`${x}<small>${t}</small>`,d=>`<td${td(d)}><input data-s="${d}${s}" inputmode="decimal" autocomplete="off" value="${esc(v[d+s]||"")}" class="${bad(v[d+s])?"bad":""}" aria-label="วันที่ ${d} ${x}"></td>`)).join("")}${[["r","ผู้บันทึก"],["c","ผู้ตรวจสอบ"]].map(([s,x])=>row(from,x,d=>`<td${td(d)}><input class="nm" data-w="${d}${s}" autocomplete="off" value="${esc(w[d+s]||"")}" title="${esc(w[d+s]||"")}" aria-label="วันที่ ${d} ${x}"></td>`)).join("")}</tbody></table>`;
  $("#tpb").innerHTML=h}
 // quick entry for one day, both places at once
 let qd=A.todayISO();
 const qv=k=>T.v[k+"|"+qd.slice(0,7)]||{};
 function quick(){$("#tpqd").value=qd;if(document.activeElement!==$("#tpby"))$("#tpby").value=T.by||"";const D=+qd.slice(8),now=new Date(),hd=offDay(qd),isT=qd===A.todayISO()&&!hd;$("#tpqo").hidden=!hd;$("#tpqo").textContent=hd?`${hd} ไม่ต้องลงอุณหภูมิ ถ้าลงค่าไว้ ระบบยังเก็บให้และเตือนเมื่ออยู่นอกช่วง`:"";
  LOCS.forEach((k,i)=>{const c=cfg(k);el.querySelectorAll(".tpqc>b")[i].innerHTML=`${esc(c.n)} <small>${c.lo}–${c.hi} °C</small>`});
  for(const i of el.querySelectorAll("[data-q]")){const [k,s]=i.dataset.q.split("|"),x=qv(k)[D+s]||"";if(i!==document.activeElement)i.value=x;i.className=!x?"":bad(x,k)?"bad":"ok";i.parentNode.classList.toggle("due",isT&&!x&&(s==="a"?now.getHours()>=9&&now.getHours()<12:now.getHours()>=15))}}
 function setQuick(t){const [k,s]=t.dataset.q.split("|"),D=+qd.slice(8),lm=k+"|"+qd.slice(0,7),v=T.v[lm]=T.v[lm]||{},x=t.value.trim();x?v[D+s]=x:delete v[D+s];
  const w=T.who[lm]=T.who[lm]||{};if(x&&T.by&&!w[D+"r"])w[D+"r"]=T.by;A.save();
  if(lm===key()){if(!el.querySelector(`[data-s="${D}${s}"]`))table();const c=el.querySelector(`[data-s="${D}${s}"]`),r=el.querySelector(`[data-w="${D}r"]`);if(c){c.value=x;c.classList.toggle("bad",bad(x))}if(r)r.value=w[D+"r"]||""}
  quick();sum();$("#tpqm").textContent=!x?"ลบค่าแล้ว":`เก็บค่าแล้ว: ${cfg(k).n} วันที่ ${D} ${s==="a"?"เช้า":"บ่าย"} ${x} °C`+(bad(x,k)?" อยู่นอกช่วงที่กำหนด":"")}
 addEventListener("resize",()=>{if(el.isConnected&&per()!==shown&&!$("#tpb").contains(document.activeElement))table()});
 // Enter: next reading of the day; up and down: change row
 el.addEventListener("keydown",e=>{const t=e.target;if(t.dataset.q&&e.key==="Enter"){e.preventDefault();const L=[...el.querySelectorAll("[data-q]")],n=L[L.indexOf(t)+1];n?(n.focus(),n.select()):t.blur();return}
  if(!t.dataset.s&&!t.dataset.w)return;const c=t.dataset.s||t.dataset.w,d=parseInt(c),k=c.slice(-1),R=["a","p","r","c"],nx=cols().find(x=>x>d&&!off(x));let to="";if(e.key==="Enter")to=k==="a"?d+"p":k==="p"?nx+"a":nx+k;else if(e.key==="ArrowDown"||e.key==="ArrowUp")to=d+(R[R.indexOf(k)+(e.key==="ArrowDown"?1:-1)]||"");else return;
  e.preventDefault();const n=el.querySelector(`[data-s="${to}"],[data-w="${to}"]`);if(n){n.focus();n.select()}});
 el.addEventListener("input",e=>{const t=e.target;
  if(t.dataset.q){setQuick(t);return}if(t.id==="tpby"){T.by=t.value.trim();A.save();return}if(t.id==="tpqd"){if(t.value){qd=t.value;quick()}return}
  if(t.dataset.s){const v=vals();t.value.trim()?v[t.dataset.s]=t.value.trim():delete v[t.dataset.s];t.classList.toggle("bad",bad(t.value));A.save();sum();quick();return}
  if(t.dataset.w){const w=who();t.value.trim()?w[t.dataset.w]=t.value:delete w[t.dataset.w];A.save();return}
  if(t.id==="tpall"){T.all=t.checked;A.save();table();return}
  if(t.id==="tpym"&&t.value){ym=t.value;render();return}
  if(t.id==="tpnm"||t.id==="tplo"||t.id==="tphi"){const c=T.cfg[loc]=T.cfg[loc]||{};if(t.id==="tpnm")c.n=t.value;else{const n=parseFloat(t.value);if(Number.isFinite(n))c[t.id==="tplo"?"lo":"hi"]=n}A.save();for(const i of el.querySelectorAll("[data-s]"))i.classList.toggle("bad",bad(i.value));sum();quick();return}
  if(t.id==="tpnote"){T.notes[loc]=t.value;A.save()}});
 $("#tploc").addEventListener("click",e=>{const b=e.target.closest("button");if(!b)return;loc=T.loc=b.dataset.l;A.save();render()});
 const out=keep=>{const c=cfg(loc),v=vals(),w=who(),n=days(),[y,m]=ym.split("-").map(Number);
  const top=loc==="room"?39:Math.ceil(c.hi)+7,bot=loc==="room"?18:Math.floor(c.lo)-3,rows=[];for(let t=top;t>=bot;t--)rows.push(t);
  const cell=(d,s)=>{const x=parseFloat(v[d+s]);return Number.isFinite(x)?x:null};
  const mark=(d,s,t)=>{const x=cell(d,s);if(x==null)return"";const r=Math.max(bot,Math.min(top,Math.round(x)));if(r!==t)return"";const o=x<c.lo||x>c.hi;return`<b class="${o?"o":""}">${x<bot?"▼":x>top?"▲":"●"}</b>`};
  const hd=d=>off(d)?" class=hd":"";
  const hdr=Array.from({length:n},(_,i)=>`<th colspan=2${hd(i+1)}>${i+1}</th>`).join(""),sub=Array.from({length:n},(_,i)=>`<th${hd(i+1)}>ช</th><th${hd(i+1)}>บ</th>`).join("");
  const body=rows.map(t=>{const inb=t>=c.lo&&t<=c.hi,edgeT=t===Math.floor(c.hi),edgeB=t===Math.ceil(c.lo);return`<tr class="${inb?"bd":""}${edgeT?" et":""}${edgeB?" eb":""}"><th class=tl>${t} °C</th>${Array.from({length:n},(_,i)=>`<td${hd(i+1)}>${mark(i+1,"a",t)}</td><td${hd(i+1)}>${mark(i+1,"p",t)}</td>`).join("")}</tr>`}).join("");
  const valRow=`<tr class=vr><th class=tl>ค่าที่อ่าน</th>${Array.from({length:n},(_,i)=>["a","p"].map(s=>{const x=cell(i+1,s);return`<td class="${x!=null&&(x<c.lo||x>c.hi)?"o":""}${off(i+1)?" hd":""}">${x==null?"":esc(String(v[(i+1)+s]))}</td>`}).join("")).join("")}</tr>`;
  const nmRow=(lab,k)=>`<tr class=nr><th class=tl>${lab}</th>${Array.from({length:n},(_,i)=>`<td colspan=2${hd(i+1)}>${esc(w[(i+1)+k]||"")}</td>`).join("")}</tr>`;
  const notes=(T.notes[loc]||NOTES[loc]).replace(/\{lo\}/g,c.lo).replace(/\{hi\}/g,c.hi);
  A.printDocTo({name:`บันทึกอุณหภูมิ-${loc==="room"?"ห้องยา":"ตู้เย็น"}-${ym}.html`,html:`<!DOCTYPE html><html lang=th><head><meta charset=utf-8><title>แบบบันทึกอุณหภูมิ ${esc(c.n)} ${TH[m-1]} ${y+543}</title><style>${A.PCSS}
@page{size:A4 landscape;margin:7mm 8mm}body{font-size:12pt;line-height:1.1}h1{font-size:18pt;text-align:center;margin:0}.sub{text-align:center;margin:0 0 4px;font-size:14pt}.sub span{display:inline-block;min-width:40mm;border-bottom:1px dotted #000}
table{width:100%;border-collapse:collapse;table-layout:fixed}th,td{border:.6pt solid #1e293b;padding:0;text-align:center;height:5.6mm;font-size:8.5pt}thead th{background:#eef1f6;font-size:9pt}th.tl{width:15mm;background:#eef1f6;font-size:9pt;text-align:center}
tr.bd td{background:#fdecec}tr.et td,tr.et th{border-top:1.6pt solid #d32f2f!important}tr.eb td,tr.eb th{border-bottom:1.6pt solid #d32f2f!important}td.hd,th.hd{background:#d9dde3!important;-webkit-print-color-adjust:exact;print-color-adjust:exact}b{font-size:8pt;color:#111}b.o,td.o{color:#d32f2f;font-weight:700}tr.vr td{font-size:6.5pt;height:5mm}tr.nr td{height:6mm;font-size:7pt}
.nt{border-left:3pt solid #1e293b;background:#f6f8fb;margin-top:4mm;padding:2mm 4mm;font-size:10pt;white-space:pre-wrap;line-height:1.25}
@media screen{body{background:#888}.sheet{background:#fff;width:297mm;min-height:210mm;margin:10mm auto;padding:7mm 8mm;box-shadow:0 2px 12px #0005}}</style></head><body><div class=sheet>${A.printLogo(13)}
<h1>แบบบันทึกอุณหภูมิ ประจำเดือน <u>${TH[m-1]}</u></h1><p class=sub>หน่วยงาน / ห้อง: <span>${esc(c.n)}</span> &nbsp; พ.ศ. <span style="min-width:20mm">${y+543}</span> &nbsp; ช่วงที่กำหนด ${c.lo}–${c.hi} °C</p>
<table><colgroup><col style="width:15mm">${"<col>".repeat(n*2)}</colgroup><thead><tr><th class=tl rowspan=2>อุณหภูมิ<br>(°C)</th>${hdr}</tr><tr>${sub}</tr></thead><tbody>${body}${valRow}${nmRow("ผู้บันทึก","r")}${nmRow("ผู้ตรวจสอบ","c")}</tbody></table>
<div class=nt>${esc(notes)}
ช่องสีเทา คือ วันเสาร์ วันอาทิตย์ และวันหยุดราชการ ไม่ต้องบันทึก</div></div>${A.PJS}</body></html>`},$("#tpmsg"),keep)};
 $("#tpp").onclick=()=>out();$("#tps").onclick=()=>out(true);
 render();
}};
})();
