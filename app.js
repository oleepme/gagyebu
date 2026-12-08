function render(V){
const W=['일','월','화','수','목','금','토'];
const won=v=>Math.round(v).toLocaleString('ko-KR');
const man=v=>{const a=Math.abs(v);if(a<1e4)return (v<0?'-':'')+Math.round(a).toLocaleString('ko-KR');let s;if(a>=1e8){const e=Math.floor(a/1e8),r=Math.round((a-e*1e8)/1e4);return (v<0?'-':'')+e+'억'+(r?' '+r.toLocaleString('ko-KR')+'만':'');}if(a>=1e6)s=Math.round(a/1e4).toLocaleString('ko-KR');else{s=(Math.round(a/1e3)/10).toFixed(1).replace(/\.0$/,'');}return (v<0?'-':'')+s+'만';};
const esc=s=>String(s==null?'':s).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
const I={
  ref:'<path d="M21 12a9 9 0 1 1-3-6.7L21 8"/><path d="M21 3v5h-5"/>',
  chat:'<path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z"/>',
  check:'<path d="M20 6 9 17l-5-5"/>',
  chart:'<path d="M3 3v18h18"/><path d="M7 16V9M12 16V5M17 16v-3"/>',
  won:'<path d="M12 2v20M17 5H9.5a3.5 3.5 0 0 0 0 7h5a3.5 3.5 0 0 1 0 7H6"/>',
  tick:'<path d="M2 9a3 3 0 0 1 0 6v2a2 2 0 0 0 2 2h16a2 2 0 0 0 2-2v-2a3 3 0 0 1 0-6V7a2 2 0 0 0-2-2H4a2 2 0 0 0-2 2z"/>',
  cal:'<rect x="3" y="4" width="18" height="18" rx="2"/><path d="M16 2v4M8 2v4M3 10h18"/>'
};
const G={
 '술':{bg:'#FDE3E0',c:'#E0473C',ic:'<path d="M8 22h8M12 15v7M5 3h14l-1 7a6 6 0 0 1-12 0z"/>'},
 '유흥':{bg:'#FDEBDD',c:'#C9661C',ic:'<rect x="2" y="6" width="20" height="12" rx="6"/><path d="M6 12h4M8 10v4M15 11h.01M18 13h.01"/>'},
 '식비':{bg:'#E1EAFC',c:'#2F5FD0',ic:'<path d="M3 2v7c0 1.1.9 2 2 2h4a2 2 0 0 0 2-2V2M7 2v20M21 15V2a5 5 0 0 0-5 5v6c0 1.1.9 2 2 2h3zm0 0v7"/>'},
 '쇼핑':{bg:'#ECE8F8',c:'#6E5BB0',ic:'<path d="M6 2 3 6v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2V6l-3-4z"/><path d="M3 6h18M16 10a4 4 0 0 1-8 0"/>'},
 '미분류':{bg:'#FDE8DA',c:'#B2643F',ic:'<circle cx="12" cy="12" r="10"/><path d="M9.1 9a3 3 0 0 1 5.8 1c0 2-3 3-3 3M12 17h.01"/>'},
 '필수':{bg:'#E3F3EC',c:'#2E8A62',ic:'<path d="M3 9.5 12 3l9 6.5V21H3z"/><path d="M9 21v-7h6v7"/>'},
 'AI구독':{bg:'#ECE8F8',c:'#6E5BB0',ic:'<path d="M12 3l1.9 4.6L18.5 9l-4.6 1.9L12 15.5l-1.9-4.6L5.5 9l4.6-1.4z"/>'},
 '기타구독':{bg:'#ECE8F8',c:'#6E5BB0',ic:I.ref},
 '구독':{bg:'#ECE8F8',c:'#6E5BB0',ic:I.ref},
 '고정비':{bg:'#E3F3EC',c:'#2E8A62',ic:'<path d="M3 9.5 12 3l9 6.5V21H3z"/><path d="M9 21v-7h6v7"/>'}
};
const gOf=g=>G[g]||G['미분류'];
const svg=(p,st)=>`<svg class="i" viewBox="0 0 24 24"${st?` style="${st}"`:''}>${p}</svg>`;
const CVS=/^(CU|GS25|씨유|세븐일레븐|이마트24|미니스톱)/i;
const subLabel=(g,sub,memo)=>(g==='술'||g==='유흥')&&CVS.test(String(memo||'').trim())?'편의점':(sub||'');
const cleanMemo=s=>String(s||'').replace(/\((문자 잘림[^)]*|해외 원화결제)\)/g,'').trim();
const T=V.d, perDay=V.per_day||0, todayLeft=perDay-V.today_spent;

/* 머리 */
let h=`<div class="hd2 o1"><div>
  <button type="button" class="today sync" onclick="window.gSync&&gSync(this)">${svg(I.ref)}<span>${V.m}월 ${V.d}일 ${W[V.dow]}요일 · ${esc(V.at)} 기준</span><em>동기화</em></button>
  <h1><span>${V.m}월</span> 가계부</h1></div>
  <div class="badge${todayLeft<0?' ov':''}"><svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4"/></svg><small>${todayLeft<0?'오늘 넘음':'오늘 남은 돈'}</small><b class="num">${man(Math.abs(todayLeft))}</b></div></div>`;

