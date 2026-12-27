'use strict';
const S=Store.S,$=s=>document.querySelector(s),M=$('#m');
const esc=t=>String(t).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const day=(d=new Date())=>d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0');
const toD=s=>{const[a,b,c]=s.split('-');return new Date(+a,b-1,+c)},dn=s=>Math.round(Date.UTC(...s.split('-').map((x,i)=>i==1?x-1:+x))/864e5),addD=(s,n)=>{const d=toD(s);d.setDate(d.getDate()+n);return day(d)};
const vd=s=>s.split('-').reverse().join('/');
const now=()=>Date.now();

/* ---------- danh mục bài ---------- */
const KIND={L:['Nghe','listening'],D:['Chép chính tả','dictation'],R:['Đọc','reading'],W:['Viết','writing'],S:['Nói','speaking'],G:['Ngữ pháp','grammar'],M:['Tiếng Anh lớp Toán','math']};
const LS={};for(const k in KIND)D[KIND[k][1]].forEach(l=>LS[l.id]=Object.assign(l,{k}));LS.T=Object.assign(D.test,{k:'T'});
const ORDER=['G','L','R','S','D','M','W'];
const REAL={X1:{title:'Đề mẫu chính thức: Listening',min:40,sk:'L',url:'https://ielts.org/take-a-test/preparation-resources/sample-test-questions/academic-test',how:'Mở phần Practice tests, làm bản demo Listening một mạch, không dừng băng. Đối chiếu đáp án rồi ghi số câu đúng vào mục Tiến độ.'},
X2:{title:'Đề mẫu chính thức: Reading',min:65,sk:'R',url:'https://ielts.org/take-a-test/preparation-resources/sample-test-questions/academic-test',how:'Tự bấm giờ 60 phút cho cả ba bài đọc vì bản demo không tính giờ. Ghi số câu đúng vào mục Tiến độ.'},
X3:{title:'Nộp một bài viết cho Write & Improve',min:30,sk:'W',url:'https://writeandimprove.com/',how:'Lấy một bài bạn đã viết ở trang này, dán vào Write & Improve, sửa theo gợi ý rồi nộp lại ít nhất hai lần.'},
X4:{title:'Làm một đề nói trên Speak & Improve',min:25,sk:'S',url:'https://speakandimprove.com/',how:'Làm trọn một đề nói, nghe lại bản thu của mình, ghi hai lỗi hay lặp lại để lần sau tránh.'}};
const last=id=>S.done[id];
const set=k=>S.set[k]&&S.set[k].v;const putSet=(k,v)=>{S.set[k]={v,t:now()};Store.save('set')};
const mins=()=>+(set('min')||45);

/* ---------- từ vựng ---------- */
const VW={};D.vocab.forEach(t=>t.w.forEach((w,i)=>VW[t.id+'-'+i]={id:t.id+'-'+i,t,i,en:w[0],pos:w[1],vi:w[2],ex:w[3],form:w[3].match(/\{(.+?)\}/)[1]}));
const GAPS=[0,1,3,7,16,35,70],newPer=()=>+(set('nw')||8);
const due=()=>Object.keys(S.srs).filter(id=>VW[id]&&S.srs[id].d<=dn(day()));
const fresh=()=>{const got=Object.values(S.srs).filter(x=>x.f===day()).length;const math=set('math')==='no';return Object.keys(VW).filter(id=>!S.srs[id]&&!(math&&id.startsWith('E12-'))).slice(0,Math.max(0,newPer()-got))};

/* ---------- kế hoạch ngày ---------- */
const dayDone=(it,d)=>it==='V'?!!S.done['V@'+d]:it[0]==='X'?!!S.done[it+'@'+d]:!!(S.done[it]&&day(new Date(S.done[it].t))===d);
const itemMin=it=>it==='V'?10:it[0]==='X'?REAL[it].min:LS[it].min;
function build(d,keep=[]){
 const items=keep.slice();if(!S.done.T&&!items.includes('T')&&set('skipT')!==1)items.push('T');if(!items.includes('V'))items.unshift('V');
 let used=items.reduce((a,i)=>a+itemMin(i),0);
 const past=Object.keys(S.plan).filter(x=>x<d&&S.plan[x].i.some(i=>dayDone(i,x))).length;
 if(past%6===5&&!items.some(i=>i[0]==='X')){items.push('X'+(Math.floor(past/6)%4+1));return items}
 const f=set('focus')||'',ks=ORDER.filter(k=>!(k==='M'&&set('math')==='no'));
 const redo=Object.keys(S.done).filter(id=>LS[id]&&id!=='T'&&S.done[id].n&&S.done[id].s/S.done[id].n<.6&&now()-S.done[id].t>5*864e5&&!items.includes(id))[0];
 if(redo&&used+LS[redo].min<=mins()+8){items.push(redo);used+=LS[redo].min}
 const take={};items.forEach(i=>{if(LS[i]&&!S.done[i])take[LS[i].k]=(take[LS[i].k]||0)+1});
 for(let g=0;g<12;g++){
  const c=ks.map(k=>{const all=D[KIND[k][1]],nx=all.find(l=>!S.done[l.id]&&!items.includes(l.id)),n=all.filter(l=>S.done[l.id]).length+(take[k]||0);return nx&&{k,id:nx.id,r:n/all.length/(k===f?1.8:1)}}).filter(Boolean).sort((a,b)=>a.r-b.r);
  if(!c.length)break;
  const first=!items.some(i=>LS[i]);const p=first?c[0]:c.find(x=>used+LS[x.id].min<=mins()+8);
  if(!p)break;items.push(p.id);used+=LS[p.id].min;take[p.k]=(take[p.k]||0)+1}
 return items}
let autoP=null;function plan(){const d=day();if(!S.plan[d]){autoP=S.plan[d]={i:build(d),t:1};Store.local()}
 return S.plan[d].i.filter(i=>i==='V'||REAL[i]||LS[i])}
function replan(){const d=day(),p=S.plan[d]?S.plan[d].i:[];S.plan[d]={i:build(d,p.filter(i=>dayDone(i,d))),t:now()};Store.save('plan')}

/* ---------- điểm ---------- */
const RAW=[[39,9],[37,8.5],[35,8],[32,7.5],[30,7],[26,6.5],[23,6],[18,5.5],[16,5],[13,4.5],[11,4]];
const toBand=r=>{const x=RAW.find(x=>r>=x[0]);return x?x[1]:3.5};
const roundB=a=>Math.floor(a*2+.5)/2;
const SK={L:'Nghe',R:'Đọc',W:'Viết',S:'Nói'};
const latest=()=>{const o={};Object.values(S.sc).filter(x=>!x.del).sort((a,b)=>a.d<b.d?-1:a.d>b.d?1:a.t-b.t).forEach(x=>o[x.sk]=x);return o};
const est=()=>{const d=S.done.T;if(!d)return null;const s=d.s;return s<=7?4:s<=11?4.5:s<=14?5:s<=17?5.5:s<=20?6:6.5};
function where(){const l=latest(),v=Object.values(l).map(x=>x.b);if(v.length===4)return{b:roundB(v.reduce((a,b)=>a+b)/4),t:'Theo đề thật'};const e=est();return e?{b:e,t:'Ước lượng'}:null}

/* ---------- âm thanh ---------- */
const AU={},blobs={};let cur=null;
const load=f=>blobs[f]||(blobs[f]=fetch('audio/'+f+'.mp3').then(r=>{if(!r.ok)throw 0;return r.blob()}).then(b=>URL.createObjectURL(new Blob([b],{type:'audio/mpeg'}))).catch(e=>{delete blobs[f];throw e}));
function player(f){if(AU[f])return AU[f];const a=new Audio();a.preload='auto';AU[f]=a;a.ok=load(f).then(u=>{a.src=u}).catch(()=>{delete AU[f];throw 0});a.ok.catch(()=>{});return a}
function stop(){if(cur){cur.a.pause();clearInterval(cur.i);if(cur.b)cur.b.textContent=cur.l;cur=null}}
async function clip(f,i,j,btn){const same=cur&&cur.b===btn;stop();if(same)return;const a=player(f),T=D.timing[f];if(!T)return;const me=cur={a,b:btn,l:btn?btn.textContent:'',i:0};if(btn)btn.textContent='Dừng';
 try{if(!a.src)await a.ok;if(cur!==me)return;if(a.readyState<1)await new Promise((r,x)=>{a.onloadedmetadata=r;a.onerror=x;a.load()});if(cur!==me)return;a.currentTime=T[i][0]-.05;await a.play();const end=T[j==null?i:j][1]+.12;me.i=setInterval(()=>{if(a.currentTime>=end||a.ended)stop()},40)}
 catch(e){if(cur===me)stop();if(btn&&!(e&&e.name==='AbortError')){btn.textContent='Bấm lại để nghe';}}}
