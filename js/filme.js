/* Filme da página inicial: a rolagem troca a cena, o toque dispara o flash em direção ao look. */
{
const $=s=>document.querySelector(s), filme=$('#filme'), palco=$('.palco'), raio=$('.raio'), calmo=matchMedia('(prefers-reduced-motion:reduce)').matches;
const cenas=[...document.querySelectorAll('.cena')], legs=[...document.querySelectorAll('.leg')].map(e=>({e,a:+e.dataset.de,b:+e.dataset.ate}));
/* onde o look está em cada cena, na largura do quadro: [segundos, posição] */
const ONDE=[[[0,.49],[3.7,.5]],[[0,.24],[.5,.33],[1,.39],[1.5,.43],[2,.46],[3.4,.54]],[[0,.39],[.5,.44],[1,.46],[3.1,.5]],[[0,.72],[.5,.645],[1,.57],[1.5,.5],[2,.448],[2.5,.385],[3,.31],[3.33,.27]],[[0,.55],[.5,.51],[1,.495],[2,.483],[3.2,.465]],[[0,.5],[1,.49],[3.5,.48]]];
const onde=(c,t)=>{ const k=ONDE[c]; let i=0; while(i<k.length-2&&t>k[i+1][0]) i++; const [a,b]=[k[i],k[i+1]]; return a[1]+(b[1]-a[1])*Math.min(1,Math.max(0,(t-a[0])/(b[0]-a[0]))); };
const FIM=[.17,.305,.45,.605,.745,.895], cenaDe=p=>{ const i=FIM.findIndex(f=>p<f); return i<0?6:i; };
const ativas=(c=atual)=>c===6?[2,5]:[c]; /* no fim, os dois looks dividem a tela */
let P=0, atual=-1, vis=true, ultimo=-9e9, fotos=0;
const prog=()=>{ const h=filme.offsetHeight-innerHeight; return h>0?Math.min(1,Math.max(0,scrollY/h)):0; };
/* No celular entram recortes verticais, mais leves. O arquivo vem inteiro por fetch porque o Safari não toca vídeo de servidor sem resposta parcial. */
const deitada=matchMedia('(min-width:901px),(orientation:landscape)'), urls={}; let cel=!deitada.matches;
const nome=i=>cenas[i].dataset.n, poe=i=>cenas[i].poster=cel?`video/c/${nome(i)}.jpg`:`img/${nome(i)}.jpg`;
function carrega(i){ const v=cenas[i], u=(cel?'video/c/':'video/')+nome(i)+'.mp4'; if(!v||v.dataset.u===u) return; v.dataset.u=u;
  urls[u]??=fetch(u).then(r=>{ if(!r.ok) throw r.status; return r.blob(); }).then(b=>URL.createObjectURL(new Blob([b],{type:'video/mp4'}))).catch(()=>u);
  urls[u].then(l=>{ if(v.dataset.u!==u) return; v.src=l; v.load(); tocar(); }); }
/* Com pouca bateria o iPhone recusa vídeo automático: entra uma imagem animada por cima, até o primeiro toque. */
const reserva={};
function troca(i){ if(reserva[i]||!cel) return; const g=new Image(); g.className='cena'; g.dataset.n=nome(i); g.alt=''; g.setAttribute('aria-hidden','true'); g.src=`video/c/${nome(i)}.webp`; reserva[i]=g; g.classList.toggle('on',ativas().includes(i)); cenas[i].after(g); }
function volta(i){ reserva[i]?.remove(); delete reserva[i]; }
const deve=i=>ativas().includes(i)&&vis&&!calmo&&!document.hidden&&!$('#inicio').hidden;
const espera={};
const tocar=()=>cenas.forEach((v,i)=>{ if(!deve(i)){ v.pause(); return; } if(!v.src) return; clearTimeout(espera[i]); const t=v.currentTime;
  espera[i]=setTimeout(()=>{ if(!deve(i)) return; if(v.currentTime===t) troca(i); else volta(i); },1200);
  v.play().catch(e=>{ if(e.name!=='AbortError'&&deve(i)) troca(i); }); });
addEventListener('touchend',()=>{ if(Object.keys(reserva).length||cenas.some((v,i)=>deve(i)&&v.paused)) tocar(); },{passive:true});
function prepara(c){ if(!calmo) for(let i=0;i<=Math.min(5,c+1);i++) carrega(i); }
function rola(){ if($('#inicio').hidden) return; P=prog(); const v=filme.getBoundingClientRect().bottom>0, c=cenaDe(P); legs.forEach(l=>l.e.classList.toggle('on',P>=l.a&&P<=l.b));
  if(c!==atual){ const antes=atual; atual=c; palco.classList.toggle('dupla',c===6); cenas.forEach((e,i)=>{ const on=ativas(c).includes(i); e.classList.toggle('on',on); reserva[i]?.classList.toggle('on',on); }); prepara(c); if(antes>=0&&!calmo) ativas(c).forEach(i=>{ try{ cenas[i].currentTime=0; }catch{} }); if(antes>=0) flash(); vis=v; tocar(); }
  else if(v!==vis){ vis=v; tocar(); } }
const cabeca=()=>$('#topo').classList.toggle('solido',$('#inicio').hidden?scrollY>12:filme.getBoundingClientRect().bottom<70);
addEventListener('scroll',()=>{ rola(); cabeca(); },{passive:true}); addEventListener('resize',rola); document.addEventListener('visibilitychange',tocar); addEventListener('hashchange',()=>setTimeout(()=>{ rola(); tocar(); cabeca(); },60));

/* som do flash: um golpe grave e abafado, sem clique de metal */
let ac=null, som=false, saida; 
const ruido=()=>{ const b=ac.createBuffer(1,ac.sampleRate*.5,ac.sampleRate),d=b.getChannelData(0); for(let i=0;i<d.length;i++) d[i]=Math.random()*2-1; return b; }; let rb;
function sopro(t0,dur,fq,q,v,tipo='bandpass',pan=0){ const s=ac.createBufferSource(),f=ac.createBiquadFilter(),g=ac.createGain(),p=ac.createStereoPanner(); s.buffer=rb; f.type=tipo; f.frequency.value=fq; f.Q.value=q; p.pan.value=pan; g.gain.setValueAtTime(0,t0); g.gain.linearRampToValueAtTime(v,t0+.003); g.gain.exponentialRampToValueAtTime(.0001,t0+dur); s.connect(f).connect(g).connect(p).connect(saida); s.start(t0,Math.random()*.2,dur+.05); }
const clique=(v=.5,pan=0)=>{ if(!som) return; const t=ac.currentTime, o=ac.createOscillator(), g=ac.createGain(); sopro(t,.22,420,.6,v*.5,'lowpass',pan); o.frequency.setValueAtTime(110,t); o.frequency.exponentialRampToValueAtTime(38,t+.18); g.gain.setValueAtTime(0,t); g.gain.linearRampToValueAtTime(v*.8,t+.006); g.gain.exponentialRampToValueAtTime(.0001,t+.5); o.connect(g).connect(saida); o.start(t); o.stop(t+.55); };
/* trilha: entra no primeiro toque da pessoa. Na loja ela fica abafada, como a festa no cômodo ao lado. */
let faixa=null, porta=null, audioReserva=null, pedindo=false; const bt=$('#bt-som');
const guarda=v=>{ try{ localStorage.setItem('galvanno-som',v); }catch{} }, mudo=()=>{ try{ return localStorage.getItem('galvanno-som')==='nao'; }catch{ return false; } };
function ambiente(){ if(!porta) return; const casa=!$('#inicio').hidden, t=ac.currentTime; porta.f.frequency.setTargetAtTime(casa?18000:900,t,.35); porta.g.gain.setTargetAtTime(casa?.8:.5,t,.35); }
async function carregaFaixa(){ if(pedindo) return; pedindo=true;
  try{ const r=await fetch('som/corredor.mp3'); if(!r.ok) throw r.status; const buf=await ac.decodeAudioData(await r.arrayBuffer()); const f=ac.createBiquadFilter(), g=ac.createGain(); f.type='lowpass'; f.Q.value=.5; f.frequency.value=18000; g.gain.value=0; porta={f,g}; faixa=ac.createBufferSource(); faixa.buffer=buf; faixa.loop=true; faixa.loopStart=10.526316; faixa.loopEnd=136.842105; faixa.connect(f).connect(g).connect(ac.destination); faixa.start(0,4.21); ambiente(); }
  catch(e){ audioReserva=new Audio('som/corredor.mp3'); audioReserva.loop=true; audioReserva.volume=.7; if(som) audioReserva.play().catch(()=>{}); } }
function toca(){ const on=som&&!document.hidden; if(ac) on?ac.resume():ac.suspend(); if(audioReserva) on?audioReserva.play().catch(()=>{}):audioReserva.pause(); }
function ligaSom(v=!som){ if(v&&!ac){ try{ navigator.audioSession.type='playback'; }catch{} ac=new (window.AudioContext||window.webkitAudioContext)(); saida=ac.createGain(); saida.gain.value=.55; saida.connect(ac.destination); rb=ruido(); carregaFaixa(); }
  som=v; toca(); bt.setAttribute('aria-pressed',som); const n=som?'Desligar som':'Ligar som'; bt.setAttribute('aria-label',n); bt.querySelector('span').textContent=n; }
bt.addEventListener('click',()=>{ ligaSom(); guarda(som?'sim':'nao'); });
const primeiro=e=>{ if(e.type==='keydown'&&/^(Tab|Shift|Control|Alt|Meta|Escape)$/.test(e.key)) return; removeEventListener('click',primeiro,true); removeEventListener('keydown',primeiro,true); if(!som&&!mudo()&&!e.target.closest?.('#bt-som')) ligaSom(true); };
addEventListener('click',primeiro,true); addEventListener('keydown',primeiro,true);
document.addEventListener('visibilitychange',toca); addEventListener('hashchange',()=>setTimeout(ambiente,60));

/* flash: a luz sai de onde a pessoa tocou, corre até o look e estoura nele. No máximo dois por segundo. */
function alvo(){ const W=palco.clientWidth, H=palco.clientHeight; if(atual===6||cel) return [W/2,H*.45]; const e=cenas[atual], vw=e.videoWidth||1344, vh=e.videoHeight||768; const k=Math.max(W/vw,H/vh), x=onde(atual,e.currentTime||0), ox=parseFloat(e.style.getPropertyValue('--x')||50)/100; return [x*vw*k-(vw*k-W)*ox,H*.45]; }
function flash(x,y){ const t=performance.now(); if(calmo||t-ultimo<500) return false; ultimo=t; const [ax,ay]=alvo(), W=palco.clientWidth; if(x==null){ x=Math.random()<.5?-W*.05:W*1.05; y=palco.clientHeight*(.2+Math.random()*.4); }
  raio.animate([{transform:`translate(${x}px,${y}px) scale(.12)`,opacity:1},{transform:`translate(${ax}px,${ay}px) scale(.55)`,opacity:.85,offset:.28},{transform:`translate(${ax}px,${ay}px) scale(1)`,opacity:0}],{duration:620,easing:'cubic-bezier(.3,.1,.3,1)'});
  for(const e of palco.querySelectorAll('.cena.on')) e.animate([{filter:'none'},{filter:'none',offset:.16},{filter:'brightness(2.1) contrast(1.05)',offset:.26},{filter:'none'}],{duration:760}); clique(.7,(x/W-.5)*1.4); return true; }

/* folha de contato */
const tira=$('#tira'); tira.innerHTML=['look-1-3','look-2-1','look-2-3','look-1-2','look-2-2'].map(n=>`<figure class="v"><img src="img/${n}.jpg" alt="" loading="lazy"></figure>`).join('');
function revela(){ const q=ativas(), n=q[Math.floor(Math.random()*q.length)], e=reserva[n]||cenas[n], w=e.videoWidth||e.naturalWidth, h=e.videoHeight||e.naturalHeight; if(!w||e.readyState<2) return; const f=document.createElement('figure'), c=document.createElement('canvas'), g=c.getContext('2d'); c.width=480; c.height=640; const l=Math.min(w,h*.75), s=l/.75, x=cel?0:Math.min(w-l,Math.max(0,onde(n,e.currentTime)*w-l/2)), y=(h-s)*.3; g.filter='brightness(1.35) contrast(1.15)'; g.drawImage(e,x,y,l,s,0,0,480,640);
  f.className='nova'; c.setAttribute('role','img'); c.setAttribute('aria-label','Sua foto '+(++fotos)); f.append(c); tira.prepend(f); const v=[...tira.querySelectorAll('.v')].pop(); v?v.remove():tira.children.length>8&&tira.lastElementChild.remove(); }
const dispara=(x,y)=>{ if(calmo||flash(x,y)) revela(); };
$('#disparo').addEventListener('click',e=>{ e.stopPropagation(); const r=e.currentTarget.getBoundingClientRect(); dispara(r.left+r.width/2,r.top+r.height/2); });
let px=0,py=0; palco.addEventListener('pointerdown',e=>{px=e.clientX;py=e.clientY;}); palco.addEventListener('click',e=>{ if(e.target.closest('a,button')||Math.hypot(e.clientX-px,e.clientY-py)>12) return; dispara(e.clientX,e.clientY); });

/* em tela estreita o enquadramento acompanha o look */
function segue(){ requestAnimationFrame(segue); if(cel||!vis||$('#inicio').hidden) return; for(const i of ativas()){ const e=cenas[i], W=e.clientWidth, w=e.clientHeight*1.75; if(w<=W*1.05){ e.style.removeProperty('--x'); continue; } const x=onde(i,calmo?1.6:e.currentTime); e.style.setProperty('--x',(100*Math.min(1,Math.max(0,(x*w-W/2)/(w-W)))).toFixed(2)+'%'); } }
cenas.forEach((v,i)=>{ v.muted=true; poe(i); });
deitada.addEventListener('change',()=>{ cel=!deitada.matches; cenas.forEach((v,i)=>{ volta(i); v.style.removeProperty('--x'); poe(i); }); prepara(atual); rola(); });
rola(); requestAnimationFrame(segue);
}
