// 서귀포 꿈꾸는 교회 이미지 게임 - 로그인 없이 휴대폰 브라우저로 참여하는 서버 (외부 패키지 불필요)
// 실행: node server.js  →  http://<서버주소>:3000
const http = require('http');
const TITLE1 = '서귀포 꿈꾸는 교회', TITLE2 = '이미지 게임'; // 제목 두 줄
const TEAMS = ['천지팀', '창조팀'];
const TOTALS = [5, 10, 15, 20]; // 진행자가 고를 수 있는 문항 수
const REVEAL_MS = (+process.env.REVEAL_SEC || 10) * 1000; // 정답 공개 후 다음 문제로 자동 이동까지 시간(초)
const CREDIT_IMG = 'data:image/jpeg;base64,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'; // 화면 구석 크레딧 이미지
// 이미지 목록: [이모지, 문장] 형식. 자유롭게 추가/수정하세요 (최소 4개 이상)
const POOL = [
  ["🗣️", "단어 선택을 잘 못할 것 같은 사람"],
  ["⏰", "예배 시간에 지각할 것 같은 사람"],
  ["🍲", "칼국수 잘 끓일 것 같은 사람"],
  ["🚽", "똥 잘 쌀 것 같은 사람"],
  ["🤲", "뒤에서 가장 잘 챙길 것 같은 사람"],
  ["🧭", "여행 가서 길을 잃어버릴 것 같은 사람"],
  ["🛏️", "방 정리를 제일 안 할 것 같은 사람"],
  ["🏝️", "무인도에 떨어져도 잘 살아남을 것 같은 사람"],
  ["⛪", "목사님께 교회를 물려받을 것 같은 사람"],
  ["🎰", "로또에 당첨돼도 아무한테 얘기 안 할 것 같은 사람"],
  ["😭", "슬픈 영화를 보면 가장 먼저 울 것 같은 사람"],
  ["🎙️", "목사님보다 설교를 오래 할 수 있을 것 같은 사람"],
  ["👻", "귀신이랑도 대화를 시도할 것 같은 사람"],
  ["🍫", "수련회보다 수련회 간식에 진심일 것 같은 사람"],
  ["🕊️", "사기꾼도 설득해서 돌려보낼 것 같은 사람"],
  ["🤫", "비밀연애를 가장 잘할 것 같은 사람"],
  ["😪", "하루 종일 침대에 누워 있을 수 있을 것 같은 사람"],
  ["💘", "이성에게 가장 인기가 많을 것 같은 사람"],
  ["👀", "상대방 외모를 가장 많이 볼 것 같은 사람"],
  ["😏", "세상에서 자기가 가장 잘났다고 생각할 것 같은 사람"],
  ["📢", "비밀을 가장 먼저 다른 사람에게 이야기할 것 같은 사람"],
  ["🧊", "가장 T일 것 같은 사람"],
  ["💧", "가장 F일 것 같은 사람"],
  ["✝️", "예수님의 성품을 가장 닮은 사람"],
  ["🎭", "첫인상과 가장 반대일 것 같은 사람"],
  ["🚙", "새 차를 사고 일주일 만에 사고 낼 것 같은 사람"],
  ["😜", "약 올리는 데 진심을 다할 것 같은 사람"],
  ["🛒", "교회 끝나고 오일장에 갈 것 같은 사람"],
  ["🍩", "단 것을 제일 좋아할 것 같은 사람"],
  ["🎉", "시준이 팬클럽 회장일 것 같은 사람"],
  ["🤣", "독특한 웃음 포인트를 가진 것 같은 사람"],
  ["🗿", "100년 후에도 똑같을 것 같은 사람"],
  ["💡", "생각보다 똑똑한 것 같은 사람"],
  ["🦵", "허벅지 힘이 가장 셀 것 같은 사람"],
  ["💳", "과소비가 가장 심할 것 같은 사람"],
  ["💰", "숨겨둔 돈이 가장 많을 것 같은 사람"],
  ["🤐", "하루 종일 한마디도 안 하고 있을 수 있을 것 같은 사람"],
  ["🏛️", "정치인을 하면 가장 잘할 것 같은 사람"],
  ["🤗", "처음 만나도 먼저 말 걸어줄 것 같은 사람"],
  ["😂", "같이 있으면 웃음이 끊이지 않을 것 같은 사람"],
  ["🎁", "선물을 센스 있게 고를 것 같은 사람"],
  ["🎤", "찬양 인도가 잘 어울리는 사람"],
  ["👑", "리더가 잘 어울리는 사람"],
  ["🎨", "감성이 풍부해 보이는 사람"],
  ["🔥", "열정이 넘쳐 보이는 사람"],
  ["🌱", "성실해 보이는 사람"],
  ["💼", "일 잘할 것 같은 사람"],
  ["🤔", "속이 깊어 보이는 사람"],
  ["😇", "착해 보이는 사람"],
  ["🤝", "부탁하면 거절 못 할 것 같은 사람"],
].map(([e, n]) => ({ e, n }));