document.addEventListener('click',e=>{const b=e.target.closest('[data-c]');if(b){const[f,i,j]=b.dataset.c.split(':');clip(f,+i,j===undefined?null:+j,b)}});
const pb=(f,i,j,t='Nghe')=>`<button class="play" data-c="${f}:${i}${j==null?'':':'+j}">${t}</button>`;

/* ---------- thu âm ---------- */
let rec=null;
const recBtn=id=>`<span class="row"><button class="play" data-rec="${id}">Thu âm</button><span data-out="${id}"></span></span>`;
async function record(b){const out=M.querySelector(`[data-out="${b.dataset.rec}"]`);if(rec){const me=rec.b===b;rec.stop();if(me)return}
 stop();if(!navigator.mediaDevices||!window.MediaRecorder){out.textContent='Trình duyệt này không thu âm được. Hãy thu bằng app ghi âm trên điện thoại.';return}
 try{const st=await navigator.mediaDevices.getUserMedia({audio:true});if(!b.isConnected){st.getTracks().forEach(t=>t.stop());return}const r=new MediaRecorder(st),ch=[];r.ondataavailable=e=>ch.push(e.data);
  r.onstop=()=>{st.getTracks().forEach(t=>t.stop());b.textContent='Thu lại';out.innerHTML='';const a=document.createElement('audio');a.controls=true;a.src=URL.createObjectURL(new Blob(ch,{type:r.mimeType}));out.append(a)};
  r.start();rec={b,stop(){if(r.state!=='inactive')r.stop();rec=null}};b.textContent='Dừng thu';out.innerHTML='<span class="live">● Đang thu</span>'}
 catch(e){out.textContent=e.name==='NotFoundError'?'Không thấy micro nào.':'Chưa dùng được micro ở đây. Hãy mở trang bằng Chrome trên máy tính và cho phép micro, hoặc thu bằng app ghi âm.'}}
document.addEventListener('click',e=>{const b=e.target.closest('[data-rec]');if(b)record(b)});

/* ---------- đồng hồ ---------- */
let tick=0;function clock(el,sec,end){clearInterval(tick);const t0=now();const f=()=>{const l=Math.max(0,sec-Math.floor((now()-t0)/1000));el.textContent=Math.floor(l/60)+':'+String(l%60).padStart(2,'0');if(!l){clearInterval(tick);end&&end()}};f();tick=setInterval(f,250)}
let act=now(),acc=0;['keydown','pointerdown','scroll','input'].forEach(x=>addEventListener(x,()=>act=now(),{passive:true,capture:true}));
let inLesson=false;setInterval(()=>{const playing=[...document.querySelectorAll('audio')].some(a=>!a.paused)||cur;if(!inLesson||document.hidden||(now()-act>18e4&&!playing&&!rec))return;acc+=5;if(acc>=30){const d=day();S.log[d]={m:Math.round(((S.log[d]||{m:0}).m+acc/60)*10)/10};acc=0;Store.save('log')}},5000);

/* ---------- câu hỏi ---------- */
const norm=s=>String(s).toLowerCase().replace(/[’‘]/g,"'").replace(/[£$]/g,'').replace(/(\d)[, ](?=\d{3}\b)/g,'$1').replace(/^[\s.,;:!?"]+|[\s.,;:!?"]+$/g,'').replace(/\s+/g,' ');
const okGap=(v,q)=>!!norm(v)&&q.a.some(a=>norm(a)===norm(v));
function shuf(n,seed){let h=7;for(const c of seed)h=(h*31+c.charCodeAt(0))>>>0;const a=[...Array(n).keys()];for(let i=n-1;i>0;i--){h=(h*1103515245+12345)>>>0;const j=(h>>>16)%(i+1);[a[i],a[j]]=[a[j],a[i]]}return a}
const TFN={T:['True','Yes'],F:['False','No'],NG:['Not Given','Not Given']};
function qHTML(L,q,i){const id='q'+i,n=`<b>${i+1}.</b> `;let h='';
 if(q.t==='gap')h=`<div class="en">${n}${esc(q.q).replace('___',`<input class="gap" id="${id}" autocomplete="off" autocapitalize="off" spellcheck="false" aria-label="Câu ${i+1}">`)}</div>`;
 else if(q.t==='sel')h=`<div class="en">${n}${esc(q.q)}</div><select id="${id}" aria-label="Câu ${i+1}"><option value="">Chọn…</option>${q.o.map((o,k)=>`<option value="${k}">${esc(o)}</option>`).join('')}</select>`;
 else{const op=q.t==='tf'?['T','F','NG'].map(k=>[k,TFN[k][q.yn?1:0]]):shuf(q.o.length,L.id+i+q.q).map(k=>[k,q.o[k]]);
  h=`<div class="en" id="${id}">${n}${esc(q.q).replace('___','______')}</div><div class="o" role="radiogroup" aria-labelledby="${id}">${op.map(([k,o])=>`<label><input type="radio" name="${id}" value="${k}">${esc(o)}</label>`).join('')}</div>`}
 return `<div class="q ${q.t}" data-i="${i}">${q.au!=null?pb('T',q.au,null,'Nghe câu này'):''}${h}<div class="r"></div></div>`}
const val=(q,i)=>{if(q.t==='gap'||q.t==='sel'){const e=$('#q'+i);return e?e.value:''}const e=M.querySelector(`input[name=q${i}]:checked`);return e?e.value:''};
const right=q=>q.t==='gap'?q.a[0].replace(/^./,c=>c):q.t==='tf'?TFN[q.a][q.yn?1:0]:q.o[q.a];
const isOk=(q,v)=>q.t==='gap'?okGap(v,q):v!==''&&String(q.a)===v;
const DR=id=>'ie-dr-'+id,getDr=id=>{try{return JSON.parse(localStorage.getItem(DR(id))||'null')}catch(e){return null}},putDr=(id,v)=>{try{v?localStorage.setItem(DR(id),JSON.stringify(v)):localStorage.removeItem(DR(id))}catch(e){}};
function quiz(L,box,opt={}){
 const qs=L.qs,sec={read:'Đọc đoạn văn rồi trả lời',nghe:'Bấm nghe từng câu rồi trả lời, nghe tối đa hai lần'};let pr='';
 box.innerHTML=qs.map((q,i)=>{let h='';if(q.sec&&q.sec!==pr){pr=q.sec;h=`<h3>${sec[pr]}</h3>`+(pr==='read'?`<div class="pan en"><p>${esc(L.read)}</p></div>`:'')}return h+qHTML(L,q,i)}).join('')+`<div class="row" style="margin-top:16px"><button class="pri" id="sub">Chấm bài</button><button id="redo" hidden>Làm lại</button><strong id="res" role="status"></strong></div>`;
 const dr=getDr(L.id);if(dr)qs.forEach((q,i)=>{const v=dr[i];if(!v)return;if(q.t==='gap'||q.t==='sel')$('#q'+i).value=v;else{const e=M.querySelector(`input[name=q${i}][value="${CSS.escape(v)}"]`);if(e)e.checked=true}});
 box.oninput=()=>putDr(L.id,qs.map(val));
 $('#sub').onclick=()=>{const v=qs.map(val),miss=v.filter(x=>!x).length;const R=$('#res');if(miss&&R.dataset.w!=='1'){R.dataset.w='1';R.textContent=`Còn ${miss} câu trống. Bấm lần nữa để chấm luôn.`;return}
  let s=0;qs.forEach((q,i)=>{const ok=isOk(q,v[i]);s+=ok;const r=box.querySelector(`[data-i="${i}"] .r`);
   r.innerHTML=`<div class="ex${ok?'':' no'}"><b>${ok?'✓ Đúng.':'✗ '+(v[i]?'Chưa đúng.':'Bỏ trống.')+' Đáp án: '+esc(right(q))+'.'}</b> ${esc(q.e)}${q.ev&&opt.show?`<br><button data-ev="${i}">Xem chỗ này trong bài</button>`:''}</div>`});
  box.querySelectorAll('input,select').forEach(e=>e.disabled=true);$('#sub').hidden=true;$('#redo').hidden=false;R.textContent=`${s}/${qs.length} câu đúng`;putDr(L.id,null);
  S.done[L.id]={t:now(),s,n:qs.length,k:((S.done[L.id]||{}).k||0)+1};Store.save('done');opt.after&&opt.after(s)};
 $('#redo').onclick=()=>{quiz(L,box,opt);opt.again&&opt.again();box.scrollIntoView()};
 box.onclick=e=>{const b=e.target.closest('[data-ev]');if(b)opt.show(qs[+b.dataset.ev].ev)}}

