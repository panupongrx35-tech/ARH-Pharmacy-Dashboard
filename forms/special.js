/* บันทึกข้อความ ขออนุมัติใช้ยากรณีพิเศษ (ตามแบบฟอร์ม รพ.) */
(function(){
const GARUDA="data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAHYAAACBAQAAAAA9S3MdAAAACXBIWXMAAAsSAAALEgHS3X78AAAE9klEQVRIx33Tf2wTZRgH8O/1Zq9AXQuLpriy6wgRNUTLMKOa2StCjIkz+4c//IPECiqaaFI1gSU23G0MpmZxGzMIYayoURPDHyBKQpjb1U7QONwfkAABt5bGTBKBY4Psxm73+N6PdR2JNrnk+eR9n+d93rfvCyr/FQ2QWOaCAUMqs25Al8udxr1yG2lMLHA/7tD/eQv+uc+/LnAjhu+z6kS3HG9Cm7Pe2Tl3LPBmfC2TlXKRgSf9An6UCJJtDZa/ka6Cbfk8UV7dfm8IJzOKn5XoYfOj/EQbvhxT1rL80+zrFe624UTTpe0s/ol9Z9a/3YsTjw+PuJ68teQzdH8xkmG537EaM7eqgjjcPcaWM8A8OyVE0Jsds8Kltv1HcCDZZ4UHB4nMid4kOt6PM0+ftjxzOIGOdXFWWonxzHrPEM5U2Ybth4ZwkathvooPmbWqNuQUsMiHIFvU83kFsqq1NIKwmhisgFqwtt8cYlk6F2jDUIpt39warGDGCjYes+xFRCbNG+vA3+FEE5metIforlJ7FIU1kdVEW+ElUhFZA+0Bq5XtM61WU54wtKTyDNFbYPUk+JmjGw2iBmwgU1aCYUyE1poyeUMFMghR5kqOJIrgQZomJMK4t6yLMvTtX79Q0axDP/REo5wlPp2ldsO/qB+z0Ziky/tWfWyIevhgGubBAVEXj3PndEmrTjHv9QeMbbUtKqT8NpXdZ75dMMBxalDKVu1hjr7CG+HHMBQbVOqXM4ee5PSatdTbPIhILfNeb7JZCpM/PQD1HPMJRWuOH8aBdH8lf4j5zzxicX8umj6F+E7mm3ElLJ1F0TjGp55iHv+0GdLulqyhGGhinszLkLqVPYaCbIZZUwHpKJYafHZUZNZ3BVA9g1cvCeO6NT4dmFSXzFwRs4qQk5hNLcXlZq+MqZWIy8wkK2mOijTsX99LlsPAIhonRUHKdid1FtiV2P0BtdhWKKewB4PEpmrbfwDNEpl1Pm7KdlGHLhaNQPx8p22DphcDaoTYU7dMVUYKKyH4b5PjHKfEUImE4FoDdiEOXnJt+PFccRQo2QpNWM/Mmd+qiuw1Lm93nX9kQiRdCPGu1cVaQNWEEOf6+8bX+YakuGyH20/9y0msgqcKjk1UxAHEI2wV2y96B5Qg+pOHHBs3WmvaViL2huKaO1650cPHhllDtsH1aH5BUxZlHF/G5TsQs22/OZ7N/vDOlF9ofbQ03/Os5Nvhhc+t50N4xJMKw13PvL4vEKvDe+9+7Dq/TFDrOfa3u/0DnD6QURF17f05Ig30o/aku9+uT4ABIDK3f5aJQfbNnc/tAiuVCL4UKJ2vr0XGR6XzJmVpi6xc42nOhqDISkqctwhZaSjzLlZdzMw7zdwUcK1Lus68ut0QbF8TtIkEsC6nTdoeL2RvdwHb84LjMwbfEmXtp+KcbVUY9D6NYE2DlnXmT5oSryRMccqZXzTljLIepszlbOdBGYVdKVJ5J5+0Pp/H37ebnPFJE7EuBJ8PVY87RoMngkRQVJ3+NEEPbsAqJnec8h4vqth1mnLdFfJVNKoVpf0eQfDCV/CUHH1taH9CfbPkY52Z/ZH4CyV3J+N9IU4tuUU99bAXv5c8fahYj70j8+fZ034Sm+fP2xSeqOfq5JJpqrlvaB2VecXozZ1lnl4+elMos7Hl6vBYmalwo0Dlpuu00MX7PPkf/heq5f+bSya0yAAAAABJRU5ErkJggg==";
const CSS=`.spf{display:grid;grid-template-columns:repeat(auto-fill,minmax(220px,1fr));gap:10px 14px}.spf label{display:flex;flex-direction:column;font-size:16px;gap:2px}.spf input,.spf textarea,.spf select{min-height:44px;font:inherit}.spf .w2{grid-column:1/-1}
.spf textarea{min-height:70px}.spdrug{position:relative}.spsug{position:absolute;z-index:5;left:0;right:0;top:100%;background:var(--card);border:1px solid var(--line);border-radius:12px;box-shadow:0 8px 24px #0003;max-height:300px;overflow:auto;margin-top:4px}
.spsug button{all:unset;box-sizing:border-box;display:block;width:100%;padding:8px 12px;cursor:pointer;border-bottom:1px solid var(--line);font-size:18px}.spsug button:hover,.spsug button:focus-visible{background:var(--soft)}.spsug small{color:var(--mute)}
.spst{margin:6px 0 0;padding:8px 12px;border-radius:10px;background:var(--soft);font-size:16px;white-space:pre-wrap}.spst.in{background:light-dark(#fff1d6,#3a2a0c)}.spa{display:flex;flex-wrap:wrap;gap:8px;margin:12px 0}.spm{font-size:16px;color:var(--mute)}`;
const TD=s=>String(s).replace(/[0-9]/g,d=>"๐๑๒๓๔๕๖๗๘๙"[d]);
const DEF=()=>({no:"",date:"",pfx:"",name:"",age:"",hn:"",ward:"",dx1:"",dx2:"",dx3:"",drug:"",status:"",dose:"",dose2:"",ind:"",pay:"",payo:"",doc:"",dir:"นายราเชษฎ เชิงพนม"});
window.ARHF=window.ARHF||{};window.ARHF.sp={async mount(el,A){
 const {esc}=A,ST=A.ST;
 if(!document.getElementById("sp-css")){const st=document.createElement("style");st.id="sp-css";st.textContent=CSS;document.head.appendChild(st)}
 const d=ST.spec=Object.assign(DEF(),ST.spec||{});d.date=d.date||A.todayISO();
 const F=[["no","ที่ สก ๐๐๓๓.๓๐๖/","",""],["date","วันที่","date",""],["pfx","คำนำหน้า","sel",""],["name","ชื่อ-สกุลผู้ป่วย","",""],["age","อายุ (ปี)","","num"],["hn","HN","",""],["ward","รับการรักษาตัวในหอผู้ป่วย","",""],["dx1","ป่วยด้วยโรค 1","","w2"],["dx2","ป่วยด้วยโรค 2","","w2"],["dx3","ป่วยด้วยโรค 3","","w2"]];
 el.innerHTML=`<div class="panel"><form class="spf" id="spf" autocomplete="off">${F.map(([k,l,t,c])=>`<label class="${c==="w2"?"w2":""}">${l}${t==="sel"?`<select data-k="${k}"><option value="">—</option>${["นาย","นาง","นางสาว","ด.ญ.","ด.ช."].map(x=>`<option>${x}</option>`).join("")}</select>`:`<input data-k="${k}" ${t==="date"?'type="date"':""} ${c==="num"?'inputmode="numeric"':""}>`}</label>`).join("")}
 <div class="w2 spdrug"><label>มีความจำเป็นต้องใช้ยาชื่อ (พิมพ์เพื่อค้นจากบัญชียา)<input data-k="drug" id="spdrug" role="combobox" aria-expanded="false" aria-controls="spsug"></label><div class="spsug" id="spsug" hidden></div><p class="spst" id="spst" hidden></p></div>
 <label class="w2">ขนาดยา วิธีการใช้ยา และระยะเวลาการใช้ยา<textarea data-k="dose"></textarea></label>
 <label class="w2">เพื่อรักษาในข้อบ่งใช้<input data-k="ind"></label>
 <label>ผู้ป่วยชำระค่ารักษาพยาบาลโดย<select data-k="pay"><option value="">—</option><option value="cash">ชำระเงินสด</option><option value="gov">มีสิทธิเบิกจ่ายสวัสดิการฯ ตามพระราชกฤษฎีกาฯ</option><option value="oth">อื่นๆ (ระบุ)</option></select></label><label>ระบุสิทธิอื่น<input data-k="payo"></label>
 <label>แพทย์ผู้ทำการรักษา<input data-k="doc"></label><label>ผู้อำนวยการโรงพยาบาล<input data-k="dir"></label></form>
 <div class="spa"><button type="button" class="btn" id="spp"><svg class="i"><use href="#i-print"/></svg>พิมพ์ A4</button><button type="button" class="btn ghost" id="spps"><svg class="i"><use href="#i-save"/></svg>บันทึกไฟล์</button><button type="button" class="btn ghost" id="spclr">ล้างข้อมูลผู้ป่วย</button></div>
 <p class="spm">ข้อมูลผู้ป่วยเก็บไว้ในเครื่องนี้เท่านั้น กด "ล้างข้อมูลผู้ป่วย" หลังพิมพ์ทุกครั้ง โดยเฉพาะเครื่องที่ใช้ร่วมกัน</p><p class="spm" id="spmsg" aria-live="polite"></p></div>`;
 const $=s=>el.querySelector(s);
 const fill=()=>{for(const i of el.querySelectorAll("[data-k]"))i.value=d[i.dataset.k]??"";showSt()};
 function showSt(){const p=$("#spst");if(!d.status){p.hidden=true;return}p.hidden=false;p.className="spst"+(d.inFm?" in":"");p.textContent=d.status}
 el.addEventListener("input",e=>{const k=e.target.dataset.k;if(!k)return;d[k]=e.target.value;if(k==="drug"){d.status="";d.inFm=false;showSt();sug()}A.save()});
 let FD=null;try{FD=(await A.getFormulary()).d}catch{}
 const fmMod=window.ARHF.fm;const stat=o=>fmMod&&fmMod.status?fmMod.status(o):"";
 function sug(){const box=$("#spsug"),q=d.drug.trim().toLowerCase();if(!FD||q.length<2){box.hidden=true;$("#spdrug").setAttribute("aria-expanded","false");return}
  const hits=[];for(const o of FD){for(const p of (o[4]||[{}])){const s=[o[2],p[0],p[1]].filter(Boolean).join(" ");if((o[2]+" "+o[3]).toLowerCase().includes(q))hits.push([o,p,s]);if(hits.length>=12)break}if(hits.length>=12)break}
  if(!hits.length){box.hidden=true;return}box.hidden=false;$("#spdrug").setAttribute("aria-expanded","true");
  box.innerHTML=hits.map(([o,p,s],i)=>`<button type="button" data-i="${i}">${esc(s)}<br><small>${esc([p[2],p[3]].filter(Boolean).join(" · ")||"สมุนไพร")} · ${esc(o[0])}</small></button>`).join("");box._h=hits}
 $("#spsug").addEventListener("click",e=>{const b=e.target.closest("button");if(!b)return;const [o,p,s]=$("#spsug")._h[+b.dataset.i];d.drug=s;const st=[p[2]||p[3]?`สถานะในบัญชียา รพ.: ${[({b:"บัญชียาพื้นฐาน",s:"บัญชียาทางเลือก",ex:"บัญชียาเฉพาะโรค"})[String(p[2]).toLowerCase()]||p[2],p[3]?"บัญชี "+p[3]:""].filter(Boolean).join(" ")}`:"อยู่ในบัญชียาสมุนไพรของ รพ.",p[4]?"หมายเหตุ: "+p[4]:"",o[5]?o[5]:""].filter(Boolean).join("\n");
  d.status="ยานี้มีในบัญชียา รพ. ปีงบ 69 (แบบฟอร์มนี้ใช้สำหรับยาที่ไม่มีในบัญชี ตรวจสอบเงื่อนไขก่อน)\n"+st;d.inFm=true;d.fmTag=[p[2],p[3]].filter(Boolean).join(" ");$("#spsug").hidden=true;A.save();fill()});
 document.addEventListener("click",e=>{if(!el.contains(e.target)||!e.target.closest(".spdrug"))$("#spsug").hidden=true});
 $("#spclr").onclick=()=>{const b=$("#spclr");if(!b.dataset.c){b.dataset.c=1;b.textContent="กดอีกครั้งเพื่อยืนยัน";setTimeout(()=>{delete b.dataset.c;b.textContent="ล้างข้อมูลผู้ป่วย"},4000);return}delete b.dataset.c;b.textContent="ล้างข้อมูลผู้ป่วย";const keep={no:d.no,doc:d.doc,dir:d.dir};Object.assign(d,DEF(),keep,{date:A.todayISO(),status:"",inFm:false});A.save();fill()};
 const out=keep=>{const dl=(t,w)=>t?`<span class=f>${esc(t)}</span>`:`<span class=f style="min-width:${w}mm">&nbsp;</span>`;const ck=v=>d.pay===v?"◉":"○";
  const drugTxt=d.drug+(d.inFm&&d.fmTag?` (ในบัญชียา รพ.: ${d.fmTag})`:"");
  A.printDocTo({name:`ขออนุมัติใช้ยากรณีพิเศษ-${d.hn||d.date}.html`,html:`<!DOCTYPE html><html lang=th><head><meta charset=utf-8><title>ขออนุมัติใช้ยากรณีพิเศษ</title><style>${A.PCSS}
@page{size:A4 portrait;margin:15mm 18mm 15mm 25mm}body{font-size:16pt;line-height:1.3}.hd{position:relative;text-align:center;height:19mm}.hd img{position:absolute;left:0;top:0;width:15mm}.hd h1{font-size:29pt;margin:0;padding-top:6mm}
.ln{display:flex;gap:6px;align-items:baseline;margin:1px 0}.ln b{font-size:20pt;white-space:nowrap}.f{flex:1;border-bottom:1px dotted #000;padding:0 4px;min-height:1.3em;display:inline-block}.in{padding-left:25mm}.dx{display:flex;gap:6px;align-items:baseline}.dx span.k{width:25mm;flex:none}
.pay div{padding-left:30mm}.sig{margin-left:auto;width:85mm;text-align:center;margin-top:5mm}.box{border:1px solid #000;width:85mm;margin:5mm 0 0 auto;padding:3mm;text-align:center;break-inside:avoid}
@media screen{body{background:#888}.sheet{background:#fff;width:210mm;min-height:297mm;margin:10mm auto;padding:15mm 18mm 15mm 25mm;box-shadow:0 2px 12px #0005}}</style></head><body><div class=sheet>
<div class=hd><img src="${GARUDA}" alt=""><h1>บันทึกข้อความ</h1></div>
<div class=ln><b>ส่วนราชการ</b><span class=f>โรงพยาบาลอรัญประเทศ (กลุ่มงานเภสัชกรรม) ๐ ๓๗๒๓ ๓๐๓๓ – ๖ ต่อ ๒๐๓๕</span></div>
<div class=ln><b>ที่</b><span class=f>สก ๐๐๓๓.๓๐๖/${esc(TD(d.no))}</span><b>วันที่</b><span class=f>${esc(TD(A.thDate(d.date)))}</span></div>
<div class=ln><b>เรื่อง</b><span class=f>ขออนุมัติใช้ยากรณีพิเศษ (ยาที่ไม่มีรายการในบัญชียาโรงพยาบาลอรัญประเทศ)</span></div>
<div class=ln style="margin-top:4px"><span>เรียน &nbsp; ผู้อำนวยการโรงพยาบาลอรัญประเทศ</span></div>
<div class="ln in"><span>ด้วย ${esc(d.pfx||"(นาย/นาง/นางสาว/ด.ญ./ด.ช.)")}</span>${dl(d.name,60)}<span>อายุ</span>${dl(d.age,14)}<span>ปี</span></div>
<div class=ln><span>HN:</span>${dl(d.hn,40)}<span>รับการรักษาตัวในหอผู้ป่วย</span>${dl(d.ward,50)}</div>
${[1,2,3].map(i=>`<div class=dx><span class=k>${i===1?"ป่วยด้วยโรค":""}</span><span>${TD(i)}.</span>${dl(d["dx"+i],100)}</div>`).join("")}
<div class=ln><span>มีความจำเป็นต้องใช้ยาชื่อ</span>${dl(drugTxt,100)}</div>
<div class=ln><span>ขนาดยา วิธีการใช้ยา และระยะเวลาการใช้ยา</span>${dl(d.dose.split("\n")[0],60)}</div>
<div class=ln>${dl(d.dose.split("\n").slice(1).join(" "),150)}</div>
<div class=ln><span>เพื่อรักษาในข้อบ่งใช้</span>${dl(d.ind,120)}</div>
<div class=pay style="margin-top:4mm"><span>ผู้ป่วยสามารถชำระค่ารักษาพยาบาลโดย</span><div>${ck("cash")} ชำระเงินสด</div><div>${ck("gov")} มีสิทธิเบิกจ่ายสวัสดิการเกี่ยวกับค่ารักษาพยาบาลตามพระราชกฤษฎีกาฯ</div><div style="display:flex;gap:6px">${ck("oth")} ${dl(d.pay==="oth"?d.payo:"",90)}</div></div>
<div class=sig><div>จึงเรียนมาเพื่อโปรดพิจารณา</div><div style="margin-top:5mm">ลงชื่อ.................................................................</div><div>( ${d.doc?esc(d.doc):"&nbsp;".repeat(60)} )</div><div>แพทย์ผู้ทำการรักษา</div></div>
<div class=box><div>○ &nbsp;อนุมัติ &nbsp; &nbsp; &nbsp; &nbsp; ○ ไม่อนุมัติ</div><div style="margin-top:4mm">ลงชื่อ................................................</div><div>( ${esc(d.dir)} )</div><div>ผู้อำนวยการโรงพยาบาลอรัญประเทศ</div></div>
</div>${A.PJS}</body></html>`},$("#spmsg"),keep)};
 $("#spp").onclick=()=>out();$("#spps").onclick=()=>out(true);
 fill();
}};
})();
