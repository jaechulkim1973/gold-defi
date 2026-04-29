// ===== STATE =====
const W={connected:false,addr:'',au:0,aufi:0,usdt:0,matic:0,stakedAu:0,lpTokens:0,rewards:0,stakes:[],loans:[],txs:[]};
const F=n=>typeof n==='number'?n.toLocaleString('ko-KR'):n;
const auPrice=95200; const aufiPrice=1250; const maticPrice=820; const usdtKrw=1380;
const rates={AU:auPrice/usdtKrw,AUFI:aufiPrice/usdtKrw,USDT:1,MATIC:maticPrice/usdtKrw};

// ===== NAVIGATION =====
document.querySelectorAll('.gnb-item,.mob-item').forEach(i=>i.onclick=()=>go(i.dataset.p));
function go(p){
  document.querySelectorAll('.page').forEach(x=>x.classList.remove('active'));
  document.querySelectorAll('.gnb-item,.mob-item').forEach(x=>x.classList.remove('active'));
  const el=document.getElementById('p-'+p);if(el)el.classList.add('active');
  document.querySelectorAll(`[data-p="${p}"]`).forEach(x=>x.classList.add('active'));
  updateUI();
}

// ===== WALLET =====
function connectWallet(){
  if(W.connected)return;
  const btn=document.getElementById('btnWallet');
  btn.textContent='연결 중...';
  setTimeout(()=>{
    W.connected=true;
    W.addr='0x'+Array.from({length:8},()=>Math.floor(Math.random()*16).toString(16)).join('')+'...'+Array.from({length:4},()=>Math.floor(Math.random()*16).toString(16)).join('');
    W.au=250;W.aufi=5000;W.usdt=10000;W.matic=500;
    btn.textContent='🟢 '+W.addr;
    btn.classList.add('connected');
    toast('지갑 연결 완료! 테스트 토큰이 지급되었습니다.');
    initProtocol();
    updateUI();
  },1500);
}

function initProtocol(){
  document.getElementById('tvl').textContent='$12,458,320';
  document.getElementById('totalUsers').textContent='3,847';
  document.getElementById('avgApy').textContent='24.5%';
  document.getElementById('txCount').textContent='128,493';
  document.getElementById('tvl30').textContent='45,200 AU';document.getElementById('usr30').textContent='892명';
  document.getElementById('tvl90').textContent='128,500 AU';document.getElementById('usr90').textContent='2,104명';
  document.getElementById('tvl180').textContent='67,800 AU';document.getElementById('usr180').textContent='851명';
  document.getElementById('lpTvl1').textContent='$4,250,000';
  document.getElementById('lpTvl2').textContent='$2,180,000';
  document.getElementById('lpTvl3').textContent='$1,320,000';
  document.getElementById('totalSupply').textContent='2,450,000 USDT';
  document.getElementById('utilRate').textContent='68%';
  renderRecentTx();
}

// ===== UPDATE UI =====
function updateUI(){
  if(!W.connected)return;
  document.getElementById('myAu').textContent=F(W.au)+' AU';
  document.getElementById('myAuVal').textContent='≈ ₩'+F(Math.round(W.au*auPrice));
  document.getElementById('myStaked').textContent=F(W.stakedAu)+' AU';
  document.getElementById('myLp').textContent=F(W.lpTokens)+' LP';
  document.getElementById('myLpVal').textContent='≈ ₩'+F(Math.round(W.lpTokens*auPrice*2));
  document.getElementById('myRewards').textContent=W.rewards.toFixed(2)+' AUFI';
  document.getElementById('swapBal1').textContent=W[document.getElementById('swapFrom').value.toLowerCase()]||0;
  document.getElementById('swapBal2').textContent=W[document.getElementById('swapTo').value.toLowerCase()]||0;
  document.getElementById('govTotal').textContent=F(W.aufi)+' AUFI';
  renderStakes();renderLoans();
}

// ===== TOAST =====
function toast(m,t='success'){const c=document.getElementById('toastC'),d=document.createElement('div');d.className='toast '+t;d.innerHTML=`<span>${t==='success'?'✅':t==='error'?'❌':'ℹ️'}</span>${m}`;c.appendChild(d);setTimeout(()=>d.remove(),4000);}