let S = { phase: 'none', round: 0, g: 1, total: 10 }, players = {}, ans = {};
const conns = new Map(); // res -> id

const rnd = () => { const k = Object.keys(players); return k[Math.floor(Math.random() * k.length)]; };
// 같은 게임에서는 이미 나온 정답 문장이 최대한 다시 나오지 않게 뽑음
function deal(round, asker, used) {
  const all = [...POOL.keys()];
  let fresh = all.filter(i => !used.includes(i));
  if (!fresh.length) { fresh = all; used = []; }
  const sec = fresh[Math.floor(Math.random() * fresh.length)];
  const others = all.filter(i => i !== sec).sort(() => Math.random() - 0.5).slice(0, 3);
  const opts = [sec, ...others].sort(() => Math.random() - 0.5);
  return { phase: 'pick', round, asker, target: '', allIn: false, opts, secret: opts.indexOf(sec), used: [...used, sec] };
}
let autoTimer = null, nextTimer = null;
const needed = () => { const on = new Set(conns.values()); return Object.keys(players).filter(p => p !== S.asker && on.has(p)); };
const allAnswered = () => { const r = needed(); return r.length > 0 && r.every(p => ans[p] !== undefined); };
function doReveal() {
  clearTimeout(autoTimer); autoTimer = null;
  for (const [pid, c] of Object.entries(ans)) if (c === S.secret && players[pid]) players[pid].score++;
  S.phase = 'reveal'; S.allIn = false; S.nextAt = Date.now() + REVEAL_MS;
  clearTimeout(nextTimer);
  nextTimer = setTimeout(() => { nextTimer = null; if (S.phase === 'reveal') { advance(); broadcast(); } }, REVEAL_MS);
}
// 다음 문제로 (진행자 버튼 또는 자동)
function advance() {
  clearTimeout(nextTimer); nextTimer = null;
  S = S.round >= S.total ? { ...S, phase: 'end', nextAt: 0 } : { ...S, ...deal(S.round + 1, S.target, S.used || []), nextAt: 0 };
  ans = {};
}
// 접속 중인 참가자(출제자 제외) 전원이 선택하면 1초 뒤 자동 공개
function maybeAuto() {
  if (S.phase !== 'guess') return;
  if (allAnswered()) {
    S.allIn = true;
    if (!autoTimer) autoTimer = setTimeout(() => {
      autoTimer = null;
      if (S.phase === 'guess' && allAnswered()) doReveal(); else S.allIn = false;
      broadcast();
    }, 1000);
  } else S.allIn = false;
}
function view(id) {
  const s = { ...S }, rev = S.phase === 'reveal' || S.phase === 'end';
  delete s.used;
  if (S.asker !== id && !rev) delete s.secret; // 정답은 출제자/공개 후에만 전송
  const ok = rev ? Object.entries(ans).filter(([, c]) => c === S.secret).map(([p]) => players[p] && players[p].name) : [];
  const online = [...conns.values()];
  return { s, me: id, players: Object.values(players), n: Object.keys(ans).length, need: needed().length, mine: ans[id], ok, hostOnline: online.includes(S.host), left: S.phase === 'reveal' && S.nextAt ? Math.max(0, Math.ceil((S.nextAt - Date.now()) / 1000)) : 0 };
}
function broadcast() { for (const [res, id] of conns) res.write('data: ' + JSON.stringify(view(id)) + '\n\n'); }