/* ---------- các loại bài ---------- */
const head=(L,t)=>{const p=last(L.id);return `<div class="w"><p style="margin:22px 0 6px"><a href="#today">← Hôm nay</a> · <a href="#lessons">Tất cả bài</a></p><h1 style="font-size:34px">${esc(L.title)}</h1><p class="s">${t} · khoảng ${L.min} phút${p&&p.n?` · lần trước ${p.s}/${p.n}`:p?' · đã làm':''}</p>`};
const nextBox='<div class="pan" id="nx" hidden></div>';
function after(){const p=plan(),d=day(),n=p.find(i=>!dayDone(i,d)),e=$('#nx');if(!e)return;e.hidden=false;e.innerHTML=n?`<p>Đã lưu. Bài tiếp theo hôm nay: <strong>${esc(name(n))}</strong>.</p><a class="btn pri" href="#${n}">Học tiếp</a>`:'<p><strong>Bạn đã học xong phần hôm nay.</strong></p><a class="btn" href="#today">Về trang hôm nay</a>'}
const name=i=>i==='V'?'Ôn từ vựng':REAL[i]?REAL[i].title:LS[i].title;
const V={};
V.L=L=>{M.innerHTML=head(L,'Nghe, Part '+L.part)+`<p>${esc(L.intro)}</p><div class="tip">${esc(L.tip)}</div><div class="two"><div><audio id="au" controls preload="auto" src="audio/${L.id}.mp3"></audio><div class="row"><button class="play" id="sp">Phát chậm 0,8×</button></div><p class="s" style="margin-top:8px">Lần đầu nghe một mạch như khi thi. Chấm xong mới mở lời thoại.</p><div class="tr en" id="tr" hidden><h3>Lời thoại</h3><p class="s" style="cursor:auto">Bấm vào câu bất kì để nghe từ đó.</p>${L.lines.map((l,i)=>`<p data-l="${i}" tabindex="0">${esc(l[1])}</p>`).join('')}</div></div><div id="qz"></div></div>${nextBox}</div>`;
 const au=$('#au'),tr=$('#tr');load(L.id).then(u=>{if(au.isConnected&&au.paused&&!au.currentTime)au.src=u}).catch(()=>{});const go=i=>{au.currentTime=D.timing[L.id][i][0]-.05;au.play().catch(()=>{});tr.querySelectorAll('.hi').forEach(x=>x.classList.remove('hi'));tr.querySelector(`[data-l="${i}"]`).classList.add('hi')};
 $('#sp').onclick=e=>{const s=au.playbackRate<1;au.playbackRate=s?1:.8;au.defaultPlaybackRate=au.playbackRate;e.target.textContent=s?'Phát chậm 0,8×':'Phát bình thường'};tr.onclick=e=>{const p=e.target.closest('[data-l]');if(p)go(+p.dataset.l)};tr.onkeydown=e=>{if(e.key==='Enter')tr.onclick(e)};
 quiz(L,$('#qz'),{after(){tr.hidden=false;after()},again(){tr.hidden=true},show(ev){const i=L.lines.findIndex(l=>l[1].includes(ev));go(i);tr.querySelector(`[data-l="${i}"]`).scrollIntoView({block:'center'})}})};
V.R=L=>{M.innerHTML=head(L,'Đọc, bài mức '+L.lv+' trên 3')+`<div class="tip">${esc(L.tip)}</div><div class="row"><span class="clock" id="ck">${L.min-2}:00</span><button id="st">Bấm giờ</button></div><div class="two"><div class="en" id="ps"><h2>${esc(L.title)}</h2>${L.p.map((p,i)=>`<p><b>${'ABCDEFGH'[i]}</b><span>${esc(p)}</span></p>`).join('')}</div><div id="qz"></div></div>${nextBox}</div>`;
 $('#st').onclick=()=>clock($('#ck'),(L.min-2)*60,()=>{$('#ck').textContent='Hết giờ'});
 quiz(L,$('#qz'),{after(){clearInterval(tick);after()},show(ev){const sp=[...$('#ps').querySelectorAll('p span')];sp.forEach((s,i)=>s.textContent=L.p[i]);const i=L.p.findIndex(p=>p.includes(ev));sp[i].innerHTML=esc(L.p[i]).replace(esc(ev),m=>'<mark>'+m+'</mark>');sp[i].scrollIntoView({block:'center'})}})};
V.G=L=>{M.innerHTML=head(L,'Ngữ pháp')+`<div class="pan">${L.rule.map(r=>`<p>${esc(r[0])}<br><span class="en">${esc(r[1])}</span></p>`).join('')}</div><div id="qz"></div>${nextBox}</div>`;quiz(L,$('#qz'),{after})};
V.T=L=>{player('T');M.innerHTML=head(L,'24 câu, từ dễ đến khó')+`<p>Làm một lần, không tra từ. Câu nào không biết thì bỏ trống, đừng đoán bừa, để kết quả sát hơn.</p><div id="qz"></div><div id="tr"></div>${nextBox}</div>`;
 quiz(L,$('#qz'),{after(s){const g=[0,0,0],n=[16,4,4];L.qs.forEach((q,i)=>{if(!$('#qz').querySelector(`[data-i="${i}"] .ex.no`))g[q.sec==='read'?1:q.sec?2:0]++});$('#tr').innerHTML=`<div class="pan"><h3 style="margin-top:0">Bạn đang ở khoảng band ${est().toFixed(1)}</h3><p>Ngữ pháp và từ ${g[0]}/${n[0]}, đọc ${g[1]}/${n[1]}, nghe ${g[2]}/${n[2]}. Đây chỉ là ước lượng thô từ 24 câu, chưa đo nói và viết. Muốn chắc hơn, hãy làm bài thử miễn phí ở mục Nguồn học.</p><details><summary>Lời của bốn câu nghe</summary>${L.lines.map(l=>`<p class="en">${esc(l[1])}</p>`).join('')}</details></div>`;replan();after()}})};