/* 지갑 */
const byCard={};V.cards.forEach(c=>{(byCard[c.name]=byCard[c.name]||{name:c.name,amount:0,dues:[],dday:null});const b=byCard[c.name];b.amount+=c.amount;b.dues.push(c.due);if(b.dday==null||c.dday<b.dday)b.dday=c.dday;});
const backs=Object.values(byCard).sort((a,b)=>b.amount-a.amount).map((b,i)=>`<div class="back b${i%2}"><span><i class="mc"></i>${esc(b.name)} · ${b.dues.join('·')}${b.dday!=null?`<em class="dd" style="font-style:normal">D-${b.dday}</em>`:''}</span><b class="num">${man(b.amount)}</b></div>`).join('')
  +(V.subs>0?`<div class="back b2"><span><i class="mc"></i>고정 구독 · ${esc(V.endMd)}까지</span><b class="num">${man(V.subs)}</b></div>`:'');
const chip=`<div class="chip"><svg viewBox="0 0 44 33" aria-hidden="true"><defs><linearGradient id="cg" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#F7E6A8"/><stop offset=".5" stop-color="#D9B65C"/><stop offset="1" stop-color="#B8913A"/></linearGradient></defs><rect x=".5" y=".5" width="43" height="32" rx="6" fill="url(#cg)" stroke="#A98330" stroke-width=".8"/><path d="M15 .5v32M29 .5v32M.5 11h14.5M29 11h14.5M.5 22h14.5M29 22h14.5M15 16.5h14" fill="none" stroke="#A98330" stroke-width=".9" opacity=".8"/><rect x="15" y="9" width="14" height="15" rx="3" fill="none" stroke="#A98330" stroke-width=".9" opacity=".8"/></svg></div>`;
const nfc='<svg class="nfc" viewBox="0 0 18 22" fill="none" stroke="#fff" stroke-width="1.8" stroke-linecap="round" aria-hidden="true"><path d="M3 7.5a6 6 0 0 1 0 7"/><path d="M7 4.5a11 11 0 0 1 0 13"/><path d="M11 1.5a16 16 0 0 1 0 19"/></svg>';
const bud=V.budget||0, bm=Math.round(bud/1e4);
h+=`<div class="wallet o2"><div class="wh"><b>갚을 돈 ${man(V.cash)}</b></div>${backs}
  <div class="card${bud<0?' ov':''}">${chip}${nfc}<div class="exp">유효기간<b class="num">${esc(V.endMd)}</b></div>
  <div class="k">${bud<0?'이미 넘은 돈':'쓸 수 있는 돈'}</div>
  <div class="v num">${Math.abs(bm)}<small>만</small></div>
  <div class="ft"><b class="num">${bud<0?'카드값을 못 막아':`하루 ${won(perDay)}원 · ${V.days_left}일`}</b></div></div></div>`;

/* 한마디 */
if(V.talk||V.checks.length){
  h+=`<div class="sec o3">${V.talk?`<div class="bub"><div class="av">${svg(I.chat)}</div><p>${esc(V.talk)}</p></div>`:''}`;
  V.checks.forEach((c,i)=>{h+=`<button class="chk" type="button" data-ck="${esc(c)}"><span class="box">${svg(I.check,'width:14px;height:14px')}</span><span class="tx">${esc(c)}</span></button>`;});
  h+=`</div>`;
}

/* 하루하루 */
const MAX=Math.max(perDay*4,60000);
let bars='',axis='';
for(let d=1;d<=V.nDays;d++){const v=V.daily[d-1]||0;let c='b',ht;
  if(d>T){c+=' fut';ht=perDay/MAX*100;}else{ht=Math.max(v/MAX*100,v?4:2);if(d===T)c+=' td';else if(v>perDay)c+=' ov';}
  if(V.end&&Number(V.end.slice(8))===d&&V.end.slice(5,7)==String(V.m).padStart(2,'0'))c+=' end';
  bars+=`<div class="${c}" style="height:${Math.min(ht,100)}%">${v>MAX?'<i class="cap"></i>':''}</div>`;
  axis+=`<i class="${d===T?'t':''}">${d===T?'오늘':[1,10,20,V.nDays].includes(d)&&Math.abs(d-T)>2?d:''}</i>`;}
bars+=`<div class="ln" style="bottom:${perDay/MAX*100}%"><span class="num">${won(perDay)}</span></div>`;
let R=`<div class="sec o4"><div class="h3">${svg(I.chart)}하루하루</div>
  <div class="chart"><div class="bars">${bars}</div><div class="axis">${axis}</div></div></div>`;

/* 아껴야 할 것 */
const pace=V.d/V.nDays*100;
R+=`<div class="sec o5"><div class="h3">${svg(I.won)}아껴야 할 것</div><div class="cats">`+V.cats.map(c=>{const g=gOf(c.group),ov=c.over>0,p=Math.min(c.spent/c.limit*100,100);
  return `<div class="cat${ov?' over':''}"><div class="ic" style="${ov?'background:rgba(255,255,255,.22)':`background:${g.bg};color:${g.c}`}">${svg(g.ic)}</div>
  <div class="t"><b>${esc(c.group)}</b><div class="tr"><i style="width:${p}%;background:${ov?'#fff':g.c}"></i><b class="pace" style="left:${pace}%"></b></div><small class="num">${man(c.spent)} / ${man(c.limit)}</small></div>
  <div class="r num">${ov?man(c.over)+' 넘음':won(c.per_day)+'원'}${ov?'':'<small>하루</small>'}</div></div>`;}).join('')
  +`</div></div>`;

