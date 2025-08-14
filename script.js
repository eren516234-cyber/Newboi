// Fresh animated interactions & tiny mini-games
// Background particles
const canvas = document.getElementById('bgCanvas');
const ctx = canvas.getContext('2d');
function resize() {
  canvas.width = innerWidth;
  canvas.height = innerHeight;
}
resize();
addEventListener('resize', resize);

let particles = [];
for (let i=0;i<120;i++){
  particles.push({
    x: Math.random()*canvas.width,
    y: Math.random()*canvas.height,
    r: Math.random()*2.2+0.4,
    dx: (Math.random()-0.5)*0.6,
    dy: (Math.random()-0.5)*0.6,
    hue: Math.random()*360
  });
}
function draw() {
  ctx.clearRect(0,0,canvas.width,canvas.height);
  particles.forEach(p=>{
    p.x += p.dx; p.y += p.dy;
    if (p.x<0)p.x=canvas.width;
    if (p.x>canvas.width)p.x=0;
    if (p.y<0)p.y=canvas.height;
    if (p.y>canvas.height)p.y=0;
    ctx.beginPath();
    ctx.fillStyle = `hsl(${p.hue},80%,60%)`;
    ctx.globalAlpha = 0.6;
    ctx.arc(p.x,p.y,p.r,0,Math.PI*2);
    ctx.fill();
  });
  requestAnimationFrame(draw);
}
draw();

// GSAP hero entrance
gsap.from('.brand .logo', {scale:0, duration:0.8, ease:"back.out(1.7)"});
gsap.from('.brand h1', {x:-30, opacity:0, duration:0.8, delay:0.2});
gsap.from('nav a', {y:-10, opacity:0, stagger:0.07, delay:0.25});

// CTA interactions
document.getElementById('playAll').onclick = ()=> openGameModal('clicker');
document.getElementById('randomFun').onclick = ()=> {
  const games = ['clicker','dodge','memory','perfect-circle'];
  openGameModal(games[Math.floor(Math.random()*games.length)]);
}

// Game modal
const template = document.getElementById('gameModalTemplate');
function openGameModal(gameKey){
  const node = template.content.cloneNode(true);
  const modal = node.querySelector('.game-modal');
  const stage = node.querySelector('.game-stage');
  document.body.appendChild(modal);
  modal.querySelector('.close').onclick = ()=> modal.remove();
  // inject specific game
  if (gameKey === 'clicker') setupClicker(stage);
  if (gameKey === 'dodge') setupDodge(stage);
  if (gameKey === 'memory') setupMemory(stage);
  if (gameKey === 'perfect-circle') setupPerfectCircle(stage);
}

// wire card buttons
document.querySelectorAll('.openGame').forEach(btn=>{
  btn.addEventListener('click', e=>{
    const k = e.target.closest('.card').dataset.game;
    openGameModal(k);
  });
});

// --- Mini-game: Clicker ---
function setupClicker(stage){
  stage.innerHTML = `<div style="text-align:center">
    <h3>Click Rush</h3>
    <div id="clickArea" style="width:260px;height:260px;border-radius:18px;background:linear-gradient(90deg,#ffffff08,#ffffff03);display:flex;align-items:center;justify-content:center;flex-direction:column">
      <button id="bigClick" style="font-size:36px;padding:18px 26px;border-radius:12px;background:linear-gradient(90deg,#ff8b8b,#ffd06b);border:none;cursor:pointer">Tap</button>
      <div id="clickScore" style="margin-top:12px">0</div>
    </div>
  </div>`;
  let score = 0;
  const big = stage.querySelector('#bigClick');
  const scoreEl = stage.querySelector('#clickScore');
  big.onclick = ()=> { score++; scoreEl.textContent = score; if (score%10===0) popConfetti(40); }
}

// --- Mini-game: Dodge ---
function setupDodge(stage){
  stage.innerHTML = `<div style="text-align:center"><h3>Dodge Drop</h3><canvas id="dodgeCanvas" width="320" height="420" style="border-radius:12px;background:#000;"></canvas><div style="margin-top:8px">Use mouse to move the dot</div></div>`;
  const c = stage.querySelector('#dodgeCanvas'); const ctx = c.getContext('2d');
  let player = {x:160,y:360,r:10};
  let blocks=[]; let over=false; let score=0;
  c.addEventListener('mousemove', e=>{const rect=c.getBoundingClientRect(); player.x = e.clientX-rect.left;});
  function spawn(){ blocks.push({x: Math.random()*(c.width-16)+8, y:-10, vy: 2+Math.random()*2, r:10}); }
  function loop(){
    ctx.clearRect(0,0,c.width,c.height);
    // player
    ctx.fillStyle='#7bed9f'; ctx.beginPath(); ctx.arc(player.x,player.y,player.r,0,Math.PI*2); ctx.fill();
    // blocks
    blocks.forEach((b,i)=>{ b.y+=b.vy; ctx.fillStyle='#ff6b6b'; ctx.beginPath(); ctx.arc(b.x,b.y,b.r,0,Math.PI*2); ctx.fill();
      const dist = Math.hypot(b.x-player.x,b.y-player.y);
      if (dist<b.r+player.r){ over=true }
      if (b.y>c.height+20){ blocks.splice(i,1); score++; if (score%5===0) spawn(); }
    });
    ctx.fillStyle='white'; ctx.fillText('Score: '+score,8,14);
    if (!over) requestAnimationFrame(loop); else { ctx.fillStyle='white'; ctx.fillText('Game Over',110,200); popConfetti(60); }
  }
  spawn(); setInterval(spawn,900); loop();
}