// ===== TX MODAL =====
function showTxModal(title,cb){
  document.getElementById('mTxTitle').textContent=title;
  document.getElementById('mTxBody').innerHTML='<div class="spinner"></div><p style="margin-top:1rem;color:var(--text2)">블록체인 컨펌 대기중...</p>';
  document.getElementById('mTx').classList.add('active');
  setTimeout(()=>{
    document.getElementById('mTxBody').innerHTML='<div style="font-size:3rem;margin-bottom:.5rem">✅</div><p style="color:var(--green);font-weight:700;font-size:1.1rem">트랜잭션 성공!</p><p style="color:var(--text2);font-size:.82rem;margin-top:.5rem">TX: 0x'+randHash(16)+'</p>';
    if(cb)cb();
    updateUI();
    setTimeout(()=>document.getElementById('mTx').classList.remove('active'),2000);
  },2000);
}
function closeTxModal(){document.getElementById('mTx').classList.remove('active')}
function randHash(n){return Array.from({length:n},()=>Math.floor(Math.random()*16).toString(16)).join('')}
function now(){const d=new Date();return `${d.getHours()}:${String(d.getMinutes()).padStart(2,'0')}:${String(d.getSeconds()).padStart(2,'0')}`}

// ===== STAKING =====
function doStake(days,apy){
  if(!W.connected)return toast('지갑을 먼저 연결하세요','error');
  const amt=parseFloat(document.getElementById('stake'+days+'amt').value);
  if(!amt||amt<=0)return toast('수량을 입력하세요','error');
  if(amt>W.au)return toast('AU 잔액 부족','error');
  if(days===180&&amt<50)return toast('최소 50 AU 필요','error');
  if(amt<10)return toast('최소 10 AU 필요','error');
  showTxModal('스테이킹 처리중',()=>{
    W.au-=amt;W.stakedAu+=amt;
    const unlock=new Date();unlock.setDate(unlock.getDate()+days);
    W.stakes.push({days,apy,amt,date:now(),unlock:unlock.toLocaleDateString('ko-KR'),reward:0,status:'active'});
    toast(`${amt} AU를 ${days}일 스테이킹 완료! APY ${apy}%`);
    addProtocolTx('스테이킹',amt+' AU');
  });
}

function renderStakes(){
  const tb=document.getElementById('myStakes');if(!tb)return;
  if(!W.stakes.length){tb.innerHTML='<tr><td colspan="7" style="text-align:center;color:var(--text3);padding:1.5rem">스테이킹 내역 없음</td></tr>';return;}
  // Accrue rewards
  W.rewards=0;
  tb.innerHTML=W.stakes.map((s,i)=>{
    const rw=(s.amt*s.apy/100/365*Math.min(s.days,7)).toFixed(2);
    s.reward=parseFloat(rw);W.rewards+=s.reward;
    return `<tr><td>${s.days}일</td><td>${s.amt} AU</td><td class="gold">${s.apy}%</td><td>${s.date}</td><td>${s.unlock}</td><td>${rw} AUFI</td><td><span class="sb ${s.status==='active'?'active':'done'}">${s.status==='active'?'스테이킹 중':'완료'}</span></td></tr>`;
  }).join('');
}

// ===== LIQUIDITY =====
function calcLp(pool){
  if(pool===1){const au=parseFloat(document.getElementById('lp1au').value)||0;document.getElementById('lp1usdt').value=(au*rates.AU).toFixed(2);}
  if(pool===2){const au=parseFloat(document.getElementById('lp2au').value)||0;document.getElementById('lp2matic').value=(au*rates.AU/rates.MATIC).toFixed(2);}
  if(pool===3){const aufi=parseFloat(document.getElementById('lp3aufi').value)||0;document.getElementById('lp3usdt').value=(aufi*rates.AUFI).toFixed(2);}
}

function addLiquidity(pool){
  if(!W.connected)return toast('지갑을 먼저 연결하세요','error');
  let amt;
  if(pool===1){amt=parseFloat(document.getElementById('lp1au').value);if(!amt||amt>W.au)return toast('AU 부족','error');W.au-=amt;W.usdt-=amt*rates.AU;}
  if(pool===2){amt=parseFloat(document.getElementById('lp2au').value);if(!amt||amt>W.au)return toast('AU 부족','error');W.au-=amt;W.matic-=amt*rates.AU/rates.MATIC;}
  if(pool===3){amt=parseFloat(document.getElementById('lp3aufi').value);if(!amt||amt>W.aufi)return toast('AUFI 부족','error');W.aufi-=amt;W.usdt-=amt*rates.AUFI;}
  showTxModal('유동성 공급 처리중',()=>{
    const lp=amt*2;W.lpTokens+=lp;
    toast(`유동성 공급 완료! ${lp.toFixed(2)} LP 토큰 수령`);
    addProtocolTx('유동성 공급',amt+' tokens');
  });
}