/* 다음 나갈 돈 */
if(V.next.length){
  h+=`<div class="sec o6"><div class="h3">${svg(I.tick)}다음 나갈 돈</div><div class="tix">`+V.next.map(n=>{const dw=W[new Date(n.date+'T00:00:00Z').getUTCDay()];
    return `<div><div class="top2"><div class="d">${esc(n.md)} ${dw}</div><span class="dd">${n.dday===0?'오늘':n.dday===1?'내일':'D-'+n.dday}</span></div><div class="n">${esc(n.name)}</div><div class="a num">${won(n.amount)}</div></div>`;}).join('')+`</div></div>`;
}

/* 달력 */
const fmt=v=>v>=10000?(Math.round(v/1000)/10)+'만':won(v);
const lv=v=>!v?'':v<30000?'l1':v<100000?'l2':v<200000?'l3':'l4';
let ch=W.map((w,i)=>`<div class="w${i==0?' su':i==6?' sa':''}">${w}</div>`).join('');
for(let i=0;i<V.lead;i++)ch+='<div class="c x"></div>';
const endD=V.end&&V.end.slice(0,7)===V.today.slice(0,7)?Number(V.end.slice(8)):0;
for(let d=1;d<=V.nDays;d++){const v=V.daily[d-1]||0;const c=['c',lv(v)];let lab=v?fmt(v):'';
  const pl=V.plans[d]||[];
  if(!v&&d<T)c.push('past0');
  if(d===T)c.push('today');
  if(!v&&pl.length){c.push('sub');lab=fmt(pl.reduce((s,p)=>s+p[1],0));}
  if(d===V.payday){c.push('pay');if(!v&&!pl.length)lab='월급';}
  if(d===endD)c.push('end');
  ch+=`<button type="button" class="${c.join(' ')}" data-d="${d}" aria-label="${V.m}월 ${d}일 상세"><b>${d}</b><span class="num">${lab}</span></button>`;}
R+=`<div class="sec o7"><div class="h3">${svg(I.cal)}${V.m}월<em class="num">${man(V.month_spent)} / ${man(V.month_limit)}</em></div>
  <div class="calw"><div class="cal" id="cal">${ch}</div></div></div>`;
