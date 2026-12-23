/* ใบเบิก–จ่ายเครื่องมือ หน่วยจ่ายกลาง (ตามแบบฟอร์ม รพ.) */
(function(){
const CSS=`.cst{width:100%;border-collapse:collapse;font-size:18px}.cst th,.cst td{border-bottom:1px solid var(--line);padding:4px 6px;text-align:center}.cst th{color:var(--mute);font-size:16px;font-weight:600}
.cst td:nth-child(2){text-align:left}.cst input{width:100%;min-height:40px;text-align:center;font:inherit}.cst td:nth-child(2) input{text-align:left}.cst .auto{color:var(--brand2);font-weight:700}
.cst .del{border:0;background:none;color:var(--mute);font-size:22px;cursor:pointer;min-width:36px;min-height:40px}.csf{display:flex;flex-wrap:wrap;gap:10px 16px;margin:0 0 10px}.csf label{display:flex;flex-direction:column;font-size:16px;gap:2px}
.cst input{font-size:20px;font-weight:600}.csa{display:flex;flex-wrap:wrap;gap:8px;margin:10px 0}.csm{font-size:16px;color:var(--mute)}`;
const DEF=()=>({date:"",dept:"แผนกเคมีบำบัด",sender:"",receiver:"",items:[["ถาดสี่เหลี่ยมใหญ่"],["Non Tooth Forcep ยาว"],["กระบอก Forcep"],["กระปุกสำลี"]].map(([n])=>({n,max:"",rem:"",send:"",req:"",give:""}))});
const TH=["มกราคม","กุมภาพันธ์","มีนาคม","เมษายน","พฤษภาคม","มิถุนายน","กรกฎาคม","สิงหาคม","กันยายน","ตุลาคม","พฤศจิกายน","ธันวาคม"];
window.ARHF=window.ARHF||{};window.ARHF.cs={mount(el,A){
 const {esc,nv}=A,ST=A.ST;
 if(!document.getElementById("cs-css")){const st=document.createElement("style");st.id="cs-css";st.textContent=CSS;document.head.appendChild(st)}
 const H=window.ARHH;ST.cssd=ST.cssd&&Array.isArray(ST.cssd.items)?ST.cssd:DEF();const d=ST.cssd;d.date=d.date||A.todayISO();
 const auto=it=>{const m=nv(it.max),r=nv(it.rem);return String(it.max).trim()!==""&&String(it.rem).trim()!==""?Math.max(0,m-r):""};
 const reqOf=it=>String(it.req).trim()!==""?it.req:auto(it);
 el.innerHTML=`<div class="panel"><div class="csf"><label>วันที่<input type="date" id="csd"></label><label>แผนก<input id="csdp"></label><label>ผู้ส่ง / ผู้เบิก<input id="css"></label><label>ผู้จ่าย / ผู้รับ<input id="csr"></label></div><div id="cshst"></div>
 <div class="scroll"><table class="cst"><thead><tr><th>ลำดับ</th><th>รายการ</th><th>Max</th><th>คงเหลือ</th><th>ส่ง</th><th>เบิก<br><small>(Max − คงเหลือ)</small></th><th>จ่าย</th><th></th></tr></thead><tbody id="csb"></tbody></table></div>
 <div class="csa"><button type="button" class="btn ghost" id="csadd">+ เพิ่มรายการ</button><button type="button" class="btn ghost" id="csclr">ล้างตัวเลข</button><button type="button" class="btn ghost" id="csrst">คืนค่าแบบฟอร์มเดิม</button><button type="button" class="btn" id="csp"><svg class="i"><use href="#i-print"/></svg>พิมพ์ A4</button><button type="button" class="btn ghost" id="csps"><svg class="i"><use href="#i-save"/></svg>บันทึกไฟล์</button></div>
 <p class="csm">ช่อง "เบิก" คำนวณจาก Max − คงเหลือให้อัตโนมัติ (สีม่วง) พิมพ์ทับเองได้ ถ้าลบตัวเลขที่พิมพ์ทับ จะกลับไปใช้ค่าคำนวณ · ใบพิมพ์ใช้แบบฟอร์มหน่วยจ่ายกลาง (ส่ง / เบิก / จ่าย)</p><p class="csm" id="csmsg" aria-live="polite"></p></div><div id="cshls"></div>`;
 const $=s=>el.querySelector(s);
 function render(){$("#csd").value=d.date;$("#csdp").value=d.dept;$("#css").value=d.sender;$("#csr").value=d.receiver;
  $("#csb").innerHTML=d.items.map((it,i)=>`<tr><td>${i+1}</td><td><input data-i="${i}" data-k="n" value="${esc(it.n)}" aria-label="รายการที่ ${i+1}"></td>${["max","rem","send"].map(k=>`<td><input data-i="${i}" data-k="${k}" inputmode="decimal" value="${esc(it[k])}" aria-label="${k} ${esc(it.n)}"></td>`).join("")}<td><input data-i="${i}" data-k="req" inputmode="decimal" value="${esc(it.req)}" placeholder="${esc(auto(it))}" class="${String(it.req).trim()===""?"auto":""}" aria-label="เบิก ${esc(it.n)}"></td><td><input data-i="${i}" data-k="give" inputmode="decimal" value="${esc(it.give)}" aria-label="จ่าย ${esc(it.n)}"></td><td><button type="button" class="del" data-i="${i}" aria-label="ลบ ${esc(it.n)}">×</button></td></tr>`).join("")}
 el.addEventListener("input",e=>{const t=e.target;if(t.dataset.k!=null&&t.dataset.i!=null){d.items[+t.dataset.i][t.dataset.k]=t.value;H.touch("cs");if(t.dataset.k==="max"||t.dataset.k==="rem"){const r=t.closest("tr").querySelector('[data-k="req"]');const it=d.items[+t.dataset.i];r.placeholder=auto(it)}if(t.dataset.k==="req")t.classList.toggle("auto",t.value.trim()==="");return}
  if(t.id==="csdp")d.dept=t.value;else if(t.id==="css")d.sender=t.value;else if(t.id==="csr")d.receiver=t.value;else return;H.touch("cs")});
 el.addEventListener("click",e=>{const b=e.target.closest(".del");if(b){d.items.splice(+b.dataset.i,1);H.touch("cs");render()}});
 $("#csadd").onclick=()=>{d.items.push({n:"",max:"",rem:"",send:"",req:"",give:""});A.save();render()};
 $("#csclr").onclick=()=>{H.start("cs",d.date,true);render();H.draw();$("#csmsg").textContent="เริ่มใบใหม่แล้ว ใบที่กรอกไว้อยู่ในประวัติ"};
 $("#csrst").onclick=()=>{if(!confirmReset())return;H.start("cs","",true);Object.assign(d,DEF(),{date:A.todayISO()});A.save();render();H.draw()};
 function confirmReset(){const b=$("#csrst");if(b.dataset.c){delete b.dataset.c;b.textContent="คืนค่าแบบฟอร์มเดิม";return true}b.dataset.c=1;b.textContent="กดอีกครั้งเพื่อยืนยัน";setTimeout(()=>{if(b.dataset.c){delete b.dataset.c;b.textContent="คืนค่าแบบฟอร์มเดิม"}},4000);return false}
 const out=keep=>{const dt=d.date?new Date(d.date+"T00:00"):null;const day=dt?dt.getDate():"",mon=dt?TH[dt.getMonth()]:"",yr=dt?dt.getFullYear()+543:"";
  const rows=d.items.filter(it=>it.n.trim());while(rows.length<8)rows.push({n:"",send:"",req:"",give:""});
  const tr=rows.map((it,i)=>`<tr><td class=c>${i+1}</td><td>${esc(it.n)}</td><td class=c>${esc(it.send)}</td><td class=c>${esc(it.n?reqOf(it):"")}</td><td class=c>${esc(it.give)}</td></tr>`).join("");
  const sg=(nm,role)=>`<div class=sg><div>....................................................................</div><div>(${nm?esc(nm):"&nbsp;".repeat(52)})</div><div>${role}</div></div>`;
  A.printDocTo({name:`ใบเบิกหน่วยจ่ายกลาง-${d.date}.html`,html:`<!DOCTYPE html><html lang=th><head><meta charset=utf-8><title>รายการเบิก – จ่ายเครื่องมือ ${esc(A.thDate(d.date))}</title><style>${A.PCSS}
@page{size:A4 portrait;margin:15mm 16mm}body{font-size:16pt;line-height:1.25}h1{font-size:22pt;text-align:center;margin:0}h2{font-size:18pt;text-align:center;margin:0}.dp{text-align:center;margin:0 0 6px}hr{border:0;border-top:1px solid #000;margin:8px 0 12px}
.dt{text-align:right;margin:0 0 12px}.dt span{display:inline-block;min-width:22mm;border-bottom:1px dotted #000;text-align:center}table{width:100%;border-collapse:collapse;table-layout:fixed}th,td{border:1px solid #000;padding:0 8px;height:12mm;vertical-align:middle}th{background:#eef1f6;height:11mm}.c{text-align:center}
.sigs{display:grid;grid-template-columns:1fr 1fr;gap:20mm;margin-top:16mm;text-align:center}.sg div{margin:2px 0}
@media screen{body{background:#888}.sheet{background:#fff;width:210mm;min-height:297mm;margin:10mm auto;padding:15mm 16mm;box-shadow:0 2px 12px #0005}}</style></head><body><div class=sheet>${A.printLogo(18)}
<h1>รายการเบิก – จ่ายเครื่องมือ</h1><h2>หน่วยจ่ายกลาง โรงพยาบาลอรัญประเทศ</h2><p class=dp>${esc(d.dept)}</p><hr>
<p class=dt>วันที่ <span>${day}</span> เดือน <span style="min-width:34mm">${mon}</span> พ.ศ. <span>${yr}</span></p>
<table><colgroup><col style="width:12%"><col style="width:46%"><col style="width:14%"><col style="width:14%"><col style="width:14%"></colgroup><thead><tr><th>ลำดับ</th><th>รายการ</th><th>ส่ง</th><th>เบิก</th><th>จ่าย</th></tr></thead><tbody>${tr}</tbody></table>
<div class=sigs>${sg(d.sender,"ผู้ส่ง / ผู้เบิก")}${sg(d.receiver,"ผู้จ่าย / ผู้รับ")}</div></div>${A.PJS}</body></html>`},$("#csmsg"),keep)};
 $("#csp").onclick=()=>out();$("#csps").onclick=()=>out(true);
 H.mount({kind:()=>"cs",root:el,status:$("#cshst"),list:$("#cshls"),date:$("#csd"),render});
}};
})();
