// 이미지 닮은꼴 게임 - 로그인 없이 휴대폰 브라우저로 참여하는 서버 (외부 패키지 불필요)
// 실행: node server.js  →  http://<서버주소>:3000
const http = require('http');
const TOTAL = 10;
// 이미지 목록: [이모지, 문장] 형식. 자유롭게 추가/수정하세요 (최소 4개 이상)
const POOL = [
  ["😇", "착해 보이는 사람"],
  ["😂", "같이 있으면 웃음이 끊이지 않을 것 같은 사람"],
  ["🤗", "처음 만나도 먼저 말 걸어줄 것 같은 사람"],
  ["🧠", "똑똑해 보이는 사람"],
  ["😎", "멋져 보이는 사람"],
  ["🍚", "밥 잘 사줄 것 같은 사람"],
  ["🙏", "기도를 오래 할 것 같은 사람"],
  ["🎤", "찬양 인도가 잘 어울리는 사람"],
  ["🏃", "운동 잘할 것 같은 사람"],
  ["😴", "어디서든 잘 잘 것 같은 사람"],
  ["🤔", "속이 깊어 보이는 사람"],
  ["🎮", "게임 잘할 것 같은 사람"],
  ["🍜", "라면 잘 끓일 것 같은 사람"],
  ["💼", "일 잘할 것 같은 사람"],
  ["🌞", "아침형 인간 같은 사람"],
  ["🤝", "부탁하면 거절 못 할 것 같은 사람"],
  ["😮", "리액션이 큰 사람"],
  ["💬", "수다 떨면 끝이 없을 것 같은 사람"],
  ["🎁", "선물을 센스 있게 고를 것 같은 사람"],
  ["🕺", "춤 잘 출 것 같은 사람"],
  ["🧘", "차분해 보이는 사람"],
  ["✈️", "여행 계획을 잘 짤 것 같은 사람"],
  ["👑", "리더가 잘 어울리는 사람"],
  ["🍰", "디저트 좋아할 것 같은 사람"],
  ["📚", "책을 많이 읽을 것 같은 사람"],
  ["🎨", "감성이 풍부해 보이는 사람"],
  ["🚗", "운전 잘할 것 같은 사람"],
  ["😳", "부끄러움이 많아 보이는 사람"],
  ["🔥", "열정이 넘쳐 보이는 사람"],
  ["🧸", "따뜻해 보이는 사람"],
  ["🧹", "정리정돈 잘할 것 같은 사람"],
  ["📸", "사진 잘 찍을 것 같은 사람"],
  ["🥇", "승부욕이 강해 보이는 사람"],
  ["🌱", "성실해 보이는 사람"],
  ["☕", "커피 좋아할 것 같은 사람"],
  ["💤", "느긋해 보이는 사람"],
  ["😅", "길치일 것 같은 사람"],
  ["🎸", "악기 잘 다룰 것 같은 사람"],
].map(([e, n]) => ({ e, n }));

let S = { phase: 'none', round: 0, g: 1 }, players = {}, ans = {};
const conns = new Map(); // res -> id

const rnd = () => { const k = Object.keys(players); return k[Math.floor(Math.random() * k.length)]; };
function deal(round, asker) {
  const opts = [...POOL.keys()].sort(() => Math.random() - 0.5).slice(0, 4);
  return { phase: 'pick', round, asker, target: '', opts, secret: Math.floor(Math.random() * 4) };
}
function view(id) {
  const s = { ...S }, rev = S.phase === 'reveal' || S.phase === 'end';
  if (S.asker !== id && !rev) delete s.secret; // 정답은 출제자/공개 후에만 전송
  const ok = rev ? Object.entries(ans).filter(([, c]) => c === S.secret).map(([p]) => players[p] && players[p].name) : [];
  const online = [...conns.values()];
  return { s, me: id, players: Object.values(players), n: Object.keys(ans).length, mine: ans[id], ok, hostOnline: online.includes(S.host) };
}
function broadcast() { for (const [res, id] of conns) res.write('data: ' + JSON.stringify(view(id)) + '\n\n'); }

function act(id, a, v) {
  const p = players[id], h = S.host === id;
  if (a === 'join') {
    const n = String(v || '').trim().slice(0, 10);
    if (!n) return;
    players[id] = p ? { ...p, name: n } : { id, name: n, score: 0 };
  } else if (!p) return;
  else if (a === 'open' && S.phase === 'none') { S = { phase: 'lobby', host: id, round: 0, g: Date.now() }; ans = {}; }
  else if (a === 'claim' && !h && ![...conns.values()].includes(S.host)) S.host = id;
  else if (a === 'start' && h && S.phase === 'lobby' && Object.keys(players).length >= 3) { S = { ...S, ...deal(1, rnd()) }; ans = {}; }
  else if (a === 'skip' && h && S.phase === 'pick') S = { ...S, ...deal(S.round, rnd()) };
  else if (a === 'pick' && S.phase === 'pick' && S.asker === id && players[v] && v !== id) { S.target = v; S.phase = 'guess'; ans = {}; }
  else if (a === 'ans' && S.phase === 'guess' && id !== S.asker && v >= 0 && v < 4) ans[id] = +v;
  else if (a === 'reveal' && h && S.phase === 'guess') {
    for (const [pid, c] of Object.entries(ans)) if (c === S.secret && players[pid]) players[pid].score++;
    S.phase = 'reveal';
  }
  else if (a === 'next' && h && S.phase === 'reveal') {
    S = S.round >= TOTAL ? { ...S, phase: 'end' } : { ...S, ...deal(S.round + 1, S.target) }; ans = {};
  }
  else if (a === 'again' && h && S.phase === 'end') {
    for (const q of Object.values(players)) q.score = 0;
    S = { phase: 'lobby', host: id, round: 0, g: Date.now() }; ans = {};
  }
  broadcast();
}

