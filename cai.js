// Bản cài: chạy khi mất mạng, và nối tiến độ các máy qua một kho RIÊNG trên GitHub của người dùng.
(()=>{
const LK='ielts65-noi',KHO='hoc-ielts-tien-do',TEP='tien-do.json',CHU=(location.hostname.match(/^([a-z0-9-]+)\.github\.io$/i)||[])[1]||window.__CHU||'';
const T={main:['set','done','plan','sc'],log:['log'],srs:['srs'],ess:['ess']};
const get=()=>{try{return localStorage.getItem(LK)||''}catch(e){return''}},put=v=>{try{v?localStorage.setItem(LK,v):localStorage.removeItem(LK)}catch(e){}};
const m=location.hash.match(/^#noi=([\w.-]+)$/);let vuaNoi=false;if(m){put(m[1]);vuaNoi=true;history.replaceState(null,'',location.pathname+'#today')}
let ma=get();
window.LOCAL={txt:{local:'Tiến độ đang lưu trên máy này. Muốn thấy ở máy khác, nối hai máy ở cuối trang Hôm nay.',sync:'Các máy đã nối với nhau. Trang gửi tiến độ khoảng một phút một lần và khi bạn rời trang.',err:'Chưa gửi được tiến độ. Phần vừa học vẫn nằm trên máy này, có mạng trang sẽ gửi tiếp.'}};
const say=t=>{const e=document.getElementById('sync');if(e)e.textContent=t},$=s=>document.querySelector(s);
const enc=s=>{const b=new TextEncoder().encode(s);let r='';for(let i=0;i<b.length;i+=8192)r+=String.fromCharCode.apply(null,b.subarray(i,i+8192));return btoa(r)},dec=s=>new TextDecoder().decode(Uint8Array.from(atob(s.replace(/\s/g,'')),c=>c.charCodeAt(0)));
async function gh(path,o={}){const c=new AbortController(),t=setTimeout(()=>c.abort(),20000);try{return await fetch('https://api.github.com/repos/'+CHU+'/'+KHO+path,{method:o.method||'GET',body:o.body,cache:'no-store',signal:c.signal,headers:Object.assign({Accept:'application/vnd.github+json',Authorization:'Bearer '+(o.ma||ma)},o.h)})}finally{clearTimeout(t)}}
const LOI={401:'Mã kết nối không đúng hoặc đã hết hạn. Tạo mã mới rồi nối lại.',403:'Mã này chưa có quyền ghi vào kho tiến độ.',404:'Không thấy kho '+KHO+'. Kiểm tra đã tạo kho và đã chọn đúng kho khi tạo mã.'};
const subs={};let sha=null,etag='',dirty=false,busy=false,again=false,tm=0,last=0;
const feed=d=>{for(const p in subs){const o={};T[p].forEach(k=>o[k]=d[k]||{});subs[p]({exists:true,data:()=>o,metadata:{fromCache:false}})}};
async function sync(){clearTimeout(tm);if(!ma)return;if(busy){again=true;return}busy=true;
 try{for(let i=0;i<4;i++){
   const r=await gh('/contents/'+TEP,{h:etag?{'If-None-Match':etag}:{}});
   if(r.status===200){const j=await r.json();sha=j.sha;etag=r.headers.get('ETag')||'';feed(JSON.parse(dec(j.content)))}
   else if(r.status===404){const k=await gh('');if(!k.ok)throw{s:k.status};sha=null;feed({})}
   else if(r.status!==304)throw{s:r.status};
   await 0;if(!dirty)break;dirty=false;
   const w=await gh('/contents/'+TEP,{method:'PUT',body:JSON.stringify(Object.assign({message:'Cập nhật tiến độ',content:enc(Store.all())},sha?{sha}:{}))}).catch(e=>{dirty=true;throw e});
   if(w.ok){sha=(await w.json()).content.sha;etag='';last=Date.now();break}
   dirty=true;etag='';if(w.status!==409&&w.status!==422)throw{s:w.status}}
  say(LOCAL.txt.sync)}
 catch(e){say(e&&LOI[e.s]||LOCAL.txt.err)}
 busy=false;if(again){again=false;tm=setTimeout(sync,1000)}else tm=setTimeout(sync,document.hidden?6e5:6e4)}
const henGui=()=>{dirty=true;if(!busy){clearTimeout(tm);tm=setTimeout(sync,Math.max(4000,last+45000-Date.now()))}else again=true};
document.addEventListener('visibilitychange',()=>{if(!document.hidden||dirty)sync()});addEventListener('online',()=>sync());
window.claude={use:async n=>!ma?null:n==='user'?{id:async()=>'toi'}:n==='db'?{doc:p=>{const k=p.split('/').pop();return{set:async()=>henGui(),onSnapshot(f){subs[k]=f;if(Object.keys(subs).length===Object.keys(T).length)sync()}}}}:null};

/* chạy khi mất mạng */
let ds=null,dang=false;const coSW='serviceWorker'in navigator&&'caches'in window;
if(coSW)navigator.serviceWorker.register('sw.js').catch(()=>{});
const nhuApp=()=>matchMedia('(display-mode: standalone)').matches||navigator.standalone===true;
async function conThieu(){ds=ds||await(await fetch('tep.json')).json();const c=await caches.open(ds.kho),co=new Set((await c.keys()).map(r=>new URL(r.url).pathname.split('/').pop()));return{c,thieu:ds.tep.filter(f=>!co.has(f)),tong:ds.tep.length}}
async function taiAm(){if(dang)return;dang=true;try{const{c,thieu,tong}=await conThieu();let n=tong-thieu.length;for(const f of thieu){const r=await fetch('audio/'+f,{cache:'no-cache'});if(!r.ok||r.status!==200)throw 0;await c.put('audio/'+f,r);n++;const e=$('#am');if(e)e.textContent=`Đang tải âm thanh ${n}/${tong}…`}if(navigator.storage&&navigator.storage.persist)navigator.storage.persist().catch(()=>{})}catch(e){dang=false;const x=$('#am');if(x)x.textContent='Tải bị ngắt. Bấm lại khi có mạng, trang tải tiếp phần còn thiếu.';return}dang=false;veAm()}
async function veAm(){const e=$('#am'),b=$('#am-b');if(!e||!coSW)return;try{const{thieu,tong}=await conThieu();if(!thieu.length){e.textContent='Bài học và âm thanh đã nằm sẵn trên máy này, mất mạng vẫn học được.';b.hidden=true}else{b.hidden=false;if(!dang)e.textContent=`Còn ${thieu.length}/${tong} tệp âm thanh chưa tải về máy.`;if(nhuApp()&&!dang&&!(navigator.connection&&navigator.connection.saveData))taiAm()}}catch(x){e.textContent='Có mạng lại thì trang kiểm tra tiếp phần âm thanh.'}}
let moi=null;addEventListener('beforeinstallprompt',e=>{e.preventDefault();moi=e;const b=$('#cai-b');if(b)b.hidden=false});
const esc=t=>String(t).replace(/[&<>"']/g,c=>'&#'+c.charCodeAt(0)+';');
function ve(){const b=document.getElementById('lc');if(!b)return;const ios=/iPhone|iPad/.test(navigator.userAgent)||(/Mac/.test(navigator.userAgent)&&navigator.maxTouchPoints>1);
 let h='';if(!nhuApp())h+=`<h2>Cài như app</h2><p>${ios?'Mở bằng Safari, bấm nút Chia sẻ, chọn Thêm vào MH chính.':'Trên điện thoại Android mở bằng Chrome, trên máy tính mở bằng Chrome hoặc Edge. Nếu không thấy nút bên dưới, mở menu của trình duyệt rồi chọn Cài đặt ứng dụng hoặc Thêm vào màn hình chính.'}</p><button class="pri" id="cai-b" ${moi?'':'hidden'}>Cài vào máy này</button>`;
 h+=`<h2>Học khi mất mạng</h2><p id="am" role="status">Đang kiểm tra…</p><button id="am-b" hidden>Tải âm thanh về máy (khoảng 17 MB)</button><h2>Nối hai máy</h2>`;
 if(ma)h+=`<p>Máy này đã nối.${vuaNoi&&ios&&!nhuApp()?' <strong>Trên iPhone, app ở màn hình chính không dùng chung dữ liệu với Safari:</strong> bấm Sao chép mã kết nối, thêm trang vào màn hình chính, mở app rồi dán mã vào mục này.':''}</p><div class="row"><button id="n-qr">Hiện mã QR cho điện thoại</button><button id="n-cp">Sao chép mã kết nối</button><button id="n-bo">Ngắt máy này</button></div><p class="s" id="n-m" role="status"></p><div id="n-q" hidden><div id="n-s" style="width:260px;max-width:100%;background:#fff;border-radius:8px;margin:12px 0"></div><p class="s">Mã này mở được kho tiến độ của bạn. Đừng chụp hay gửi cho người khác.</p></div>`;
 else h+=`<p>Làm một lần trên máy tính, khoảng 3 phút. Điện thoại chỉ cần quét mã QR sau đó.</p><ol><li><a href="https://github.com/new?name=${KHO}&visibility=private&description=Tien+do+hoc+IELTS" target="_blank" rel="noopener">Tạo kho riêng ${KHO}</a>: để nguyên Private, bấm Create repository.</li><li><a href="https://github.com/settings/personal-access-tokens/new?name=Hoc+IELTS&description=Noi+tien+do+hoc+IELTS&expires_in=366&contents=write" target="_blank" rel="noopener">Tạo mã kết nối</a>: ở Repository access chọn Only select repositories, chọn đúng kho ${KHO}, rồi bấm Generate token và sao chép mã.</li><li>Dán mã vào đây. Mã chỉ lưu trên máy này và chỉ gửi tới GitHub.</li></ol><form id="n-f" class="row"><input id="n-t" type="password" autocomplete="off" aria-label="Mã kết nối" placeholder="Mã kết nối" style="flex:1 1 240px"><button class="pri">Nối máy này</button></form><p id="n-m" role="status"></p>`;
 b.innerHTML=h;veAm();$('#am-b').onclick=()=>{$('#am-b').hidden=true;$('#am').textContent='Đang tải âm thanh…';taiAm()};
 if($('#cai-b'))$('#cai-b').onclick=async()=>{if(!moi)return;moi.prompt();await moi.userChoice.catch(()=>{});moi=null;$('#cai-b').hidden=true};
 const M=t=>$('#n-m').textContent=t;
 if(ma){$('#n-qr').onclick=()=>{const q=$('#n-q');q.hidden=!q.hidden;if(q.hidden){$('#n-s').innerHTML='';return}const g=qrcode(0,'L');g.addData(location.origin+location.pathname+'#noi='+ma);g.make();$('#n-s').innerHTML=g.createSvgTag({cellSize:4,margin:16,scalable:true})};
  $('#n-cp').onclick=()=>navigator.clipboard.writeText(ma).then(()=>M('Đã sao chép. Chỉ dán vào app này trên máy của bạn.')).catch(()=>M('Không sao chép được, hãy dùng mã QR.'));
  $('#n-bo').onclick=e=>{if(e.target.dataset.s!=='1'){e.target.dataset.s='1';e.target.textContent='Bấm lần nữa để ngắt';return}put('');location.reload()}}
 else $('#n-f').onsubmit=async e=>{e.preventDefault();const t=$('#n-t').value.trim().replace(/^.*#noi=/,'');if(!/^[\w.-]{20,}$/.test(t)){M('Mã chưa đúng dạng. Mã của GitHub bắt đầu bằng github_pat_.');return}if(!CHU){M('Mở trang ở địa chỉ github.io thì mới nối được.');return}M('Đang thử…');
  try{const r=await gh('',{ma:t});if(!r.ok){M(LOI[r.status]||'GitHub trả lỗi '+r.status+'. Thử lại sau.');return}const j=await r.json();if(!j.private){M('Kho '+KHO+' đang công khai, ai cũng xem được tiến độ. Chuyển kho đó sang Private rồi nối lại.');return}ma=t;put(t);vuaNoi=true;await Store.connect();ve()}catch(x){M('Chưa vào được GitHub. Kiểm tra mạng rồi thử lại.')}}}
addEventListener('ielts-view',ve);
})();
