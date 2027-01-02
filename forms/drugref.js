/* ปรับยา: ตามไต, warfarin, ตั้งครรภ์-ให้นม, แพ้ยา — โหลดเมื่อเปิดหน้าเท่านั้น
   ขนาดยาทั้งหมดมาจาก data/drugref.json (สร้างจากชุดข้อมูลต้นทาง ดู README) ไฟล์นี้มีเฉพาะการคำนวณและการเลือกแถว
   ค่าของผู้ป่วยที่กรอกอยู่ในหน้าจอเท่านั้น ไม่บันทึกลงเครื่องและไม่ส่งออก */
(function(){
const CSS=`.rx h3{font-size:22px;margin:22px 0 8px}.rx h3:first-child{margin-top:0}.rx .rxw{background:var(--warn);border-radius:12px;padding:10px 14px;font-size:17px;margin:0 0 16px}
.rx .grid2{margin-bottom:8px}.rx form.panel label{margin-top:10px}.rx .rxe{color:light-dark(#9b1c1c,#fca5a5);font-weight:600;font-size:17px;margin:8px 0 0}.rx .rxe:empty{display:none}
.rx .rxk{display:grid;gap:10px}.rx .rxk>div{border-bottom:1px solid var(--line);padding-bottom:10px}.rx .rxk>div:last-child{border:0;padding:0}.rx .rxk b{font-size:17px;color:var(--mute);font-weight:600;display:block}.rx .rxk .v{font-size:30px;font-weight:800;color:var(--brand2);line-height:1.2;white-space:nowrap}.rx .rxk .v small{font-size:17px;font-weight:600}.rx .rxk p{margin:4px 0 0;font-size:16px;color:var(--mute)}
.rx .rxs{position:relative}.rx .rxs input,.rx .rxq{width:100%;min-height:48px}.rx .rxo{list-style:none;margin:6px 0 0;padding:0;border:1px solid var(--line);border-radius:14px;background:var(--card);overflow:hidden}.rx .rxo:empty{display:none}.rx .rxo button{all:unset;box-sizing:border-box;display:flex;justify-content:space-between;align-items:center;gap:10px;width:100%;min-height:46px;padding:6px 14px;cursor:pointer;font-size:19px}.rx .rxo li+li{border-top:1px solid var(--line)}.rx .rxo button:is(:hover,:focus-visible){background:var(--soft)}.rx .rxo small{color:var(--mute);font-size:16px;text-align:end}
.rx .rxc{display:flex;flex-wrap:wrap;gap:8px;margin:10px 0 14px}.rx .rxc button{font:inherit;font-size:17px;font-weight:600;border:1px solid var(--line);background:var(--soft);color:var(--ink);border-radius:999px;min-height:44px;padding:6px 14px;cursor:pointer}
.rx .rxd{background:var(--card);border:1px solid var(--line);border-radius:16px;padding:14px 16px;margin:0 0 12px}.rx .rxd>header{display:flex;flex-wrap:wrap;gap:4px 10px;align-items:baseline}.rx .rxd>header b{font-size:22px}.rx .rxd>header small{color:var(--mute);font-size:16px}
.rx .rxt{display:inline-block;font-size:15px;font-weight:700;border-radius:999px;padding:1px 10px;background:light-dark(#e6f6ec,#12301f);color:light-dark(#166534,#86efac);white-space:nowrap}
.rx .rxv{margin:8px 0;padding:8px 12px;border-radius:10px;background:var(--soft);font-size:18px}.rx .rxv p{margin:0}.rx .rxv p+p{margin-top:6px}.rx .rxv.no{background:var(--warn)}
.rx table.rxb{width:100%;border-collapse:collapse;font-size:18px}.rx .rxb th{text-align:start;font-size:16px;color:var(--mute);font-weight:600;padding:6px 8px;border-bottom:2px solid var(--line)}.rx .rxb td{padding:8px;border-top:1px solid var(--line);vertical-align:top}.rx .rxb td:first-child{width:34%}.rx .rxb td:first-child b{display:block}.rx .rxb td small{display:block;color:var(--mute);font-size:15px}
.rx .rxb tr.on td{background:light-dark(#e6f6ec,#12301f)}.rx .rxb tr.on td:first-child{box-shadow:inset 4px 0 0 light-dark(#15803d,#4ade80)}.rx .rxb tr.mid td{background:var(--warn)}.rx .rxb tr.mid td:first-child{box-shadow:inset 4px 0 0 light-dark(#b45309,#fbbf24)}
.rx .rxb .mk{display:inline-block;font-size:15px;font-weight:700;margin-top:2px;color:light-dark(#166534,#86efac)}.rx .rxb tr.mid .mk{color:light-dark(#92400e,#fcd34d)}
.rx .rxn{font-size:16px;color:var(--mute);margin:8px 0 0;padding-inline-start:20px}.rx .rxn li{margin:2px 0}
.rx details.rxr{margin-top:10px}.rx details.rxr>summary{display:inline-flex;align-items:center;min-height:44px;padding:4px 14px;border:1px solid var(--line);border-radius:999px;cursor:pointer;font-weight:600;font-size:17px;color:var(--brand2);list-style:none}.rx details.rxr>summary::-webkit-details-marker{display:none}.rx details.rxr>summary::before{content:"+ ";white-space:pre}.rx details.rxr[open]>summary::before{content:"− "}.rx details.rxr ol{margin:8px 0 0;padding-inline-start:22px;font-size:16px}.rx details.rxr li{margin:4px 0;overflow-wrap:anywhere}
.rx .rxl{background:var(--card);border:1px solid var(--line);border-radius:14px;margin:0 0 8px}.rx .rxl>summary{cursor:pointer;min-height:48px;padding:10px 16px;font-size:19px;font-weight:700;display:flex;align-items:center;justify-content:space-between;list-style:none}.rx .rxl>summary::-webkit-details-marker{display:none}.rx .rxl>summary::after{content:"+";color:var(--brand2);font-size:24px}.rx .rxl[open]>summary::after{content:"−"}.rx .rxl>div{padding:0 16px 12px}
.rx .rxi{border-top:1px solid var(--line);padding:10px 0}.rx .rxi b{display:block;font-size:18px}.rx .rxi p{margin:2px 0 0;font-size:17px}
.rx .rxi p.rxh{background:var(--warn);border-radius:10px;padding:6px 12px;margin-top:6px;font-size:16px}.rx .rxb td small.rxh{background:var(--warn);color:var(--ink);border-radius:10px;padding:6px 10px;margin-top:6px}
.rx .rxtd{margin:10px 0 0;padding:10px 14px;border-radius:10px;border-inline-start:6px solid light-dark(#b91c1c,#f87171);background:light-dark(#fdecec,#3a1717);font-size:18px;font-weight:700}
.rx .rxl .rxl{margin-top:12px}.rx .rxa{font-size:24px;font-weight:800;line-height:1.35;margin:0 0 8px}.rx .rxa.dg{color:light-dark(#9b1c1c,#fca5a5)}.rx .rxst{font-size:17px;margin:4px 0;padding-inline-start:20px}
.rx .rxp{border-collapse:collapse;width:100%;table-layout:fixed;text-align:center;font-size:17px;margin:4px 0 14px}.rx .rxp th{font-size:15px;color:var(--mute);font-weight:600}.rx .rxp td,.rx .rxp th{border:1px solid var(--line);padding:4px 2px}.rx .rxp b{display:block;white-space:nowrap}.rx .rxck{display:flex;flex-wrap:wrap;gap:6px 18px}.rx .rxck label{display:inline-flex;align-items:center;gap:8px;min-height:44px;margin:0!important}.rx .rxck input{width:22px;height:22px;min-height:0}
.rx .rxx{border-radius:12px;padding:10px 14px;margin:8px 0;background:var(--soft);border-inline-start:6px solid light-dark(#64748b,#94a3b8)}.rx .rxx>b{display:block;font-size:18px}.rx .rxx ul{margin:4px 0 0;padding-inline-start:20px;font-size:19px}.rx .rxx small{color:var(--mute)}.rx .rxx.no{border-color:light-dark(#b91c1c,#f87171)}.rx .rxx.mid{border-color:light-dark(#b45309,#fbbf24)}.rx .rxx.ok{border-color:light-dark(#15803d,#4ade80)}.rx select{width:100%;min-height:48px}
.rx fieldset{border:0;padding:0;margin:12px 0 0;min-width:0}.rx legend{font-weight:600;padding:0;margin-bottom:6px}
@media(max-width:600px){.rx .rxb td:first-child{width:38%}.rx .rxd{padding:12px}.rx .rxb td,.rx .rxb th{padding-inline:6px}.rx .rxp{font-size:15px}}`;

// ---------- pure functions (no DOM) ----------
const r1=x=>Math.round(x*10)/10;
/* Cockcroft-Gault. Input checks follow the reference code that came with the dataset. */
function cg({age,wt,ht,scr,unit,sex}){
 const miss=[["อายุ",age],["เพศ",sex],["น้ำหนัก",wt],["SCr",scr]].filter(x=>x[1]==null||x[1]==="").map(x=>x[0]);
 if(miss.length===4)return{empty:true};
 if(miss.length)return{err:"ข้อมูลไม่ครบ ยังขาด "+miss.join(", ")};
 if(!Number.isInteger(age)||age<18||age>120)return{err:"อายุต้องเป็นจำนวนเต็ม 18-120 ปี (สูตรนี้ใช้กับผู้ใหญ่)"};
 if(!(wt>=20&&wt<=300))return{err:"น้ำหนักนอกช่วง 20-300 kg ตรวจค่าที่กรอก"};
 if(ht!=null&&!(ht>=100&&ht<=230))return{err:"ส่วนสูงนอกช่วง 100-230 cm ตรวจค่าที่กรอก"};
 const s=unit==="umol"?scr/88.4:scr;
 if(!(s>=0.2&&s<=20))return{err:`SCr เท่ากับ ${+s.toFixed(2)} mg/dL ผิดปกติมาก อาจเลือกหน่วยผิด (mg/dL กับ µmol/L)`};
 const cr=(140-age)*wt/(72*s)*(sex==="F"?.85:1),o={scr:s,cr};
 if(ht){o.bsa=Math.sqrt(ht*wt/3600);o.crn=cr*1.73/o.bsa;o.bmi=wt/(ht/100)**2}
 return o;
}
/* Cross-allergy. x = data, key = the drug that caused the reaction, many = reacted to NSAIDs of two or more chemical groups (or asthma/chronic urticaria).
   A pair that no row describes is "unk": silence in the sources is never shown as safe. */
const XL=["r1","sim","some","pen","grp","x","alt","unk","none","diff"];
function cross(x,key,many){
 const k=x.d.beta.some(d=>d[0]===key)?"beta":x.d.ns.some(d=>d[0]===key)?"ns":null;if(!k)return null;
 const R=x.r.filter(r=>r.k===k),pair=(r,a,b)=>r.b.length?(r.a.includes(a)&&r.b.includes(b))||(r.a.includes(b)&&r.b.includes(a)):r.a.includes(a)&&r.a.includes(b);
 return x.d[k].filter(d=>d[0]!==key).map(([id,n,h])=>{
  if(k==="ns"){const r=R.filter(r=>many?(r.l==="x"||r.l==="alt")&&r.a.includes(id):r.l==="grp"&&pair(r,key,id));return{id,n,h,l:r.length?r[0].l:many?"unk":"diff",ids:r.map(y=>y.i)}}
  const r=R.filter(r=>pair(r,key,id)).sort((a,b)=>XL.indexOf(a.l)-XL.indexOf(b.l));
  return{id,n,h,l:r.length?r[0].l:"unk",ids:r.filter(y=>y.l===r[0].l).map(y=>y.i)}});
}
const inside=(r,v)=>(r[0]==null||(r[1]?v>=r[0]:v>r[0]))&&(r[2]==null||(r[3]?v<=r[2]:v<r[2]));
/* Which rows of one table fit the value. Never says "no adjustment": a value outside every row returns "out". */
function pick(rows,val){
 const v=r1(val),hit=rows.filter(x=>inside(x.r,v));
 if(hit.length)return{st:hit.length>1?"multi":"in",ids:hit.map(x=>x.i)};
 let lo=null,hi=null;
 for(const x of rows){if(x.r[2]!=null&&x.r[2]<=v&&(!lo||x.r[2]>lo.r[2]))lo=x;if(x.r[0]!=null&&x.r[0]>=v&&(!hi||x.r[0]<hi.r[0]))hi=x}
 if(lo&&hi)return{st:"between",ids:[lo.i,hi.i]};
 const n=lo&&v-lo.r[2]<=1?lo:hi&&hi.r[0]-v<=1?hi:null;
 return n?{st:"near",ids:[n.i]}:{st:"out",ids:[]};
}
/* INR as tenths (3.2 → 32), target "A" 2.0-3.0 or "B" 2.5-3.5. ch = [min %, max %] change of the weekly dose. */
function warf({inr,tg,bleed,once}){
 const [lo,hi]=tg==="B"?[25,35]:[20,30],T=tg==="B"?"2.5-3.5":"2.0-3.0",f=(inr/10).toFixed(1);
 if(bleed==="severe")return{t:"เลือดออกรุนแรง: ใช้แนวทางฉุกเฉิน แจ้งแพทย์ทันที",dg:1,ids:["W039","W015"],st:["vitamin K1 10 mg ฉีดเข้าหลอดเลือดดำช้าๆ ร่วมกับ FFP ตามความรุนแรง ให้ vitamin K1 ซ้ำได้ทุก 12 ชม.","ติดต่อขอ PCC พร้อมกัน ใช้กับทุกค่า INR","หากส่งต่อหรือขอใช้ 4-factor PCC ให้ปรับขนาดตามค่า INR และน้ำหนักตัวตามเอกสารกำกับยาของผลิตภัณฑ์นั้น"]};
 if(bleed==="minor")return{t:"มีเลือดออกเล็กน้อย: ปรึกษาแพทย์ก่อนปรับยา",dg:1,ids:[],st:["แถวปรับยาในข้อมูลชุดนี้ใช้กับผู้ที่ไม่มีเลือดออกเท่านั้น จึงไม่แสดงขนาดที่ปรับ"]};
 if(inr>=lo&&inr<=hi)return{t:`INR ${f} อยู่ในเป้าหมาย: ใช้ขนาดเดิม`,ids:["W022"],ch:[0,0],st:["ตรวจ INR อย่างน้อยทุก 4 สัปดาห์เมื่อขนาดคงที่"]};
 const d=inr<lo?lo-inr:inr-hi,fix="หาสาเหตุที่ INR ผิดช่วงก่อนปรับยาทุกครั้ง";
 if(d<=5&&once==null)return{ask:1,t:"ตอบอีก 1 ข้อก่อน",ids:["W034"],st:[`INR ${f} ผิดช่วงไม่เกิน 0.5 ต้องรู้ก่อนว่าเคยคงที่และผิดช่วงครั้งแรกหรือไม่`]};
 if(d<=5&&once)return{t:"ใช้ขนาดเดิม และตรวจ INR ซ้ำใน 1-2 สัปดาห์",ids:["W034","W041"],ch:[0,0],st:["เข้าเงื่อนไข INR เคยคงที่ ผิดช่วงครั้งเดียวไม่เกิน 0.5",fix]};
 const re="ตรวจ INR ซ้ำภายใน 1 สัปดาห์หลังปรับขนาด";
 if(inr<lo){
  const b=tg==="B"?["แถวนี้ในแนวทางไม่ได้แยกเป้าหมาย 2.5-3.5 ผู้ป่วยกลุ่มนี้อยู่ต่ำกว่าเป้ามากกว่า ให้แพทย์พิจารณาร่วม"]:[];
  if(inr<15)return{t:"เพิ่มขนาดต่อสัปดาห์ 10-20%",ids:["W032","W021","W024","W041"],ch:[10,20],st:[fix,re,...b]};
  if(inr<20)return{t:"เพิ่มขนาดต่อสัปดาห์ 5-10% หรือยังไม่ปรับแต่ตรวจ INR ถี่ขึ้น",ids:["W033","W021","W024","W041"],ch:[5,10],st:[fix,re,...b]};
  return{t:`ไม่มีแถวสำหรับ INR ${f} ที่เป้าหมาย ${T}`,none:1,ids:["W025","W041"],st:["ไม่ได้แปลว่าไม่ต้องปรับ ให้ปรึกษาแพทย์",fix]};
 }
 const k="ไม่ให้ vitamin K ที่ช่วงนี้";
 /* Target 2.5-3.5: the guideline's 3.1-3.9 row is for 2.0-3.0 only and the 4.0-4.4 row doesn't name a target, so no dose is worked out. */
 if(tg==="B"&&inr<=44)return{t:"ปรึกษาแพทย์หรือเภสัชกรก่อนปรับยา",none:1,ids:["W057",inr<40?"W035":"W036","W041"],st:[`แนวทางไม่มีขนาดที่ปรับสำหรับ INR ${f} ที่เป้าหมาย ${T} โดยเฉพาะ ไม่ได้แปลว่าไม่ต้องปรับ`,...(inr<40?[]:["แถว INR 4.0-4.4 ในแนวทางให้หยุด 1 วันแล้วเริ่มใหม่ลด 10% แต่ไม่ได้ระบุว่าใช้กับเป้าหมายนี้"]),k,fix]};
 if(inr<40)return{t:"ลดขนาดต่อสัปดาห์ 5-10% ไม่ต้องหยุดยา",ids:["W035","W057","W021","W041"],ch:[-10,-5],st:[k,fix,re]};
 if(inr<=44)return{t:"หยุดยา 1 วัน แล้วเริ่มใหม่ลดขนาดต่อสัปดาห์ 10%",ids:["W057","W036","W021","W041"],ch:[-10,-10],st:[k,"เริ่มยาใหม่เมื่อ INR กลับเข้าช่วง",fix,re]};
 const hr="ให้ vitamin K1 1-2.5 mg รับประทาน เฉพาะผู้ที่เสี่ยงเลือดออกสูง ไม่ให้เป็นประจำ",vk="รพ. มี vitamin K1 เฉพาะชนิดฉีด ถ้าต้องให้ทางปาก ให้เภสัชกรดูดยาฉีดตามขนาดมาให้รับประทาน ห้ามเปลี่ยนเป็นฉีดเข้าหลอดเลือดดำเอง เพราะเสี่ยง anaphylaxis";
 if(inr<50)return{t:"หยุดยา 1 วัน แล้วเริ่มใหม่ลดขนาดต่อสัปดาห์ 10%",ids:["W058","W040","W060","W021","W041"],ch:[-10,-10],st:[hr,vk,"เริ่มยาใหม่เมื่อ INR กลับเข้าช่วง",fix,re]};
 if(inr<90)return{t:"หยุดยา 2 วัน แล้วเริ่มใหม่ลดขนาดต่อสัปดาห์ราว 20%",dg:1,ids:["W058","W040","W060","W021","W041"],ch:[-20,-20],st:[hr,vk,"ติดตาม INR ใกล้ชิดจนกลับเข้าช่วงก่อนเริ่มยาใหม่",fix,re]};
 if(inr<=100)return{t:"หยุดยา และติดตาม INR ใกล้ชิด",dg:1,none:1,ids:["W058","W040","W060","W041"],st:["แนวทางไม่ให้จำนวนวันที่หยุดหรือขนาดที่ลดในช่วง 9.0-10.0 ให้แพทย์กำหนด",hr,vk,fix]};
 return{t:"หยุดยา และให้ vitamin K1 2.5-5 mg รับประทาน",dg:1,none:1,ids:["W059","W040","W060","W041"],st:[vk,"ถ้า INR ยังสูงให้ซ้ำ 1-2 mg ติดตาม INR ใกล้ชิด","แนวทางไม่ให้ขนาดที่ลดเมื่อเริ่มยาใหม่ ให้แพทย์กำหนด",fix]};
}
/* Whole-number arithmetic in half-milligrams, so 1.5 and 2.5 mg stay exact. */
function tabs(u,st,half){
 let best=null;const S=st.map(s=>s*2),step=half?.5:1;
 const go=(k,left,used)=>{
  if(k===S.length){if(left)return;const n=used.reduce((a,x)=>a+x[1],0);if(n>4)return;const sc=used.length*10+n+(used.some(x=>x[1]%1)?1.5:0);if(!best||sc<best.sc)best={sc,used:[...used]};return}
  for(let c=0;c*S[k]<=left&&c<=4;c+=step)go(k+1,left-c*S[k],c?[...used,[st[k],c]]:used);
 };go(0,u,[]);return best;
}
function plan(week,ch,st,half){
 const lo=week*(1+ch[0]/100)*2,hi=week*(1+ch[1]/100)*2,tol=ch[0]===ch[1]?week*.025*2:0,cap=week*.8*2;
 let L=lo-tol-1e-9,H=hi+tol+1e-9;if(ch[0]===-20)L=cap-1e-9,H=week*.85*2+1e-9;
 const day={};for(let u=1;u<=40;u++){const t=tabs(u,st,half);if(t)day[u]=t}
 const U=Object.keys(day).map(Number),out=[];
 for(const a of U)for(const b of U)if(b>=a&&b-a<=4)for(let k=a===b?0:1;k<=(a===b?0:6);k++){
  const tot=a*(7-k)+b*k;if(tot<L||tot>H)continue;
  const kinds=new Set([...day[a].used,...(k?day[b].used:[])].map(x=>x[0])).size,pills=day[a].sc%10*(7-k)+(k?day[b].sc%10*k:0);
  out.push({a,b,k,tot:tot/2,pct:(tot/2/week-1)*100,sc:kinds*30+(b-a)*4+pills/3+Math.abs(tot-(lo+hi)/2)*2});
 }
 out.sort((x,y)=>x.sc-y.sc);const seen=new Set(),res=[];
 for(const o of out){if(seen.has(o.tot))continue;seen.add(o.tot);res.push(o);if(res.length===3)break}
 const few={1:[3],2:[2,6],3:[0,3,5]};
 return res.map(o=>{const nb=o.k,m=Math.min(nb,7-nb),mark=few[m]||[],bIsFew=nb<=3;
  return{tot:o.tot,pct:o.pct,days:[0,1,2,3,4,5,6].map(i=>{const u=!nb?o.a:mark.includes(i)===bIsFew?o.b:o.a;return{mg:u/2,t:day[u].used}})}});
}

// ---------- data and shared markup ----------
let dp=null;const load=()=>dp||(dp=fetch("data/drugref.json").then(r=>{if(!r.ok)throw new Error("rx");return r.json()}).catch(e=>{dp=null;throw e}));
const ALIAS={"Sulfamethoxazole + trimethoprim":"cotrimoxazole co-trimoxazole bactrim smx tmp","Amoxicillin + clavulanate":"augmentin co-amoxiclav clavulanic","Acyclovir":"aciclovir","Acyclovir (ฉีด)":"aciclovir injection","Zidovudine + lamivudine":"azt 3tc","Tenofovir disoproxil fumarate":"tdf viread","Tenofovir DF + emtricitabine":"tdf ftc prep","Tenofovir DF + emtricitabine + efavirenz":"tdf ftc efv","Piperacillin + tazobactam":"tazocin","Ampicillin + sulbactam":"unasyn","Methotrexate":"mtx","Cefalexin":"cephalexin","Colistimethate sodium":"colistin","Cefotaxime":"claforan","Paracetamol":"acetaminophen","Ibuprofen และ NSAIDs อื่น":"nsaid naproxen diclofenac","Oseltamivir":"tamiflu","Enoxaparin":"lmwh"};
const MON=["ม.ค.","ก.พ.","มี.ค.","เม.ย.","พ.ค.","มิ.ย.","ก.ค.","ส.ค.","ก.ย.","ต.ค.","พ.ย.","ธ.ค."];
const thd=s=>{const[y,m,d]=s.split("-").map(Number);return`${d} ${MON[m-1]} ${(y+543)%100}`};
const NOCOV="ไม่ได้แปลว่าไม่ต้องปรับขนาด ต้องตรวจสอบกับเอกสารอ้างอิงหรือ Monograph ล่าสุด";
const BADGE='<span class="rxt">เภสัชกรตรวจแล้ว</span>';
const num=e=>{const s=e.value.trim();if(e.validity.badInput)return NaN;return s===""?null:Number(s)};
let A,esc,D;
const srcLi=(s,x="")=>{const[n,ed,u,rd]=D.src[s];return`<li>${esc(n)}. ${esc(ed)}${x?` · ใช้กับ ${esc(x)}`:""} · อ่านเมื่อ ${thd(rd)}${u?` · <a href="${esc(u)}" target="_blank" rel="noopener noreferrer">เปิดแหล่งอ้างอิง</a>`:" · ไม่มีลิงก์ ดูจากเล่มตามหน้าที่ระบุ"}</li>`};
function refs(list){ // [[source index, label]]
 const m=new Map();for(const[s,l]of list){if(!m.has(s))m.set(s,[]);if(l)m.get(s).push(l)}
 return`<details class="rxr"><summary>แหล่งอ้างอิง${m.size>1?` (${m.size})`:""}</summary><ol>${[...m].map(([s,l])=>srcLi(s,m.size>1?[...new Set(l)].join(", "):"")).join("")}</ol></details>`}
const item=(t,v,s,n="")=>`<div class="rxi"><b>${esc(t)}</b><p>${esc(v)}</p>${n?`<p class="rxh">${esc(n)}</p>`:""}${refs([[s]])}</div>`;
const err=(el,go)=>{el.innerHTML='<p class="dload">โหลดข้อมูลยาไม่สำเร็จ ลองใหม่อีกครั้ง <button type="button" class="btn ghost">ลองใหม่</button></p>';el.querySelector("button").onclick=go};
const press=(box,b)=>{for(const x of box.querySelectorAll("button"))x.setAttribute("aria-pressed",String(x===b))};
const seg=(id,label,opts,cur)=>`<fieldset><legend>${label}</legend><div class="seg" data-seg="${id}">${opts.map(([k,t])=>`<button type="button" data-v="${k}" aria-pressed="${k===cur}">${t}</button>`).join("")}</div></fieldset>`;

/* Searches the covered drugs first, then the hospital formulary, so a drug we have no data for is named as not covered. */
async function finder(names){
 let fm=[];try{fm=(await A.getFormulary()).d}catch{}
 const norm=s=>s.toLowerCase().replace(/\s+/g," ").trim(),key=names.map(n=>norm(n+" "+(ALIAS[n]||"")));
 const syn={};for(const o of fm)if(o[3]){const i=names.findIndex(n=>norm(n)===norm(o[2]));if(i>=0)key[i]+=" "+norm(o[3])}
 const base=names.map(n=>norm(n).split(/[ (]/)[0]);
 for(const o of fm){const n=o[2].replace(/\s+/g," ").trim();if(n.length<=60&&!syn[norm(n)])syn[norm(n)]=n}
 return q=>{const t=norm(q).split(" ").filter(Boolean);if(!t.length)return[];
  const a=names.map((n,i)=>i).filter(i=>t.every(w=>key[i].includes(w))).sort((x,y)=>(norm(names[y]).startsWith(t[0])?1:0)-(norm(names[x]).startsWith(t[0])?1:0)).map(i=>({n:names[i],ok:1}));
  const b=Object.entries(syn).filter(([k])=>t.every(w=>k.includes(w))&&!names.some(n=>norm(n)===k)&&!(base.includes(k.split(/[ (]/)[0]))).map(([,n])=>({n,ok:0}));
  return[...a.slice(0,8),...b.slice(0,Math.max(2,6-a.length))]}
}

// ---------- renal ----------
const RS={sel:[]};
async function renal(el){
 const find=await finder(D.renal.map(g=>g.n));
 el.innerHTML=`<div class="grid2"><form class="panel" data-f autocomplete="off"><h3>1. ค่าไตของผู้ป่วย</h3>
  <div class="row"><div><label for="rxage">อายุ (ปี)</label><input id="rxage" type="number" inputmode="numeric" min="18" max="120" step="1"></div><div><label for="rxsex">เพศ</label><select id="rxsex"><option value="">เลือก</option><option value="M">ชาย</option><option value="F">หญิง</option></select></div></div>
  <div class="row"><div><label for="rxwt">น้ำหนัก (kg)</label><input id="rxwt" type="number" inputmode="decimal" min="20" max="300" step="any"></div><div><label for="rxht">ส่วนสูง (cm) ถ้ามี</label><input id="rxht" type="number" inputmode="decimal" min="100" max="230" step="any"></div></div>
  <div class="row"><div><label for="rxscr">SCr</label><input id="rxscr" type="number" inputmode="decimal" min="0" step="any"></div><div><label for="rxu">หน่วย SCr</label><select id="rxu"><option value="mg">mg/dL</option><option value="umol">µmol/L</option></select></div></div>
  <label for="rxeg">eGFR จากแล็บ (mL/min/1.73 m²) ถ้ามี</label><input id="rxeg" type="number" inputmode="decimal" min="1" max="200" step="any">
  ${seg("dl","การฟอกไต",[["","ไม่ฟอก"],["HD","ฟอกเลือด (HD)"],["PD","ฟอกช่องท้อง (PD)"]],"")}
  <p class="rxe" role="alert" data-e></p></form><div class="panel" data-k aria-live="polite"></div></div>
  <h3>2. เลือกยา (เลือกได้หลายตัว)</h3><div class="rxs"><input type="search" data-q placeholder="พิมพ์ชื่อยา เช่น metformin, augmentin" aria-label="ค้นหายา"><ul class="rxo" data-o></ul></div><div class="rxc" data-c></div>
  <div data-r aria-live="polite"></div>`;
 const g=s=>el.querySelector(s),F=g("[data-f]"),val={};let dl="",opts=[];
 function calc(){
  const p={age:num(g("#rxage")),sex:g("#rxsex").value||null,wt:num(g("#rxwt")),ht:num(g("#rxht")),scr:num(g("#rxscr")),unit:g("#rxu").value},eg=num(g("#rxeg"));
  const o=cg(p),e=[];if(o.err)e.push(o.err);const egOk=eg!=null&&eg>=1&&eg<=200;if(eg!=null&&!egOk)e.push("eGFR ต้องอยู่ในช่วง 1-200 ตรวจค่าที่กรอก");
  g("[data-e]").textContent=e.join(" · ");
  val.crcl=o.cr;val.crn=o.crn;val.egfr=egOk?eg:undefined;val.dl=dl;val.bad=!!o.err;val.badE=eg!=null&&!egOk;
  const K=[];
  if(dl)K.push(`<div><b>ฟอกไต</b><span class="v">${dl==="HD"?"HD":"PD"}</span><p>ผู้ที่ฟอกไตใช้เฉพาะแถวของการฟอกไต CrCl จาก SCr ใช้แทนไม่ได้</p></div>`);
  if(o.cr!=null){
   const s=`(140 − ${p.age}) × ${p.wt} ÷ (72 × ${+o.scr.toFixed(2)})${p.sex==="F"?" × 0.85":""} = ${r1(o.cr).toFixed(1)}`;
   K.push(`<div><b>CrCl (Cockcroft-Gault)</b><span class="v">${r1(o.cr).toFixed(1)} <small>mL/min</small></span><p>${s}${p.unit==="umol"?` · SCr ${p.scr} µmol/L ÷ 88.4 = ${+o.scr.toFixed(2)} mg/dL`:""}</p><p>ใช้ได้เมื่อ creatinine คงที่เท่านั้น</p></div>`);
   if(o.crn)K.push(`<div><b>CrCl ต่อ 1.73 m²</b><span class="v">${r1(o.crn).toFixed(1)} <small>mL/min/1.73 m²</small></span><p>${r1(o.cr).toFixed(1)} × 1.73 ÷ BSA ${o.bsa.toFixed(2)} m² (Mosteller) ใช้กับยาที่ฉลากเขียนหน่วยนี้</p></div>`);
   if(o.bmi>=30)K.push(`<div><b>BMI ${o.bmi.toFixed(1)} kg/m²</b><p>แหล่งอ้างอิงไม่ได้ให้กฎเดียวว่าใช้น้ำหนักใดใน Cockcroft-Gault เมื่อผู้ป่วยอ้วน ค่าข้างบนคิดจากน้ำหนักที่กรอก ให้เภสัชกรเลือกน้ำหนักเอง</p></div>`);
  }
  if(egOk)K.push(`<div><b>eGFR จากแล็บ</b><span class="v">${eg} <small>mL/min/1.73 m²</small></span><p>ใช้กับยาที่ฉลากเขียน eGFR เท่านั้น ใช้แทน CrCl ไม่ได้</p></div>`);
  g("[data-k]").innerHTML=`<h3>ค่าที่ใช้เทียบตาราง</h3>${K.length?`<div class="rxk">${K.join("")}</div>`:'<p class="saved">กรอกอายุ เพศ น้ำหนัก และ SCr เพื่อคำนวณ CrCl หรือกรอก eGFR จากแล็บ ถ้าไม่กรอก ยังดูตารางของยาทั้งหมดได้</p>'}`;
  show();
 }
 function card(n){
  const G=D.renal.find(x=>x.n===n);
  if(!G)return`<article class="rxd"><header><b>${esc(n)}</b></header><div class="rxv no"><p><b>ยังไม่ครอบคลุม</b></p><p>${NOCOV}</p></div></article>`;
  const mark={},V=[];let no=0;
  const lab=i=>G.r.find(x=>x.i===i).b;
  if(dl){
   const h=G.r.filter(x=>(x.dl||[]).includes(dl));for(const x of h)mark[x.i]=x.a?"al":"on";
   for(const x of h)if(x.a){no=1;V.push(`ผู้ที่ฟอก ${dl}: ${x.d} (${D.src[x.s][0]})`)}
   if(!h.length){no=1;V.push(`ไม่มีแถวสำหรับผู้ที่ฟอก ${dl} ในข้อมูลนี้ ${NOCOV}`)}
   else if(h.some(x=>!x.a))V.push(`ผู้ที่ฟอก ${dl}: ดูแถวที่ทำเครื่องหมาย`);
  }else{
   const T={};for(const x of G.r)if(x.r&&!x.a){(T[(x.g||"")+"|"+x.k]=T[(x.g||"")+"|"+x.k]||[]).push(x)}
   const need=new Set,out={};
   for(const[k,rows]of Object.entries(T)){
    const kd=rows[0].k,grp=rows[0].g?`${rows[0].g}: `:"",v=val[kd];
    if(v==null){need.add(kd==="egfr"?"ฉลากใช้ eGFR ให้กรอก eGFR จากแล็บ (ใช้ CrCl แทนไม่ได้)":val.crcl!=null?"ฉลากใช้ CrCl ต่อ 1.73 m² ให้กรอกส่วนสูงเพื่อแปลงค่า":kd==="crn"?"ฉลากใช้ CrCl ต่อ 1.73 m² ให้กรอกอายุ เพศ น้ำหนัก ส่วนสูง และ SCr":"ฉลากใช้ CrCl ให้กรอกอายุ เพศ น้ำหนัก และ SCr");continue}
    const p=pick(rows,v),u=kd==="egfr"?"eGFR":kd==="crn"?"CrCl ต่อ 1.73 m²":"CrCl",vt=`${u} ${r1(v)}`;
    for(const i of p.ids)mark[i]=p.st==="in"?"on":"mid";
    if(p.st==="in")V.push(`${grp}${vt} ตรงกับแถว ${lab(p.ids[0])}`);
    else if(p.st==="multi")V.push(`${grp}${vt} ตรงมากกว่า 1 แถว เพราะช่วงในฉลากซ้อนกัน ให้เภสัชกรเลือก`);
    else if(p.st==="between")V.push(`${grp}${vt} อยู่ระหว่างสองแถวในตาราง ให้เภสัชกรเลือก`);
    else if(p.st==="near")V.push(`${grp}${vt} อยู่ใกล้ขอบของแถว ${lab(p.ids[0])} แต่ไม่ตรงพอดี ให้เภสัชกรตัดสิน`);
    else{no=1;(out[vt]=out[vt]||[]).push(rows[0].g||"")}
   }
   for(const x of G.r)if(x.a&&x.r&&val[x.k]!=null&&inside(x.r,r1(val[x.k]))){no=1;for(const i in mark)mark[i]="dis";mark[x.i]="al";V.unshift(`CrCl ${r1(val[x.k])}: ${x.d} (${D.src[x.s][0]}) แหล่งอ้างอิงขัดกัน ให้เภสัชกรและแพทย์เลือกก่อนใช้`)}
   for(const[vt,gs]of Object.entries(out)){const l=gs.filter(Boolean).join(", ");V.push(`${vt} อยู่นอกทุกช่วงในตาราง${l?` (${l})`:""} ${NOCOV}`)}
   for(const t of need)V.push(t);
   if(need.size)no=1;
  }
  if(!dl){const w=[...new Set(G.r.filter(x=>!x.r&&!x.dl&&x.k!=="text").map(x=>D.why[x.k]))];for(const t of w)V.push(`${t} จึงไม่เลือกแถวให้ ให้เภสัชกรเลือกเอง`);
   if(!w.length&&G.r.every(x=>x.k==="text"||x.dl&&!x.r))V.push("ฉลากไม่ให้ช่วงตัวเลข อ่านข้อความในตารางแล้วใช้ดุลยพินิจ")}
  if(G.r.some(x=>x.m.startsWith("eGFR (mL/min)")))V.push("ฉลากนี้เขียน eGFR หน่วย mL/min ไม่ได้ปรับต่อ 1.73 m² ระวังในผู้ที่ตัวเล็กหรือตัวใหญ่มาก");
  if(n==="Carboplatin")V.push("คำนวณขนาดจริงในแอป ARH Chemo Dose หน้านี้ไม่คำนวณให้");
  const parts=G.r.map(x=>(x.n||"").split("; ").filter(Boolean)),cnt={};for(const p of parts)for(const s of new Set(p))cnt[s]=(cnt[s]||0)+1;
  const all=G.r.length>1?Object.keys(cnt).filter(s=>cnt[s]===G.r.length):[];const metrics=[...new Set(G.r.map(x=>x.m))];
  return`<article class="rxd"><header><b>${esc(n)}</b><small>${esc(G.f.join(" / "))}</small>${BADGE}</header>${G.w?`<p class="rxtd">คำเตือน: ${esc(G.w)}</p>`:""}
   <div class="rxv${no?" no":""}">${V.map(t=>`<p>${esc(t)}</p>`).join("")}</div>
   <table class="rxb"><thead><tr><th>${metrics.length===1?esc(metrics[0]):"ระดับไต"}</th><th>ขนาดยาตามแหล่งอ้างอิง</th></tr></thead><tbody>${G.r.map((x,i)=>{const own=parts[i].filter(s=>!all.includes(s)),m=mark[x.i];
    return`<tr data-id="${x.i}"${m?` class="${m==="on"?"on":"mid"}"`:""}><td><b>${esc(x.b)}</b>${metrics.length>1?`<small>${esc(x.m)}</small>`:""}${m?`<span class="mk">${{on:"✓ ตรงกับผู้ป่วย",al:"คำเตือนสำหรับผู้ป่วยรายนี้",dis:"แหล่งอ้างอิงขัดกัน ให้เภสัชกรเลือก"}[m]||"ใกล้เคียง ให้เภสัชกรเลือก"}</span>`:""}</td><td>${esc(x.d)}${own.length?`<small>${esc(own.join(" · "))}</small>`:""}</td></tr>`}).join("")}</tbody></table>
   ${all.length?`<ul class="rxn">${all.map(s=>`<li>${esc(s)}</li>`).join("")}</ul>`:""}
   ${refs(G.r.map(x=>[x.s,x.b]))}</article>`}
 function show(){
  g("[data-c]").innerHTML=RS.sel.map(n=>`<button type="button" data-n="${esc(n)}" aria-label="เอา ${esc(n)} ออก">${esc(n)} ✕</button>`).join("");
  g("[data-r]").innerHTML=RS.sel.length?RS.sel.map(card).join(""):`<p class="saved">มีข้อมูล ${D.renal.length} ยา ยาที่ค้นไม่พบแปลว่ายังไม่ครอบคลุม ${NOCOV}</p>`;
 }
 const add=n=>{if(!RS.sel.includes(n))RS.sel.unshift(n);const q=g("[data-q]");q.value="";opts=[];g("[data-o]").innerHTML="";show();q.focus()};
 let tm;const sug=()=>{const q=g("[data-q]").value;opts=find(q);g("[data-o]").innerHTML=opts.length?opts.map((o,i)=>`<li><button type="button" data-i="${i}"><span>${esc(o.n)}</span>${o.ok?"":"<small>ยังไม่ครอบคลุม</small>"}</button></li>`).join(""):q.trim()?`<li><button type="button" disabled style="cursor:default;opacity:1"><span><b>ยังไม่ครอบคลุม</b> ไม่พบ “${esc(q.trim())}” ${NOCOV}</span></button></li>`:""};
 g("[data-q]").addEventListener("input",()=>{clearTimeout(tm);tm=setTimeout(sug,120)});
 g("[data-q]").addEventListener("keydown",e=>{if(e.key==="Enter"){e.preventDefault();clearTimeout(tm);sug();if(opts[0])add(opts[0].n)}});
 g("[data-o]").addEventListener("click",e=>{const b=e.target.closest("button[data-i]");if(b)add(opts[+b.dataset.i].n)});
 g("[data-c]").addEventListener("click",e=>{const b=e.target.closest("button");if(b){RS.sel=RS.sel.filter(n=>n!==b.dataset.n);show()}});
 F.addEventListener("submit",e=>e.preventDefault());F.addEventListener("input",calc);F.addEventListener("change",calc);
 F.addEventListener("click",e=>{const b=e.target.closest("[data-seg] button");if(!b)return;dl=b.dataset.v;press(b.parentElement,b);calc()});
 calc();
}

// ---------- warfarin ----------
function warfarin(el){
 const W=Object.fromEntries(D.warf.map(r=>[r.i,r])),st={bleed:"none",tg:"A",once:null},REF=["W013","W014","W036","W037","W038"];
 /* Rows kept for reference only (another row is the one in use) fold away, so they aren't read as instructions. */
 const list=r=>{const a=r.filter(x=>!REF.includes(x.i)),b=r.filter(x=>REF.includes(x.i)),h=l=>l.map(x=>item(x.t,x.v,x.s,x.n)).join("");return h(a)+(b.length?`<details class="rxl" data-ref><summary>แถวอ้างอิง ไม่ใช่แถวที่ใช้จริง (${b.length})</summary><div>${h(b)}</div></details>`:"")};
 const grp=(t,f)=>`<details class="rxl"><summary>${t}</summary><div>${list(D.warf.filter(f))}</div></details>`;
 el.innerHTML=`<div class="grid2"><form class="panel" data-f autocomplete="off"><h3>ปรับขนาดตาม INR</h3>
  ${seg("bleed","1. มีเลือดออกหรือไม่",[["none","ไม่มี"],["minor","เล็กน้อย"],["severe","รุนแรง"]],"none")}
  ${seg("tg","2. เป้าหมาย INR",[["A","2.0-3.0"],["B","2.5-3.5"]],"A")}
  <fieldset><legend>3. ความแรงเม็ดยาที่ใช้</legend><div class="rxck">${[2,3,5].map(s=>`<label><input type="checkbox" data-s="${s}" checked> ${s} mg</label>`).join("")}<label><input type="checkbox" data-half> ใช้ครึ่งเม็ดได้</label></div></fieldset>
  <div class="row"><div><label for="rxinr">4. INR ปัจจุบัน</label><input id="rxinr" type="number" inputmode="decimal" min="0.5" max="30" step="0.1"></div><div><label for="rxwk">5. ขนาดต่อสัปดาห์ (mg)</label><input id="rxwk" type="number" inputmode="decimal" min="3.5" max="140" step="0.5"></div></div>
  <div data-ask hidden>${seg("once","INR เคยคงที่ในเป้าหมาย และครั้งนี้ผิดช่วงครั้งแรก?",[["1","ใช่"],["0","ไม่ใช่"]],"")}</div>
  <p class="rxe" role="alert" data-e></p></form><div class="panel" data-r aria-live="polite"></div></div>
  <h3>ข้อมูลอื่นของ warfarin</h3>
  <details class="rxl" data-wi><summary>ยาและอาหารที่มีผลต่อ INR</summary><div><input type="search" class="rxq" placeholder="พิมพ์ชื่อยาภาษาอังกฤษ เช่น amiodarone" aria-label="ค้นหายาที่มีผลต่อ warfarin"><div data-wl></div></div></details>
  ${grp("เป้าหมาย INR ตามข้อบ่งใช้",x=>x.c.startsWith("INR target"))}${grp("เริ่มยาและเปลี่ยนจาก heparin",x=>/^(Dosing|Conversion)/.test(x.c))}${grp("ติดตาม INR",x=>/^(Monitoring|Clinic)/.test(x.c))}${grp("หัตถการและ bridging",x=>/^(Procedure|Bridging)/.test(x.c))}${grp("ตั้งครรภ์และให้นม",x=>/^(Pregnancy|Lactation)/.test(x.c))}${grp("ตาราง INR ผิดช่วงและเลือดออก ทุกแถว",x=>/^(INR high|INR out|INR สูง|Dose adj)/.test(x.c))}`;
 const g=s=>el.querySelector(s);
 function calc(){
  const e=[],v=num(g("#rxinr")),wk=num(g("#rxwk"));let inr=null,week=null;
  if(v!=null){if(!(v>=0.5&&v<=30))e.push("INR ต้องอยู่ในช่วง 0.5-30 ตรวจค่าที่กรอก");else if(Math.abs(v*10-Math.round(v*10))>1e-6)e.push("กรอก INR ทศนิยม 1 ตำแหน่ง");else inr=Math.round(v*10)}
  if(wk!=null){if(!(wk>=3.5&&wk<=140))e.push("ขนาดต่อสัปดาห์นอกช่วง 3.5-140 mg ตรวจว่ากรอกเป็นต่อสัปดาห์ ไม่ใช่ต่อวัน");else week=wk}
  const near=inr!=null&&st.bleed==="none"&&(([lo,hi])=>(inr<lo&&lo-inr<=5)||(inr>hi&&inr-hi<=5))(st.tg==="B"?[25,35]:[20,30]);
  g("[data-ask]").hidden=!near;if(!near&&st.once!=null){st.once=null;press(g('[data-seg="once"]'),null)}
  g("[data-e]").textContent=e.join(" · ");
  const R=g("[data-r]");
  if(inr==null&&st.bleed==="none"){R.innerHTML='<h3>ผลการปรับยา</h3><p class="saved">กรอก INR เพื่อดูการปรับยา ถ้ากรอกขนาดต่อสัปดาห์ด้วย ระบบจะคำนวณขนาดใหม่และตัวอย่างตารางกินยา</p>';return}
  const o=warf({inr,tg:st.tg,bleed:st.bleed,once:st.once});
  let h=`<h3>ผลการปรับยา</h3>${BADGE}<p class="rxa${o.dg?" dg":""}">${esc(o.t)}</p><ul class="rxst">${o.st.map(s=>`<li>${esc(s)}</li>`).join("")}</ul>`;
  if(o.ch&&week!=null){
   const n=x=>+x.toFixed(1);
   if(!o.ch[1]&&!o.ch[0])h+=`<div class="rxv"><p>ขนาดเดิม <b>${week} mg/สัปดาห์</b> (เฉลี่ย ${n(week/7)} mg/วัน)</p></div>`;
   else{
    const[a,b]=o.ch,lo=week*(1+a/100),hi=week*(1+b/100),sg=x=>(x>0?"+":"−")+Math.abs(x)+"%";
    h+=`<div class="rxv"><p>ขนาดใหม่ <b>${a===b?n(lo):`${n(lo)}-${n(hi)}`} mg/สัปดาห์</b></p><p>คิดจาก ${week} mg ${a===b?sg(a):`${sg(a)} ถึง ${sg(b)}`}</p></div>`;
    const S=[...el.querySelectorAll("[data-s]:checked")].map(x=>+x.dataset.s),P=S.length?plan(week,o.ch,S,g("[data-half]").checked):[];
    h+=`<h3>ตัวอย่างตารางกินยา</h3>`;
    if(!S.length)h+='<p class="saved">เลือกความแรงเม็ดยาอย่างน้อย 1 ขนาด</p>';
    else if(!P.length)h+='<p class="saved">จัดด้วยเม็ดยาที่เลือกให้ได้ขนาดในช่วงนี้ไม่ได้ ลองเพิ่มความแรงหรือเลือกใช้ครึ่งเม็ด</p>';
    else{h+=P.map((p,i)=>`<p class="saved">แบบที่ ${i+1}: ${p.tot} mg/สัปดาห์ (${p.pct<0?"ลด":"เพิ่ม"} ${Math.abs(p.pct).toFixed(1)}%)</p><table class="rxp"><thead><tr>${["จ","อ","พ","พฤ","ศ","ส","อา"].map(d=>`<th>${d}</th>`).join("")}</tr></thead><tbody><tr>${p.days.map(d=>`<td><b>${d.mg} mg</b>${d.t.map(([s,c])=>`<div>${s}×${c}</div>`).join("")}</td>`).join("")}</tr></tbody></table>`).join("")+'<p class="saved">เช่น 3×1 คือเม็ด 3 mg จำนวน 1 เม็ด (ความแรง×จำนวนเม็ด) ตารางนี้เป็นการจัดเม็ดยาด้วยการคำนวณ ไม่ได้มาจากแนวทาง ให้แพทย์หรือเภสัชกรเลือก</p>'}
   }
   if(week/7<2||week/7>10)h+=`<div class="rxv no"><p>ขนาดเฉลี่ย ${n(week/7)} mg/วัน อยู่นอกขนาดคงที่ทั่วไป 2-10 mg/วันในฉลาก ตรวจค่าที่กรอกอีกครั้ง</p></div>`;
  }else if(o.ch&&(o.ch[0]||o.ch[1]))h+='<p class="saved">กรอกขนาดต่อสัปดาห์เพื่อคำนวณขนาดใหม่</p>';
  h+=`<details class="rxl" style="margin-top:12px"><summary>ข้อความจากแนวทางที่ใช้</summary><div>${o.ids.length?list(o.ids.map(i=>W[i])):'<p class="saved">ไม่มีแถวในข้อมูลชุดนี้</p>'}</div></details>${o.ids.length?refs(o.ids.map(i=>[W[i].s,W[i].t])):""}`;
  R.innerHTML=h;
 }
 const F=g("[data-f]");F.addEventListener("submit",e=>e.preventDefault());F.addEventListener("input",calc);
 F.addEventListener("click",e=>{const b=e.target.closest("[data-seg] button");if(!b)return;const k=b.parentElement.dataset.seg;st[k]=k==="once"?b.dataset.v==="1":b.dataset.v;press(b.parentElement,b);if(k==="tg"){st.once=null;press(g('[data-seg="once"]'),null)}calc()});
 g("#rxinr").addEventListener("input",()=>{st.once=null;press(g('[data-seg="once"]'),null);calc()});
 const wl=()=>{const q=g("[data-wi] input").value.trim().toLowerCase(),r=D.wi.filter(x=>!q||(x.l+" "+x.h+" "+x.e).toLowerCase().includes(q));
  g("[data-wl]").innerHTML=r.length?r.map(x=>item(x.e,x.l,x.s,x.n)+(x.h&&x.h!=="-"?`<p class="saved">ที่มีในบัญชียา รพ.: ${esc(x.h)}</p>`:"")).join(""):`<div class="rxv no"><p><b>ไม่พบในรายชื่อ</b> ไม่ได้แปลว่าไม่มีผลต่อ warfarin ต้องตรวจสอบกับเอกสารอ้างอิงล่าสุด</p></div>`};
 g("[data-wi] input").addEventListener("input",wl);wl();calc();
}

// ---------- pregnancy and lactation ----------
async function preg(el){
 const find=await finder(D.preg.map(x=>x.n));
 el.innerHTML=`<input type="search" class="rxq" placeholder="พิมพ์ชื่อยา เช่น paracetamol" aria-label="ค้นหายา ตั้งครรภ์และให้นม"><p class="saved">มีข้อมูล ${D.preg.length} ยา</p><div data-r aria-live="polite"></div>`;
 const q=el.querySelector("input"),R=el.querySelector("[data-r]");
 const card=x=>`<article class="rxd"><header><b>${esc(x.n)}</b>${BADGE}</header><table class="rxb"><tbody><tr><td><b>ตั้งครรภ์</b></td><td>${esc(x.p)}</td></tr><tr><td><b>ให้นม</b></td><td>${esc(x.l)}</td></tr></tbody></table>${x.o?`<ul class="rxn"><li>${esc(x.o).replace(/https:\/\/[^\s;<]+/g,u=>`<a href="${u}" target="_blank" rel="noopener noreferrer">เปิดลิงก์</a>`)}</li></ul>`:""}${refs([[x.s]])}</article>`;
 const run=()=>{const s=q.value.trim();if(!s){R.innerHTML=D.preg.map(card).join("");return}
  const f=find(s),ok=f.filter(o=>o.ok).map(o=>D.preg.find(x=>x.n===o.n)),no=f.filter(o=>!o.ok);
  R.innerHTML=ok.map(card).join("")+(ok.length?"":`<article class="rxd"><header><b>${esc(no.length===1?no[0].n:s)}</b></header><div class="rxv no"><p><b>ยังไม่ครอบคลุม</b></p><p>ไม่ได้แปลว่าใช้ได้อย่างปลอดภัย ต้องตรวจสอบกับเอกสารอ้างอิงหรือ Monograph ล่าสุด</p></div></article>`)};
 let tm;q.addEventListener("input",()=>{clearTimeout(tm);tm=setTimeout(run,120)});run();
}

// ---------- allergy ----------
const ALG=[["pen","แพ้ penicillin ไม่ใช่ anaphylaxis",["A001","A003","A004","A006"]],["pena","เคย anaphylaxis จาก penicillin",["A002","A003","A004"]],["cep","แพ้ cephalosporin ไม่ใช่ anaphylaxis",["A007","A008","A003","A004"]],["cepa","เคย anaphylaxis จาก cephalosporin",["A011","A003","A004"]],["scar","ผื่นแพ้ยารุนแรง (SCAR) จาก beta-lactam",["A005"]],["ns","แพ้ NSAID",["A009","A010"]]];
const XT={r1:["side chain (R1) เหมือนหรือใกล้เคียงมาก: เลี่ยง หรือให้แพทย์ทดสอบก่อน","no"],sim:["R1 คล้ายกัน: ระวัง ดูประวัติแพ้ประกอบ","mid"],some:["R1 ต่างกัน แต่มีรายงานแพ้ข้ามบางราย: ระวัง","mid"],pen:["เป็น penicillin เหมือนกัน: เลี่ยง จนกว่าแพทย์จะทดสอบ","no"],grp:["กลุ่มเคมีเดียวกัน: เลี่ยง","no"],x:["ยับยั้ง COX-1: เลี่ยง","no"],alt:["ทางเลือกเมื่อแพ้หลายกลุ่ม: ยังแพ้ได้บางราย","ok"],none:["ไม่พบ R1 ร่วม หรือโอกาสแพ้ข้ามต่ำ","ok"],diff:["ต่างกลุ่มเคมี: ผู้ที่แพ้ตัวเดียวมักทนได้ ต้องให้แพทย์ยืนยันก่อน","ok"],unk:["ข้อมูลไม่พอสรุป: ต้องตรวจสอบกับเอกสารอ้างอิงล่าสุด","un"]};
function crossUI(el){
 const o=l=>l.map(d=>`<option value="${d[0]}">${esc(d[1])}${d[2]?"":" (ไม่มีในบัญชียา รพ.)"}</option>`).join("");let many=null;
 el.innerHTML=`<label for="rxcul">ยาที่เคยแพ้</label><select id="rxcul"><option value="">เลือกยา</option><optgroup label="Penicillin, cephalosporin และ beta-lactam อื่น">${o(D.x.d.beta)}</optgroup><optgroup label="NSAIDs และยาแก้ปวด">${o(D.x.d.ns)}</optgroup></select>
 <div data-m hidden>${seg("m","เคยแพ้ NSAID แบบใด",[["1","ตัวเดียว หรือกลุ่มเดียวกัน"],["2","ตั้งแต่ 2 กลุ่ม หรือมีหืด ริดสีดวงจมูก ลมพิษเรื้อรัง"]],"")}<p class="saved">ถ้าไม่แน่ใจ ให้เลือกข้อหลังไว้ก่อน</p></div><div data-o aria-live="polite" style="margin-top:14px"></div>`;
 const S=el.querySelector("select"),M=el.querySelector("[data-m]"),O=el.querySelector("[data-o]"),A10=D.alg.find(x=>x.i==="A010");
 const run=()=>{const ns=D.x.d.ns.some(d=>d[0]===S.value);M.hidden=!ns;
  if(!S.value){O.innerHTML='<p class="saved">เลือกยาที่แพ้ เพื่อดูว่ายาในบัญชี รพ. ตัวใดควรเลี่ยง</p>';return}
  if(ns&&many==null){O.innerHTML='<p class="saved">ตอบอีก 1 ข้อก่อน คำตอบต่างกันทำให้ยาที่ใช้ได้ต่างกัน</p>';return}
  const res=cross(D.x,S.value,many),ids=[...new Set(res.filter(r=>r.h||["r1","sim","some","grp","x"].includes(r.l)).flatMap(r=>r.ids))],rw=ids.map(i=>D.x.r.find(r=>r.i===i));
  const own=ns&&!many?D.x.r.find(r=>r.l==="grp"&&r.a.includes(S.value)):null;if(own&&!ids.includes(own.i))rw.unshift(own);
  const name=[...D.x.d.beta,...D.x.d.ns].find(d=>d[0]===S.value)[1];
  O.innerHTML=`<article class="rxd"><header><b>เคยแพ้ ${esc(name)}</b>${BADGE}</header><div class="rxv no"><p>${ns?"ถ้าเคยผื่นแพ้ยารุนแรง (SJS/TEN, DRESS) จากยากลุ่มนี้ อย่าใช้ตารางนี้ ให้แพทย์ผู้เชี่ยวชาญตัดสินใจ":"ถ้าเคยผื่นแพ้ยารุนแรง (SJS/TEN, DRESS) ให้เลี่ยง beta-lactam ทั้งหมด ตารางนี้บอกความเหมือนของโครงสร้าง ต้องใช้คู่กับประวัติแพ้ด้านบน"}</p></div>${XL.map(l=>{const g=res.filter(r=>r.l===l&&(r.h||["r1","sim","some","grp","x"].includes(l)));return g.length?`<div class="rxx ${XT[l][1]}"><b>${XT[l][0]}</b><ul>${g.map(r=>`<li>${esc(r.n)}${r.h?"":" <small>ไม่มีในบัญชียา รพ.</small>"}</li>`).join("")}</ul></div>`:""}).join("")}
  <details class="rxl" style="margin-top:12px"><summary>เหตุผลและข้อความจากแหล่งอ้างอิง</summary><div>${rw.map(r=>item(r.t,r.v,r.s)+(r.n?`<p class="saved">${esc(r.n)}</p>`:"")).join("")}${ns&&!many?item(A10.o+" ("+A10.h+")",A10.v,A10.s):""}</div></details></article>`};
 S.addEventListener("change",()=>{many=null;press(el.querySelector('[data-seg="m"]'),null);run()});
 el.addEventListener("click",e=>{const b=e.target.closest('[data-seg="m"] button');if(!b)return;press(b.parentElement,b);many=b.dataset.v==="2";run()});run();
}
function allergy(el){
 el.innerHTML=`${seg("h","ประวัติแพ้ยาของผู้ป่วย",ALG.map(x=>[x[0],x[1]]),"")}<div data-r aria-live="polite" style="margin-top:14px"></div><h3>เทียบแพ้ข้ามกลุ่มรายตัว (Cross allergy)</h3><div data-x></div>`;
 crossUI(el.querySelector("[data-x]"));
 const R=el.querySelector("[data-r]"),B=Object.fromEntries(D.alg.map(x=>[x.i,x]));
 R.innerHTML='<p class="saved">เลือกประวัติแพ้ยาเพื่อดูยาที่ใช้ได้ ถ้าไม่ทราบว่าแพ้แบบใด ให้ซักประวัติให้ชัดก่อนเลือก</p>';
 el.addEventListener("click",e=>{const b=e.target.closest('[data-seg="h"] button');if(!b)return;press(b.parentElement,b);const a=ALG.find(x=>x[0]===b.dataset.v),beta=a[0]!=="ns";
  R.innerHTML=`<article class="rxd"><header><b>${esc(a[1])}</b>${BADGE}</header>${beta&&a[0]!=="scar"?'<div class="rxv no"><p>ใช้เมื่อประวัติไม่ใช่ผื่นแพ้ยารุนแรง (SCAR เช่น SJS/TEN, DRESS) ถ้าใช่ ให้เลือกปุ่ม SCAR</p></div>':""}
   <table class="rxb"><thead><tr><th>ยาที่จะใช้</th><th>คำแนะนำจากแหล่งอ้างอิง</th></tr></thead><tbody>${a[2].map(i=>{const x=B[i];return`<tr data-id="${i}"><td><b>${esc(x.o)}</b><small>${esc(x.h)}</small></td><td>${esc(x.v)}<small>${esc(x.p)}</small>${x.n?`<small class="rxh">${esc(x.n)}</small>`:""}</td></tr>`}).join("")}</tbody></table>
   <ul class="rxn">${beta?"<li>ดูว่ายาแต่ละตัวมี side chain เหมือนยาที่แพ้หรือไม่ ในส่วนเทียบแพ้ข้ามกลุ่มด้านล่าง</li><li>ยังไม่มีข้อมูลยาทางเลือกนอกกลุ่ม beta-lactam แยกตามโรคติดเชื้อ</li>":""}<li>แพทย์เป็นผู้ตัดสินใจเรื่องการทดสอบผิวหนังและการทดลองให้ยา</li></ul>${refs(a[2].map(i=>[B[i].s,B[i].o]))}</article>`});
}

// ---------- mount ----------
const TAB={rn:["Renal dosing ปรับขนาดยาตามไต",renal],wf:["Warfarin calculator ปรับขนาดตาม INR",warfarin],pg:["Pregnancy & Lactation ตั้งครรภ์และให้นม",preg],al:["Drug & Cross allergy แพ้ยา ใช้ตัวไหนได้",allergy]};
window.ARHF=window.ARHF||{};window.ARHF.rx={tabs:Object.keys(TAB),fn:{cg,pick,warf,plan,tabs,cross},mount:async function(root,ctx,k){
 A=ctx;esc=ctx.esc;if(!TAB[k])k="rn";
 if(!document.getElementById("rx-css")){const s=document.createElement("style");s.id="rx-css";s.textContent=CSS;document.head.appendChild(s)}
 root.classList.add("rx");
 for(const c of root.children)c.hidden=c.dataset.k!==k;
 if(root.querySelector(`:scope>[data-k="${k}"]`))return;
 const el=document.createElement("div");el.dataset.k=k;el.innerHTML='<p class="dload">กำลังโหลด…</p>';root.appendChild(el);
 try{D=await load();el.innerHTML=`<h2>${esc(TAB[k][0])}</h2><p class="rxw"><b>เภสัชกร รพ. ตรวจข้อมูลครบทุกแถวเมื่อ ${thd(D.meta.checked)}</b> ใช้ช่วยตัดสินใจเท่านั้น ตรวจกับแหล่งอ้างอิงและคำสั่งแพทย์ทุกครั้ง ค่าของผู้ป่วยที่กรอกไม่ถูกบันทึก</p><div></div>`;await TAB[k][1](el.lastElementChild)}
 catch(e){console.error(e);err(el,()=>{el.remove();window.ARHF.rx.mount(root,ctx,k)})}
}};
})();
