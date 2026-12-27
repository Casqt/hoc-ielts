// Lưu tiến độ: localStorage trên máy + db theo tài khoản Claude (nếu có). Gộp theo từng mục, mục nào mới hơn (t) thì giữ.
'use strict';
const Store=(()=>{
const KEY='ielts65',parts={main:['set','done','plan','sc'],log:['log'],srs:['srs'],ess:['ess']};
const S={set:{},done:{},plan:{},sc:{},log:{},srs:{},ess:{}};
let db=null,uid='',ready={},pend={},timer=0,chain=Promise.resolve(),cb=()=>{},status='local';
const say=t=>{const e=document.getElementById('sync');if(e)e.textContent=t};
const TXT=self.LOCAL?self.LOCAL.txt:{local:'Tiến độ đang lưu trên máy này. Đăng nhập Claude khi mở trang để dùng chung giữa các thiết bị.',sync:'Tiến độ lưu theo tài khoản Claude của bạn, mở ở máy khác vẫn thấy.',err:'Chưa đồng bộ được lần gần nhất. Tiến độ vẫn nằm trên máy này và trang sẽ thử lại.'};
const show=s=>{status=s;say(TXT[s])};
const canon=v=>v&&typeof v==='object'?(Array.isArray(v)?'['+v.map(canon)+']':'{'+Object.keys(v).sort().map(k=>k+':'+canon(v[k]))+'}'):JSON.stringify(v);
function merge(k,r){let ch=false;if(!r||typeof r!=='object')return ch;
 for(const id in r){const a=S[k][id],b=r[id];if(b==null)continue;
  if(k==='log'){if(!a||b.m>a.m){S.log[id]={m:b.m};ch=true}}
  else if(!a||(b.t||0)>(a.t||0)||(k==='plan'&&b.t===a.t&&canon(b)!==canon(a))){S[k][id]=JSON.parse(JSON.stringify(b));ch=true}}
 return ch}
const local=()=>{try{localStorage.setItem(KEY,JSON.stringify(S))}catch(e){}};
try{const o=JSON.parse(localStorage.getItem(KEY)||'{}');for(const k in S)merge(k,o[k])}catch(e){}
const pack=p=>{const o={};parts[p].forEach(k=>o[k]=S[k]);return JSON.parse(JSON.stringify(o))};
function flush(){clearTimeout(timer);if(!db)return;for(const p in pend){if(!ready[p])continue;delete pend[p];
  chain=chain.then(()=>db.doc('data/users/'+uid+'/'+p).set(pack(p))).then(()=>show('sync')).catch(()=>{pend[p]=1;show('err');clearTimeout(timer);timer=setTimeout(flush,30000)})}}
function save(k){local();const p=Object.keys(parts).find(p=>parts[p].includes(k));pend[p]=1;clearTimeout(timer);timer=setTimeout(flush,1500)}
async function connect(){try{if(!window.claude||!claude.use)return;const [d,u]=await Promise.all([claude.use('db'),claude.use('user')]);if(!d||!u)return;uid=await u.id();if(!uid)return;db=d;
  for(const p in parts)db.doc('data/users/'+uid+'/'+p).onSnapshot(s=>{const r=s.exists?s.data():{};let ch=false;parts[p].forEach(k=>{if(merge(k,r[k]))ch=true});if(ch){local();cb()}
    if(!(s.metadata&&s.metadata.fromCache)){const first=!ready[p];ready[p]=1;if(first){show('sync');const real=o=>canon(parts[p].map(k=>Object.fromEntries(Object.entries((o&&o[k])||{}).filter(x=>x[1]&&x[1].t!==1))));if(real(r)!==real(S))pend[p]=1;/* kế hoạch tự xếp (t:1) không tính là thay đổi */if(pend[p])flush()}}},()=>show('err'))}catch(e){show('local')}}
addEventListener('visibilitychange',()=>{if(document.hidden)flush()});
return{S,save,local,connect,push:()=>flush(),onRemote:f=>cb=f,merge,all:()=>JSON.stringify(S),load(t){const o=JSON.parse(t);let n=0;for(const k in S)if(o[k]&&merge(k,o[k])){n++;save(k)}return n},say:()=>show(status)}
})();