// ===== SWAP =====
function calcSwap(){
  const from=document.getElementById('swapFrom').value;
  const to=document.getElementById('swapTo').value;
  const amt=parseFloat(document.getElementById('swapIn').value)||0;
  if(from===to){document.getElementById('swapOut').value='';return;}
  const out=(amt*rates[from]/rates[to])*0.997;
  document.getElementById('swapOut').value=out.toFixed(4);
  document.getElementById('swapDetail').innerHTML=`<div style="display:flex;justify-content:space-between"><span>환율</span><span>1 ${from} = ${(rates[from]/rates[to]).toFixed(4)} ${to}</span></div><div style="display:flex;justify-content:space-between"><span>수수료 (0.3%)</span><span>${(amt*0.003).toFixed(4)} ${from}</span></div><div style="display:flex;justify-content:space-between"><span>슬리피지</span><span>0.5%</span></div>`;
}

function flipSwap(){
  const f=document.getElementById('swapFrom'),t=document.getElementById('swapTo');
  const fv=f.value,tv=t.value;f.value=tv;t.value=fv;
  document.getElementById('swapIn').value='';document.getElementById('swapOut').value='';
  updateUI();
}

function doSwap(){
  if(!W.connected)return toast('지갑을 먼저 연결하세요','error');
  const from=document.getElementById('swapFrom').value.toLowerCase();
  const to=document.getElementById('swapTo').value.toLowerCase();
  const inAmt=parseFloat(document.getElementById('swapIn').value);
  const outAmt=parseFloat(document.getElementById('swapOut').value);
  if(!inAmt||!outAmt)return toast('수량을 입력하세요','error');
  if(inAmt>W[from])return toast('잔액 부족','error');
  showTxModal('스왑 처리중',()=>{
    W[from]-=inAmt;W[to]+=outAmt;
    toast(`스왑 완료! ${inAmt} ${from.toUpperCase()} → ${outAmt.toFixed(4)} ${to.toUpperCase()}`);
    addProtocolTx('스왑',`${inAmt} ${from.toUpperCase()}`);
  });
}

// ===== LENDING =====
function calcBorrow(){
  const col=parseFloat(document.getElementById('collateralAmt').value)||0;
  const maxUsdt=(col*rates.AU*0.65).toFixed(2);
  document.getElementById('borrowMax').value=maxUsdt+' USDT';
}

function doSupply(){
  if(!W.connected)return toast('지갑을 먼저 연결하세요','error');
  const amt=parseFloat(document.getElementById('supplyAmt').value);
  if(!amt||amt>W.usdt)return toast('USDT 부족','error');
  showTxModal('예치 처리중',()=>{
    W.usdt-=amt;
    W.loans.push({type:'공급',amt:amt+' USDT',col:'-',health:'-',interest:(amt*0.125/365*30).toFixed(2)+' USDT/월'});
    toast(`${amt} USDT 예치 완료! APY 12.5%`);
    addProtocolTx('렌딩 예치',amt+' USDT');
  });
}

function doBorrow(){
  if(!W.connected)return toast('지갑을 먼저 연결하세요','error');
  const col=parseFloat(document.getElementById('collateralAmt').value);
  const amt=parseFloat(document.getElementById('borrowAmt').value);
  const max=col*rates.AU*0.65;
  if(!col||!amt)return toast('수량을 입력하세요','error');
  if(col>W.au)return toast('AU 부족','error');
  if(amt>max)return toast('최대 대출 가능액 초과','error');
  showTxModal('대출 처리중',()=>{
    W.au-=col;W.usdt+=amt;
    const health=((col*rates.AU)/(amt)*100).toFixed(0);
    W.loans.push({type:'대출',amt:amt+' USDT',col:col+' AU',health:health+'%',interest:(amt*0.082/365*30).toFixed(2)+' USDT/월'});
    toast(`${amt} USDT 대출 완료! 담보: ${col} AU`);
    addProtocolTx('담보대출',amt+' USDT');
  });
}

function renderLoans(){
  const tb=document.getElementById('myLoans');if(!tb)return;
  if(!W.loans.length){tb.innerHTML='<tr><td colspan="6" style="text-align:center;color:var(--text3);padding:1.5rem">대출 내역 없음</td></tr>';return;}
  tb.innerHTML=W.loans.map(l=>`<tr><td>${l.type}</td><td>${l.amt}</td><td>${l.col}</td><td>${l.health}</td><td>${l.interest}</td><td><button class="btn btn-sm btn-outline">상환</button></td></tr>`).join('');
}