var flowInit=null;let bh='',bR='';
/* 원장 페이지 */
const B=V.book;
if(B&&!B.err&&(B.accts||[]).length){
  const md=s=>String(s||'').slice(5,10).replace('-','/');
  const EX=(B.ex&&!B.ex.err)?B.ex:{bs:[],pl:{inc:{},fix:{},int:0,vari:{},usd:0},cf:{}};
  const main=B.accts.find(a=>a.name==='신한 주거래')||B.accts[0];
  /* 1. 내 돈 지도 (재무상태표) */
  const have=B.accts.map(a=>[a.name.replace(/^신한 /,'')+' 통장',a.bal,md(a.at),'지금 잔액','acct:'+a.name])
    .concat(EX.bs.filter(r=>r[0]==='자산').map(r=>[r[1],r[2],md(r[3]),r[4]]));
  const owe=[['카드값',V.cash||0,'','다음 결제 때 나갈 것']].concat(EX.bs.filter(r=>r[0]==='부채').map(r=>[r[1],r[2],md(r[3]),r[4]]));
  const home=EX.bs.filter(r=>r[0]==='전세');
  const tot=a=>a.reduce((s,r)=>s+(r[1]||0),0),hv=tot(have),ow=tot(owe),net=hv-ow;
  const li=(r,c,g)=>`<li${r[4]&&/^acct:/.test(r[4])?` class="xp" data-q="${esc(r[4])}"`:''}>${g?`<div class="ic" style="background:${g.bg};color:${g.c}">${svg(g.ic)}</div>`:''}<div class="t"><b>${esc(r[0])}</b>${r[3]||r[2]?`<small class="sp">${[r[2],r[3]].filter(Boolean).map(v=>`<span>${esc(v)}</span>`).join('')}</small>`:''}</div><span class="num" style="color:${c}">${r[1]==null?'<em>모름</em>':man(r[1])}</span></li>`;
  bh+=`<div class="sec o1"><div class="h3">${svg('<path d="M3 21h18M5 21V10l7-6 7 6v11"/><path d="M9 21v-6h6v6"/>')}지금 내 돈 상태</div>
  <div class="fs">
    <div class="fsTop"><span>가진 돈에서 갚을 돈 빼면</span><b class="num${net<0?' neg':''}">${net<0?'-':''}${man(Math.abs(net))}</b></div>
    <div class="fsBar"><i style="flex:${Math.max(hv,1)};background:#2E8A62"></i><i style="flex:${Math.max(ow,1)};background:#E0473C"></i></div>
    <div class="fsCols">
      <div><div class="fsH"><span>가진 돈</span><b class="num" style="color:#2E8A62">${man(hv)}</b></div><ul>${have.map(r=>li(r,'#1F6B4A',{bg:'#E3F3EC',c:'#2E8A62',ic:'<path d="M3 10h18L12 4z"/><path d="M5 10v8M9 10v8M15 10v8M19 10v8M3 20h18"/>'})).join('')}</ul></div>
      <div><div class="fsH"><span>갚을 돈</span><b class="num" style="color:#E0473C">${man(ow)}</b></div><ul>${owe.map((r,i)=>li(r,'#B3362D',{bg:'#FDE3E0',c:'#E0473C',ic:i?I.won:'<rect x="2" y="5" width="20" height="14" rx="2"/><path d="M2 10h20"/>'})).join('')}</ul></div>
    </div>
    ${home.length?`<div class="fsHome"><div class="fsH"><span>전세 빚은 집에 묶인 돈이라 따로 봐</span>${tot(home.map(r=>[0,r[2]]))?`<b class="num" style="color:#6C7390">${man(tot(home.map(r=>[0,r[2]])))}</b>`:''}</div><ul>${home.map(r=>li([r[1],r[2],md(r[3]),r[2]==null?'':r[4]],'#6C7390',{bg:'#fff',c:'#6C7390',ic:'<path d="M3 9.5 12 3l9 6.5V21H3z"/><path d="M9 21v-7h6v7"/>'})).join('')}</ul></div>`:''}
  </div></div>`;
  /* 월급날 전망 */
  const pd=V.payday||10, before=V.d<pd;
  const left=main.bal+(B.pay||0)-(B.fixIn||0)-(V.cash||0);
  const eq=[['지금 주거래',main.bal,''],['월급',B.pay||0,'+'],['고정비 통장으로',B.fixIn||0,'−'],['카드값',V.cash||0,'−']];
  bh+=`<div class="sec o2"><div class="pdo${left<0?' ov':''}"><div class="pk">${before?`${V.m}월 ${pd}일 월급날 지나면 주거래에`:`다음 월급날(${pd}일) 지나면 주거래에`}</div>
  <div class="pv num">${left<0?'-':''}${man(Math.abs(left))}<small>${left<0?' 모자람':' 남음'}</small></div>
  <div class="peq num">${eq.map(e=>`<span>${e[2]?`<i>${e[2]}</i>`:''}${esc(e[0])} ${man(e[1])}</span>`).join('')}</div></div></div>`;
  /* 거래 한 줄 준비 (이체는 출발 → 도착 한 줄) */
  const IC={move:'<path d="M4 8h14l-3-3M20 16H6l3 3"/>',card:'<rect x="2" y="5" width="20" height="14" rx="2"/><path d="M2 10h20"/>',back:'<path d="M9 14 4 9l5-5"/><path d="M4 9h10a6 6 0 0 1 0 12h-3"/>',pct:'<path d="M19 5 5 19"/><circle cx="6.5" cy="6.5" r="2.5"/><circle cx="17.5" cy="17.5" r="2.5"/>',bank:'<path d="M3 10h18L12 4z"/><path d="M5 10v8M9 10v8M15 10v8M19 10v8M3 20h18"/>',shop:'<path d="M3 9h18l-1.5 11h-15z"/><path d="M8 9V6a4 4 0 0 1 8 0v3"/>',chev:'<path d="m6 9 6 6 6-6"/>'};
  const GRAY='#6C7390',GBG='#EEF2FA';
  const cg=cat=>{const [t,s]=String(cat||'').split('›');if(s==='술')return G['술'];if(t==='식비')return G['식비'];if(t==='문화생활비')return G['유흥'];if(t==='구독')return G['구독'];if(/쇼핑/.test(t))return G['쇼핑'];if(t&&!(t==='생활비용'&&s==='미확인'))return G['필수'];return G['미분류'];};
  const KS=r=>r[5]==='지출'?cg(r[6]):r[5]==='수입'?{bg:'#E3F3EC',c:'#2E8A62',ic:I.won}:(r[5]==='정산'||r[5]==='환불')?{bg:'#E1EAFC',c:'#2F5FD0',ic:IC.back}:r[5]==='이자'?{bg:'#FDEBDD',c:'#C9661C',ic:IC.pct}:r[5]==='카드대금'?{bg:GBG,c:GRAY,ic:IC.card}:r[5]==='이동'?{bg:GBG,c:GRAY,ic:IC.move}:G['미분류'];
  const ME=/^(본인|이희진)$/,AC=n=>String(n||'').replace(/\(주\)|㈜/g,'').trim();
  const tsec=s=>new Date(String(s).replace(' ','T')+':00').getTime();
  const FL=[],used=new Set(),RAW=B.flow||[];
  RAW.forEach((r,i)=>{if(used.has(i))return;let from='',to='';
    if(r[5]==='이동'){const j=RAW.findIndex((q,k)=>k!==i&&!used.has(k)&&q[5]==='이동'&&q[3]===r[3]&&q[2]!==r[2]&&q[1]!==r[1]&&Math.abs(tsec(q[0])-tsec(r[0]))<=180000);
      if(j>=0){used.add(j);const o=r[2]==='출'?r:RAW[j],n=r[2]==='출'?RAW[j]:r;FL.push({r:o,from:o[1],to:n[1]});return;}
      const other=/머니박스/.test(r[4])?'머니박스':ME.test(r[4])?'내 다른 통장':r[4];
      if(r[2]==='입'){from=other;to=r[1];}else{from=r[1];to=other;}}
    else if(r[5]==='카드대금'){from=r[1];to=AC(r[4]);}
    FL.push({r,from,to});});
  const LB={'확인필요':'확인 필요','카드대금':'카드값','이동':'내 통장끼리'};
  const rowLi=x=>{const r=x.r,g=KS(r),inn=r[2]==='입',mv=!!x.from,sub=String(r[6]||'').split('›')[1]||'';
    const name=mv?`${esc(x.from)}<i class="ar">${svg('<path d="M5 12h14M13 6l6 6-6 6"/>')}</i>${esc(x.to)}`:esc(r[4]||'(이름 없음)');
    const meta=[LB[r[5]]||'',mv?'':r[1],sub,r[7]].filter(Boolean).map(v=>`<span>${esc(v)}</span>`).join('');
    return `<li><div class="ic" style="background:${g.bg};color:${g.c}">${svg(g.ic)}</div><div class="t"><b>${name}</b><small class="sp"><span class="tm num">${esc(r[0].slice(11,16))}</span>${meta}</small></div><div class="a num${inn&&!mv?' pl':''}${mv?' gy':''}">${r[3]?(mv?'':inn?'+':'−')+won(r[3]):'달러'}</div></li>`;};
  const dayList=xs=>{const by=[];xs.forEach(x=>{const dd=x.r[0].slice(0,10);if(!by.length||by[by.length-1][0]!==dd)by.push([dd,[]]);by[by.length-1][1].push(x);});
    return by.map(([dd,ys])=>{const dt=new Date(dd+'T00:00:00Z');return `<div class="fday"><div class="fd">${dt.getUTCMonth()+1}월 ${dt.getUTCDate()}일 ${W[dt.getUTCDay()]}</div><ul class="flow">${ys.map(rowLi).join('')}</ul></div>`;}).join('')||'<div class="fd">이번 달엔 없음</div>';};
  const ym=V.today.slice(0,7),MON=FL.filter(x=>x.r[0].slice(0,7)===ym);
  const isFix=r=>/보험료|관리비|후원|수수료|주거비/.test(r[6])||/고정비/.test(r[7]);
  const QF=q=>{const i=q.indexOf(':'),k=i<0?q:q.slice(0,i),v=i<0?'':q.slice(i+1);
    if(k==='inc')return x=>['수입','정산','환불'].includes(x.r[5]);
    if(k==='fix')return x=>x.r[5]==='지출'&&isFix(x.r);
    if(k==='int')return x=>x.r[5]==='이자';
    if(k==='cat')return x=>x.r[5]==='지출'&&!isFix(x.r)&&(String(x.r[6]||'').split('›')[0]||'미분류')===v;
    if(k==='acct')return x=>x.r[1]===v||x.from===v||x.to===v;
    if(k==='cp')return x=>!x.from&&AC(x.r[4])===v;return ()=>false;};
  const chev=`<i class="cv">${svg(IC.chev)}</i>`;
  /* 이번 달 성적표 */
  const P=EX.pl,NM={'생활비용':'생활','문화생활비':'게임','건강':'병원','미분류':'분류 전','사회생활비':'모임'};
  const ent=o=>Object.keys(o||{}).map(k=>[NM[k]||k,o[k],k]).sort((a,b)=>b[1]-a[1]);
  const inc=ent(P.inc),fix=ent(P.fix),vari=ent(P.vari),iS=tot(inc),fS=tot(fix),vS=tot(vari),oS=fS+vS+(P.int||0),res=iS-oS;
  const vmax=Math.max(...vari.map(r=>r[1]),1);
  const CG={'게임':'유흥','식비':'식비','구독':'구독','분류 전':'미분류','쇼핑':'쇼핑'};
  const bar=r=>{const g=G[CG[r[0]]]||G['필수'];return `<li class="xp" data-q="cat:${esc(r[2])}"><div class="ic" style="background:${g.bg};color:${g.c}">${svg(g.ic)}</div><span>${esc(r[0])}</span><i><b style="width:${Math.max(r[1]/vmax*100,2)}%;background:${g.c}"></b></i><em class="num">${man(r[1])}</em>${chev}</li>`;};
  bR+=`<div class="sec o3"><div class="h3">${svg(I.chart)}이번 달 성적표<em>${V.m}/${V.d}까지</em></div>
  <div class="fs">
    <div class="plRow in xp" data-q="inc"><span>들어온 돈</span><b class="num">+${man(iS)}</b>${chev}</div>
    ${inc.length?`<div class="plSub sp num">${inc.map(r=>`<span>${esc(r[0])} ${man(r[1])}</span>`).join('')}</div>`:`<div class="plSub">${before?`월급은 ${pd}일에 들어와`:'아직 없음'}</div>`}
    <div class="plRow out"><span>나간 돈</span><b class="num">−${man(oS)}</b></div>
    <div class="plGrp xp" data-q="fix"><div class="plG"><span>꼭 나가는 돈</span><em class="num">${man(fS)}</em>${chev}</div><div class="plSub sp num">${fix.length?fix.map(r=>`<span>${esc(r[0])} ${man(r[1])}</span>`).join(''):'아직 안 나감'}</div></div>
    <div class="plGrp xp" data-q="int"><div class="plG"><span>대출 이자</span><em class="num">${man(P.int||0)}</em>${chev}</div>${P.int?'':`<div class="plSub">17일, 18일에 나감</div>`}</div>
    <div class="plGrp"><div class="plG"><span>내가 쓴 돈</span><em class="num">${man(vS)}</em></div><ul class="plBars">${vari.map(bar).join('')}</ul></div>
    <div class="plRes${res<0?' neg':''}"><span>${res<0?'지금까지 모자람':'지금까지 남음'}</span><b class="num">${res<0?'-':'+'}${man(Math.abs(res))}</b></div>
    <div class="fsNote">카드는 긁은 날 쓴 걸로 셈. 카드값 낸 거랑 내 통장끼리 옮긴 건 안 셈.${P.usd?` 달러 결제 ${P.usd}건은 원화 금액 나오면 들어감.`:''}</div>
  </div></div>`;
  /* 어디에 얼마 썼나: 통장·카드별 들어오고 나간 합계와 지금 잔액 */
  const AT={};const addA=(a,k,v)=>{(AT[a]=AT[a]||{i:0,o:0,n:0})[k]+=v;AT[a].n++;};
  MON.forEach(x=>{const v=x.r[3]||0;if(x.from&&x.to&&x.r[1]===x.from&&(B.accts||[]).some(a=>a.name===x.to)){addA(x.from,'o',v);addA(x.to,'i',v);}else addA(x.r[1],x.r[2]==='입'?'i':'o',v);});
  const balOf={};(B.accts||[]).forEach(a=>balOf[a.name]=['잔액',a.bal]);(B.cards||[]).forEach(c=>balOf[c.name]=['이번 달 누적',c.bal]);
  const aKeys=Object.keys(AT).sort((a,b)=>{const ra=balOf[a]?(/카드$/.test(a)?1:0):2,rb=balOf[b]?(/카드$/.test(b)?1:0):2;return ra-rb||AT[b].o-AT[a].o;});
  bR+=`<div class="sec o4"><div class="h3">${svg(IC.bank)}어디에 얼마 썼나<em>통장과 카드마다</em></div><ul class="tb">${aKeys.map(a=>{const t=AT[a],cd=/카드|체크/.test(a),g=cd?{bg:'#E1EAFC',c:'#2F5FD0',ic:IC.card}:{bg:'#E3F3EC',c:'#2E8A62',ic:IC.bank},bl=balOf[a];
    return `<li class="xp" data-q="acct:${esc(a)}"><div class="ic" style="background:${g.bg};color:${g.c}">${svg(g.ic)}</div><div class="t"><b>${esc(a)}</b><small class="sp num">${t.i?`<span><em class="pl">들어옴 ${man(t.i)}</em></span>`:''}${t.o?`<span><em>나감 ${man(t.o)}</em></span>`:''}<span>${t.n}건</span></small></div><div class="a num">${bl?`<small>${bl[0]}</small>${man(bl[1])}`:`<small>${/체크/.test(a)?'통장에서 빠짐':''}</small>`}</div>${chev}</li>`;}).join('')}</ul></div>`;
  /* 주거래 통장 이번 달 */
  const C=EX.cf||{};
  if(C.start!=null){const st=C.start,ci=C.cin||0,co=C.cout||0,en=st+ci-co,mx=Math.max(st+ci,1);
    const step=(lab,v,off,w,c,sign)=>`<li><span>${lab}</span><i><b style="margin-left:${off/mx*100}%;width:${Math.max(w/mx*100,1.5)}%;background:${c}"></b></i><em class="num">${sign}${man(v)}</em></li>`;
    bR+=`<div class="sec o5"><div class="h3">${svg('<path d="M3 12h18M15 6l6 6-6 6"/>')}주거래 통장 이번 달</div>
    <div class="fs"><ul class="cfw">${step(`${V.m}월 1일`,st,0,st,'#9BBCF2','')}${step('들어옴',ci,st,ci,'#2E8A62','+')}${step('나감',co,st+ci-co,co,'#E0473C','−')}${step('지금',en,0,en,'#2F5FD0','')}</ul></div></div>`;}
  /* 누구한테 얼마: 가게·사람별 나간 돈 */
  const CP={};MON.forEach(x=>{if(x.from||x.r[5]!=='지출'||!x.r[3])return;const k=AC(x.r[4])||'(이름 없음)';(CP[k]=CP[k]||{s:0,n:0,r:x.r}).s+=x.r[3];CP[k].n++;});
  const cps=Object.keys(CP).sort((a,b)=>CP[b].s-CP[a].s);
  bR+=`<div class="sec o6"><div class="h3">${svg(IC.shop)}누구한테 얼마<em>많이 쓴 순서</em></div><ul class="tb" id="cpl">${cps.map((k,i)=>{const g=cg(CP[k].r[6]);
    return `<li class="xp${i>=8?' more':''}" data-q="cp:${esc(k)}"><div class="ic" style="background:${g.bg};color:${g.c}">${svg(g.ic)}</div><div class="t"><b>${esc(k)}</b><small>${CP[k].n}번</small></div><div class="a num">${won(CP[k].s)}</div>${chev}</li>`;}).join('')}</ul>${cps.length>8?`<button type="button" class="fmore" id="cpm">${cps.length-8}곳 더 보기</button>`:''}</div>`;
  /* 기록 전체 (평소엔 접어 둠) */
  bR+=`<div class="sec o7"><button type="button" class="fmore" id="rawb">최근 40일 기록 ${FL.length}건 전부 보기</button><div id="rawv" hidden></div></div>`;
  var flowInit=function(){
    const vb=document.querySelector('.vbook');if(!vb)return;
    vb.addEventListener('click',e=>{
      const m=e.target.closest('#cpm');if(m){document.querySelectorAll('#cpl .more').forEach(l=>l.classList.remove('more'));m.remove();return;}
      const rb=e.target.closest('#rawb');if(rb){const v=document.getElementById('rawv');v.hidden=!v.hidden;if(!v.hidden&&!v.innerHTML)v.innerHTML=dayList(FL);rb.textContent=v.hidden?`최근 40일 기록 ${FL.length}건 전부 보기`:'기록 접기';return;}
      const x=e.target.closest('.xp');if(!x||e.target.closest('.xpb'))return;
      const nx=x.nextElementSibling;
      if(nx&&nx.classList.contains('xpb')){nx.remove();x.classList.remove('op');return;}
      const d=document.createElement(x.tagName==='LI'?'li':'div');d.className='xpb';d.innerHTML=dayList(MON.filter(QF(x.dataset.q)));
      x.after(d);x.classList.add('op');});};
}
let VW='main';try{VW=localStorage.getItem('gagyebu_view')||'main';}catch(e){}
if(!bh)VW='main';
document.getElementById('app').innerHTML=`<div class="view vmain${VW==='main'?'':' off'}"><div class="colL">${h}</div><div class="colR">${R}</div></div>`
  +(bh?`<div class="view vbook${VW==='book'?'':' off'}"><div class="colL">${bh}</div><div class="colR">${bR}</div></div>`:'');
