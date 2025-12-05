// Fun interactive orbs painter
const area = document.getElementById('play-area');
const clearBtn = document.getElementById('clear');
const modeBtn = document.getElementById('mode');
let mode = 'trail'; // 'trail' or 'burst'
modeBtn.addEventListener('click', ()=>{
  mode = (mode === 'trail') ? 'burst' : 'trail';
  modeBtn.textContent = 'Mode : ' + (mode === 'trail' ? 'Trail' : 'Burst');
});
clearBtn.addEventListener('click', ()=>{
  area.querySelectorAll('.orb').forEach(o=>o.remove());
});
function rand(min, max){ return Math.random()*(max-min)+min }
function makeOrb(x,y){
  const d = rand(10, 70);
  const el = document.createElement('div');
  el.className = 'orb';
  el.style.width = d + 'px';
  el.style.height = d + 'px';
  const hue = Math.floor(rand(0,360));
  el.style.background = `radial-gradient(circle at 30% 30%, hsla(${hue},90%,70%,0.9), hsla(${hue},80%,55%,0.6), transparent)`;
  el.style.left = (x - d/2) + 'px';
  el.style.top = (y - d/2) + 'px';
  el.style.opacity = 1;
  area.appendChild(el);
  if(mode === 'trail'){
    // slowly fade and float
    const vx = rand(-0.2,0.2);
    const vy = rand(-0.6,-0.2);
    let life = rand(1200,2200);
    const start = performance.now();
    function frame(t){
      const age = t - start;
      el.style.transform = `translate(${vx*age}px, ${vy*age}px) rotate(${age/20}deg)`;
      el.style.opacity = String(Math.max(0,1 - age/life));
      if(age < life) requestAnimationFrame(frame); else el.remove();
    }
    requestAnimationFrame(frame);
  } else {
    // burst: explode out
    const pieces = Math.floor(rand(6,16));
    for(let i=0;i<pieces;i++){
      const p = el.cloneNode();
      const angle = rand(0, Math.PI*2);
      const speed = rand(0.6, 3.2);
      const vx = Math.cos(angle)*speed;
      const vy = Math.sin(angle)*speed;
      area.appendChild(p);
      let life = rand(800,1600);
      const start = performance.now();
      function pf(t){
        const age = t - start;
        p.style.left = (x - parseFloat(p.style.width)/2 + vx*age) + 'px';
        p.style.top = (y - parseFloat(p.style.height)/2 + vy*age + 0.002*age*age) + 'px';
        p.style.opacity = String(Math.max(0,1 - age/life));
        p.style.transform = `rotate(${age/10}deg)`;
        if(age < life) requestAnimationFrame(pf); else p.remove();
      }
      requestAnimationFrame(pf);
    }
    el.remove();
  }
}
let last = 0;
area.addEventListener('mousemove', (e)=>{
  const now = performance.now();
  const rect = area.getBoundingClientRect();
  const x = e.clientX - rect.left;
  const y = e.clientY - rect.top;
  const rate = mode === 'trail' ? 30 : 80;
  if(now - last > rate){
    makeOrb(x,y);
    last = now;
  }
});
// keyboard shortcuts
window.addEventListener('keydown',(e)=>{
  if(e.key==='c') clearBtn.click();
  if(e.key==='m') modeBtn.click();
});
// touch support
area.addEventListener('touchmove',(ev)=>{
  ev.preventDefault();
  const t = ev.touches[0];
  const rect = area.getBoundingClientRect();
  makeOrb(t.clientX-rect.left, t.clientY-rect.top);
}, {passive:false});