V.M=L=>{player(L.id);M.innerHTML=head(L,'Tiếng Anh lớp Toán')+`<p>Nghe từng câu, nhắc lại thành tiếng hai lần, rồi làm bài tập.</p><div class="row">${pb(L.id,0,L.ph.length-1,'Nghe cả bài')}</div>${L.ph.map((p,i)=>`<div class="ph">${pb(L.id,i)}<div><div class="en">${esc(p[0])}</div><div class="s">${esc(p[1])}${p[2]?` · <span style="white-space:nowrap">${esc(p[2])}</span>`:''}</div></div></div>`).join('')}<h2>Bài tập</h2><div id="qz"></div><h2>Tập nói</h2><p>${esc(L.say)}</p>${recBtn('m')}${nextBox}</div>`;quiz(L,$('#qz'),{after})};
const nd=s=>{let t=' '+s.toLowerCase().replace(/[’‘]/g,"'").replace(/£\s?(\d+)/g,'$1 pounds').replace(/%/g,' percent ').replace(/per cent/g,'percent').replace(/(\d)[:.](\d)/g,'$1 $2').replace(/-/g,' ').replace(/[.,!?;:"]/g,' ').replace(/o'clock/g,'oclock').replace(/o clock/g,'oclock').replace(/\s+/g,' ')+' ';
 [['eight forty five','8 45'],['nineteen fifty','1950'],['twenty first','21st'],['thirty','30'],['thirteen','13'],['forty','40'],['seventeen','17'],['six','6'],['ten','10'],['five','5'],['two','2'],['one','1'],['kilometers','kilometres'],["it's",'it is'],["there's",'there is'],["i'd",'i had']].forEach(([a,b])=>{t=t.split(' '+a+' ').join(' '+b+' ')});return t.trim().split(' ').filter(Boolean)};
function diff(a,b){const n=a.length,m=b.length,T=Array.from({length:n+1},()=>Array(m+1).fill(0));for(let i=n-1;i>=0;i--)for(let j=m-1;j>=0;j--)T[i][j]=a[i]===b[j]?T[i+1][j+1]+1:Math.max(T[i+1][j],T[i][j+1]);const hit=Array(n).fill(false);let i=0,j=0;while(i<n&&j<m){if(a[i]===b[j]){hit[i++]=true;j++}else if(T[i+1][j]>=T[i][j+1])i++;else j++}return hit}
V.D=L=>{player(L.id);let k=0,s=0;const res=[];M.innerHTML=head(L,'Nghe chép chính tả')+`<div class="tip">${esc(L.tip)}</div><div id="bx"></div>${nextBox}</div>`;
 const f=()=>{const bx=$('#bx');if(k===L.items.length){S.done[L.id]={t:now(),s,n:k,k:((S.done[L.id]||{}).k||0)+1};Store.save('done');bx.innerHTML=`<h2>${s}/${k} câu chép đúng hết</h2>${L.items.map((x,i)=>`<div class="ph">${pb(L.id,i)}<div><div class="en">${res[i]?'<span class="tick">✓</span>':'<span class="x">✗</span>'} ${esc(x[0])}</div><div class="s">${esc(x[1])}</div></div></div>`).join('')}`;after();return}
  bx.innerHTML=`<div class="card"><p class="s">Câu ${k+1} trên ${L.items.length}</p>${pb(L.id,k,null,'Nghe câu này')}<p style="margin-top:14px"><input id="di" style="max-width:none;text-align:left" autocomplete="off" autocapitalize="off" spellcheck="false" aria-label="Chép lại câu vừa nghe" placeholder="Gõ câu bạn nghe được"></p><div class="row"><button class="pri" id="ck1">Kiểm tra</button></div><div id="o" aria-live="polite"></div></div>`;
  const chk=()=>{const w=L.items[k][0].split(' '),flat=nd(L.items[k][0]),mine=nd($('#di').value),h=diff(flat,mine),all=h.every(Boolean)&&mine.length===flat.length;res[k]=all;s+=all;
   let p=0;const out=w.map(x=>{const c=Math.max(1,nd(x).length),g=flat.length===w.map(y=>nd(y).length).reduce((a,b)=>a+b)?h.slice(p,p+c).every(Boolean):all;p+=c;return g?esc(x):`<span class="x">${esc(x)}</span>`}).join(' ');
   $('#ck1').hidden=true;$('#di').disabled=true;$('#o').innerHTML=`<p class="en" style="margin-top:14px">${out}</p><p>${all?'<span class="tick">✓ Đúng hết.</span> ':'Chỗ gạch chân là chỗ thiếu hoặc sai. '}${esc(L.items[k][1])}</p><button class="pri" id="n1">${k+1<L.items.length?'Câu tiếp':'Xem kết quả'}</button>`;$('#n1').onclick=()=>{stop();k++;f()};$('#n1').focus()};
  $('#ck1').onclick=chk;$('#di').onkeydown=e=>{if(e.key==='Enter'&&!$('#ck1').hidden){e.preventDefault();chk()}}};f()};

/* viết */
const COL=['var(--s1)','var(--s2)','var(--s3)'];let ro=null;
function chart(c){if(c.k==='table')return `<div class="scroll"><table><tr>${c.head.map(h=>`<th>${esc(h)}</th>`).join('')}</tr>${c.rows.map(r=>`<tr>${r.map(x=>`<td>${esc(x)}</td>`).join('')}</tr>`).join('')}</table></div><p class="s">Number of visitors in thousands.</p>`;
 if(c.k==='flow')return `<ol class="flow">${c.steps.map(s=>`<li>${esc(s)}</li>`).join('')}</ol>`;
 if(c.k==='bar')return `<p class="row s">${c.s.map((s,i)=>`<span><span style="display:inline-block;width:12px;height:12px;background:${COL[i]};border-radius:2px"></span> ${esc(s[0])}</span>`).join('')}<span>(minutes per day)</span></p><div class="bars" style="row-gap:14px">${c.x.map((x,i)=>`<b>${esc(x)}</b><div>${c.s.map((s,j)=>`<span style="--v:${s[1][i]/c.max};--c:${COL[j]}">${s[1][i]}</span>`).join('')}</div>`).join('')}</div>`;
 return `<svg id="ln" height="300" style="width:100%;display:block" role="img" aria-label="${esc(c.s.map(s=>s[0]+': '+s[1].join(', ')).join('; '))}"></svg>`}
function drawLine(c){const v=$('#ln');if(!v)return;const W=v.clientWidth||300,H=300,l=40,r=84,t=12,b=30,X=i=>l+i*(W-l-r)/(c.x.length-1),Y=y=>t+(1-y/c.max)*(H-t-b);let h='';
 for(let y=0;y<=c.max;y+=10)h+=`<line x1="${l}" x2="${W-r}" y1="${Y(y)}" y2="${Y(y)}" stroke="var(--line)"/><text x="${l-6}" y="${Y(y)+4}" text-anchor="end">${y}%</text>`;
 c.x.forEach((x,i)=>h+=`<text x="${X(i)}" y="${H-8}" text-anchor="middle">${x}</text>`);
 const n=c.x.length-1,lab=c.s.map((s,i)=>({i,y:Y(s[1][n]),n:s[0]})).sort((a,b)=>a.y-b.y);lab.forEach((o,k)=>{if(k&&o.y-lab[k-1].y<18)o.y=lab[k-1].y+18});
 c.s.forEach((s,i)=>{h+=`<polyline fill="none" stroke="${COL[i]}" stroke-width="3" points="${s[1].map((y,k)=>X(k)+','+Y(y)).join(' ')}"/>`+s[1].map((y,k)=>`<circle cx="${X(k)}" cy="${Y(y)}" r="4" fill="${COL[i]}"><title>${s[0]}, ${c.x[k]}: ${y}%</title></circle>`).join('')});
 lab.forEach(o=>h+=`<text x="${W-r+9}" y="${o.y+4}" font-weight="600" style="fill:${COL[o.i]}">${o.n}</text>`);v.innerHTML=`<g font-size="13" fill="var(--ink)">${h}</g>`}
const ERR=[[/\b(informations|advices|homeworks|equipments|knowledges|researches|furnitures|traffics)\b/i,'Danh từ không đếm được, bỏ s'],[/\b(childs|peoples|mans|womans)\b/i,'Số nhiều bất quy tắc: children, people, men, women'],[/\bmore (cheaper|better|easier|bigger|faster|higher|lower|healthier)\b/i,'Bỏ more, tính từ đã có đuôi so sánh'],[/\bdiscuss(ed|es|ing)? about\b/i,'Discuss không đi với about'],[/\b(am|is|are) agree\b/i,'Agree là động từ: I agree'],[/\bin the other hand\b/i,'Viết: on the other hand'],[/\bnowaday\b/i,'Viết: nowadays'],[/\bdepend(s)? (of|in)\b/i,'Depend on'],[/\balthough\b[^.!?]*,\s*but\b/i,'Although không đi cùng but'],[/\bbecause\b[^.!?]*,\s*so\b/i,'Because không đi cùng so'],[/\bdespite of\b/i,'Viết: despite, hoặc in spite of'],[/\b(can|should|must|will|could|would|may|might) to\b/i,'Sau động từ khuyết thiếu không có to'],[/(^|[.!?]\s+)(Have|Has) (many|a lot|some)\b/,'Dịch "có" ở đầu câu: There are…'],[/\bvery (like|agree|want|enjoy)\b/i,'Dùng really hoặc strongly trước động từ'],[/\b(kids|stuff|gonna|wanna|guys)\b/i,'Từ thân mật, không hợp bài viết'],[/\bi\b(?=[^.])/,'Chữ I luôn viết hoa']];
function check(t,L){const task=L.task,o=[],w=(t.match(/[A-Za-z0-9’'%-]+/g)||[]),need=task===1?150:250,ps=t.split(/\n+/).filter(x=>x.trim()).length,se=t.split(/[.!?]+\s/).filter(x=>x.trim().length>2);
 o.push([w.length>=need,`${w.length} từ, đề yêu cầu ít nhất ${need}.`]);o.push([ps>=4&&ps<=6,`${ps} đoạn. Nên có 4${task===1?'':' đến 5'} đoạn, cách nhau bằng dòng trống.`]);
 if(task===1){o.push([/\boverall\b|\bin general\b|\bin summary\b/i.test(t),'Có câu Overview (Overall, …). Thiếu câu này rất khó được trên 5 ở tiêu chí thứ nhất.']);if(/\bI (think|believe)\b/i.test(t))o.push([false,'Task 1 không nêu ý kiến cá nhân (I think, I believe).']);}
 else{if(!L.noop)o.push([/\b(I|my)\b/.test(t)&&/\b(agree|disagree|believe|think|opinion|view|convinced|consider)\b/i.test(t),'Nêu quan điểm của mình rõ ràng.']);o.push([/\b(for example|for instance|such as|take)\b/i.test(t),'Có ít nhất một ví dụ.']);o.push([/\b(in conclusion|to conclude|to sum up|in summary)\b/i.test(t),'Có đoạn kết.'])}
 const c=(t.match(/\b\w+[’'](t|re|ve|ll|m|d)\b/gi)||[]);o.push([!c.length,c.length?`Viết đầy đủ thay vì viết tắt: ${[...new Set(c)].slice(0,4).join(', ')}.`:'Không dùng dạng viết tắt.']);
 const lk=new Set((t.match(/\b(however|although|while|whereas|because|therefore|as a result|in addition|moreover|in contrast|by contrast|on the other hand|after that|finally|first|second|also|when|if|which|who|so|but|then|by contrast|opposite|compared with|together with|once)\b/gi)||[]).map(x=>x.toLowerCase()));const nk=task===1?4:6;o.push([lk.size>=nk,`Dùng ${lk.size} loại từ nối khác nhau, nên có từ ${nk}.`]);
 const av=se.length?w.length/se.length:0;if(av>28)o.push([false,`Câu dài trung bình ${Math.round(av)} từ. Tách bớt để dễ kiểm soát ngữ pháp.`]);else if(av&&av<10)o.push([false,`Câu ngắn trung bình ${Math.round(av)} từ. Thử nối hai câu bằng because, which, although.`]);
 const ct={},pw=L.prompt.toLowerCase();w.map(x=>x.toLowerCase()).filter(x=>x.length>5&&!pw.includes(x)&&!/^(people|because|should|between|percent)$/.test(x)).forEach(x=>ct[x]=(ct[x]||0)+1);const rp=Object.entries(ct).filter(x=>x[1]>=(task===1?5:7)).map(x=>`${x[0]} (${x[1]} lần)`);if(rp.length)o.push([false,`Từ lặp nhiều: ${rp.slice(0,3).join(', ')}. Tìm cách nói khác.`]);
 ERR.forEach(([r,m])=>{const x=t.match(r);if(x)o.push([false,`“${x[0].trim().slice(0,60)}”: ${m}.`])});return o}
V.W=L=>{const e=S.ess[L.id],lim=L.task===1?20:40;M.innerHTML=head(L,'Viết Task '+L.task)+`<div class="pan en"><p>${esc(L.prompt)}</p><p class="s">Write at least ${L.task===1?150:250} words.</p></div>${L.chart?chart(L.chart)+'<p class="s">Số liệu tự đặt để luyện tập.</p>':''}
 <details><summary>Dàn ý gợi ý (thử tự nghĩ 5 phút trước khi mở)</summary><ul>${L.plan.map(x=>`<li>${esc(x)}</li>`).join('')}</ul><p class="en">${L.phrases.map(esc).join(' · ')}</p></details>
 <div class="row" style="margin:14px 0"><span class="clock" id="ck">${lim}:00</span><button id="st">Bấm giờ</button><span id="wc" class="s"></span></div><textarea id="tx" aria-label="Bài viết của bạn" placeholder="Viết bài ở đây. Trang tự lưu khi bạn gõ." spellcheck="false"></textarea>
 <div class="row" style="margin-top:12px"><button class="pri" id="ch">Soát bài</button><button id="cp">Sao chép bài</button><a class="btn" href="https://writeandimprove.com/" target="_blank" rel="noopener">Mở Write &amp; Improve</a><span id="cpm" class="s" role="status"></span></div><p class="s" style="margin-top:8px">Nút Soát bài chỉ bắt lỗi theo mẫu có sẵn, không chấm band. Muốn có mức điểm, dán bài vào Write &amp; Improve.</p><div id="o"></div>
 <details id="md"><summary>Bài mẫu (mở sau khi viết xong)</summary><div class="en">${L.model.split('\n\n').map(p=>`<p>${esc(p)}</p>`).join('')}</div><p class="s">Bài mẫu do trang soạn, nhắm mức 6.5 đến 7. Tìm trong bài các cụm ở phần dàn ý, rồi viết lại một đoạn của mình theo cách đó.</p></details>
 <div class="row" style="margin-top:18px"><button class="pri" id="fi">Xong bài này</button></div>${nextBox}</div>`;
 const tx=$('#tx'),wc=()=>{$('#wc').textContent=(tx.value.match(/[A-Za-z0-9’'%-]+/g)||[]).length+' từ'};tx.value=e?e.x:'';wc();let h=0;tx.oninput=()=>{wc();clearTimeout(h);h=setTimeout(sv,600)};const sv=()=>{S.ess[L.id]={x:tx.value,t:now()};Store.save('ess')};tx.onblur=()=>{if(tx.value!==((S.ess[L.id]||{}).x||''))sv()};
 $('#st').onclick=()=>clock($('#ck'),lim*60,()=>$('#ck').textContent='Hết giờ');
 $('#ch').onclick=()=>{$('#o').innerHTML=tx.value.trim()?`<div class="pan">${check(tx.value,L).map(x=>`<p>${x[0]?'<span class="tick">✓</span>':'<span class="x">✗</span>'} ${esc(x[1])}</p>`).join('')}</div>`:'<p>Bạn chưa viết gì.</p>'};
 $('#cp').onclick=()=>navigator.clipboard.writeText(tx.value).then(()=>$('#cpm').textContent='Đã sao chép.').catch(()=>{tx.focus();tx.select();$('#cpm').textContent='Bấm Ctrl+C để sao chép.'});
 $('#fi').onclick=()=>{S.done[L.id]={t:now(),k:((S.done[L.id]||{}).k||0)+1};Store.save('done');clearInterval(tick);after()};
 if(L.chart&&L.chart.k==='line'){drawLine(L.chart);ro=new ResizeObserver(()=>drawLine(L.chart));ro.observe($('#ln'))}};
V.S=L=>{player(L.id);const n1=L.p1.length,c=n1,n3=L.p3.length,m0=c+1+n3,mz=D.timing[L.id].length-1;const li=(a,o,k)=>a.map((q,i)=>`<div class="ph">${pb(L.id,o+i,null,'Nghe câu hỏi')}<div><div class="en">${esc(q)}</div>${recBtn(k+i)}</div></div>`).join('');
 M.innerHTML=head(L,'Nói, đủ ba phần')+`<div class="tip">${esc(L.tip)}</div><h2>Part 1</h2><p>Trả lời mỗi câu 15 đến 25 giây, không viết sẵn.</p>${li(L.p1,0,'a')}
 <h2>Part 2</h2><div class="pan en"><p><strong>${esc(L.card[0])}</strong></p><p>You should say:</p><ul>${L.card.slice(1).map(x=>`<li>${esc(x)}</li>`).join('')}</ul></div><div class="row"><span class="clock" id="ck">1:00</span><button id="pr">Chuẩn bị 1 phút</button><button id="tk">Nói 2 phút</button></div><p class="s" id="cm" role="status">Ghi 4 đến 5 từ khoá ra giấy, đừng viết cả câu.</p>${recBtn('b')}
 <h2>Part 3</h2><p>Câu hỏi chung về xã hội. Trả lời 30 đến 45 giây: ý kiến, lí do, ví dụ hoặc so sánh.</p>${li(L.p3,c+1,'c')}
 <h2>Cụm từ nên thử</h2><p class="en">${L.ph.map(esc).join(' · ')}</p><details><summary>Bài mẫu Part 2 (mở sau khi đã tự nói)</summary>${pb(L.id,m0,mz,'Nghe bài mẫu')}<p class="en" style="margin-top:10px">${esc(L.model)}</p><p class="s">Người nói là nhân vật giả định. Đừng học thuộc, hãy mượn cách dẫn dắt để kể chuyện của bạn.</p></details>
 <h2>Tự nghe lại</h2>${['Mình nói liền mạch, ít quãng im lặng dài.','Mình có nối ý bằng because, so, but, when, which.','Mình có vài cụm từ hay, không lặp very good, very nice.','Các âm cuối s, ed, t, k nghe rõ.'].map((x,i)=>`<label class="row" style="flex-wrap:nowrap;align-items:flex-start;padding:6px 0"><input type="checkbox" class="sc" id="sc${i}"> ${x}</label>`).join('')}<div class="row" style="margin-top:14px"><button class="pri" id="fi">Xong bài này</button></div>${nextBox}</div>`;
 $('#pr').onclick=()=>{$('#cm').textContent='Đang chuẩn bị. Hết giờ thì bấm Nói 2 phút.';clock($('#ck'),60,()=>$('#cm').textContent='Hết giờ chuẩn bị. Bấm Nói 2 phút.')};
 $('#tk').onclick=()=>{$('#cm').textContent='Nói liên tục đến khi hết giờ. Bí thì kể thêm một ví dụ.';clock($('#ck'),120,()=>{$('#cm').textContent='Hết 2 phút.';if(rec)rec.stop()});const b=M.querySelector('[data-rec=b]');if(!rec)record(b)};
 $('#fi').onclick=()=>{const s=[...M.querySelectorAll('.sc')].filter(x=>x.checked).length;S.done[L.id]={t:now(),s,n:4,k:((S.done[L.id]||{}).k||0)+1};Store.save('done');clearInterval(tick);after()}};
V.X=(id)=>{const x=REAL[id];M.innerHTML=`<div class="w"><p style="margin:22px 0 6px"><a href="#today">← Hôm nay</a></p><h1 style="font-size:34px">${esc(x.title)}</h1><p class="s">Khoảng ${x.min} phút, làm trên trang bên ngoài</p><p style="max-width:64ch">${esc(x.how)}</p><div class="row"><a class="btn pri" href="${x.url}" target="_blank" rel="noopener">Mở trang</a><button id="fi">Mình đã làm xong</button></div>${nextBox}</div>`;$('#fi').onclick=()=>{S.done[id+'@'+day()]={t:now()};Store.save('done');after();$('#nx').insertAdjacentHTML('beforeend',' <a class="btn" href="#progress">Ghi điểm</a>')}};

/* ---------- ôn từ ---------- */
V.V=()=>{const q=due().slice(0,40).map(id=>({id,m:'t'})),nw=fresh();nw.forEach(id=>q.push({id,m:'n'}));const total=q.length;let ok=0,n=0;const miss={};
 const mark=(id,good)=>{const o=S.srs[id]||{b:0,f:day()};const b=good?Math.min(6,(o.b||0)+1):1;S.srs[id]={b,d:dn(day())+(good?GAPS[b]:1),t:now(),f:o.f||day()};Store.save('srs')};
 const f=()=>{stop();if(!q.length){S.done['V@'+day()]={t:now()};Store.save('done');M.innerHTML=`<div class="w"><h1 style="margin-top:28px;font-size:34px">${total?'Xong phần từ vựng hôm nay':'Hôm nay chưa có từ nào đến hạn'}</h1><p>${total?`${n} lượt gõ, đúng ${ok}. Từ sai sẽ quay lại vào ngày mai.`:'Hôm nay bạn đã học đủ số từ mới. Mai quay lại nhé.'}</p>${nextBox}</div>`;after();return}
  const c=q.shift(),w=VW[c.id],fi=w.t.id;player(fi);const ex=w.ex.replace(/[{}]/g,'');
  if(c.m==='n'){M.innerHTML=`<div class="w"><div class="card"><p class="s">Từ mới · ${esc(w.t.title)}</p><div class="big">${esc(w.en)}</div><p>${w.pos} · ${esc(w.vi)}</p><p class="en">${esc(ex)}</p><div class="row">${pb(fi,w.i)}<button class="pri" id="n">Tiếp</button></div></div></div>`;$('#n').onclick=()=>{q.splice(Math.min(q.length,4),0,{id:c.id,m:'t'});f()};$('#n').focus({preventScroll:true});return}
  M.innerHTML=`<div class="w"><div class="card"><p class="s">Còn ${q.length+1} thẻ</p><p style="font-size:19px;font-weight:600">${esc(w.vi)}</p><p class="en">${esc(w.ex).replace(/\{.+?\}/,'<strong>'+w.form.split(' ').map(x=>esc(x[0])+'＿'.repeat(Math.min(3,Math.max(1,x.length-1)))).join(' ')+'</strong>')}</p><input id="a" autocomplete="off" autocapitalize="off" spellcheck="false" aria-label="Gõ từ còn thiếu" placeholder="Gõ từ còn thiếu"><div class="row"><button class="pri" id="k">Kiểm tra</button><button id="u">Không nhớ</button></div><div id="o" aria-live="polite"></div></div></div>`;const a=$('#a');a.focus({preventScroll:true});
  const g=v=>{const good=norm(v)===norm(w.form)||norm(v)===norm(w.en);n++;ok+=good;if(!miss[c.id])mark(c.id,good);if(!good){miss[c.id]=1;q.splice(Math.min(q.length,5),0,{id:c.id,m:'t'})}a.disabled=true;$('#k').hidden=$('#u').hidden=true;$('#o').innerHTML=`<p style="margin-top:12px">${good?'<span class="tick">✓ Đúng</span>':'<span class="x">✗</span> Đáp án:'} <strong class="en">${esc(w.form)}</strong></p><p class="en">${esc(ex)}</p><div class="row">${pb(fi,w.i)}<button class="pri" id="n">Tiếp</button></div>`;$('#n').onclick=f;$('#n').focus()};
  $('#k').onclick=()=>g(a.value);$('#u').onclick=()=>g('');a.onkeydown=e=>{if(e.key==='Enter'&&a.value.trim()){e.preventDefault();g(a.value)}}};f()};

/* ---------- các trang chính ---------- */
const TH=['Chủ nhật','Thứ Hai','Thứ Ba','Thứ Tư','Thứ Năm','Thứ Sáu','Thứ Bảy'];
const left=()=>ORDER.filter(k=>!(k==='M'&&set('math')==='no')).flatMap(k=>D[KIND[k][1]]).filter(l=>!S.done[l.id]);
function axis(){const w=where(),P=b=>(b-4)/5*100;let h='<i></i>';for(let b=4;b<=9;b++)h+=`<b style="left:${P(b)}%"><span>${b}</span></b>`;h+=`<u class="goal" style="left:${P(6.5)}%">${w&&w.b===6.5?'':w&&Math.abs(w.b-6.5)<.6?'6.5':'Đích 6.5'}</u>`;if(w)h+=`<u style="left:${P(w.b)}%">${w.b===6.5?'Đang ở 6.5':Math.abs(w.b-6.5)<.6?w.b.toFixed(1):'Bạn: '+w.b.toFixed(1)}</u>`;return `<div class="axis" role="img" aria-label="Trục band điểm từ 4 đến 9, đích 6.5${w?', hiện ở khoảng '+w.b:''}">${h}</div>`}
const kindOf=i=>i==='V'?`Từ vựng · ${due().length} từ đến hạn, ${fresh().length} từ mới`:i==='T'?'Làm một lần, để biết bạn đang ở đâu':REAL[i]?'Đề thật · trang bên ngoài':KIND[LS[i].k][0]+(LS[i].part?' Part '+LS[i].part:LS[i].task?' Task '+LS[i].task:'');
const P={};
P.today=()=>{const p=plan(),d=day(),dn0=p.filter(i=>dayDone(i,d)).length,nx=p.find(i=>!dayDone(i,d)),w=where(),ex=set('exam'),dd=ex?dn(ex)-dn(d):null,lm=left().reduce((a,l)=>a+l.min,0);
 const line=dn0===p.length?'Bạn đã xong hết phần hôm nay.':w?(w.t==='Ước lượng'?`Bạn đang ở khoảng ${w.b.toFixed(1)} theo bài kiểm tra đầu vào.`:`Trung bình bốn điểm gần nhất của bạn là ${w.b.toFixed(1)}.`):'Bắt đầu bằng bài kiểm tra 20 phút để biết bạn đang ở đâu.';
 let pace='';if(dd!=null)pace=dd<0?'Ngày thi đã qua. Đặt lại ngày mới ở phần cài đặt.':dd===0?'Hôm nay là ngày thi. Chúc bạn làm bài thật bình tĩnh.':`Còn ${dd} ngày đến ngày thi ${vd(ex)}. ${lm?`Muốn học hết bài trên trang trước đó, bạn cần khoảng ${Math.ceil(lm/Math.max(1,dd-7)+10)} phút mỗi ngày.`:''}`;
 M.innerHTML=`<div class="hero"><div class="w"><h1>${TH[toD(d).getDay()]}, ${+d.slice(8)}/${+d.slice(5,7)}</h1><p style="margin-top:8px">${line} ${pace}</p>${axis()}<ul class="plan">${p.map(i=>{const k=dayDone(i,d);return `<li class="${k?'d':''}"><div><strong>${k?'<span class="tick">✓</span> ':''}${esc(name(i))}</strong><span class="s">${esc(kindOf(i))} · ${itemMin(i)} phút</span></div><a class="btn ${i===nx?'pri':''}" href="#${i}">${k?'Xem lại':i===nx?'Bắt đầu':'Mở'}</a></li>`}).join('')}</ul><div class="row" style="margin-top:14px">${dn0===p.length?'<button id="more">Học thêm một bài</button>':''}${p.includes('T')&&!S.done.T?'<button id="sk">Bỏ qua bài kiểm tra</button>':''}</div></div></div>
 <div class="w"><h2>Lịch học của bạn</h2><div class="set"><label>Mỗi ngày học<select id="s-min">${[20,30,45,60,90,120].map(x=>`<option value="${x}"${x===mins()?' selected':''}>${x} phút</option>`).join('')}</select></label><label>Ngày thi (chưa có thì để trống)<input type="date" id="s-exam" value="${esc(ex||'')}"></label><label>Muốn học nhiều hơn<select id="s-focus"><option value="">Chia đều</option>${ORDER.filter(k=>k!=='D').map(k=>`<option value="${k}"${set('focus')===k?' selected':''}>${KIND[k][0]}</option>`).join('')}</select></label><label>Từ mới mỗi ngày<select id="s-nw">${[5,8,12,16].map(x=>`<option${x===newPer()?' selected':''}>${x}</option>`).join('')}</select></label><label>Tiếng Anh lớp Toán<select id="s-math"><option value="yes">Có học</option><option value="no"${set('math')==='no'?' selected':''}>Tạm bỏ</option></select></label></div>
 <p class="s" style="margin-top:14px">Trang còn ${left().length} bài chưa học, khoảng ${Math.round(lm/60)} giờ. Sau mỗi năm ngày học là một ngày làm đề thật.</p><div id="lc"></div></div>`;dispatchEvent(new Event('ielts-view'));
 ['min','exam','focus','nw','math'].forEach(k=>$('#s-'+k).onchange=e=>{if(k==='exam'&&e.target.value&&!/^\d{4}-\d\d-\d\d$/.test(e.target.value))return;putSet(k,e.target.value);if(k!=='exam')replan();P.today()});
 if($('#more'))$('#more').onclick=()=>{const it=S.plan[d].i.slice(),n=left().filter(l=>!it.includes(l.id));const cnt=k=>D[KIND[k][1]].filter(l=>S.done[l.id]).length/D[KIND[k][1]].length;n.sort((a,b)=>cnt(a.k)-cnt(b.k));if(!n.length){location.hash='lessons';return}S.plan[d]={i:[...it,n[0].id],t:now()};Store.save('plan');P.today()};
 if($('#sk'))$('#sk').onclick=()=>{putSet('skipT',1);replan();P.today()}};
P.lessons=()=>{M.innerHTML=`<div class="w"><h1 style="margin:28px 0 6px">Bài học</h1><p>Trang tự xếp bài mỗi ngày. Muốn học bài nào trước, cứ mở thẳng ở đây.</p><div class="cols">${ORDER.map(k=>{const a=D[KIND[k][1]];return `<section><h2>${KIND[k][0]} <span class="s">${a.filter(l=>S.done[l.id]).length}/${a.length}</span></h2><ul class="lib">${a.map(l=>{const o=S.done[l.id];return `<li><div><strong>${esc(l.title)}</strong><span class="s">${l.part?'Part '+l.part+' · ':l.task?'Task '+l.task+' · ':l.lv?'mức '+l.lv+' · ':''}${l.min} phút${o?` · <span class="tick">✓</span> ${o.n?o.s+'/'+o.n:'đã làm'}`:''}</span></div><a class="btn" href="#${l.id}">${o?'Làm lại':'Mở'}</a></li>`}).join('')}</ul></section>`}).join('')}</div><h2>Khác</h2><ul class="lib"><li><div><strong>Kiểm tra đầu vào</strong><span class="s">20 phút${S.done.T?` · ${S.done.T.s}/24`:''}</span></div><a class="btn" href="#T">${S.done.T?'Làm lại':'Mở'}</a></li></ul></div>`};
P.vocab=()=>{const k=Object.values(S.srs).filter(x=>x.b>=4).length,n=Object.keys(S.srs).length;M.innerHTML=`<div class="w"><h1 style="margin:28px 0 6px">Từ vựng</h1><p>${due().length} từ đến hạn ôn, ${fresh().length} từ mới cho hôm nay. Bạn đã gặp ${n} trên ${Object.keys(VW).length} từ, nhớ chắc ${k} từ.</p><a class="btn pri" href="#V">Ôn ngay</a><p class="s" style="margin-top:12px">Trả lời đúng thì từ quay lại sau 1, 3, 7, 16, 35 rồi 70 ngày. Sai thì hôm sau gặp lại.</p>${D.vocab.map(t=>`<details><summary>${esc(t.title)} <span class="s">${t.w.filter((w,i)=>S.srs[t.id+'-'+i]).length}/${t.w.length}</span></summary>${t.w.map((w,i)=>`<div class="ph">${pb(t.id,i)}<div><div><strong class="en">${esc(w[0])}</strong> <span class="s">${w[1]} · ${esc(w[2])}</span></div><div class="en" style="font-size:16px">${esc(w[3].replace(/[{}]/g,''))}</div></div></div>`).join('')}</details>`).join('')}</div>`;M.querySelectorAll('details').forEach((d,i)=>d.ontoggle=()=>{if(d.open)player(D.vocab[i].id)})};
P.progress=()=>{const l=latest(),d=day(),wk=[...Array(14)].map((_,i)=>addD(d,i-13)),mx=Math.max(30,...wk.map(x=>(S.log[x]||{m:0}).m)),tot=Object.values(S.log).reduce((a,b)=>a+b.m,0),days=Object.keys(S.log).filter(x=>S.log[x].m>=5).length,v=Object.keys(SK).map(k=>l[k]&&l[k].b),full=v.every(Boolean),av=full?v.reduce((a,b)=>a+b)/4:0;
 M.innerHTML=`<div class="w"><h1 style="margin:28px 0 6px">Tiến độ</h1><p>Đã học ${days} ngày, tổng ${tot<60?Math.round(tot)+' phút':(tot/60).toFixed(1).replace('.',',')+' giờ'}. Phút học 14 ngày gần nhất:</p><div class="week">${wk.map(x=>{const m=(S.log[x]||{m:0}).m;return `<div title="${vd(x)}: ${Math.round(m)} phút">${m>=1?Math.round(m):''}<i style="height:${m/mx*80}%"></i>${+x.slice(8)}</div>`}).join('')}</div>
 <h2>Điểm đề thật</h2><p>${full?`Trung bình ${av.toFixed(3).replace(/0+$/,'').replace(/\.$/,'').replace('.',',')} nên điểm tổng làm tròn thành <strong>${roundB(av).toFixed(1)}</strong>. `:'Khi có đủ bốn kĩ năng, trang tính điểm tổng. '}Muốn 6.5, trung bình bốn kĩ năng phải từ 6,25 trở lên, ví dụ Nghe 7, Đọc 6.5, Viết 6, Nói 6 (trung bình 6,375).</p>
 <div class="bars" style="max-width:640px;row-gap:10px">${Object.keys(SK).map(k=>`<b>${SK[k]}</b><div><span style="--v:${l[k]?l[k].b/9:0};--c:var(--s1)">${l[k]?l[k].b.toFixed(1):'chưa có'}</span></div>`).join('')}</div>
 <h3>Ghi điểm mới</h3><div class="set"><label>Kĩ năng<select id="p-sk">${Object.keys(SK).map(k=>`<option value="${k}">${SK[k]}</option>`).join('')}</select></label><label id="p-l">Số câu đúng (trên 40)<input id="p-v" type="number" inputmode="decimal" min="0" max="40" step="1"></label><label>Ngày làm<input id="p-d" type="date" value="${d}"></label></div><div class="row" style="margin-top:12px"><button class="pri" id="p-ok">Lưu điểm</button><span id="p-m" role="status"></span></div>
 <ul class="lib" style="margin-top:18px">${Object.entries(S.sc).filter(x=>!x[1].del).sort((a,b)=>a[1].d<b[1].d?1:-1).map(([id,x])=>`<li><div><strong>${SK[x.sk]} ${x.b.toFixed(1)}</strong><span class="s">${vd(x.d)}${x.raw!=null?` · ${x.raw}/40 câu`:''}</span></div><button data-del="${esc(id)}">Xoá</button></li>`).join('')}</ul><p class="s">Bảng đổi số câu đúng sang band lấy theo trang IDP. IDP ghi đây là mức trung bình, mỗi đề có thể lệch chút ít.</p>
 <details><summary>Sao lưu hoặc chuyển dữ liệu</summary><p>Sao chép đoạn mã này để cất đi. Dán mã cũ vào ô rồi bấm Khôi phục để gộp vào tiến độ hiện tại.</p><textarea id="bk" style="min-height:120px;font-size:14px" aria-label="Mã sao lưu"></textarea><div class="row" style="margin-top:8px"><button id="b1">Sao chép dữ liệu</button><button id="b2">Khôi phục</button><span id="bm" role="status"></span></div></details></div>`;
 const sk=$('#p-sk'),raw=()=>sk.value==='L'||sk.value==='R';sk.onchange=()=>{const e=$('#p-v');$('#p-l').firstChild.textContent=raw()?'Số câu đúng (trên 40)':'Band (0 đến 9)';e.max=raw()?40:9;e.step=raw()?1:.5};
 $('#p-ok').onclick=()=>{const x=parseFloat($('#p-v').value.replace(',','.')),dt=$('#p-d').value,mm=raw()?40:9;if(!(x>=0&&x<=mm)||(raw()?x%1:x*2%1)||!dt){$('#p-m').textContent=raw()?'Nhập số nguyên từ 0 đến 40.':'Nhập band từ 0 đến 9, bước 0.5.';return}S.sc['k'+now()]={sk:sk.value,b:raw()?toBand(x):x,raw:raw()?x:null,d:dt,t:now()};Store.save('sc');P.progress()};
 M.querySelectorAll('[data-del]').forEach(b=>b.onclick=()=>{if(b.dataset.s!=='1'){b.dataset.s='1';b.textContent='Bấm lần nữa để xoá';return}const x=S.sc[b.dataset.del];S.sc[b.dataset.del]={...x,del:1,t:now()};Store.save('sc');P.progress()});
 $('#b1').onclick=()=>{$('#bk').value=Store.all();navigator.clipboard.writeText($('#bk').value).then(()=>$('#bm').textContent='Đã sao chép.').catch(()=>{$('#bk').select();$('#bm').textContent='Bấm Ctrl+C để sao chép.'})};
 $('#b2').onclick=()=>{try{Store.load($('#bk').value);$('#bm').textContent='Đã khôi phục.'}catch(e){$('#bm').textContent='Mã này không đọc được.'}}};
const SRC=[['Đề mẫu chính thức trên ielts.org','https://ielts.org/take-a-test/preparation-resources/sample-test-questions/academic-test','Bắt đầu từ đây. Có bản demo đủ Listening, Reading, Writing, Speaking theo giao diện thi máy, kèm đáp án và bài viết mẫu có lời giám khảo.','Miễn phí. Bản demo không tính giờ nên bạn tự bấm giờ.'],
['IELTS Ready của British Council','https://takeielts.britishcouncil.org/takeielts/prepare/ielts-ready','Bài thử nhanh 25 hoặc 50 phút, có nhận xét bằng AI. Dùng để biết trình độ chắc hơn bài kiểm tra ở trang này.','Bản thường miễn phí. Bản Premium có 40 đề, đi kèm khi bạn đăng kí thi với British Council.'],
['Write & Improve (Cambridge)','https://writeandimprove.com/','Dán bài viết vào, máy gạch câu yếu và cho mức CEFR; sửa rồi nộp lại. Bù cho phần chấm viết mà trang này không làm được.','Miễn phí, không cần tài khoản. Mức CEFR không phải band IELTS; 6.5 tương đương khoảng B2 trên.'],
['Speak & Improve (Cambridge)','https://speakandimprove.com/','Nói vào micro theo đề, máy nhận xét phát âm, độ trôi chảy và ước lượng trình độ. Bù cho phần chấm nói.','Miễn phí. Đây là dự án nghiên cứu, bản thu của bạn được dùng để cải thiện công cụ, và điểm máy cho không phải lúc nào cũng đúng.'],
['IELTS Liz','https://ieltsliz.com/','Hơn 300 trang bài giảng ngắn theo từng dạng câu hỏi, có bài mẫu và video. Tra khi bạn mắc ở một dạng.','Bài trên web miễn phí. Sách điện tử và khoá nâng cao bán riêng.'],
['6 Minute English (BBC)','https://podcasts.apple.com/podcast/262026947?l=en','Podcast sáu phút mỗi tập, giọng Anh. Nghe trên đường đi làm, chọn một tập và nghe lại ba lần trong tuần.','Miễn phí.'],
['ELSA Speak','https://apps.apple.com/vn/app/elsa-speak/id1083804886','App sửa phát âm từng âm, hợp nếu âm cuối của bạn hay bị mất.','Tải miễn phí. App Store Việt Nam niêm yết từ 145.000đ một tháng; gói năm từ 769.000đ. Chỉ nên mua sau khi dùng thử thấy hợp.']];
P.sources=()=>{M.innerHTML=`<div class="w"><h1 style="margin:28px 0 6px">Nguồn học</h1><p style="max-width:68ch">Trang này lo bài mỗi ngày. Ba việc nó không làm tốt là chấm viết, chấm nói và cho bạn đề thật, nên hãy dùng các nguồn dưới đây. Nếu chỉ chọn một, hãy chọn đề mẫu chính thức.</p>${SRC.map(s=>`<div class="src"><h3><a href="${s[1]}" target="_blank" rel="noopener">${esc(s[0])}</a></h3><div><p>${esc(s[2])}</p><p class="s">${esc(s[3])}</p></div></div>`).join('')}
 <h2>Bài thi hiện nay</h2><ul style="max-width:68ch"><li>Từ giữa năm 2026, IELTS chỉ còn thi trên máy tính. Một số nơi vẫn cho viết tay phần Writing. Hãy tập gõ bài ngay từ đầu.</li><li>Listening và Reading mỗi bài 40 câu. Khoảng 26 đến 29 câu đúng là 6.5.</li><li>Writing có Task 1 (ít nhất 150 từ, nên dành 20 phút) và Task 2 (ít nhất 250 từ, 40 phút, tính điểm gấp đôi).</li><li>Speaking 11 đến 14 phút với giám khảo, gồm ba phần như các bài ở đây.</li><li>One Skill Retake cho thi lại đúng một kĩ năng, nếu điểm thi có một phần bị hụt.</li><li>ielts.org có nhắc bài thi thử miễn phí tại trung tâm, có giám khảo chấm viết. Hãy hỏi IDP hoặc British Council xem gần bạn có tổ chức không.</li></ul></div>`};

/* ---------- điều hướng ---------- */
function route(){const h=location.hash.slice(1)||'today';stop();if(rec)rec.stop();clearInterval(tick);if(ro){ro.disconnect();ro=null}
 const page=P[h],l=LS[h],ks=h==='V'||REAL[h]||l;inLesson=!!ks;document.querySelectorAll('nav a').forEach(a=>{const on=a.hash==='#'+(page?h:h==='V'?'vocab':'lessons');on?a.setAttribute('aria-current','page'):a.removeAttribute('aria-current')});
 if(page)page();else if(h==='V')V.V();else if(REAL[h])V.X(h);else if(l)V[l.k](l);else P.today();scrollTo(0,0);Store.say()}
addEventListener('hashchange',route);
Store.onRemote(()=>{const d=day(),p=S.plan[d];if(p&&p===autoP&&!p.i.some(i=>dayDone(i,d)))delete S.plan[d];if(!inLesson&&!/INPUT|SELECT|TEXTAREA/.test(document.activeElement.tagName))route()});
route();Store.connect();
let curDay=day();setInterval(()=>{if(day()!==curDay){curDay=day();if(!inLesson)route()}},60000);