// --- Mini-game: Memory (simple) ---
function setupMemory(stage){
  const icons = ['🍎','🍌','🍇','🍓','🍊','🍒','🍍','🥝'];
  let deck = [...icons,...icons].sort(()=>Math.random()-0.5);
  stage.innerHTML = `<div style="text-align:center"><h3>Memory Flip</h3><div id="board" style="display:grid;grid-template-columns:repeat(4,64px);gap:8px;justify-content:center"></div></div>`;
  const board = stage.querySelector('#board');
  let opened = []; let matched=0;
  deck.forEach((icon,i)=>{ const card=document.createElement('div'); card.style='width:64px;height:64px;border-radius:50%;display:flex;align-items:center;justify-content:center;background:#fff1;padding:6px;cursor:pointer;font-size:22px'; card.textContent=''; card.dataset.icon=icon;
    card.onclick = ()=>{
      if (card.textContent || opened.length===2) return;
      card.textContent = icon; opened.push(card);
      if (opened.length===2){
        if (opened[0].dataset.icon===opened[1].dataset.icon){ matched+=1; opened=[]; if (matched===icons.length) popConfetti(80) }
        else setTimeout(()=>{ opened.forEach(c=>c.textContent=''); opened=[]; },700);
      }
    };
    board.appendChild(card);
  });
}

// --- Mini-game: Perfect Circle (draw & score) ---
function setupPerfectCircle(stage){
  stage.innerHTML = `<div style="text-align:center"><h3>Perfect Circle</h3><canvas id="circleCan" width="360" height="360" style="border-radius:12px;background:linear-gradient(90deg,#ffffff05,#000);"></canvas><div id="circleResult"></div></div>`;
  const canvas = stage.querySelector('#circleCan'); const ctx = canvas.getContext('2d');
  let drawing=false, pts=[];
  canvas.onmousedown = ()=>{ drawing=true; pts=[]; ctx.clearRect(0,0,canvas.width,canvas.height); }
  canvas.onmouseup = ()=>{ drawing=false; scoreCircle(); }
  canvas.onmousemove = (e)=>{ if(!drawing) return; const r=canvas.getBoundingClientRect(); pts.push({x:e.clientX-r.left,y:e.clientY-r.top}); redraw(); }
  function redraw(){ ctx.clearRect(0,0,canvas.width,canvas.height); if (!pts.length) return; ctx.beginPath(); pts.forEach((p,i)=> i? ctx.lineTo(p.x,p.y): ctx.moveTo(p.x,p.y)); ctx.strokeStyle='#fff'; ctx.lineWidth=2; ctx.stroke(); }
  function scoreCircle(){ if (pts.length<6) return; const cx = pts.reduce((a,p)=>a+p.x,0)/pts.length; const cy = pts.reduce((a,p)=>a+p.y,0)/pts.length; const rs = pts.map(p=>Math.hypot(p.x-cx,p.y-cy)); const ravg = rs.reduce((a,b)=>a+b,0)/rs.length; const variance = rs.reduce((a,b)=>a+Math.abs(b-ravg),0)/rs.length; let score = Math.max(0,100 - (variance*8)); stage.querySelector('#circleResult').textContent = 'Circle score: '+score.toFixed(1)+'%'; if (score>85) popConfetti(40); }
}

// --- Confetti helper ---
function popConfetti(count=60){
  for (let i=0;i<count;i++){
    const el = document.createElement('div');
    el.className='confetti';
    document.body.appendChild(el);
    const size = Math.random()*10+6;
    el.style.width = size+'px'; el.style.height = size*0.6+'px';
    el.style.left = (50 + (Math.random()-0.5)*40)+'%';
    el.style.background = `hsl(${Math.random()*360},80%,60%)`;
    el.style.position='fixed'; el.style.top='20%'; el.style.opacity=1; el.style.zIndex=9999;
    const rot = Math.random()*360;
    el.style.transform = `rotate(${rot}deg)`;
    gsap.to(el, {y: innerHeight + 200, x: (Math.random()-0.5)*200, rotation: rot+600, opacity:0, duration: 2+Math.random(), ease:"power2.out", onComplete: ()=> el.remove()});
  }
}

// --- experiments ---
document.getElementById('confettiBtn').onclick = ()=> popConfetti(80);
document.getElementById('spinBtn').onclick = ()=> {
  const el = document.querySelector('.brand .logo');
  gsap.to(el, {rotation:360, duration:1, ease:"back.out(1.2)", onComplete: ()=> gsap.set(el,{rotation:0})});
}
document.getElementById('colorRange').oninput = (e)=> {
  const h = e.target.value;
  particles.forEach(p=> p.hue = (p.hue + 1 + h/360) % 360);
}

// --- Ad placeholder helpers (for later injection) ---
function injectAd(slotId, html) {
  // Example usage: injectAd('adTop', '<div>Ad script here</div>')
  const slot = document.getElementById(slotId);
  if (!slot) return;
  slot.innerHTML = html;
}

// optional: example to show how to add an ad later (use server side / privacy policy in production)
// injectAd('adTop','<div>Your AdSense code here (paste only in private file)</div>');