let nav=document.getElementById('vnav');if(nav)nav.remove();
if(bh){nav=document.createElement('nav');nav.id='vnav';nav.className='vnav';
  nav.innerHTML=`<button type="button" data-v="main"${VW==='main'?' class="on"':''}>가계부</button><button type="button" data-v="book"${VW==='book'?' class="on"':''}>원장</button>`;
  document.body.appendChild(nav);
  nav.addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;const v=b.dataset.v;
    nav.querySelectorAll('button').forEach(x=>x.classList.toggle('on',x===b));
    document.querySelector('.vmain').classList.toggle('off',v!=='main');document.querySelector('.vbook').classList.toggle('off',v!=='book');
    try{localStorage.setItem('gagyebu_view',v);}catch(e){}
    window.scrollTo(0,0);fitL();});}
function fitL(){document.querySelectorAll('.colL').forEach(c=>{c.style.top=innerWidth<960?'':Math.min(12,innerHeight-c.offsetHeight-12)+'px';});}
fitL();window.onresize=fitL;
if(flowInit)flowInit();

/* 체크 (이 폰에만 기억) */
const store={get:k=>{try{return localStorage.getItem(k)}catch(e){return null}},set:(k,v)=>{try{v?localStorage.setItem(k,'1'):localStorage.removeItem(k)}catch(e){}}};
document.querySelectorAll('.chk').forEach(b=>{const k='gb_ck_'+b.dataset.ck;if(store.get(k))b.classList.add('on');
  b.addEventListener('click',()=>{b.classList.toggle('on');store.set(k,b.classList.contains('on'));});});

