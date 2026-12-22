/* บัญชียา รพ.อรัญประเทศ ปีงบ 69 — โหลดเมื่อเปิดแท็บเท่านั้น */
(function(){
const CSS=`.fmbar{display:flex;flex-wrap:wrap;gap:8px 12px;align-items:center;margin-bottom:10px}.fmbar input[type=search]{flex:1 1 260px;min-height:44px}.fmbar select{min-height:44px;max-width:260px}
.fmn{color:var(--mute);font-size:16px}.fml{display:flex;flex-direction:column;gap:8px}
.fmi{background:var(--card);border:1px solid var(--line);border-radius:14px}.fmi>button{all:unset;box-sizing:border-box;display:flex;gap:10px;align-items:flex-start;width:100%;padding:10px 14px;cursor:pointer;min-height:44px}
.fmi>button:focus-visible{outline:2px solid var(--brand2);border-radius:14px}.fmi b{font-size:20px}.fmi .sy{color:var(--mute);font-size:16px}.fmi .pr{font-weight:600;font-size:16px;color:var(--ink);margin-top:2px}
.fmt{display:inline-block;font-size:15px;font-weight:700;border-radius:999px;padding:1px 8px;margin-inline-start:6px;vertical-align:2px;background:var(--soft);color:var(--brand2)}
.fmt.ned{background:light-dark(#fff1d6,#3a2a0c);color:light-dark(#92400e,#fcd34d)}.fmt.ex{background:light-dark(#fde8e8,#3a1418);color:light-dark(#9b1c1c,#fca5a5)}.fmt.c{background:light-dark(#e0f2fe,#0c2a3a);color:light-dark(#075985,#7dd3fc)}
.fmd{padding:0 14px 12px;font-size:18px}.fmd table{width:100%;border-collapse:collapse;margin:4px 0 8px}.fmd th,.fmd td{border-bottom:1px solid var(--line);padding:4px 6px;text-align:left;vertical-align:top}.fmd th{color:var(--mute);font-weight:600;font-size:16px}
.fmc{white-space:pre-wrap;background:var(--warn);border-radius:10px;padding:8px 12px;margin:0}.fmg{color:var(--mute);font-size:16px;margin:0 0 6px}.fmmore{margin:10px auto;display:block}
.fmlg{font-size:16px;color:var(--mute);margin:8px 0 0}`;
const ACC={b:"บัญชียาพื้นฐาน",s:"บัญชียาทางเลือก",ex:"บัญชียาเฉพาะโรค",ED:"ยาในบัญชียาหลักฯ (ED)",NED:"นอกบัญชียาหลักฯ (NED)",R2:"R2 (เฉพาะโรค/ราคาสูง)"};
const accKey=a=>{a=String(a||"").trim();const l=a.toLowerCase();return l==="b"?"b":l==="s"?"s":l==="ex"?"ex":a==="NED"?"NED":a==="ED"?"ED":a==="R2"?"R2":a};
function tag(p,esc){const a=accKey(p[2]),c=p[3];if(!a&&!c)return"";const cls=a==="NED"?"ned":(a==="ex"||a==="R2")?"ex":"";return`<span class="fmt ${cls}">${esc([a,c].filter(Boolean).join(" · "))}</span>`}
function status(o){const ps=o[4]||[];return ps.map(p=>[ACC[accKey(p[2])]||p[2],p[3]?"บัญชี "+p[3]:""].filter(Boolean).join(" ")).filter(Boolean).filter((x,i,a)=>a.indexOf(x)===i).join(", ")}
window.ARHF=window.ARHF||{};window.ARHF.fm={status,mount:async function(el,A){
 const {esc}=A;
 if(!document.getElementById("fm-css")){const st=document.createElement("style");st.id="fm-css";st.textContent=CSS;document.head.appendChild(st)}
 el.innerHTML='<p class="dload">กำลังโหลด…</p>';
 const F=await A.getFormulary(),D=F.d;
 const groups=[...new Set(D.map(o=>o[0]))];
 el.innerHTML=`<div class="fmbar"><input type="search" id="fmq" placeholder="ค้นหาชื่อยา ชื่อพ้อง รูปแบบ หรือเงื่อนไข" aria-label="ค้นหาบัญชียา"><select id="fmg" aria-label="กลุ่มยา"><option value="">ทุกกลุ่มยา</option>${groups.map((g,i)=>`<option value="${i}">${esc(g)}</option>`).join("")}</select><select id="fma" aria-label="บัญชี"><option value="">ทุกบัญชี</option><option value="b">บัญชียาพื้นฐาน (b)</option><option value="s">ทางเลือก (s)</option><option value="ex">เฉพาะโรค (ex)</option><option value="R2">R2</option><option value="NED">NED</option><option value="c">มีเงื่อนไข/คำเตือน</option></select><span class="fmn" id="fmn"></span></div>
 <div class="fml" id="fml"></div><p class="fmlg">ที่มา: ${esc(F.src)} · ${D.length} รายการ (รวมยาสมุนไพร) · ถอดข้อความจาก PDF อัตโนมัติ ตรวจกับต้นฉบับก่อนใช้อ้างอิงทางการ · b/s/ex = บัญชียาพื้นฐาน/ทางเลือก/เฉพาะโรค, ก–ง = บัญชีย่อยเดิม</p>`;
 const q=el.querySelector("#fmq"),gs=el.querySelector("#fmg"),as=el.querySelector("#fma"),L=el.querySelector("#fml"),N=el.querySelector("#fmn");
 const idx=D.map(o=>[o[2],o[3],(o[4]||[]).map(p=>p.join(" ")).join(" "),o[5],o[1]].join(" ").toLowerCase());
 let res=[],shown=0;const PAGE=60;
 function card(o,i){const ps=o[4]||[];return`<div class="fmi"><button type="button" aria-expanded="false" data-i="${i}"><div><b>${esc(o[2])}</b>${o[5]?'<span class="fmt c">มีเงื่อนไข</span>':""}${[...new Set(ps.map(p=>tag(p,esc)))].join("")}
  ${o[3]?`<div class="sy">ชื่อพ้อง: ${esc(o[3])}</div>`:""}<div class="pr">${esc(ps.map(p=>[p[0],p[1]].filter(Boolean).join(" ")).filter(Boolean).join(" · "))}</div></div></button></div>`}
 function detail(o){const ps=o[4]||[];return`<div class="fmd"><p class="fmg">${esc(o[0])} › ${esc(o[1])} · หน้า ${o[6]}</p><table><thead><tr><th>รูปแบบ</th><th>ขนาดยา</th><th>บัญชี</th><th>หมายเหตุ</th></tr></thead><tbody>${ps.map(p=>`<tr><td>${esc(p[0])}</td><td>${esc(p[1])}</td><td>${esc([ACC[accKey(p[2])]||p[2],p[3]].filter(Boolean).join(" · "))}</td><td>${esc(p[4])}</td></tr>`).join("")}</tbody></table>${o[5]?`<p class="fmc">${esc(o[5])}</p>`:'<p class="fmg">ไม่มีเงื่อนไขหรือคำเตือนเพิ่มเติมในบัญชียา</p>'}</div>`}
 function more(){const end=Math.min(res.length,shown+PAGE);L.insertAdjacentHTML("beforeend",res.slice(shown,end).map(i=>card(D[i],i)).join(""));shown=end;const b=el.querySelector(".fmmore");if(b)b.remove();if(shown<res.length)L.insertAdjacentHTML("afterend",`<button type="button" class="btn ghost fmmore">แสดงเพิ่ม (${res.length-shown})</button>`),el.querySelector(".fmmore").onclick=more}
 function run(){const t=q.value.trim().toLowerCase().split(/\s+/).filter(Boolean),g=gs.value,a=as.value;
  res=D.map((o,i)=>i).filter(i=>{const o=D[i];if(g!==""&&o[0]!==groups[+g])return false;if(a==="c"){if(!o[5])return false}else if(a&&!(o[4]||[]).some(p=>accKey(p[2])===a))return false;return t.every(w=>idx[i].includes(w))});
  if(t.length)res.sort((x,y)=>(D[y][2].toLowerCase().startsWith(t[0])?1:0)-(D[x][2].toLowerCase().startsWith(t[0])?1:0));
  N.textContent=`พบ ${res.length} รายการ`;L.innerHTML="";shown=0;const b=el.querySelector(".fmmore");if(b)b.remove();if(!res.length){L.innerHTML='<p class="dload">ไม่พบยาที่ค้นหา</p>';return}more()}
 L.addEventListener("click",e=>{const b=e.target.closest(".fmi>button");if(!b)return;const box=b.parentElement,op=b.getAttribute("aria-expanded")==="true";b.setAttribute("aria-expanded",String(!op));const d=box.querySelector(".fmd");if(op){d&&d.remove()}else box.insertAdjacentHTML("beforeend",detail(D[+b.dataset.i]))});
 let tm;q.addEventListener("input",()=>{clearTimeout(tm);tm=setTimeout(run,120)});gs.addEventListener("change",run);as.addEventListener("change",run);
 run();
}};
})();
