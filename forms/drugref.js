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
.rx .rxw{margin:20px 0 0;font-size:16px}.rx .rxhd{color:#fff;border-radius:16px;padding:14px 18px;margin:0 0 14px}.rx .rxhd h2{margin:0;color:#fff;font-size:26px;line-height:1.2}.rx .rxhd p{margin:2px 0 0;font-size:18px}.rxhd.rn{background:#0f766e}.rxhd.wf{background:#9d174d}.rxhd.al{background:#9a3412}.rxhd.pg{background:#633974}
.rx .rxt.dr{background:light-dark(#fff1cc,#3b2f0d);color:light-dark(#7c4a03,#fcd34d)}.rx .rxico{width:1.25em;height:1.25em;border-radius:50%;color:#fff;background:#64748b;flex:none;padding:2px;box-sizing:border-box}.rx .rxico.ok{background:#15803d}.rx .rxico.mid{background:#b45309}.rx .rxico.no{background:#b91c1c}.rx .rxico.av{background:#c2410c}
.rx .rxnf{margin:0;padding:10px 14px;font-size:17px}.rx .rxns{display:flex;flex-wrap:wrap;gap:8px;padding-top:4px!important}.rx .rxns button,.rx .rxgp button{font:inherit;font-size:17px;border:1px solid var(--line);background:var(--bg);color:var(--ink);border-radius:999px;min-height:44px;padding:6px 14px;cursor:pointer}.rx .rxns button[aria-pressed=true]{background:var(--brand);border-color:var(--brand);color:#fff}.rx .rxall{margin-top:10px}
.rx .rxin{display:grid;grid-template-columns:minmax(0,1fr) 150px;gap:10px;align-items:start}.rx .rxin label{display:block;font-weight:700;font-size:17px;margin:0 0 4px}.rx .rxin input{width:100%;min-height:54px;font-size:22px;font-weight:700}.rx .rxin>div:first-child input{font-size:19px;font-weight:500}
.rx .rxans{border-radius:12px;padding:12px 14px;margin:10px 0 0;border-inline-start:6px solid #7e22ce;background:var(--soft)}.rx .rxans .l{display:flex;flex-wrap:wrap;gap:4px 10px;align-items:center;font-size:16px;color:var(--mute);font-weight:600}.rx .rxans .d{font-size:25px;font-weight:800;line-height:1.35;margin:2px 0 0;overflow-wrap:anywhere}.rx .rxans .d.s{font-size:19px;font-weight:600}.rx .rxans small{display:block;font-size:16px;color:var(--mute);margin-top:4px}.rx .rxans.ok{border-color:#15803d;background:light-dark(#e9f7ee,#12301f)}.rx .rxans.no{border-color:#b91c1c;background:light-dark(#fdecec,#3a1717)}.rx .rxans.mid{border-color:#b45309;background:var(--warn)}.rx .rxans.un{border-color:#64748b}
.rx .rxans .lv{display:inline-flex;gap:6px;align-items:center;color:var(--ink);font-weight:700}.rx .rxsafe{margin:10px 0 0;padding:0;list-style:none;font-size:17px}.rx .rxsafe li{padding:6px 12px;background:var(--warn);border-radius:10px;margin-top:6px}.rx .rxft{display:flex;flex-wrap:wrap;gap:0 8px;align-items:flex-start}.rx .rxft>details{flex:0 1 auto;max-width:100%}.rx .rxft>details[open]{flex-basis:100%}
.rx .rxst3{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:8px}.rx .rxtb{display:grid;justify-items:center;gap:2px;border:2px solid var(--line);border-radius:14px;padding:8px 4px;cursor:pointer;background:var(--card);font:inherit;color:var(--ink);font-weight:700;font-size:17px;position:relative}.rx .rxtb[aria-pressed=true]{border-color:var(--brand2);background:var(--soft)}.rx .rxtb[aria-pressed=false]{opacity:.55}.rx .rxtb small{font-weight:500;font-size:14px;color:var(--mute)}
.rx .rxnum{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:10px;margin-top:12px}.rx .rxnum label{display:block;font-weight:600;margin:0 0 4px!important}.rx .rxnum input{width:100%;min-height:54px;font-size:24px;font-weight:800}.rx .seg.sm button{padding:4px 12px;font-size:16px}
.rx .rxnew{font-size:42px;font-weight:800;line-height:1.15;color:var(--brand2);margin:6px 0 0}.rx .rxnew small{font-size:18px;color:var(--mute);font-weight:600;white-space:nowrap}.rx .rxg{width:100%;height:auto;display:block;margin:6px 0}.rx .rxhold{display:flex;flex-wrap:wrap;gap:8px;align-items:center;margin:10px 0;font-size:17px;font-weight:700}.rx .rxhold span{border:2px solid #b91c1c;border-radius:12px;padding:6px 12px;background:light-dark(#fdecec,#3a1717)}.rx .rxhold span.g{border-color:#15803d;background:light-dark(#e9f7ee,#12301f)}.rx .rxhold span.y{border-color:#b45309;background:var(--warn)}
.rx .rxdays{display:grid;grid-template-columns:repeat(7,minmax(0,1fr));gap:6px;margin:10px 0}.rx .rxday{border:1px solid var(--line);border-radius:12px;background:var(--card);padding:8px 4px;display:flex;flex-direction:column;align-items:center;gap:4px;text-align:center}.rx .rxday>b{font-size:16px;color:var(--mute)}.rx .rxday>.p{display:flex;flex-wrap:wrap;justify-content:center;gap:4px;min-height:46px;align-items:center}.rx .rxday>.m{font-size:20px;font-weight:800;white-space:nowrap}.rx .rxday>.c{font-size:15px;color:var(--mute);line-height:1.35}.rx .rxday>.c i{font-style:normal;display:block;white-space:nowrap}
.rx .pill{width:44px;height:44px;flex:none}.rx .rxwkt{display:flex;flex-wrap:wrap;gap:6px 16px;align-items:center;font-size:17px;margin:4px 0}.rx .rxwkt span{display:inline-flex;gap:6px;align-items:center}.rx .rxwkt .pill{width:28px;height:28px}
.rx .rxtw{overflow-x:auto;border:1px solid var(--line);border-radius:14px;margin:12px 0;max-width:100%}.rx table.rxm{border-collapse:separate;border-spacing:0;font-size:16px}.rx .rxm th{background:var(--card);font-weight:600;padding:0}.rx .rxm thead th{vertical-align:bottom;border-bottom:2px solid var(--line)}.rx .rxm thead th span{writing-mode:vertical-rl;transform:rotate(180deg);padding:8px 10px;white-space:nowrap;display:inline-block}.rx .rxm th:first-child{position:sticky;inset-inline-start:0;z-index:1;border-inline-end:2px solid var(--line);text-align:start;min-width:138px;max-width:160px}.rx .rxm thead th:first-child{font-size:14px;color:var(--mute);padding:8px}.rx .rxm button{all:unset;box-sizing:border-box;cursor:pointer;display:grid;place-items:center;width:44px;height:44px;font-weight:800;font-size:18px}.rx .rxm th button{width:100%;padding:0 10px;place-items:center start;font-size:16px;font-weight:600;overflow-wrap:anywhere;line-height:1.15}.rx .rxm td{padding:0;border-inline-end:1px solid var(--card);border-bottom:1px solid var(--card)}.rx .rxm button:focus-visible{outline:3px solid var(--brand2);outline-offset:-3px}.rx .rxm [aria-pressed=true]{outline:3px solid var(--ink);outline-offset:-3px}
.rx .k-no{background:light-dark(#f9c9c9,#6b1f1f);color:light-dark(#8b1111,#fff)}.rx .k-mid{background:light-dark(#fde3b0,#5c4108);color:light-dark(#6d3f02,#fff)}.rx .k-ok{background:light-dark(#c9efd6,#14532d);color:light-dark(#14532d,#fff)}.rx .k-un{background:light-dark(#e5e7eb,#3b4250);color:light-dark(#374151,#fff)}.rx .k-me{background:var(--soft);color:var(--mute);width:44px;height:44px;text-align:center}
.rx .rxlg{display:flex;flex-wrap:wrap;gap:6px 14px;font-size:16px;margin:8px 0}.rx .rxlg span{display:inline-flex;gap:6px;align-items:center}.rx .rxlg i{font-style:normal;width:26px;height:26px;border-radius:7px;display:grid;place-items:center;font-weight:800}
.rx .rxpr{text-align:center}.rx .rxpr svg.pr{width:100%;max-width:440px;height:auto;display:block;margin:0 auto}.rx .rxpr .d{font-size:25px;font-weight:800;margin:4px 0;display:flex;gap:8px;align-items:center;justify-content:center;line-height:1.3}.rx .rxpr p{font-size:18px;margin:4px 0;text-align:start}.rx .rxgp{display:flex;flex-wrap:wrap;gap:8px;margin:8px 0 4px}.rx .rxgp button{font-weight:600;border:0}.rx .rxgp button.k-no{background:light-dark(#f9c9c9,#6b1f1f);color:light-dark(#8b1111,#fff)}.rx .rxgp button.k-mid{background:light-dark(#fde3b0,#5c4108);color:light-dark(#6d3f02,#fff)}.rx .rxgp button.k-ok{background:light-dark(#c9efd6,#14532d);color:light-dark(#14532d,#fff)}.rx .rxgp button.k-un{background:light-dark(#e5e7eb,#3b4250);color:light-dark(#374151,#fff)}.rx [data-h] h3{margin-top:22px}
.rx .rx2{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:10px;margin-top:10px}.rx .rxpl{border-radius:14px;padding:12px 14px;border:2px solid;background:var(--card)}.rx .rxpl>b{display:block;font-size:17px;color:var(--mute)}.rx .rxpl .sg{display:flex;flex-wrap:wrap;gap:2px 10px;align-items:center;font-size:23px;font-weight:800;margin:4px 0}.rx .rxpl .sg small{font-size:16px;font-weight:600;color:var(--mute);flex-basis:100%}.rx .rxpl p{margin:6px 0 0;font-size:18px}.rx .rxpl.ok{border-color:#15803d}.rx .rxpl.case{border-color:#b45309}.rx .rxpl.avoid{border-color:#c2410c}.rx .rxpl.no{border-color:#b91c1c}
.rx table.rxov{width:100%;border-collapse:collapse;font-size:17px}.rx .rxov th{text-align:start;color:var(--mute);font-size:16px;padding:6px 8px;border-bottom:2px solid var(--line)}.rx .rxov td{border-top:1px solid var(--line);padding:0 8px;height:48px}.rx .rxov button{all:unset;cursor:pointer;min-height:48px;display:flex;align-items:center;font-weight:700;color:var(--brand2);overflow-wrap:anywhere}.rx .rxov button:focus-visible{outline:3px solid var(--brand2)}.rx .rxov .b{display:inline-flex;gap:6px;align-items:center;font-weight:600}
[data-motion=on] .rx .rxday .pill{animation:rxdrop .5s var(--d,0s) backwards cubic-bezier(.3,1.5,.5,1)}@keyframes rxdrop{from{transform:translateY(-26px) rotate(-40deg);opacity:0}}
[data-motion=on] .rx .pill .cut{animation:rxcut .6s calc(var(--d,0s) + .45s) backwards ease-out}@keyframes rxcut{from{transform:none;opacity:1}}.rx .pill .cut{opacity:.28}
[data-motion=on] .rx .pr .a1{animation:rxa1 .7s backwards ease-out}[data-motion=on] .rx .pr .a2{animation:rxa2 .7s backwards ease-out}@keyframes rxa1{from{transform:translateX(-60px);opacity:0}}@keyframes rxa2{from{transform:translateX(60px);opacity:0}}
[data-motion=on] .rx .pr .ln{transform-box:fill-box;transform-origin:center;animation:rxln .5s .6s backwards cubic-bezier(.3,1.6,.5,1)}@keyframes rxln{from{transform:scale(0)}}[data-motion=on] .rx .rxans,[data-motion=on] .rx .rxpl{animation:rxup .35s backwards ease-out}@keyframes rxup{from{transform:translateY(8px);opacity:0}}
[data-motion=on] .rx .rxg .mk{animation:rxmk .7s backwards ease-out}@keyframes rxmk{from{transform:translateX(-80px);opacity:0}}
@media(prefers-reduced-motion:reduce){.rx *{animation:none!important}}
@media(max-width:640px){.rx .rxdays{grid-template-columns:1fr;gap:6px}.rx .rxday{display:grid;grid-template-columns:32px minmax(0,1fr) auto;text-align:start;padding:5px 12px;gap:2px 10px;align-items:center}.rx .rxday>.p{justify-content:flex-start;min-height:40px;grid-row:span 2}.rx .rxday>b{grid-row:span 2;font-size:18px}.rx .rxday>.m,.rx .rxday>.c{text-align:end}.rx .rxday>.c i{display:inline}.rx .rxday>.c i+i::before{content:" + "}.rx .rxday .pill{width:38px;height:38px}.rx .rx2{grid-template-columns:1fr}.rx .rxin{grid-template-columns:minmax(0,1fr) 112px}.rx .rxov .b{font-size:16px}}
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
const XL=["r1","ar","sim","some","am","pen","grp","x","alt","unk","none","na","diff"];
function cross(x,key,many){
 const k=Object.keys(x.d).find(k=>x.d[k].some(d=>d[0]===key));if(!k)return null;
 const R=x.r.filter(r=>r.k===k),pair=(r,a,b)=>r.b.length?(r.a.includes(a)&&r.b.includes(b))||(r.a.includes(b)&&r.b.includes(a)):r.a.includes(a)&&r.a.includes(b);
 return x.d[k].filter(d=>d[0]!==key).map(([id,n,h])=>{
  if(k==="ns"){const r=R.filter(r=>many?(r.l==="x"||r.l==="alt")&&r.a.includes(id):r.l==="grp"&&pair(r,key,id));return{id,n,h,l:r.length?r[0].l:many?"unk":"diff",ids:r.map(y=>y.i)}}
  const r=R.filter(r=>pair(r,key,id)).sort((a,b)=>XL.indexOf(a.l)-XL.indexOf(b.l));
  return{id,n,h,l:r.length?r[0].l:"unk",ids:r.filter(y=>k==="aed"||y.l===r[0].l).map(y=>y.i)}});
}
/* Renal: one patient, one drug. e = {eg: eGFR, cr: CrCl, crn: CrCl per 1.73 m², dl: "" | "HD" | "PD"}.
   eGFR stands in for CrCl as an estimate, except for the drugs in HIGH, where a wrong band does the most harm: those need a real CrCl. */
const HIGH=new Set(["Vancomycin","Amikacin","Gentamicin","Colistimethate sodium","Digoxin","Lithium carbonate","Enoxaparin","Ganciclovir","Zoledronic acid","Methotrexate","Bevacizumab","Calcium folinate (leucovorin)","Capecitabine","Carboplatin","Cisplatin","Cyclophosphamide","Docetaxel","Doxorubicin","Erlotinib","Etoposide","Fluorouracil (5-FU)","Gemcitabine","Imatinib","Irinotecan","Lenvatinib","Letrozole","Osimertinib","Oxaliplatin","Paclitaxel","Palbociclib","Panitumumab","Pazopanib","Pembrolizumab","Pemetrexed","Ribociclib","Rituximab","Tamoxifen"]);
function fit(G,e){
 const o={hit:[],over:[],alert:[],need:null,manual:[],text:G.r.filter(x=>x.k==="text"&&!x.dl),given:e.eg!=null||e.cr!=null||!!e.dl};
 if(e.dl){o.hit=G.r.filter(x=>(x.dl||[]).includes(e.dl)&&!x.a).map(x=>({x,st:"in",by:e.dl}));o.alert=G.r.filter(x=>x.a&&(x.dl||[]).includes(e.dl));o.nodl=!o.hit.length;return o}
 const val=k=>k==="egfr"?[e.eg,"eGFR"]:k==="gfr"?(e.eg!=null?[e.eg,"eGFR"]:[e.cr,"CrCl"]):k==="crn"?(e.crn!=null?[e.crn,"CrCl ต่อ 1.73 m²"]:HIGH.has(G.n)?[null]:[e.eg,"eGFR",1]):k==="crcl"?(e.cr!=null?[e.cr,"CrCl"]:HIGH.has(G.n)?[null]:[e.eg,"eGFR",1]):[null];
 const T={};for(const x of G.r)if(x.r&&!x.a)(T[(x.g||"")+"|"+x.k]||=[]).push(x);
 for(const rows of Object.values(T)){
  const k=rows[0].k,[v,by,est]=val(k);if(v==null){o.need=k==="egfr"?"egfr":k==="crn"&&e.cr!=null?"ht":"crcl";continue}
  const p=pick(rows,v),edge=rows.some(x=>[x.r[0],x.r[2]].some(b=>b!=null&&Math.abs(b-v)<=5)),q={by,v:r1(v),est:!!est,edge};
  if(p.ids.length){for(const i of p.ids)o.hit.push({x:rows.find(x=>x.i===i),st:p.st,...q});continue}
  const top=Math.max(...rows.map(x=>x.r[2]==null?Infinity:x.r[2])),t=rows.find(x=>x.r[2]===top);
  o.over.push(v>top?{up:1,x:t,pt:rows.every(x=>x.r[0]===x.r[2]),g:rows[0].g||"",...q}:{up:0,x:rows[0],g:rows[0].g||"",...q});
 }
 for(const x of G.r)if(x.a&&x.r){const v=val(x.k)[0];if(v!=null&&inside(x.r,r1(v)))o.alert.push(x)}
 o.manual=G.r.filter(x=>!x.r&&!x.dl&&x.k!=="text");
 return o;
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
 if(inr<=44)return{t:"หยุดยา 1 วัน แล้วเริ่มใหม่ลดขนาดต่อสัปดาห์ 10%",hold:1,ids:["W057","W036","W021","W041"],ch:[-10,-10],st:[k,"เริ่มยาใหม่เมื่อ INR กลับเข้าช่วง",fix,re]};
 const hr="ให้ vitamin K1 1-2.5 mg รับประทาน เฉพาะผู้ที่เสี่ยงเลือดออกสูง ไม่ให้เป็นประจำ",vk="รพ. มี vitamin K1 เฉพาะชนิดฉีด ถ้าต้องให้ทางปาก ให้เภสัชกรดูดยาฉีดตามขนาดมาให้รับประทาน ห้ามเปลี่ยนเป็นฉีดเข้าหลอดเลือดดำเอง เพราะเสี่ยง anaphylaxis";
 if(inr<50)return{t:"หยุดยา 1 วัน แล้วเริ่มใหม่ลดขนาดต่อสัปดาห์ 10%",hold:1,ids:["W058","W040","W060","W021","W041"],ch:[-10,-10],st:[hr,vk,"เริ่มยาใหม่เมื่อ INR กลับเข้าช่วง",fix,re]};
 if(inr<90)return{t:"หยุดยา 2 วัน แล้วเริ่มใหม่ลดขนาดต่อสัปดาห์ราว 20%",hold:2,dg:1,ids:["W058","W040","W060","W021","W041"],ch:[-20,-20],st:[hr,vk,"ติดตาม INR ใกล้ชิดจนกลับเข้าช่วงก่อนเริ่มยาใหม่",fix,re]};
 if(inr<=100)return{t:"หยุดยา และติดตาม INR ใกล้ชิด",dg:1,none:1,ids:["W058","W040","W060","W041"],st:["แนวทางไม่ให้จำนวนวันที่หยุดหรือขนาดที่ลดในช่วง 9.0-10.0 ให้แพทย์กำหนด",hr,vk,fix]};
 return{t:"หยุดยา และให้ vitamin K1 2.5-5 mg รับประทาน",dg:1,none:1,ids:["W059","W040","W060","W041"],st:[vk,"ถ้า INR ยังสูงให้ซ้ำ 1-2 mg ติดตาม INR ใกล้ชิด","แนวทางไม่ให้ขนาดที่ลดเมื่อเริ่มยาใหม่ ให้แพทย์กำหนด",fix]};
}
/* Whole-number arithmetic in quarter-milligrams, so a quarter of a 3 or 5 mg tablet stays exact. cut: 0 whole tablets only, 1 halves, 2 quarters. */
const TC={};
function tabs(u,st,cut){
 const key=u+"|"+st+"|"+(cut=+cut||0);if(key in TC)return TC[key];
 let best=null;const S=st.map(s=>s*4),step=[1,.5,.25][cut];
 const go=(k,left,used)=>{
  if(k===S.length){if(left)return;const n=used.reduce((a,x)=>a+x[1],0);if(n>4)return;
   const sc=used.length*10+n+used.reduce((a,x)=>a+(x[1]%1===0?0:x[1]%1===.5?1.5:x[1]%1===.25?6:9),0);if(!best||sc<best.sc)best={sc,n,used:[...used]};return}
  for(let c=0;c*S[k]<=left&&c<=4;c+=step)go(k+1,left-c*S[k],c?[...used,[st[k],c]]:used);
 };go(0,u,[]);return TC[key]=best;
}
/* ch [0,0] = same dose: only schedules that give exactly the same weekly total. */
function plan(week,ch,st,cut){
 const same=!ch[0]&&!ch[1],lo=week*(1+ch[0]/100)*4,hi=week*(1+ch[1]/100)*4,tol=same?0:ch[0]===ch[1]?week*.025*4:0;
 let L=lo-tol-1e-9,H=hi+tol+1e-9;if(ch[0]===-20)L=week*.8*4-1e-9,H=week*.85*4+1e-9;
 const day={};for(let u=1;u<=80;u++){const t=tabs(u,st,cut);if(t)day[u]=t}
 const U=Object.keys(day).map(Number),out=[],qt=t=>t.used.reduce((a,x)=>a+(x[1]%1===0?0:x[1]%1===.5?1:4),0);
 for(const a of U)for(const b of U)if(b>=a&&b-a<=8)for(let k=a===b?0:1;k<=(a===b?0:6);k++){
  const tot=a*(7-k)+b*k;if(tot<L||tot>H)continue;
  const kinds=new Set([...day[a].used,...(k?day[b].used:[])].map(x=>x[0])).size,pills=day[a].n*(7-k)+(k?day[b].n*k:0),cuts=qt(day[a])*(7-k)+(k?qt(day[b])*k:0);
  out.push({a,b,k,tot:tot/4,pct:(tot/4/week-1)*100,sc:kinds*30+(b-a)*2+pills/3+cuts*.8+Math.abs(tot-(lo+hi)/2)});
 }
 out.sort((x,y)=>x.sc-y.sc);const seen=new Set(),res=[];
 for(const o of out){const id=same?o.a+"|"+o.b+"|"+o.k:o.tot;if(seen.has(id))continue;seen.add(id);res.push(o);if(res.length===3)break}
 const few={1:[3],2:[2,6],3:[0,3,5]};
 return res.map(o=>{const nb=o.k,m=Math.min(nb,7-nb),mark=few[m]||[],bIsFew=nb<=3;
  return{tot:o.tot,pct:o.pct,days:[0,1,2,3,4,5,6].map(i=>{const u=!nb?o.a:mark.includes(i)===bIsFew?o.b:o.a;return{mg:u/4,t:day[u].used}})}});
}

// ---------- data and shared markup ----------
let dp=null;const load=()=>dp||(dp=fetch("data/drugref.json").then(r=>{if(!r.ok)throw new Error("rx");return r.json()}).catch(e=>{dp=null;throw e}));
const ALIAS={"Sulfamethoxazole + trimethoprim":"cotrimoxazole co-trimoxazole bactrim smx tmp","Amoxicillin + clavulanate":"augmentin co-amoxiclav clavulanic","Acyclovir":"aciclovir","Acyclovir (ฉีด)":"aciclovir injection","Zidovudine + lamivudine":"azt 3tc","Tenofovir disoproxil fumarate":"tdf viread","Tenofovir DF + emtricitabine":"tdf ftc prep","Tenofovir DF + emtricitabine + efavirenz":"tdf ftc efv","Piperacillin + tazobactam":"tazocin","Ampicillin + sulbactam":"unasyn","Methotrexate":"mtx","Cefalexin":"cephalexin","Colistimethate sodium":"colistin","Cefotaxime":"claforan","Paracetamol":"acetaminophen","Ibuprofen และ NSAIDs อื่น":"nsaid naproxen diclofenac","Oseltamivir":"tamiflu","Enoxaparin":"lmwh","Sodium valproate":"valproic depakine divalproex","Phenytoin":"dilantin","Carbamazepine":"tegretol","Lamotrigine":"lamictal","Losartan":"arb cozaar","Enalapril":"acei ace inhibitor","Simvastatin":"statin zocor","Atorvastatin":"statin lipitor"};
const MON=["ม.ค.","ก.พ.","มี.ค.","เม.ย.","พ.ค.","มิ.ย.","ก.ค.","ส.ค.","ก.ย.","ต.ค.","พ.ย.","ธ.ค."];
const thd=s=>{const[y,m,d]=s.split("-").map(Number);return`${d} ${MON[m-1]} ${(y+543)%100}`};
const NOCOV="ไม่ได้แปลว่าไม่ต้องปรับขนาด ต้องตรวจสอบกับเอกสารอ้างอิงหรือ Monograph ล่าสุด";
const badge=dr=>dr?'<span class="rxt dr">ร่าง รอเภสัชกรตรวจ</span>':'<span class="rxt">เภสัชกรตรวจแล้ว</span>',BADGE=badge(0);
const num=e=>{const s=e.value.trim();if(e.validity.badInput)return NaN;return s===""?null:Number(s)};
let A,esc,D;
const srcLi=(s,x="")=>{const[n,ed,u,rd]=D.src[s];return`<li>${esc(n)}. ${esc(ed)}${x?` · ใช้กับ ${esc(x)}`:""} · อ่านเมื่อ ${thd(rd)}${u?` · <a href="${esc(u)}" target="_blank" rel="noopener noreferrer">เปิดแหล่งอ้างอิง</a>`:" · ไม่มีลิงก์ ดูจากเล่มตามหน้าที่ระบุ"}</li>`};
function refs(list){ // [[source index, label]]
 const m=new Map();for(const[s,l]of list){if(!m.has(s))m.set(s,[]);if(l)m.get(s).push(l)}
 return`<details class="rxr"><summary>แหล่งอ้างอิง${m.size>1?` (${m.size})`:""}</summary><ol>${[...m].map(([s,l])=>srcLi(s,m.size>1?[...new Set(l)].join(", "):"")).join("")}</ol></details>`}
const IC={ok:'<path d="M5 12.5l4.5 4.5L19 7.5"/>',mid:'<path d="M12 5v9M12 18.4v.2"/>',no:'<path d="M6.5 6.5l11 11M17.5 6.5l-11 11"/>',un:'<path d="M8.5 9a3.5 3.5 0 1 1 5 3.2c-1 .6-1.5 1.2-1.5 2.3M12 18.4v.2"/>'};
const ico=k=>`<svg class="rxico ${k}" viewBox="0 0 24 24" aria-hidden="true"><g fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round">${IC[k]}</g></svg>`;
const names=(list,t)=>`<details class="rxl rxall"><summary>${t}</summary><div class="rxns">${list.map(n=>`<button type="button" data-add="${esc(n)}">${esc(n)}</button>`).join("")}</div></details>`;
/* Search box + picked names as chips. Shared by the pages where the reader picks drugs. */
function picker(el,find,sel,show,none){
 const g=s=>el.querySelector(s),q=g("[data-q]"),O=g("[data-o]");let opts=[],tm;
 const chips=()=>{g("[data-c]").innerHTML=sel.map(n=>`<button type="button" data-n="${esc(n)}" aria-label="เอา ${esc(n)} ออก">${esc(n)} ✕</button>`).join("");for(const b of el.querySelectorAll("[data-add]"))b.setAttribute("aria-pressed",String(sel.includes(b.dataset.add)))};
 const add=n=>{const i=sel.indexOf(n);if(i<0)sel.unshift(n);q.value="";opts=[];O.innerHTML="";chips();show()},rm=n=>{sel.splice(sel.indexOf(n),1);chips();show()};
 const sug=()=>{opts=find(q.value);O.innerHTML=opts.length?opts.map((o,i)=>`<li><button type="button" data-i="${i}"><span>${esc(o.n)}</span>${o.ok?"":"<small>ยังไม่ครอบคลุม</small>"}</button></li>`).join(""):q.value.trim()?`<li><p class="rxnf"><b>ยังไม่ครอบคลุม</b> ไม่พบ “${esc(q.value.trim())}” ${none}</p></li>`:""};
 q.addEventListener("input",()=>{clearTimeout(tm);tm=setTimeout(sug,120)});
 q.addEventListener("keydown",e=>{if(e.key==="Enter"){e.preventDefault();clearTimeout(tm);sug();if(opts[0])add(opts[0].n)}});
 O.addEventListener("click",e=>{const b=e.target.closest("button[data-i]");if(b){add(opts[+b.dataset.i].n);q.focus()}});
 g("[data-c]").addEventListener("click",e=>{const b=e.target.closest("button");if(b)rm(b.dataset.n)});
 el.addEventListener("click",e=>{const b=e.target.closest("[data-add]");if(b)sel.includes(b.dataset.add)?rm(b.dataset.add):add(b.dataset.add)});
 chips();
}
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
const RS={sel:[]},KEYN=/ห้าม|ไม่แนะนำ|ระวัง|เลี่ยง|ควรเริ่ม|คำแนะนำของเภสัชกร/;
/* Colour follows the wording of the row itself: only a row that starts with "ห้ามใช้" (the whole drug) is red. */
const tone=d=>/^ห้าม(ใช้|ให้)(?!ขนาด|เม็ด)/.test(d)?["no","ห้ามใช้"]:/^(ไม่แนะนำ|เลี่ยง|ควรเลี่ยง|ให้เลี่ยง|หลีกเลี่ยง|ไม่ควรใช้)/.test(d)?["mid","ไม่แนะนำ / เลี่ยง"]:/^(ไม่ต้องปรับ(?! แต่|ขนาด แต่)|ขนาดปกติ$)/.test(d)?["ok","ไม่ต้องปรับขนาด"]:["",""];
async function renal(el){
 const find=await finder(D.renal.map(g=>g.n));
 el.innerHTML=`<form class="panel" data-f autocomplete="off"><div class="rxin"><div><label for="rxq">ชื่อยา (ได้หลายตัว)</label><div class="rxs"><input id="rxq" type="search" data-q placeholder="พิมพ์ชื่อยา"></div></div><div><label for="rxeg">eGFR</label><input id="rxeg" type="number" inputmode="decimal" min="1" max="200" step="any" placeholder="เช่น 28"></div></div>
  <ul class="rxo" data-o></ul><div class="rxc" data-c></div><p class="rxe" role="alert" data-e></p>
  ${seg("dl","การฟอกไต",[["","ไม่ฟอก"],["HD","HD"],["PD","PD"]],"")}<div class="rxft">
  ${names(D.renal.map(g=>g.n),`รายชื่อยา (${D.renal.length})`).replace("rxl rxall","rxr")}
  <details class="rxr" data-cg><summary>คำนวณ CrCl</summary><div>
  <div class="row"><div><label for="rxage">อายุ (ปี)</label><input id="rxage" type="number" inputmode="numeric" min="18" max="120" step="1"></div><div><label for="rxsex">เพศ</label><select id="rxsex"><option value="">เลือก</option><option value="M">ชาย</option><option value="F">หญิง</option></select></div></div>
  <div class="row"><div><label for="rxwt">น้ำหนัก (kg)</label><input id="rxwt" type="number" inputmode="decimal" min="20" max="300" step="any"></div><div><label for="rxht">ส่วนสูง (cm) ถ้ามี</label><input id="rxht" type="number" inputmode="decimal" min="100" max="230" step="any"></div></div>
  <div class="row"><div><label for="rxscr">SCr</label><input id="rxscr" type="number" inputmode="decimal" min="0" step="any"></div><div><label for="rxu">หน่วย SCr</label><select id="rxu"><option value="mg">mg/dL</option><option value="umol">µmol/L</option></select></div></div>
  <p class="rxe" role="alert" data-e2></p><div data-k></div></div></details></div></form>
  <div data-r aria-live="polite" style="margin-top:14px"></div>`;
 const g=s=>el.querySelector(s),F=g("[data-f]");let dl="",V={};
 function calc(){
  const p={age:num(g("#rxage")),sex:g("#rxsex").value||null,wt:num(g("#rxwt")),ht:num(g("#rxht")),scr:num(g("#rxscr")),unit:g("#rxu").value},eg=num(g("#rxeg")),egOk=eg!=null&&eg>=1&&eg<=200,o=cg(p);
  g("[data-e]").textContent=eg!=null&&!egOk?"eGFR ต้องอยู่ในช่วง 1-200 ตรวจค่าที่กรอก":"";g("[data-e2]").textContent=o.err||"";
  V={eg:egOk?eg:null,cr:o.cr??null,crn:o.crn??null,dl,bad:eg!=null&&!egOk||!!o.err};
  g("[data-k]").innerHTML=o.cr==null?"":`<div class="rxans un"><span class="l">CrCl (Cockcroft-Gault)</span><p class="d">${r1(o.cr).toFixed(1)} mL/min</p><small>(140 − ${p.age}) × ${p.wt} ÷ (72 × ${+o.scr.toFixed(2)})${p.sex==="F"?" × 0.85":""}${o.crn?` · ต่อ 1.73 m² = ${r1(o.crn).toFixed(1)} (BSA ${o.bsa.toFixed(2)} m²)`:""} · ใช้ได้เมื่อ creatinine คงที่เท่านั้น</small>${o.bmi>=30?`<small>BMI ${o.bmi.toFixed(1)}: แหล่งอ้างอิงไม่ได้ให้กฎเดียวว่าใช้น้ำหนักใด ค่านี้คิดจากน้ำหนักที่กรอก ให้เภสัชกรเลือกน้ำหนักเอง</small>`:""}</div>`;
  show();
 }
 const ans=(c,l,d,sm="")=>`<div class="rxans ${c}"><span class="l">${l}</span><p class="d${d.length>70?" s":""}">${esc(d)}</p>${sm?`<small>${sm}</small>`:""}</div>`;
 const split=x=>(x.n||"").split("; ").filter(Boolean);
 function card(n){
  const G=D.renal.find(x=>x.n===n);
  if(!G)return`<article class="rxd"><header><b>${esc(n)}</b></header><div class="rxans un"><span class="l">${ico("un")} ยังไม่ครอบคลุม</span><p class="d s">ยังไม่มีข้อมูลยานี้</p><small>${NOCOV}</small></div></article>`;
  const o=fit(G,V),H=[],on={},safe=new Set();let open=0;
  for(const x of o.alert){on[x.i]=1;H.push(ans("no",`${ico("no")} <span class="lv">คำเตือน: แหล่งอ้างอิงขัดกัน</span>`,x.d,`${esc(D.src[x.s][0])} ให้เภสัชกรและแพทย์เลือกก่อนใช้`));split(x).filter(t=>KEYN.test(t)).forEach(t=>safe.add(t))}
  const un=x=>x.k==="crn"?" mL/min/1.73 m²":"";
  for(const h of o.hit){
   const{x,st}=h,[c,t]=tone(x.d);on[x.i]=1;split(x).filter(s=>KEYN.test(s)).forEach(s=>safe.add(s));
   const warn=st==="between"?"ค่านี้อยู่ระหว่าง 2 ช่วงในฉลาก ให้เภสัชกรเลือก":st==="near"?"ค่านี้ใกล้ช่วงนี้แต่ไม่ตรงพอดี ให้เภสัชกรตัดสิน":st==="multi"?"ค่านี้เข้าหลายช่วงในฉลาก อ่านทุกข้อ":h.est&&h.edge?"ค่าใกล้ขอบช่วง ควรคำนวณ CrCl จริงก่อน":"";
   H.push(ans(warn&&!c?"mid":c,`${t?ico(c)+` <span class="lv">${t}</span>`:""}<span>${h.by===dl&&dl?`ผู้ที่ฟอก ${dl}`:`ช่วง ${esc(x.b)}${un(x)}`}</span>`,x.d,[warn?`<b>${warn}</b>`:"",h.est?"เทียบด้วย eGFR แทน CrCl (ค่าประมาณ)":h.v!=null?`เทียบด้วย ${h.by} ${h.v}`:""].filter(Boolean).join(" · ")));
  }
  const ups=o.over.filter(h=>h.up&&!h.pt&&h.v>=60);if(ups.length>1)ups[0]={...ups[0],m:ups.map(h=>h.x.b).join(" / ")};
  for(let h of o.over){if(h.up&&!h.pt&&h.v>=60&&ups.length>1){if(h.x!==ups[0].x)continue;h={...ups[0],g:""}}const gr=h.g?esc(h.g)+": ":"";
   if(!h.up&&h.g&&o.hit.some(q=>tone(q.x.d)[0]==="no"))continue;
   if(h.up&&!h.pt&&h.v<60)H.push(ans("mid",`${ico("mid")} <span>${gr}${h.by} ${h.v}</span>`,`ฉลากเริ่มปรับขนาดที่ช่วง ${h.x.b}`,`ค่านี้สูงกว่าช่วงนั้น ฉลากจึงไม่ให้ขนาดที่ปรับ แต่ไตลดลงแล้ว ให้เภสัชกรพิจารณา${h.est?" · เทียบด้วย eGFR แทน CrCl (ค่าประมาณ)":""}`));
   else if(h.up&&!h.pt)H.push(ans("ok",`${ico("ok")} <span>${gr}${h.by} ${h.v}</span>`,"ยังไม่ถึงช่วงที่ฉลากให้ปรับขนาด",`ฉลากเริ่มที่ช่วง ${esc(h.m||h.x.b)} · ใช้ขนาดปกติตามข้อบ่งใช้${h.est?" · เทียบด้วย eGFR แทน CrCl (ค่าประมาณ)":""}${h.edge?" · <b>ค่าใกล้ขอบช่วง ตรวจซ้ำ</b>":""}`));
   else{open=1;H.push(ans("mid",`${ico("mid")} <span>${gr}${h.by} ${h.v}</span>`,h.up?"สูงกว่าค่าสูงสุดในตาราง":"ต่ำกว่าทุกช่วงที่ฉลากให้ข้อมูล",NOCOV))}}
  if(o.nodl){open=1;H.push(ans("mid",ico("mid"),`ฉลากไม่ได้ให้ขนาดสำหรับผู้ที่ฟอก ${dl}`,NOCOV))}
  if(o.need&&o.given)H.push(ans("mid",ico("mid"),o.need==="egfr"?"ยานี้ใช้ eGFR ให้กรอก eGFR":o.need==="ht"?"ยานี้ใช้ CrCl ต่อ 1.73 m² ให้กรอกส่วนสูงเพิ่ม":"ยาเสี่ยงสูง ต้องใช้ CrCl จริง",o.need==="egfr"?"ใช้ CrCl แทนไม่ได้":`ไม่ใช้ eGFR แทน เพราะเลือกช่วงผิดแล้วอันตราย <button type="button" class="btn ghost" data-go>กรอกเพื่อคำนวณ CrCl</button>`));
  if(o.manual.length&&!dl){open=1;const w=[...new Set(o.manual.map(x=>D.why[x.k]))];H.push(ans("mid",ico("mid"),"ยานี้ต้องให้เภสัชกรเลือกแถวเอง",esc(w.join(" · "))))}
  for(const x of o.text){on[x.i]=1;const[c,t]=tone(x.d);split(x).filter(s=>KEYN.test(s)).forEach(s=>safe.add(s));if(o.text.length<G.r.length&&c!=="no"){safe.add(`${x.b}: ${x.d}`);continue}H.push(ans(c||"",`${t?ico(c)+` <span class="lv">${t}</span>`:""}<span>${esc(x.b)}</span>`,x.d,o.hit.length||o.over.length?"":"ฉลากไม่ให้ช่วงตัวเลข"))}
  if(!o.given){open=1;if(!o.text.length||o.text.length<G.r.length)H.unshift(`<p class="saved">${V.bad?"แก้ค่าที่กรอกผิดก่อน":"กรอก eGFR ด้านบน ระบบจะเลือกขนาดให้"}</p>`)}
  if(G.r.some(x=>x.m.startsWith("eGFR (mL/min)")))safe.add("ฉลากนี้เขียน eGFR หน่วย mL/min ไม่ได้ปรับต่อ 1.73 m² ระวังในผู้ที่ตัวเล็กหรือตัวใหญ่มาก");
  if(n==="Carboplatin")safe.add("คำนวณขนาดจริงในแอป ARH Chemo Dose หน้านี้ไม่คำนวณให้");
  const mt=[...new Set(G.r.map(x=>x.m))];
  return`<article class="rxd"><header><b>${esc(n)}</b><small>${esc(G.f.join(" / "))}</small>${BADGE}</header>${G.w?`<p class="rxtd">คำเตือน: ${esc(G.w)}</p>`:""}${H.join("")}
   ${safe.size?`<ul class="rxsafe">${[...safe].map(s=>`<li>${esc(s)}</li>`).join("")}</ul>`:""}
   <div class="rxft">${refs(G.r.filter(x=>!Object.keys(on).length||on[x.i]).map(x=>[x.s,x.b]))}<details class="rxr" data-t${open?" open":""}><summary>ทุกช่วงไต และหมายเหตุ</summary><table class="rxb" style="margin-top:8px"><thead><tr><th>${mt.length===1?esc(mt[0]):"ระดับไต"}</th><th>ขนาดยาตามแหล่งอ้างอิง</th></tr></thead><tbody>${G.r.map(x=>`<tr data-id="${x.i}"${on[x.i]&&o.given?' class="on"':""}><td><b>${esc(x.b)}</b>${mt.length>1?`<small>${esc(x.m)}</small>`:""}</td><td>${esc(x.d)}${x.n?`<small>${esc(x.n)}</small>`:""}</td></tr>`).join("")}</tbody></table></details></div></article>`}
 function show(){g("[data-r]").innerHTML=RS.sel.length?RS.sel.map(card).join(""):`<p class="saved">เลือกชื่อยาและกรอก eGFR เพื่อดูขนาดที่ต้องปรับ</p>`}
 picker(el,find,RS.sel,show,NOCOV);
 F.addEventListener("submit",e=>e.preventDefault());F.addEventListener("input",e=>{if(!e.target.matches("[data-q]"))calc()});
 F.addEventListener("click",e=>{const b=e.target.closest("[data-seg] button");if(!b)return;dl=b.dataset.v;press(b.parentElement,b);calc()});
 g("[data-r]").addEventListener("click",e=>{if(e.target.closest("[data-go]")){g("[data-cg]").open=true;g("#rxage").focus()}});
 calc();
}

// ---------- warfarin ----------
/* Tablet pictures. Colours are an example until the pharmacist confirms the hospital's own tablets. */
const PC={2:["#f59b36","ส้ม"],3:["#74b6f4","ฟ้า"],5:["#f5a3c1","ชมพู"]},FR={.25:"¼",.5:"½",.75:"¾"};
const cnt=c=>{const w=Math.floor(c+1e-9),f=+(c-w).toFixed(2);return(w||"")+(FR[f]||"")||"0"};
const SHP={1:["M22 3a19 19 0 1 1 0 38a19 19 0 1 1 0-38z","",22,28,15,""],.5:["M22 3A19 19 0 0 0 22 41Z","M22 3A19 19 0 0 1 22 41Z",13,28,15,"2px,0"],.25:["M22 22V3A19 19 0 0 0 3 22Z","M22 22V3A19 19 0 1 1 3 22Z",15,19,12,"2px,2px"],.75:["M22 22H41A19 19 0 1 1 22 3Z","M22 22V3A19 19 0 0 1 41 22Z",16,30,15,"2px,-2px"]};
function pill(s,f=1,d=0){const[a,b,x,y,z,t]=SHP[f],c=PC[s][0];
 return`<svg class="pill" viewBox="0 0 48 46" style="--d:${d}s" role="img" aria-label="เม็ด ${s} mg ${f===1?"เต็มเม็ด":FR[f]+" เม็ด"}">${b?`<path class="cut" d="${b}" fill="${c}" stroke="#6b4b2a" stroke-width="1.2" stroke-dasharray="3 2" style="transform:translate(${t})"/>`:""}<path d="${a}" fill="${c}" stroke="#4a3524" stroke-width="1.6"/>${f===1?'<path d="M22 6v8M22 32v6" stroke="#4a3524" stroke-width="1.2" opacity=".55"/>':""}<text x="${x}" y="${y}" text-anchor="middle" font-size="${z}" font-weight="800" fill="#2a1707">${s}</text></svg>`}
const pills=(t,d)=>t.flatMap(([s,c])=>{const w=Math.floor(c+1e-9),f=+(c-w).toFixed(2);return[...Array(w).fill([s,1]),...(f?[[s,f]]:[])]}).map(([s,f],i)=>pill(s,f,+(d+i*.08).toFixed(2))).join("");
function gauge(inr,tg){const v=inr/10,[a,b]=tg==="B"?[2.5,3.5]:[2,3],X=x=>20+(Math.min(Math.max(x,1),6)-1)*72,m=X(v);
 return`<svg class="rxg" viewBox="0 0 400 74" role="img" aria-label="INR ${v.toFixed(1)} เป้าหมาย ${a.toFixed(1)} ถึง ${b.toFixed(1)}"><rect x="20" y="34" width="360" height="14" rx="7" fill="#f3c6c6"/><rect x="${X(a)}" y="34" width="${X(b)-X(a)}" height="14" fill="#22a05a"/>${[1,2,3,4,5,6].map(n=>`<text x="${X(n)}" y="66" text-anchor="middle" font-size="14" fill="currentColor">${n===6?"≥6":n===1?"≤1":n}</text>`).join("")}<g class="mk"><path d="M${m} 34l-8-12h16z" fill="currentColor"/><text x="${Math.min(Math.max(m,46),354)}" y="17" text-anchor="middle" font-size="18" font-weight="800" fill="currentColor">INR ${v.toFixed(1)}</text></g></svg>`}
const DAYN=["จ","อ","พ","พฤ","ศ","ส","อา"],n2=x=>+x.toFixed(2);
function week7(p){const sum={};for(const d of p.days)for(const[s,c]of d.t)sum[s]=(sum[s]||0)+c;
 return`<div class="rxdays">${p.days.map((d,i)=>`<div class="rxday"><b>${DAYN[i]}</b><div class="p">${pills(d.t,i*.07)}</div><div class="m">${n2(d.mg)} mg</div><div class="c">${d.t.map(([s,c])=>`<i>${s} mg ${cnt(c)} เม็ด</i>`).join("")}</div></div>`).join("")}</div><div class="rxwkt"><b>รวม 1 สัปดาห์ ${n2(p.tot)} mg ใช้</b>${Object.entries(sum).map(([s,c])=>`<span>${pill(+s)} ${s} mg ${cnt(c)} เม็ด</span>`).join("")}</div>`}
function warfarin(el){
 const W=Object.fromEntries(D.warf.map(r=>[r.i,r])),st={bleed:"none",tg:"A",once:null,per:"w",cut:"1",pk:0},REF=["W013","W014","W036","W037","W038"],S0=new Set([2,3,5]);let last="";
 /* Rows kept for reference only (another row is the one in use) fold away, so they aren't read as instructions. */
 const list=r=>{const a=r.filter(x=>!REF.includes(x.i)),b=r.filter(x=>REF.includes(x.i)),h=l=>l.map(x=>item(x.t,x.v,x.s,x.n)).join("");return h(a)+(b.length?`<details class="rxl" data-ref><summary>แถวอ้างอิง ไม่ใช่แถวที่ใช้จริง (${b.length})</summary><div>${h(b)}</div></details>`:"")};
 const grp=(t,f)=>`<details class="rxl"><summary>${t}</summary><div>${list(D.warf.filter(f))}</div></details>`;
 el.innerHTML=`<div class="grid2"><form class="panel" data-f autocomplete="off">
  ${seg("bleed","1. มีเลือดออกหรือไม่",[["none","ไม่มี"],["minor","เล็กน้อย"],["severe","รุนแรง"]],"none")}
  ${seg("tg","2. เป้าหมาย INR",[["A","2.0-3.0"],["B","2.5-3.5"]],"A")}
  <fieldset><legend>3. เม็ดยาที่มี</legend><div class="rxst3">${[2,3,5].map(s=>`<button type="button" class="rxtb" data-s="${s}" aria-pressed="true">${pill(s)}${s} mg<small>สี${PC[s][1]}</small></button>`).join("")}</div></fieldset>
  ${seg("cut","แบ่งเม็ดได้ถึง",[["0","ไม่แบ่ง"],["1","½ เม็ด"],["2","¼ เม็ด"]],"1")}
  <div class="rxnum"><div><label for="rxinr">4. INR วันนี้</label><input id="rxinr" type="number" inputmode="decimal" min="0.5" max="30" step="0.1"></div><div><label for="rxwk">5. ขนาดเดิม (mg)</label><input id="rxwk" type="number" inputmode="decimal" min="0.5" step="any"></div></div>
  <div class="sm">${seg("per","ขนาดเดิมที่กรอก เป็นขนาด",[["w","ต่อสัปดาห์"],["d","ต่อวัน (เท่ากันทุกวัน)"]],"w")}</div>
  <div data-ask hidden>${seg("once","INR เคยคงที่ในเป้าหมาย และครั้งนี้ผิดช่วงครั้งแรก?",[["1","ใช่"],["0","ไม่ใช่"]],"")}</div>
  <p class="rxe" role="alert" data-e></p></form><div class="panel" data-r aria-live="polite"></div></div>
  <div data-p></div>
  <h3>ข้อมูลอื่นของ warfarin</h3>
  <details class="rxl" data-wi><summary>ยาและอาหารที่มีผลต่อ INR</summary><div><input type="search" class="rxq" placeholder="พิมพ์ชื่อยาภาษาอังกฤษ เช่น amiodarone" aria-label="ค้นหายาที่มีผลต่อ warfarin"><div data-wl></div></div></details>
  ${grp("เป้าหมาย INR ตามข้อบ่งใช้",x=>x.c.startsWith("INR target"))}${grp("เริ่มยาและเปลี่ยนจาก heparin",x=>/^(Dosing|Conversion)/.test(x.c))}${grp("ติดตาม INR",x=>/^(Monitoring|Clinic)/.test(x.c))}${grp("หัตถการและ bridging",x=>/^(Procedure|Bridging)/.test(x.c))}${grp("ตั้งครรภ์และให้นม",x=>/^(Pregnancy|Lactation)/.test(x.c))}${grp("ตาราง INR ผิดช่วงและเลือดออก ทุกแถว",x=>/^(INR high|INR out|INR สูง|Dose adj)/.test(x.c))}`;
 const g=s=>el.querySelector(s);
 function calc(){
  const e=[],v=num(g("#rxinr")),wk=num(g("#rxwk"));let inr=null,week=null;
  if(v!=null){if(!(v>=0.5&&v<=30))e.push("INR ต้องอยู่ในช่วง 0.5-30 ตรวจค่าที่กรอก");else if(Math.abs(v*10-Math.round(v*10))>1e-6)e.push("กรอก INR ทศนิยม 1 ตำแหน่ง");else inr=Math.round(v*10)}
  if(wk!=null){const w=st.per==="d"?wk*7:wk;if(!(w>=3.5&&w<=140))e.push(st.per==="d"?"ขนาดต่อวันต้องอยู่ในช่วง 0.5-20 mg ตรวจว่าเลือกต่อวันหรือต่อสัปดาห์ถูกต้อง":"ขนาดต่อสัปดาห์ต้องอยู่ในช่วง 3.5-140 mg ตรวจว่าเลือกต่อวันหรือต่อสัปดาห์ถูกต้อง");else week=w}
  const near=inr!=null&&st.bleed==="none"&&(([lo,hi])=>(inr<lo&&lo-inr<=5)||(inr>hi&&inr-hi<=5))(st.tg==="B"?[25,35]:[20,30]);
  g("[data-ask]").hidden=!near;if(!near&&st.once!=null){st.once=null;press(g('[data-seg="once"]'),null)}
  g("[data-e]").textContent=e.join(" · ");
  const R=g("[data-r]"),PB=g("[data-p]"),S=[...S0].sort(),key=JSON.stringify([inr,week,S,st.bleed,st.tg,st.once,st.cut]);if(key!==last)st.pk=0;last=key;
  const draw=(h,P,t)=>{PB.innerHTML=h&&!P.length?`<article class="rxd"><header><b>${t}</b></header><div class="rxans mid"><p class="d s">${S.length?"จัดด้วยเม็ดยาที่เลือกให้ได้ขนาดนี้ไม่ได้":"เลือกเม็ดยาที่มีอย่างน้อย 1 ขนาด"}</p>${S.length?"<small>ลองเพิ่มความแรงเม็ดยา หรือให้แบ่งเม็ดได้มากขึ้น</small>":""}</div></article>`:P.length?`<article class="rxd"><header><b>${t}</b></header>${P.length>1?`<div class="seg" data-seg="pk" style="margin-top:8px">${P.map((p,i)=>`<button type="button" data-v="${i}" aria-pressed="${i===st.pk}">แบบ ${i+1}: ${n2(p.tot)} mg${Math.abs(p.pct)>.05?` (${p.pct<0?"−":"+"}${Math.abs(p.pct).toFixed(1)}%)`:""}</button>`).join("")}</div>`:""}${week7(P[st.pk])}<p class="saved">ภาพเม็ดยาเป็นสีตัวอย่าง รอยืนยันกับเม็ดยาของ รพ. ตารางนี้จัดด้วยการคำนวณ ไม่ได้มาจากแนวทาง ให้แพทย์หรือเภสัชกรเลือก</p></article>`:""};
  if(inr==null&&st.bleed==="none"){
   R.innerHTML='<h3>ผล</h3><p class="saved">กรอก INR และขนาดเดิม จะได้ขนาดใหม่พร้อมภาพเม็ดยารายวัน</p>';
   week!=null?draw(1,S.length?plan(week,[0,0],S,+st.cut):[],`จัดเม็ดยาตามขนาดเดิม ${n2(week)} mg/สัปดาห์`):draw(0,[]);return}
  const o=warf({inr,tg:st.tg,bleed:st.bleed,once:st.once}),same=o.ch&&!o.ch[0]&&!o.ch[1];let P=[],T="";
  let h=`${inr!=null&&st.bleed==="none"?gauge(inr,st.tg):""}<p class="rxa${o.dg?" dg":""}">${esc(o.t)}</p>`;
  if(o.hold)h+=`<div class="rxhold"><span>${ico("no")} หยุดยา ${o.hold} วัน</span>▸<span class="y">ตรวจ INR</span>▸<span class="g">กลับเข้าช่วง เริ่มขนาดใหม่</span></div>`;
  if(o.ch&&week!=null){
   if(same){h+=`<p class="rxnew">${n2(week)} <small>mg/สัปดาห์ (ขนาดเดิม)</small></p>`;T="กินยาแบบเดิม"}
   else{const[a,b]=o.ch,A1=n2(week*(1+a/100)),B1=n2(week*(1+b/100)),f=x=>(x>0?"+":"−")+Math.abs(x)+"%";
    h+=`<p class="saved" style="margin-bottom:0">ขนาดใหม่</p><p class="rxnew">${a===b?A1:`${A1}-${B1}`} <small>mg/สัปดาห์</small></p><p class="saved">เดิม ${n2(week)} mg/สัปดาห์ ${a===b?f(a):`${f(a)} ถึง ${f(b)}`}</p>`;T="กินยาแบบใหม่"}
   if(S.length)P=plan(week,o.ch,S,+st.cut);
   if(week/7<2||week/7>10)h+=`<div class="rxv no"><p>ขนาดเฉลี่ย ${n2(week/7)} mg/วัน อยู่นอกขนาดคงที่ทั่วไป 2-10 mg/วันในฉลาก ตรวจค่าที่กรอกอีกครั้ง</p></div>`;
  }else if(o.ch&&!same)h+='<p class="saved">กรอกขนาดเดิมเพื่อคำนวณขนาดใหม่และดูภาพเม็ดยา</p>';
  h+=`<ul class="rxst">${o.st.map(s=>`<li>${esc(s)}</li>`).join("")}</ul><div class="rxft">${o.ids.length?refs(o.ids.map(i=>[W[i].s,W[i].t])):""}${o.ids.length?`<details class="rxr"><summary>ข้อความจากแนวทาง</summary><div>${BADGE}${list(o.ids.map(i=>W[i]))}</div></details>`:""}</div>`;
  R.innerHTML=h;draw(T,P,T);
 }
 const F=g("[data-f]");F.addEventListener("submit",e=>e.preventDefault());F.addEventListener("input",calc);
 el.addEventListener("click",e=>{const t=e.target.closest("[data-s]");if(t){const s=+t.dataset.s;S0.has(s)?S0.delete(s):S0.add(s);t.setAttribute("aria-pressed",String(S0.has(s)));return calc()}
  const b=e.target.closest("[data-seg] button");if(!b)return;const k=b.parentElement.dataset.seg;st[k]=k==="once"?b.dataset.v==="1":k==="pk"?+b.dataset.v:b.dataset.v;press(b.parentElement,b);if(k==="tg"){st.once=null;press(g('[data-seg="once"]'),null)}calc();if(k==="pk")g(`[data-p] [data-v="${st.pk}"]`)?.focus()});
 g("#rxinr").addEventListener("input",()=>{st.once=null;press(g('[data-seg="once"]'),null);calc()});
 const wl=()=>{const q=g("[data-wi] input").value.trim().toLowerCase(),r=D.wi.filter(x=>!q||(x.l+" "+x.h+" "+x.e).toLowerCase().includes(q));
  g("[data-wl]").innerHTML=r.length?r.map(x=>item(x.e,x.l,x.s,x.n)+(x.h&&x.h!=="-"?`<p class="saved">ที่มีในบัญชียา รพ.: ${esc(x.h)}</p>`:"")).join(""):`<div class="rxv no"><p><b>ไม่พบในรายชื่อ</b> ไม่ได้แปลว่าไม่มีผลต่อ warfarin ต้องตรวจสอบกับเอกสารอ้างอิงล่าสุด</p></div>`};
 g("[data-wi] input").addEventListener("input",wl);wl();calc();
}

// ---------- pregnancy and lactation ----------
const LV={ok:["ใช้ได้","ok"],case:["พิจารณารายกรณี","mid"],avoid:["ควรหลีกเลี่ยง","no av"],no:["ห้ามใช้","no"]},LW=["ok","case","avoid","no"];
const lico=k=>ico(LV[k][1].split(" ")[0]).replace('rxico no"',k==="avoid"?'rxico no av"':'rxico no"');
const PS=[];
async function preg(el){
 const find=await finder(D.preg.map(x=>x.n)),worst=v=>LW[Math.max(...v.p.map(x=>LW.indexOf(x[1])))];
 const rows=[...D.preg].sort((a,b)=>a.n.localeCompare(b.n));
 el.innerHTML=`<div class="panel"><div class="rxs"><input type="search" class="rxq" data-q placeholder="พิมพ์ชื่อยา หรือกดเลือกจากตาราง" aria-label="ค้นหายา ตั้งครรภ์และให้นม"></div><ul class="rxo" data-o></ul><div class="rxc" data-c></div><div class="rxlg">${LW.map(k=>`<span>${lico(k)} ${LV[k][0]}</span>`).join("")}</div></div>
 <div data-r aria-live="polite" style="margin-top:14px"></div>
 <h3>ยาทั้งหมด ${D.preg.length} รายการ</h3><table class="rxov"><thead><tr><th>ยา</th><th>ตั้งครรภ์</th><th>ให้นม</th></tr></thead><tbody>${rows.map(x=>`<tr><td><button type="button" data-add="${esc(x.n)}">${esc(x.n)}</button></td>${[worst(x.v),x.v.l].map((k,i)=>`<td><span class="b">${lico(k)} ${LV[k][0]}${!i&&x.v.p.length>1?" *":""}</span></td>`).join("")}</tr>`).join("")}</tbody></table><p class="saved">* ต่างกันตามอายุครรภ์หรือข้อบ่งใช้ ตารางแสดงระดับที่เข้มที่สุด กดชื่อยาเพื่อดู</p>`;
 const box=(t,sg,h)=>{const k=LW[Math.max(...sg.map(x=>LW.indexOf(x[1])))];return`<div class="rxpl ${k}"><b>${t}</b>${sg.map(([s,l])=>`<div class="sg">${s?`<small>${esc(s)}</small>`:""}${lico(l)} ${LV[l][0]}</div>`).join("")}<p>${esc(h)}</p></div>`};
 const card=n=>{const x=D.preg.find(y=>y.n===n);
  if(!x)return`<article class="rxd"><header><b>${esc(n)}</b></header><div class="rxans un"><span class="l">${ico("un")} ยังไม่ครอบคลุม</span><p class="d s">ยังไม่มีข้อมูลยานี้</p><small>ไม่ได้แปลว่าใช้ได้อย่างปลอดภัย ต้องตรวจสอบกับเอกสารอ้างอิงหรือ Monograph ล่าสุด</small></div></article>`;
  const v=x.v;return`<article class="rxd"><header><b>${esc(x.n)}</b>${badge(v.dr)}</header><div class="rx2">${box("ตั้งครรภ์",v.p,v.ph)}${box("ให้นม",[["",v.l]],v.lh)}</div>
  <div class="rxft">${refs([[x.s],...v.s.map(s=>[s])])}<details class="rxr"><summary>ข้อความจากแหล่งอ้างอิง</summary><table class="rxb"><tbody><tr><td><b>ตั้งครรภ์</b></td><td>${esc(x.p)}</td></tr><tr><td><b>ให้นม</b></td><td>${esc(x.l)}</td></tr></tbody></table>${badge(x.dr)}${x.o?`<ul class="rxn"><li>${esc(x.o).replace(/https:\/\/[^\s;<]+/g,u=>`<a href="${u}" target="_blank" rel="noopener noreferrer">เปิดลิงก์</a>`)}</li></ul>`:""}</details></div></article>`};
 const R=el.querySelector("[data-r]");let was=PS.length;
 picker(el,find,PS,()=>{R.innerHTML=PS.map(card).join("");if(PS.length>was)R.scrollIntoView({block:"nearest"});was=PS.length},"ไม่ได้แปลว่าใช้ได้อย่างปลอดภัย ต้องตรวจสอบกับเอกสารอ้างอิงล่าสุด");
 R.innerHTML=PS.length?PS.map(card).join(""):'<p class="saved">เลือกชื่อยาเพื่อดูคำตอบของการตั้งครรภ์และการให้นม</p>';
}

// ---------- allergy ----------
const ALG=[["pen","แพ้ penicillin ไม่ใช่ anaphylaxis",["A001","A003","A004","A006"]],["pena","เคย anaphylaxis จาก penicillin",["A002","A003","A004"]],["cep","แพ้ cephalosporin ไม่ใช่ anaphylaxis",["A007","A008","A003","A004"]],["cepa","เคย anaphylaxis จาก cephalosporin",["A011","A003","A004"]],["scar","ผื่นแพ้ยารุนแรง (SCAR) จาก beta-lactam",["A005"]],["ns","แพ้ NSAID",["A009","A010"]]];
const XT={r1:["เลี่ยง","side chain (R1) เหมือนหรือใกล้เคียงมาก หรือให้แพทย์ทดสอบก่อน","no"],ar:["เลี่ยง","ยากันชักกลุ่ม aromatic ด้วยกัน แพ้ข้ามกันบ่อย","no"],sim:["ระวัง","R1 คล้ายกัน ดูประวัติแพ้ประกอบ","mid"],some:["ระวัง","R1 ต่างกัน แต่มีรายงานแพ้ข้ามบางราย","mid"],am:["ระวัง","กลุ่ม aromatic ด้วยกัน ถ้าเคยแพ้รุนแรงให้เลี่ยง","mid"],pen:["เลี่ยง","เป็น penicillin เหมือนกัน จนกว่าแพทย์จะทดสอบ","no"],grp:["เลี่ยง","กลุ่มเคมีเดียวกัน","no"],x:["เลี่ยง","ยับยั้ง COX-1","no"],alt:["เป็นทางเลือก","ยังแพ้ได้บางราย ครั้งแรกให้แพทย์ดูแล","ok"],none:["โอกาสแพ้ข้ามต่ำ","ไม่พบ R1 ร่วม หรือโอกาสแพ้ข้ามต่ำ","ok"],na:["โอกาสแพ้ข้ามต่ำ","ยานอกกลุ่ม aromatic แต่ยังแพ้ได้บางราย","ok"],diff:["โอกาสแพ้ข้ามต่ำ","ต่างกลุ่มเคมี ผู้ที่แพ้ตัวเดียวมักทนได้ ต้องให้แพทย์ยืนยันก่อน","ok"],unk:["ข้อมูลไม่พอ","ต้องตรวจสอบกับเอกสารอ้างอิงล่าสุด ไม่ได้แปลว่าปลอดภัย","un"]},SY={no:"✕",mid:"!",ok:"✓",un:"?"};
function pairPic(a,b,k){const col={no:"#b91c1c",mid:"#b45309",ok:"#15803d",un:"#64748b"}[k],sh=n=>n.replace(/ \(.*/,"").split("/")[0],P=(x,c,cl)=>`<g class="${cl}"><rect x="${x}" y="20" width="132" height="46" rx="23" fill="${c}" stroke="#4a3524" stroke-width="2"/><path d="M${x+66} 20v46" stroke="#4a3524" stroke-width="1.5" opacity=".35"/><rect x="${x+14}" y="27" width="70" height="7" rx="3.5" fill="#fff" opacity=".6"/></g>`,G=k==="no"?0:k==="mid"?10:22;
 return`<svg class="pr" viewBox="0 0 400 116" role="img" aria-label="${esc(sh(a))} กับ ${esc(sh(b))}: ${{no:"เลี่ยง",mid:"ระวัง",ok:"โอกาสแพ้ข้ามต่ำ",un:"ข้อมูลไม่พอ"}[k]}">${P(66-G,"#f4b6c6","a1")}${P(202+G,"#bcd7f5","a2")}<g class="ln">${k==="ok"?`<path d="M200 12v62" stroke="${col}" stroke-width="5" stroke-dasharray="7 6" stroke-linecap="round"/>`:""}<circle cx="200" cy="43" r="19" fill="${col}"/><g transform="translate(184.4 27.4) scale(1.3)" fill="none" stroke="#fff" stroke-width="3" stroke-linecap="round" stroke-linejoin="round">${IC[k]}</g></g><g font-size="17" font-weight="700" fill="currentColor" text-anchor="middle"><text x="${132-G}" y="90">${esc(sh(a))}</text><text x="${268+G}" y="90">${esc(sh(b))}</text></g><g font-size="14" fill="currentColor" text-anchor="middle" opacity=".75"><text x="${132-G}" y="109">เคยแพ้</text><text x="${268+G}" y="109">จะใช้</text></g></svg>`}
function allergy(el){
 const GR=[["beta","Penicillin / Cephalosporin"],["ns","NSAIDs"],["aed","ยากันชัก"]],st={k:"beta",a:null,b:null,many:true,all:false};
 const WARN={beta:"เคยผื่นแพ้ยารุนแรง (SJS/TEN, DRESS) จาก beta-lactam: เลี่ยงทั้งกลุ่ม อย่าใช้ตารางนี้",ns:"เคยผื่นแพ้ยารุนแรง (SJS/TEN, DRESS) จาก NSAIDs: อย่าใช้ตารางนี้ ให้แพทย์ผู้เชี่ยวชาญตัดสินใจ",aed:"เคย DRESS หรือ SJS/TEN จากยากันชักกลุ่ม aromatic: เลี่ยงยากลุ่ม aromatic ทุกตัว ห้ามหยุดหรือเปลี่ยนยากันชักเองโดยไม่ปรึกษาแพทย์"};
 el.innerHTML=`${seg("g","กลุ่มยา",GR,"beta")}<div data-m hidden>${seg("m","เคยแพ้ NSAID แบบใด",[["2","หลายกลุ่ม หรือมีหืด ริดสีดวงจมูก ลมพิษเรื้อรัง หรือไม่แน่ใจ"],["1","ตัวเดียว หรือกลุ่มเคมีเดียว"]],"2")}</div>
 <div data-p class="rxd" aria-live="polite" style="margin-top:14px"></div><div data-t></div><div data-h></div>`;
 const g=s=>el.querySelector(s),B=Object.fromEntries(D.alg.map(x=>[x.i,x])),nm=id=>D.x.d[st.k].find(d=>d[0]===id)[1],many=()=>st.k==="ns"&&st.many;
 const leg=`<div class="rxlg">${[["no","เลี่ยง"],["mid","ระวัง"],["ok","โอกาสแพ้ข้ามต่ำ"],["un","ข้อมูลไม่พอ"]].map(([k,t])=>`<span><i class="k-${k}">${SY[k]}</i>${t}</span>`).join("")}</div>`;
 const why=(a,b)=>{const r=cross(D.x,a,many()).find(x=>x.id===b),rw=r.ids.map(i=>D.x.r.find(y=>y.i===i)),x=st.k==="ns"&&r.l==="diff"?B.A010:null;return{r,rw,x}};
 function panel(){
  const P=g("[data-p]");
  if(!st.a){P.innerHTML=`<p class="rxa" style="margin:0">กดช่องในตารางเพื่อดูคู่ยา</p><p class="saved">แถวซ้ายคือยาที่เคยแพ้ แถวบนคือยาที่จะใช้ กดชื่อยาซ้ายเพื่อดูว่าใช้ตัวไหนได้บ้าง</p>`;return}
  const res=cross(D.x,st.a,many()).filter(r=>st.all||r.h||r.id===st.b);
  if(!st.b){P.innerHTML=`<header><b>เคยแพ้ ${esc(nm(st.a))}</b></header>${["ok","mid","no","un"].map(k=>{const l=res.filter(r=>XT[r.l][2]===k);return l.length?`<h3 style="font-size:18px;margin:12px 0 0;display:flex;gap:6px;align-items:center">${ico(k)} ${{ok:"โอกาสแพ้ข้ามต่ำ หรือเป็นทางเลือก",mid:"ระวัง",no:"เลี่ยง",un:"ข้อมูลไม่พอ"}[k]}</h3><div class="rxgp">${l.map(r=>`<button type="button" class="k-${k}" data-b="${r.id}">${esc(r.n)}${r.h?"":" (ไม่มีใน รพ.)"}</button>`).join("")}</div>`:""}).join("")}<p class="saved">กดชื่อยาเพื่อดูเหตุผลและแหล่งอ้างอิง</p>`;return}
  const{r,rw,x}=why(st.a,st.b),T=XT[r.l],k=T[2],dr=rw.some(y=>y.dr);
  P.innerHTML=`<div class="rxpr">${pairPic(nm(st.a),nm(st.b),k)}<div class="d">${ico(k)} ${T[0]}</div><p style="text-align:center">${esc(T[1])}</p>${rw.map(y=>`<p>${esc(y.v)}${y.n?` <small>(${esc(y.n)})</small>`:""}</p>`).join("")}${x?`<p>${esc(x.v)}</p>`:""}</div><div class="rxft">${rw.length||x?badge(dr):""}</div><div class="rxft">${rw.length||x?refs([...rw.map(y=>[y.s,y.t]),...(x?[[x.s,x.o]]:[])]):""}<button type="button" class="btn ghost" data-back style="margin-top:10px">ดูยาทุกตัวเทียบกับ ${esc(nm(st.a).replace(/ \(.*/,""))}</button></div>`;
 }
 function table(){
  const L=D.x.d[st.k].filter(d=>st.all||d[2]),sh=n=>n.replace(/ \(.*/,"");
  g("[data-t]").innerHTML=`${leg}<div class="rxtw" tabindex="0" role="region" aria-label="ตารางแพ้ข้าม เลื่อนซ้ายขวาได้"><table class="rxm"><thead><tr><th>เคยแพ้ ↓<br>จะใช้ →</th>${L.map(d=>`<th scope="col"><span>${esc(sh(d[1]))}</span></th>`).join("")}</tr></thead><tbody>${L.map(a=>{const R=Object.fromEntries(cross(D.x,a[0],many()).map(r=>[r.id,r]));return`<tr><th scope="row"><button type="button" data-a="${a[0]}" aria-pressed="${st.a===a[0]&&!st.b}"><span>${esc(sh(a[1])).replace("/","/<wbr>")}</span></button></th>${L.map(b=>{if(a===b)return'<td class="k-me">–</td>';const k=XT[R[b[0]].l][2];return`<td class="k-${k}"><button type="button" data-a="${a[0]}" data-b="${b[0]}" aria-pressed="${st.a===a[0]&&st.b===b[0]}" aria-label="เคยแพ้ ${esc(sh(a[1]))} จะใช้ ${esc(sh(b[1]))}: ${XT[R[b[0]].l][0]}">${SY[k]}</button></td>`}).join("")}</tr>`}).join("")}</tbody></table></div>
  ${D.x.d[st.k].some(d=>!d[2])?`<button type="button" class="btn ghost" data-all>${st.all?"แสดงเฉพาะยาที่มีใน รพ.":"แสดงยาที่ไม่มีใน รพ. ด้วย"}</button>`:""}<p class="rxtd">${WARN[st.k]}</p>`;
 }
 function hist(){const l=ALG.filter(a=>(a[0]==="ns")===(st.k==="ns"));g("[data-h]").innerHTML=st.k==="aed"?"":`<h3>ใช้ยากลุ่มไหนได้ ตามประวัติแพ้</h3>${seg("h","เลือกประวัติที่ตรงกับผู้ป่วย",l.map(x=>[x[0],x[1]]),"")}<div data-hr aria-live="polite" style="margin-top:12px"></div>`}
 const all=()=>{table();panel()};
 el.addEventListener("click",e=>{
  if(e.target.closest("[data-back]")){st.b=null;return all()}
  if(e.target.closest("[data-all]")){st.all=!st.all;if(!st.all&&st.a&&!D.x.d[st.k].find(d=>d[0]===st.a)[2])st.a=st.b=null;if(!st.all&&st.b&&!D.x.d[st.k].find(d=>d[0]===st.b)[2])st.b=null;return all()}
  const c=e.target.closest("[data-a],[data-b]");if(c){if(c.dataset.a)st.a=c.dataset.a;st.b=c.dataset.b||null;
   for(const x of el.querySelectorAll(".rxm button"))x.setAttribute("aria-pressed",String(x.dataset.a===st.a&&(x.dataset.b||null)===st.b));panel();g("[data-p]").scrollIntoView({block:"nearest"});return}
  const b=e.target.closest("[data-seg] button");if(!b)return;const k=b.parentElement.dataset.seg;press(b.parentElement,b);
  if(k==="g"){st.k=b.dataset.v;st.a=st.b=null;g("[data-m]").hidden=st.k!=="ns";hist();return all()}
  if(k==="m"){st.many=b.dataset.v==="2";return all()}
  const a=ALG.find(x=>x[0]===b.dataset.v),beta=a[0]!=="ns";
  g("[data-hr]").innerHTML=`<article class="rxd"><header><b>${esc(a[1])}</b>${BADGE}</header>${beta&&a[0]!=="scar"?'<div class="rxv no"><p>ใช้เมื่อประวัติไม่ใช่ผื่นแพ้ยารุนแรง (SCAR เช่น SJS/TEN, DRESS) ถ้าใช่ ให้เลือกปุ่ม SCAR</p></div>':""}
   <table class="rxb"><thead><tr><th>ยาที่จะใช้</th><th>คำแนะนำจากแหล่งอ้างอิง</th></tr></thead><tbody>${a[2].map(i=>{const x=B[i];return`<tr data-id="${i}"><td><b>${esc(x.o)}</b><small>${esc(x.h)}</small></td><td>${esc(x.v)}<small>${esc(x.p)}</small>${x.n?`<small class="rxh">${esc(x.n)}</small>`:""}</td></tr>`}).join("")}</tbody></table>
   <ul class="rxn">${beta?"<li>ยังไม่มีข้อมูลยาทางเลือกนอกกลุ่ม beta-lactam แยกตามโรคติดเชื้อ</li>":""}<li>แพทย์เป็นผู้ตัดสินใจเรื่องการทดสอบผิวหนังและการทดลองให้ยา</li></ul>${refs(a[2].map(i=>[B[i].s,B[i].o]))}</article>`});
 hist();all();
}

// ---------- mount ----------
const TAB={rn:["Renal dosing","ชื่อยา + eGFR = ขนาดที่ต้องปรับ",renal],wf:["Warfarin calculator","ปรับขนาดตาม INR พร้อมภาพเม็ดยารายวัน",warfarin],pg:["Pregnancy & Lactation","ใช้ยานี้ตอนตั้งครรภ์หรือให้นมได้ไหม",preg],al:["Drug & Cross allergy","แพ้ตัวนี้ ใช้ตัวไหนได้",allergy]};
window.ARHF=window.ARHF||{};window.ARHF.rx={tabs:Object.keys(TAB),fn:{cg,pick,fit,HIGH,warf,plan,tabs,cross},mount:async function(root,ctx,k){
 A=ctx;esc=ctx.esc;if(!TAB[k])k="rn";
 if(!document.getElementById("rx-css")){const s=document.createElement("style");s.id="rx-css";s.textContent=CSS;document.head.appendChild(s)}
 root.classList.add("rx");
 for(const c of root.children)c.hidden=c.dataset.k!==k;
 if(root.querySelector(`:scope>[data-k="${k}"]`))return;
 const el=document.createElement("div");el.dataset.k=k;el.innerHTML='<p class="dload">กำลังโหลด…</p>';root.appendChild(el);
 try{D=await load();el.innerHTML=`<div class="rxhd ${k}"><h2>${esc(TAB[k][0])}</h2><p>${esc(TAB[k][1])}</p></div><div></div><p class="rxw">ช่วยตัดสินใจเท่านั้น เภสัชกรตรวจซ้ำทุกครั้ง ค่าที่กรอกไม่ถูกบันทึก · ป้าย “เภสัชกรตรวจแล้ว” คือแถวที่เภสัชกร รพ. ตรวจเมื่อ ${thd(D.meta.checked)}${k==="pg"||k==="al"?" · ป้าย “ร่าง” ยังไม่ผ่านการตรวจ ห้ามใช้ตัดสินใจลำพัง":""}</p>`;await TAB[k][2](el.children[1])}
 catch(e){console.error(e);err(el,()=>{el.remove();window.ARHF.rx.mount(root,ctx,k)})}
}};
})();