/* 날짜 상세 */
const body=document.body,cal=document.getElementById('cal');
function close(){body.classList.remove('open');cal.querySelectorAll('.sel').forEach(x=>x.classList.remove('sel'));}
function open(btn,d){
  cal.querySelectorAll('.sel').forEach(x=>x.classList.remove('sel'));btn.classList.add('sel');
  const dw=W[(V.lead+d-1)%7];
  const tx=(V.items[d]||[]).map((r,i)=>[r,i]).sort((a,b)=>{const x=a[0][5]||'',y=b[0][5]||'';return x&&y?(x<y?-1:x>y?1:a[1]-b[1]):x?-1:y?1:a[1]-b[1];}).map(e=>e[0]),pl=(V.plans[d]||[]),tot=tx.reduce((a,r)=>a+r[4],0);
  document.getElementById('sdt').textContent=`${V.m}월 ${d}일 ${dw}요일${d===T?' · 오늘':''}`;
  const totEl=document.getElementById('stot'),vs=document.getElementById('svs'),mix=document.getElementById('smix');
  if(tx.length){totEl.innerHTML=`${won(tot)}<small>원</small>`;
    const df=tot-perDay;
    vs.innerHTML=d<=T&&perDay>0?(df>0?`<span class="vs ov num">하루 ${won(perDay)}원보다 ${won(df)}원 더 씀</span>`:`<span class="vs ok num">하루 ${won(perDay)}원 안에서 ${won(-df)}원 남음</span>`):'';
    const by={};tx.forEach(r=>by[r[1]]=(by[r[1]]||0)+r[4]);const ks=Object.keys(by).sort((a,b)=>by[b]-by[a]);
    mix.innerHTML=`<div class="mix">${ks.map(k=>`<i style="flex:${by[k]};background:${gOf(k).c}"></i>`).join('')}</div><div class="mixk">${ks.map(k=>`<span class="num"><i style="background:${gOf(k).c}"></i>${esc(k)} ${won(by[k])}</span>`).join('')}</div>`;
  }else{totEl.innerHTML=pl.length?'<span style="font-size:22px">예정</span>':`0<small>원</small>`;vs.innerHTML='';mix.innerHTML='';}
  const row=r=>{const g=gOf(r[1]),sub=subLabel(r[1],r[2],r[0]);return `<li><div class="ic" style="background:${g.bg};color:${g.c}">${svg(g.ic)}</div><div class="t"><b>${esc(cleanMemo(r[0])||'(이름 없음)')}</b><small>${r[5]?`<em class="tm num">${esc(r[5])}</em> · `:''}${esc(r[1])}${sub&&sub!==r[1]?' · '+esc(sub):''}${r[3]?' · '+esc(r[3]):''}</small></div><div class="a num">${won(r[4])}</div></li>`;};
  const prow=p=>{const k=p[3]||'구독',g=G[k]||G['구독'];return `<li class="plan"><div class="ic" style="background:${g.bg};color:${g.c}">${svg(g.ic)}</div><div class="t"><b>${esc(p[0])}<span class="tagp">예정</span></b><small>${esc(k)}${p[2]?' · '+esc(p[2]):''}</small></div><div class="a num">${won(p[1])}</div></li>`;};
  let s='';
  if(tx.length)s+=`<ul>${tx.map(row).join('')}</ul>`;
  if(pl.length)s+=`<ul>${pl.slice().sort((a,b)=>((a[3]==='고정비')?0:1)-((b[3]==='고정비')?0:1)).map(prow).join('')}</ul>`;
  if(!tx.length&&!pl.length)s=`<div class="empty">${d<=T?'이날은 쓴 돈이 없어':'아직 나갈 돈 없음'}</div>`;
  if(d===V.payday)s+=`<div class="note">월급날</div>`;
  if(d===endD)s+=`<div class="note">${esc(V.endMd)}까지가 지금 쓸 수 있는 기간이야</div>`;
  document.getElementById('sbody').innerHTML=s;
  body.classList.add('open');
}
cal.addEventListener('click',e=>{const b=e.target.closest('button.c');if(b)open(b,+b.dataset.d);});
document.getElementById('dim').addEventListener('click',close);
document.getElementById('sx').addEventListener('click',close);
document.addEventListener('keydown',e=>{if(e.key==='Escape')close();});
}