function act(id, a, v) {
  const p = players[id], h = S.host === id;
  if (a === 'join') {
    const n = String((v && v.name) || '').trim().slice(0, 10);
    const t = v && TEAMS.includes(v.team) ? v.team : null;
    if (!n || !t) return;
    players[id] = p ? { ...p, name: n, team: t } : { id, name: n, team: t, score: 0 };
  } else if (!p) return;
  else if (a === 'open' && S.phase === 'none') { S = { phase: 'lobby', host: id, round: 0, g: Date.now(), total: 10 }; ans = {}; }
  else if (a === 'claim' && !h && ![...conns.values()].includes(S.host)) S.host = id;
  else if (a === 'total' && h && S.phase === 'lobby' && TOTALS.includes(+v)) S.total = +v;
  else if (a === 'start' && h && S.phase === 'lobby' && Object.keys(players).length >= 3) { S = { ...S, ...deal(1, rnd(), []) }; ans = {}; }
  else if (a === 'skip' && h && S.phase === 'pick') S = { ...S, ...deal(S.round, rnd(), (S.used || []).slice(0, -1)) };
  else if (a === 'pick' && S.phase === 'pick' && S.asker === id && players[v] && v !== id) { S.target = v; S.phase = 'guess'; S.allIn = false; ans = {}; }
  else if (a === 'ans' && S.phase === 'guess' && id !== S.asker && v >= 0 && v < 4) { ans[id] = +v; maybeAuto(); }
  else if (a === 'reveal' && h && S.phase === 'guess') doReveal();
  else if (a === 'next' && h && S.phase === 'reveal') advance();
  else if (a === 'again' && h && S.phase === 'end') {
    for (const q of Object.values(players)) q.score = 0;
    S = { phase: 'lobby', host: id, round: 0, g: Date.now(), total: S.total }; ans = {};
  }
  broadcast();
}