const HTML = `<!doctype html><html lang="ko"><head><meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover"><title>이미지 닮은꼴 게임</title>
<style>
:root{--bg:#f6f4ef;--fg:#1f1d1a;--card:#fff;--mut:#6b665e;--ac:#3b6fd4;--acf:#fff;--bd:#e2ded5;padding-top:env(safe-area-inset-top,0px);padding-bottom:env(safe-area-inset-bottom,0px)}
@media (prefers-color-scheme:dark){:root{--bg:#181816;--fg:#f0ede6;--card:#242421;--mut:#a39e93;--ac:#6d96ea;--acf:#10131a;--bd:#38362f}}
*{box-sizing:border-box}body{margin:0;background:var(--bg);color:var(--fg);font:16px/1.5 -apple-system,"Apple SD Gothic Neo","Noto Sans KR",sans-serif}
#app{max-width:480px;margin:0 auto;padding:12px}.top{display:flex;justify-content:space-between;font-size:14px;color:var(--mut);padding:4px 4px 10px}
.c{background:var(--card);border:1px solid var(--bd);border-radius:16px;padding:16px;margin-bottom:12px;text-align:center}
.c h2{margin:4px 0}.c h3{margin:0 0 8px;text-align:left}.c p{margin:6px 0;color:var(--mut)}.big{font-size:84px;line-height:1.1}
.b{display:block;width:100%;padding:14px;margin-top:8px;border:0;border-radius:12px;background:var(--ac);color:var(--acf);font:600 16px inherit;font-family:inherit}.b:disabled{opacity:.4}
.g2{display:grid;grid-template-columns:1fr 1fr;gap:10px;margin:10px 0}
.o{padding:16px 6px;border:2px solid var(--bd);border-radius:14px;background:var(--card);color:var(--fg);font:600 16px inherit;font-family:inherit}.o span{display:block;font-size:44px}
.o.on{border-color:var(--ac);background:color-mix(in srgb,var(--ac) 15%,var(--card))}
.r{display:flex;justify-content:space-between;padding:6px 8px;border-radius:8px;text-align:left}.r.me{background:color-mix(in srgb,var(--ac) 15%,transparent);font-weight:600}
input{width:100%;padding:12px;font:inherit;border:1px solid var(--bd);border-radius:10px;background:var(--bg);color:var(--fg)}
.tag{font-size:12px;background:var(--ac);color:var(--acf);border-radius:6px;padding:1px 6px;margin-left:4px}
</style></head><body><div id="app"></div><script>
var POOL=__POOL__,TOTAL=__TOTAL__,V=null;
function ls(k,v){try{if(v===undefined)return localStorage.getItem(k);localStorage.setItem(k,v)}catch(e){return null}}
var id=ls('ig_id')||('p'+Math.random().toString(36).slice(2,10));ls('ig_id',id);
function esc(s){return String(s==null?'':s).replace(/[&<>"']/g,function(c){return{'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]})}
function act(a,v){fetch('/act',{method:'POST',body:JSON.stringify({id:id,a:a,v:v})})}
var es=new EventSource('/e?id='+id);es.onmessage=function(e){V=JSON.parse(e.data);render()};
var pl={};
function nm(i){return esc(pl[i]?pl[i].name:'?')}
function board(){return '<div class="c"><h3>점수</h3>'+V.players.slice().sort(function(a,b){return b.score-a.score}).map(function(p,i){return '<div class="r'+(p.id===id?' me':'')+'"><span>'+(i+1)+'. '+esc(p.name)+'</span><b>'+p.score+'</b></div>'}).join('')+'</div>'}
document.addEventListener('click',function(e){var b=e.target.closest('[data-a]');if(!b)return;var a=b.dataset.a;if(a==='join'){var n=document.getElementById('nm').value.trim();if(!n)return;ls('ig_n',n);act('join',n)}else act(a,b.dataset.v)});
function render(){
  var el=document.getElementById('app');if(document.activeElement&&document.activeElement.id==='nm')return;
  pl={};V.players.forEach(function(p){pl[p.id]=p});var me=pl[id],s=V.s,host=s.host===id,h='';
  if(!me){el.innerHTML='<div class="c"><h2>이미지 닮은꼴 게임</h2><p>게스트로 입장합니다. 사용할 이름을 입력하세요</p><input id="nm" maxlength="10" placeholder="이름" value="'+esc(ls('ig_n')||'')+'"><button class="b" data-a="join">입장하기</button></div>';return}
  if(s.phase==='none'){el.innerHTML='<div class="c"><h2>아직 방이 없어요</h2><p>한 명이 진행자가 되어 방을 열어 주세요</p></div><button class="b" data-a="open">내가 진행자로 방 열기</button>';return}
  h='<div class="top"><span>'+(s.round?'문제 '+s.round+'/'+TOTAL:'대기실')+(host?'<span class="tag">진행자</span>':'')+'</span><span>'+esc(me.name)+' · '+me.score+'점</span></div>';
  if(!host&&!V.hostOnline)h+='<button class="b" data-a="claim">진행자가 나갔어요 - 내가 진행자 되기</button>';
  if(s.phase==='lobby'){h+='<div class="c"><h2>참가자 '+V.players.length+'명</h2><p>'+V.players.map(function(p){return esc(p.name)}).join(', ')+'</p>'+(host?'<button class="b" data-a="start"'+(V.players.length<3?' disabled':'')+'>게임 시작 (3명 이상)</button>':'<p>진행자가 시작하길 기다리는 중…</p>')+'</div>'}
  else if(s.phase==='pick'){
    if(s.asker===id){var o=POOL[s.opts[s.secret]];h+='<div class="c"><p>나의 비밀 이미지 (말하지 마세요!)</p><div class="big">'+o.e+'</div><h2>'+o.n+'</h2><p>이 이미지와 닮은 사람을 고르세요</p>'+V.players.filter(function(p){return p.id!==id}).map(function(p){return '<button class="b" data-a="pick" data-v="'+p.id+'">'+esc(p.name)+'</button>'}).join('')+'</div>'}
    else h+='<div class="c"><h2>'+nm(s.asker)+'님이 고르는 중…</h2><p>비밀 이미지와 닮은 사람을 고르고 있어요</p></div>';
    if(host)h+='<button class="b" data-a="skip">출제자 건너뛰기</button>'}
  else if(s.phase==='guess'){var t=Math.max(V.players.length-1,0);
    h+='<div class="c"><p>'+nm(s.asker)+'님이 고른 사람</p><h2>'+nm(s.target)+'</h2></div>';
    if(s.asker===id)h+='<div class="c"><h2>맞추는 중…</h2><p>'+V.n+'/'+t+'명 응답</p></div>';
    else h+='<p style="text-align:center;color:var(--mut)">어떤 이미지일까요?</p><div class="g2">'+s.opts.map(function(oi,i){return '<button class="o'+(V.mine===i?' on':'')+'" data-a="ans" data-v="'+i+'"><span>'+POOL[oi].e+'</span>'+POOL[oi].n+'</button>'}).join('')+'</div>';
    if(host)h+='<button class="b" data-a="reveal">정답 공개 ('+V.n+'/'+t+')</button>'}
  else if(s.phase==='reveal'){var o2=POOL[s.opts[s.secret]];
    h+='<div class="c"><p>정답</p><div class="big">'+o2.e+'</div><h2>'+o2.n+'</h2><p>맞춘 사람: '+(V.ok.map(esc).join(', ')||'없음')+'</p><p>🎤 출제자 '+nm(s.asker)+'님과 맞춘 분이 '+nm(s.target)+'님을 고른 이유를 말해 주세요.<br>다음 출제자는 <b>'+nm(s.target)+'</b>님!</p></div>'+board();
    if(host)h+='<button class="b" data-a="next">'+(s.round>=TOTAL?'최종 결과 보기':'다음 문제')+'</button>'}
  else{h+='<div class="c"><h2>🏆 최종 결과</h2></div>'+board();if(host)h+='<button class="b" data-a="again">새 게임 (점수 초기화)</button>'}
  el.innerHTML=h}
</script></body></html>`.replace('__POOL__', JSON.stringify(POOL)).replace('__TOTAL__', TOTAL);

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
    req.on('close', () => { conns.delete(res); broadcast(); });
  } else if (req.method === 'POST' && u.pathname === '/act') {
    let b = ''; req.on('data', d => { b += d; if (b.length > 2000) req.destroy(); });
    req.on('end', () => {
      try { const { id, a, v } = JSON.parse(b); if (typeof id === 'string' && /^[\w-]{1,24}$/.test(id)) act(id, a, v); } catch (e) {}
      res.writeHead(204); res.end();
    });
  } else { res.writeHead(404); res.end(); }
}).listen(process.env.PORT || 3000, () => console.log('게임 서버 실행 중: 포트 ' + (process.env.PORT || 3000)));
setInterval(() => { for (const r of conns.keys()) r.write(': ping\n\n'); }, 20000);
