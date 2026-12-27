(()=>{'use strict';
const $=s=>document.querySelector(s),el=(t,a={},...k)=>{const e=document.createElement(t);for(const i in a)i==='class'?e.className=a[i]:i.startsWith('on')?e[i]=a[i]:e.setAttribute(i,a[i]);e.append(...k);return e};
const CG='https://api.coingecko.com/api/v3/',KEY='uj1';let C={};try{C=JSON.parse(localStorage[KEY])||{}}catch(e){}
const save=()=>{try{localStorage[KEY]=JSON.stringify(C)}catch(e){}},rm=(n,d=2)=>'RM '+n.toLocaleString('en-US',{minimumFractionDigits:d,maximumFractionDigits:d});
const num=s=>{const n=parseFloat(String(s).replace(/[,，\s]/g,'').replace('。','.'));return n>0&&isFinite(n)?n:0};
const wait={};async function pull(k,u,every,use){const t=Date.now(),w=wait[k]||{at:0,n:0};if(t<w.at||(C[k+'T']&&t-C[k+'T']<every))return;w.at=t+3e4*Math.min(10,++w.n);wait[k]=w;
  const c=new AbortController(),m=setTimeout(()=>c.abort(),12000);try{const r=await fetch(u,{signal:c.signal});if(!r.ok)throw 0;use(await r.json());C[k+'T']=t;w.at=0;w.n=0;save()}catch(e){}finally{clearTimeout(m)}}
const fresh=()=>C.p&&Date.now()-C.pT<36e5;                                   // 超过一小时的旧价不拿来判断
async function load(){await Promise.all([pull('p',CG+'simple/price?ids=tether&vs_currencies=myr&include_last_updated_at=true&precision=4',6e4,j=>{const x=j.tether;if(!(x.myr>1&&x.myr<20))throw 0;C.p=x.myr;C.pa=x.last_updated_at*1000}),
  pull('f','https://open.er-api.com/v6/latest/USD',36e5*3,j=>{const x=j.rates.MYR;if(!(x>1&&x<20))throw 0;C.f=x}),
  pull('h',CG+'coins/tether/market_chart?vs_currency=myr&days=30',36e5,j=>{const h=j.prices.filter((x,i,a)=>i%4===0||i===a.length-1);if(h.length<20)throw 0;C.h=h})]);draw()}
function draw(){const w=$('#when');$('#px').textContent=C.p?C.p.toFixed(3):'—';$('#fx').textContent=C.f?rm(C.f,3):'—';const g=C.p&&C.f?(C.p/C.f-1)*100:null;$('#gap').textContent=g==null?'—':Math.abs(g)<.005?'一样':(g>0?'贵 ':'便宜 ')+Math.abs(g).toFixed(2)+'%';
  const m=C.pa?Math.max(0,Math.round((Date.now()-C.pa)/6e4)):0,old=!fresh();w.className=C.p&&old||!C.p&&wait.p&&wait.p.n?'bad':'';w.textContent=!C.p?(wait.p&&wait.p.n?'现在拿不到价钱，过一下会自己再试':'正在拿最新价钱…'):old?'这是旧价钱，还没拿到最新的':(m<2?'刚刚更新':m+' 分钟前更新')+'，每分钟自动换';chart();judge()}
function chart(){const b=$('#ch'),h=C.h,W=b.clientWidth,H=b.clientHeight;if(!h||!W)return;const v=h.map(x=>x[1]),lo=Math.min(...v),hi=Math.max(...v),X=i=>4+i/(h.length-1)*(W-14),Y=q=>10+(hi-q)/(hi-lo||1)*(H-34);$('#rng').textContent='最低 '+lo.toFixed(3)+'　最高 '+hi.toFixed(3);
  const day=t=>{const d=new Date(t+288e5);return (d.getUTCMonth()+1)+'月'+d.getUTCDate()+'日'},n=h.length-1,path=h.map((x,i)=>(i?'L':'M')+X(i).toFixed(1)+' '+Y(x[1]).toFixed(1)).join('');
  b.innerHTML=`<svg width="${W}" height="${H}" role="img" aria-label="最近 30 天，最低 ${lo.toFixed(3)}，最高 ${hi.toFixed(3)}"><line class="g" x1="0" x2="${W}" y1="${H-22}" y2="${H-22}"/><path class="l" d="${path}"/><circle class="d" cx="${X(n)}" cy="${Y(v[n])}" r="5.5"/><text x="4" y="${H-5}">${day(h[0][0])}</text><text class="t" x="${W-4}" y="${H-5}" text-anchor="end">今天</text></svg>`;
  const s=b.firstChild,d=s.querySelector('.d'),t=s.querySelector('.t'),mv=e=>{const i=Math.max(0,Math.min(n,Math.round((e.clientX-s.getBoundingClientRect().left-4)/(W-14)*n)));d.setAttribute('cx',X(i));d.setAttribute('cy',Y(v[i]));t.textContent=day(h[i][0])+' RM '+v[i].toFixed(3)};s.onpointermove=s.onpointerdown=mv;s.onpointerleave=()=>{d.setAttribute('cx',X(n));d.setAttribute('cy',Y(v[n]));t.textContent='今天'}}
// 比价：good = 对你有利多少（正数是比市价好）
let side='buy',Q=[{n:'',p:''},{n:'',p:''}];const amt=()=>num($('#amt').value);
function verdict(p){if(!p)return null;if(p>12||p<1.5)return ['hi','这个数字不像 1 个 USDT 的价钱','请填 1 个 USDT 多少马币，像 4.16，不是总数。'];if(!fresh())return ['','还没拿到最新市价','拿到了会自动帮你比。'];
  const g=(side==='buy'?C.p-p:p-C.p)/C.p*100,d=Math.abs(p-C.p)*amt(),a=Math.abs(g).toFixed(1)+'%',tot='总数 '+rm(p*amt())+'，',less=side==='buy'?'多付 ':'少拿 ',more=side==='buy'?'少付 ':'多拿 ';
  if(g>3)return ['no','好得不正常，先不要转钱',tot+'比市价'+more+rm(d)+'（'+a+'）。骗子最爱用好价钱钓人。',g];if(g>1)return ['hi','比市价好，要小心',tot+more+rm(d)+'（'+a+'）。先查清楚对方是谁。',g];
  if(g>=-2)return ['ok','跟市价差不多',tot+(d<.005?'跟市价一样。':(g>0?more:less)+rm(d)+'（'+a+'）。'),g];return [g<-5?'no':'hi',g<-5?'差太多，不划算':'比市价差一点',tot+less+rm(d)+'（'+a+'）。',g]}
function judge(){$('#base').replaceChildren(...(fresh()?['照市价大约 ',el('b',{},rm(C.p*amt()))]:['等最新市价…']));const V=Q.map(q=>verdict(num(q.p))),ok=V.map((v,i)=>v&&v[0]==='ok'?i:-1).filter(i=>i>=0).sort((a,b)=>V[b][3]-V[a][3]),many=V.filter(v=>v&&v[3]!=null).length>1;
  document.querySelectorAll('#q li').forEach((li,i)=>{const v=V[i],o=li.querySelector('.v');o.hidden=!v;if(v){o.className='v '+v[0];o.replaceChildren(el('b',{},v[1]+(many&&ok[0]===i?'，正常价里最划算':'')),el('span',{},v[2]))}})}
function rows(){$('#q').replaceChildren(...Q.map((q,i)=>el('li',{},el('div',{class:'r'},el('input',{class:'n',placeholder:'第 '+(i+1)+' 家',value:q.n,maxlength:20,'aria-label':'第 '+(i+1)+' 家的名字',autocomplete:'off',oninput:e=>q.n=e.target.value}),el('input',{class:'p',placeholder:'4.16',value:q.p,inputmode:'decimal',maxlength:8,'aria-label':'第 '+(i+1)+' 家的价钱',autocomplete:'off',oninput:e=>{q.p=e.target.value;judge()}}),el('button',{type:'button','aria-label':'拿掉第 '+(i+1)+' 家',onclick:()=>{Q.splice(i,1);if(!Q.length)Q=[{n:'',p:''}];rows()}},'×')),el('div',{class:'v',role:'status'}))));$('#add').hidden=Q.length>=5;judge()}
$('#add').onclick=()=>{Q.push({n:'',p:''});rows();$('#q li:last-child .p').focus()};$('#amt').oninput=judge;
document.querySelectorAll('.seg button').forEach(b=>b.onclick=()=>{side=b.dataset.s;document.querySelectorAll('.seg button').forEach(x=>x.setAttribute('aria-pressed',x===b));judge()});
// 防骗：[题目, 为什么]
const K=[['叫我先转钱，他才放币','钱一转走，对方就可以消失。'],['收钱的户口名字，跟他本人或公司不一样','很可能是人头户口。先去 Semak Mule 查。'],['跟我拿验证码、密码或助记词','给了就等于把钱包交给他。谁都不可以给。'],['叫我装一个 app，或让他控制我的手机','装了，银行户口都可能被搬空。'],['说保证赚、稳赚不赔','没有这种事。这是最常见的骗局开场。'],['说钱被卡住，要再付税或解冻费','再付也拿不回来，这是第二次骗你。'],['叫我用自己的银行户口帮他收钱','你会变成人头户口，户口可能被冻结，还可能犯法。'],['只在 WhatsApp、Telegram 或网上认识，还一直催我','催你，就是不要你有时间查。']],on=new Set();
function ck(){const L=[...on].sort(),r=$('#ckr');r.className='res'+(L.length?' no':'');r.replaceChildren(...(L.length?[el('b',{},'停，不要转钱'),...L.map(i=>el('div',{},K[i][1]))]:[el('b',{},'一个都没有？'),'也还是先去下面的官方网站查一查。没有中，不等于一定安全。']))}
$('#ck').append(...K.map((k,i)=>{const t=el('i',{'aria-hidden':'true'});t.innerHTML='<svg viewBox="0 0 20 20"><path d="m4 10.5 4 4 8-9"/></svg>';return el('li',{},el('button',{type:'button','aria-pressed':'false',onclick:e=>{on.has(i)?on.delete(i):on.add(i);e.currentTarget.setAttribute('aria-pressed',on.has(i));ck()}},t,el('span',{},k[0])))}));
rows();ck();draw();load();setInterval(()=>{if(!document.hidden)load()},15e3);addEventListener('resize',chart);document.addEventListener('visibilitychange',()=>{if(!document.hidden)load()});
})();