const HTML = `<!doctype html><html lang="ko"><head><meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover"><title>서귀포 꿈꾸는 교회 이미지 게임</title>
<link rel="preconnect" href="https://fonts.googleapis.com"><link rel="preconnect" href="https://fonts.gstatic.com" crossorigin><link href="https://fonts.googleapis.com/css2?family=Jua&display=swap" rel="stylesheet">
<style>
:root{--bg:#f6f4ef;--bg2:#fff0d9;--fg:#1f1d1a;--card:#fff;--mut:#6b665e;--ac:#3b6fd4;--acf:#fff;--bd:#e2ded5;--t0:#2f6fd0;--t1:#d4682f;padding-top:env(safe-area-inset-top,0px);padding-bottom:env(safe-area-inset-bottom,0px)}
@media (prefers-color-scheme:dark){:root{--bg:#181816;--bg2:#2a2218;--fg:#f0ede6;--card:#242421;--mut:#a39e93;--ac:#6d96ea;--acf:#10131a;--bd:#38362f;--t0:#4f8ae6;--t1:#e8844c}}
*{box-sizing:border-box}body{margin:0;background:var(--bg);color:var(--fg);font:16px/1.5 -apple-system,"Apple SD Gothic Neo","Noto Sans KR",sans-serif}
#app{max-width:480px;margin:0 auto;padding:12px 12px 40px}.top{display:flex;justify-content:space-between;font-size:14px;color:var(--mut);padding:4px 4px 10px}
.c{background:var(--card);border:1px solid var(--bd);border-radius:16px;padding:16px;margin-bottom:12px;text-align:center}
.c h2{margin:4px 0}.c h3{margin:0 0 8px;text-align:left}.c p{margin:6px 0;color:var(--mut)}.big{font-size:84px;line-height:1.1}
.b{display:block;width:100%;padding:14px;margin-top:8px;border:0;border-radius:12px;background:var(--ac);color:var(--acf);font:600 16px inherit;font-family:inherit}.b:disabled{opacity:.4}
.g2{display:grid;grid-template-columns:1fr 1fr;gap:10px;margin:10px 0}.seg{display:grid;grid-template-columns:repeat(4,1fr);gap:8px}
.o{padding:16px 6px;border:2px solid var(--bd);border-radius:14px;background:var(--card);color:var(--fg);font:600 16px inherit;font-family:inherit}.o span{display:block;font-size:44px}
.sg,.tb{padding:12px 6px}
.o.on{border-color:var(--ac);background:color-mix(in srgb,var(--ac) 15%,var(--card))}
.tb.t0.on{border-color:var(--t0);background:color-mix(in srgb,var(--t0) 18%,var(--card))}.tb.t1.on{border-color:var(--t1);background:color-mix(in srgb,var(--t1) 18%,var(--card))}
.r{display:flex;justify-content:space-between;padding:6px 8px;border-radius:8px;text-align:left}.r.me{background:color-mix(in srgb,var(--ac) 15%,transparent);font-weight:600}
input{width:100%;padding:12px;font:inherit;border:1px solid var(--bd);border-radius:10px;background:var(--bg);color:var(--fg)}
.tag{font-size:12px;background:var(--ac);color:var(--acf);border-radius:6px;padding:1px 6px;margin-left:4px}
.ts{display:flex;align-items:center;gap:6px;margin-bottom:10px}.vs{color:var(--mut)}
.tm{flex:1;border-radius:12px;padding:6px 8px;text-align:center;color:#fff;display:flex;justify-content:space-between;align-items:center}.tm b{font-size:22px}
.cr{position:fixed;right:calc(8px + env(safe-area-inset-right,0px));bottom:calc(6px + env(safe-area-inset-bottom,0px));display:flex;align-items:center;gap:4px;font-size:10px;color:var(--mut);opacity:.5;pointer-events:none}.cr img{height:20px;width:auto;border-radius:4px}
.tm.t0{background:var(--t0)}.tm.t1{background:var(--t1)}.p0{color:var(--t0)}.p1{color:var(--t1)}.pt{font-size:12px;margin-right:4px}
body{background:linear-gradient(180deg,var(--bg2),var(--bg) 55%) fixed}
h1,h2,h3,.b,.o,.tag,.tm{font-family:'Jua','Apple SD Gothic Neo','Noto Sans KR',sans-serif;font-weight:400}
.c{box-shadow:0 4px 14px rgba(0,0,0,.08)}
.b{background:linear-gradient(135deg,var(--ac),var(--t0));box-shadow:0 3px 8px rgba(0,0,0,.15);font-size:17px}
.ttl{text-align:center;margin:8px 0 12px;line-height:1.2}
.ttl .l1{display:block;font-size:15px;letter-spacing:1px;color:var(--t1)}
.ttl .l2{display:block;font-size:24px;background:linear-gradient(90deg,var(--t0),var(--t1));-webkit-background-clip:text;background-clip:text;color:transparent}
.ttl .dc{display:block;font-size:14px;letter-spacing:6px;margin-bottom:4px}
.ttl.bg{margin:26px 0 22px}.ttl.bg .l1{font-size:22px}.ttl.bg .l2{font-size:44px}
</style></head><body><div id="app"></div><div class="cr"><span>Creative by Jerry</span><img src="__CREDIT__" alt=""></div><script>
var POOL=__POOL__,TEAMS=__TEAMS__,TOTALS=__TOTALS__,TITLE=__TITLE__,V=null;
function ls(k,v){try{if(v===undefined)return localStorage.getItem(k);localStorage.setItem(k,v)}catch(e){return null}}
var id=ls('ig_id')||('p'+Math.random().toString(36).slice(2,10));ls('ig_id',id);
var draft=ls('ig_n')||'',team=ls('ig_t')||'';
function esc(s){return String(s==null?'':s).replace(/[&<>"']/g,function(c){return{'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]})}
function act(a,v){fetch('/act',{method:'POST',body:JSON.stringify({id:id,a:a,v:v})})}
var es=new EventSource('/e?id='+id);var dl=0;es.onmessage=function(e){V=JSON.parse(e.data);dl=Date.now()+V.left*1000;render()};
function cdText(){var n=Math.max(0,Math.ceil((dl-Date.now())/1000));return '⏱ '+n+'초 뒤 '+(V.s.round>=V.s.total?'최종 결과로':'다음 문제로')+' 자동으로 넘어갑니다'}
setInterval(function(){var c=document.getElementById('cd');if(c&&V)c.textContent=cdText()},250);
var pl={};
function nm(i){return esc(pl[i]?pl[i].name:'?')}
function hd(big){return '<h1 class="ttl'+(big?' bg':'')+'">'+(big?'<span class="dc">✨ 🌿 ✨</span>':'')+'<span class="l1">'+TITLE[0]+'</span><span class="l2">'+TITLE[1]+'</span></h1>'}
function tt(){var t={};TEAMS.forEach(function(x){t[x]=0});V.players.forEach(function(p){if(t[p.team]!==undefined)t[p.team]+=p.score});return t}
function strip(){var t=tt();return '<div class="ts">'+TEAMS.map(function(x,i){return '<div class="tm t'+i+'"><span>'+x+'</span><b>'+t[x]+'</b></div>'}).join('<span class="vs">:</span>')+'</div>'}
function pt(p){return '<span class="pt p'+TEAMS.indexOf(p.team)+'">'+esc(p.team.slice(0,2))+'</span>'}
function board(){return '<div class="c"><h3>점수</h3>'+V.players.slice().sort(function(a,b){return b.score-a.score}).map(function(p,i){return '<div class="r'+(p.id===id?' me':'')+'"><span>'+(i+1)+'. '+pt(p)+esc(p.name)+'</span><b>'+p.score+'</b></div>'}).join('')+'</div>'}
document.addEventListener('input',function(e){if(e.target.id==='nm')draft=e.target.value});
document.addEventListener('click',function(e){
  var tb=e.target.closest('[data-team]');
  if(tb){team=tb.dataset.team;ls('ig_t',team);document.querySelectorAll('[data-team]').forEach(function(x){x.classList.toggle('on',x.dataset.team===team)});return}
  var b=e.target.closest('[data-a]');if(!b)return;var a=b.dataset.a;
  if(a==='join'){var n=draft.trim();if(!n||!team){alert('이름을 입력하고 팀을 선택하세요');return}ls('ig_n',n);act('join',{name:n,team:team})}
  else act(a,b.dataset.v)});
function render(){
  var el=document.getElementById('app');if(document.activeElement&&document.activeElement.id==='nm')return;
  pl={};V.players.forEach(function(p){pl[p.id]=p});var me=pl[id],s=V.s,host=s.host===id,h='';
  if(!me){el.innerHTML=hd(true)+'<div class="c"><p>게스트로 입장합니다. 이름을 입력하고 팀을 선택하세요</p><input id="nm" maxlength="10" placeholder="이름" value="'+esc(draft)+'"><div class="g2">'+TEAMS.map(function(x,i){return '<button class="o tb t'+i+(team===x?' on':'')+'" data-team="'+x+'">'+x+'</button>'}).join('')+'</div><button class="b" data-a="join">입장하기</button></div>';return}
  if(s.phase==='none'){el.innerHTML=hd(true)+'<div class="c"><h2>아직 방이 없어요</h2><p>한 명이 진행자가 되어 방을 열어 주세요</p></div><button class="b" data-a="open">내가 진행자로 방 열기</button>';return}
  h=hd(s.phase==='lobby')+'<div class="top"><span>'+(s.round?'문제 '+s.round+'/'+s.total:'대기실')+(host?'<span class="tag">진행자</span>':'')+'</span><span>'+pt(me)+esc(me.name)+' · '+me.score+'점</span></div>';
  if(s.phase!=='lobby')h+=strip();
  if(!host&&!V.hostOnline)h+='<button class="b" data-a="claim">진행자가 나갔어요 - 내가 진행자 되기</button>';
  if(s.phase==='lobby'){
    h+='<div class="c"><h2>참가자 '+V.players.length+'명</h2>'+TEAMS.map(function(t,i){var m=V.players.filter(function(p){return p.team===t});return '<p><b class="p'+i+'">'+t+' ('+m.length+')</b><br>'+(m.map(function(p){return esc(p.name)}).join(', ')||'-')+'</p>'}).join('')+'</div>';
    if(host)h+='<div class="c"><h3>문항 수</h3><div class="seg">'+TOTALS.map(function(n){return '<button class="o sg'+(s.total===n?' on':'')+'" data-a="total" data-v="'+n+'">'+n+'개</button>'}).join('')+'</div><button class="b" data-a="start"'+(V.players.length<3?' disabled':'')+'>게임 시작 (3명 이상)</button></div>';
    else h+='<div class="c"><p>문항 수: <b>'+s.total+'개</b></p><p>진행자가 시작하길 기다리는 중…</p></div>'}
  else if(s.phase==='pick'){
    if(s.asker===id){var o=POOL[s.opts[s.secret]];h+='<div class="c"><p>나의 비밀 이미지 (말하지 마세요!)</p><div class="big">'+o.e+'</div><h2>'+o.n+'</h2><p>이 이미지와 닮은 사람을 고르세요</p>'+V.players.filter(function(p){return p.id!==id}).map(function(p){return '<button class="b" data-a="pick" data-v="'+p.id+'">'+pt(p)+esc(p.name)+'</button>'}).join('')+'</div>'}
    else h+='<div class="c"><h2>'+nm(s.asker)+'님이 고르는 중…</h2><p>비밀 이미지와 닮은 사람을 고르고 있어요</p></div>';
    if(host)h+='<button class="b" data-a="skip">출제자 건너뛰기</button>'}
  else if(s.phase==='guess'){
    h+='<div class="c"><p>'+nm(s.asker)+'님이 고른 사람</p><h2>'+nm(s.target)+'</h2></div>';
    if(s.asker===id)h+='<div class="c"><h2>맞추는 중…</h2><p>'+V.n+'/'+V.need+'명 응답</p></div>';
    else h+='<p style="text-align:center;color:var(--mut)">어떤 이미지일까요?</p><div class="g2">'+s.opts.map(function(oi,i){return '<button class="o'+(V.mine===i?' on':'')+'" data-a="ans" data-v="'+i+'"><span>'+POOL[oi].e+'</span>'+POOL[oi].n+'</button>'}).join('')+'</div>';
    if(s.allIn)h+='<p style="text-align:center">✅ 전원 선택 완료! 곧 정답을 공개합니다…</p>';
    if(host)h+='<button class="b" data-a="reveal">지금 바로 정답 공개 ('+V.n+'/'+V.need+')</button>'}
  else if(s.phase==='reveal'){var o2=POOL[s.opts[s.secret]];
    h+='<div class="c"><p>정답</p><div class="big">'+o2.e+'</div><h2>'+o2.n+'</h2><p>맞춘 사람: '+(V.ok.map(esc).join(', ')||'없음')+'</p><p>다음 출제자는 <b>'+nm(s.target)+'</b>님!</p></div>'+board()+'<p id="cd" style="text-align:center;color:var(--mut)">'+cdText()+'</p>';
    if(host)h+='<button class="b" data-a="next">'+(s.round>=s.total?'최종 결과 보기':'다음 문제')+'</button>'}
  else{var t=tt(),w=t[TEAMS[0]]===t[TEAMS[1]]?'무승부!':(t[TEAMS[0]]>t[TEAMS[1]]?TEAMS[0]:TEAMS[1])+' 승리!';
    h+='<div class="c"><h2>🏆 최종 결과</h2><h2>'+w+'</h2></div>'+board();if(host)h+='<button class="b" data-a="again">새 게임 (점수 초기화)</button>'}
  el.innerHTML=h}
</script></body></html>`
  .replace('__POOL__', JSON.stringify(POOL)).replace('__TEAMS__', JSON.stringify(TEAMS))
  .replace('__TOTALS__', JSON.stringify(TOTALS)).replace('__TITLE__', JSON.stringify([TITLE1, TITLE2])).replace('__CREDIT__', CREDIT_IMG);