// ===== FARMING =====
function farmDeposit(id){
  if(!W.connected)return toast('지갑을 먼저 연결하세요','error');
  if(W.lpTokens<=0)return toast('LP 토큰이 없습니다. 먼저 유동성을 공급하세요.','error');
  const dep=Math.min(W.lpTokens,10);
  showTxModal('팜 예치 처리중',()=>{
    W.lpTokens-=dep;
    document.getElementById('farm'+id+'dep').textContent=dep.toFixed(2)+' LP';
    document.getElementById('farm'+id+'rw').textContent=(dep*0.5).toFixed(2)+' AUFI';
    toast(`팜 #${id}에 ${dep.toFixed(2)} LP 예치 완료!`);
    addProtocolTx('팜 예치',dep+' LP');
  });
}

function farmHarvest(id){
  if(!W.connected)return toast('지갑을 먼저 연결하세요','error');
  const rwEl=document.getElementById('farm'+id+'rw');
  const rw=parseFloat(rwEl.textContent)||0;
  if(rw<=0)return toast('수확할 보상이 없습니다','error');
  W.aufi+=rw;rwEl.textContent='0 AUFI';
  toast(`${rw.toFixed(2)} AUFI 수확 완료!`);
  addProtocolTx('보상 수확',rw+' AUFI');
  updateUI();
}

function harvestAll(){
  if(!W.connected)return toast('지갑을 먼저 연결하세요','error');
  if(W.rewards<=0)return toast('수확할 보상이 없습니다','error');
  W.aufi+=W.rewards;
  toast(`${W.rewards.toFixed(2)} AUFI 전체 수확 완료!`);
  W.rewards=0;updateUI();
}

// ===== GOVERNANCE =====
function vote(id,type){
  if(!W.connected)return toast('지갑을 먼저 연결하세요','error');
  if(W.aufi<1)return toast('투표에 필요한 AUFI가 부족합니다','error');
  toast(`AIP-00${id}에 ${type==='for'?'찬성':'반대'} 투표 완료! (${W.aufi} AUFI 투표권 행사)`);
  addProtocolTx('거버넌스 투표','AIP-00'+id);
}

// ===== PROTOCOL TX FEED =====
const protocolTxs=[];
function addProtocolTx(type,amt){
  protocolTxs.unshift({time:now(),type,amt,addr:'0x'+randHash(6)+'...',tx:'0x'+randHash(8)});
  renderRecentTx();
}

function renderRecentTx(){
  const tb=document.getElementById('recentTx');if(!tb)return;
  // Add some fake initial txs
  if(!protocolTxs.length){
    const types=['스테이킹','스왑','유동성 공급','대출','팜 예치'];
    const amts=['50 AU','120 USDT','25 AU','500 USDT','15 LP'];
    for(let i=0;i<5;i++){
      protocolTxs.push({time:`${14+i}:${String(Math.floor(Math.random()*60)).padStart(2,'0')}:${String(Math.floor(Math.random()*60)).padStart(2,'0')}`,type:types[i],amt:amts[i],addr:'0x'+randHash(6)+'...',tx:'0x'+randHash(8)});
    }
  }
  tb.innerHTML=protocolTxs.slice(0,8).map(t=>`<tr><td style="font-family:'JetBrains Mono';font-size:.78rem">${t.time}</td><td><span class="sb active">${t.type}</span></td><td>${t.amt}</td><td style="font-family:'JetBrains Mono';font-size:.78rem;color:var(--text3)">${t.addr}</td><td style="font-family:'JetBrains Mono';font-size:.72rem;color:var(--blue)">${t.tx}</td></tr>`).join('');
}

// ===== PARTICLES =====
function createParticles(){
  const c=document.getElementById('particles');if(!c)return;
  for(let i=0;i<15;i++){
    const p=document.createElement('div');p.className='particle';
    p.style.left=Math.random()*100+'%';p.style.top=Math.random()*100+'%';
    p.style.animationDelay=Math.random()*5+'s';
    p.style.animationDuration=(5+Math.random()*8)+'s';
    p.style.width=p.style.height=(1+Math.random()*3)+'px';
    c.appendChild(p);
  }
}

// ===== INIT =====
createParticles();
renderRecentTx();