/* 열쇠 주소: 저장소에 넣지 않는다. 주소 # 뒤나 이 기기 저장소에서만 읽는다 */
(function(){
var KEY='gagyebu_url';
function ok(u){return /^https:\/\/script\.google\.com\/macros\/s\/[\w-]+\/exec\?k=[\w-]+$/.test(u);}
function get(){try{return localStorage.getItem(KEY);}catch(e){return null;}}
function put(u){try{localStorage.setItem(KEY,u);}catch(e){}}
var st=document.getElementById('state');
function show(msg,retry){st.innerHTML=msg+(retry?'<br><button type="button" id="retry">다시 불러오기</button>':'');st.classList.add('on');if(retry)document.getElementById('retry').onclick=function(){load();};}
/* 붙여 넣은 글 어디에 있든 열쇠 주소만 뽑아냄 (화면 주소째·여러 번 인코딩돼도 됨) */
function pick(v){v=String(v||'').trim();for(var i=0;i<4;i++){var m=v.match(/https:\/\/script\.google\.com\/macros\/s\/[\w-]+\/exec\?k=[\w-]+/);if(m)return m[0];try{var d=decodeURIComponent(v);if(d===v)break;v=d;}catch(e){break;}}return '';}
var fromHash=pick(location.hash);
if(ok(fromHash))put(fromHash);
var u=ok(fromHash)?fromHash:get();
var CK='gagyebu_cache';
function saveV(V){try{localStorage.setItem(CK,JSON.stringify({t:Date.now(),V:V}));}catch(e){}}
function cached(){try{return JSON.parse(localStorage.getItem(CK)||'null');}catch(e){return null;}}
function show2(V){st.classList.remove('on');st.innerHTML='';document.getElementById('app').innerHTML='';render(V);}
/* Claude가 시트를 고치면 저장소 ver.json의 v를 바꾼다. 앱은 켤 때 이 작은 파일만 보고, 바뀌었을 때만 숫자를 받아 옴 */
var VK='gagyebu_ver';
function getVer(){try{return localStorage.getItem(VK);}catch(e){return null;}}
function setVer(v){try{if(v)localStorage.setItem(VK,v);}catch(e){}}
function remoteVer(){return fetch('ver.json?t='+Date.now(),{cache:'no-store'}).then(function(r){return r.json();}).then(function(j){return String(j.v||'');}).catch(function(){return '';});}
function markVer(){remoteVer().then(setVer);}
function load(quiet){
  if(!quiet)show('불러오는 중',false);
  return fetch(u+'&mode=data',{cache:'no-store'}).then(function(r){return r.json();}).then(function(V){
    saveV(V);show2(V);return true;
  }).catch(function(){if(!quiet)show('숫자를 못 받았어',true);return false;});
}
function checkVer(){remoteVer().then(function(v){if(!v||v===getVer()||busy)return;
  load(true).then(function(okk){if(okk){setVer(v);toast('Claude가 고친 내용 반영했어');}});});}
function toast(msg){var t=document.getElementById('toast');if(!t){t=document.createElement('div');t.id='toast';t.className='toast';document.body.appendChild(t);}t.textContent=msg;t.classList.add('on');clearTimeout(toast.h);toast.h=setTimeout(function(){t.classList.remove('on');},3500);}
var busy=false;
function btnOf(){return document.querySelector('.today.sync');}
function setBtn(on){var b=btnOf();if(!b)return;b.classList.toggle('busy',on);var e=b.querySelector('em');if(e)e.textContent=on?'정리 중':'동기화';}
function doSync(){
  if(busy||!u)return;busy=true;setBtn(true);
  var res;
  fetch(u+'&mode=sync',{cache:'no-store'}).then(function(r){return r.json();}).then(function(j){res=j;return fetch(u+'&mode=data',{cache:'no-store'});})
  .then(function(r){return r.json();}).then(function(V){
    saveV(V);show2(V);busy=false;markVer();
    if(!res.ok){toast(res.msg||'정리하다 막혔어');return;}
    var m=res.added?res.added+'건 적었어':'새로 적을 문자 없음';
    if(res.unknown)m+=' · '+res.unknown+'건은 분류 모름';
    if(res.left)m+=' · '+res.left+'건은 아침에 정리';
    toast(m);
  }).catch(function(){busy=false;setBtn(false);toast('연결이 안 돼. 잠시 뒤 다시 눌러 줘');});
}
window.gSync=function(){doSync();};
/* 켤 때는 저장해 둔 화면부터. 문자 정리(동기화)는 버튼으로만. Claude가 고친 게 있을 때만 조용히 숫자를 다시 받아 옴 */
if(u&&ok(u)){var c0=cached();
  if(c0&&c0.V){show2(c0.V);checkVer();}else{load().then(markVer);}
  document.addEventListener('visibilitychange',function(){if(!document.hidden)checkVer();});
}else{
  var ask=document.getElementById('ask');ask.hidden=false;
  document.getElementById('save').onclick=function(){
    var v=pick(document.getElementById('url').value);
    if(!ok(v)){document.getElementById('err').textContent='가계부 주소가 아니에요. /exec?k= 로 끝나는 주소를 넣어 주세요.';return;}
    put(v);location.hash=encodeURIComponent(v);location.reload();
  };
}
})();