http.createServer((req, res) => {
  const u = new URL(req.url, 'http://x');
  if (req.method === 'GET' && u.pathname === '/') {
    res.writeHead(200, { 'Content-Type': 'text/html; charset=utf-8' }); res.end(HTML);
  } else if (req.method === 'GET' && u.pathname === '/e') {
    const id = (u.searchParams.get('id') || '').replace(/[^\w-]/g, '').slice(0, 24);
    res.writeHead(200, { 'Content-Type': 'text/event-stream', 'Cache-Control': 'no-cache', Connection: 'keep-alive' });
    conns.set(res, id);
    res.write('data: ' + JSON.stringify(view(id)) + '\n\n');
    broadcast();
    req.on('close', () => { conns.delete(res); maybeAuto(); broadcast(); });
  } else if (req.method === 'POST' && u.pathname === '/act') {
    let b = ''; req.on('data', d => { b += d; if (b.length > 2000) req.destroy(); });
    req.on('end', () => {
      try { const { id, a, v } = JSON.parse(b); if (typeof id === 'string' && /^[\w-]{1,24}$/.test(id)) act(id, a, v); } catch (e) {}
      res.writeHead(204); res.end();
    });
  } else { res.writeHead(404); res.end(); }
}).listen(process.env.PORT || 3000, () => console.log('게임 서버 실행 중: 포트 ' + (process.env.PORT || 3000)));
setInterval(() => { for (const r of conns.keys()) r.write(': ping\n\n'); }, 20000);
