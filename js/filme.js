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
/* No celular não há vídeo: cada cena é um pacote de quadros verticais desenhado em canvas, que nenhum modo do iPhone bloqueia. */
const cel=matchMedia('(max-width:900px) and (orientation:portrait),(hover:none) and (pointer:coarse)').matches, V='?v=4', urls={};
const nome=i=>cenas[i].dataset.n, deve=i=>ativas().includes(i)&&vis&&!document.hidden&&!$('#inicio').hidden;
if(cel) document.documentElement.classList.add('cel');
if(cel) cenas.forEach((v,i)=>{ const c=document.createElement('canvas'), n=v.dataset.n, g=new Image(); c.className='cena'; c.dataset.n=n; c.width=432; c.height=768; c.setAttribute('aria-hidden','true');
  g.onload=()=>{ if(!c.desenhou) c.getContext('2d').drawImage(g,0,0,432,768); }; g.src=`video/c/${n}.jpg`; v.replaceWith(c); cenas[i]=c; });

/* quadros: abre o pacote e mantém prontos só os próximos, para não encher a memória do aparelho */
const rolos=cenas.map(()=>({pos:0,n:0,partes:null,img:new Map()}));
function abre(i,vez=0){ const r=rolos[i]; if(r.pedido&&!vez) return; r.pedido=true;
  fetch(`video/c/${nome(i)}.bin${V}`).then(x=>{ if(!x.ok) throw x.status; return x.arrayBuffer(); }).then(b=>{ const d=new DataView(b), n=d.getUint32(0,true), l=[]; let o=4+4*n; for(let k=0;k<n;k++){ const t=d.getUint32(4+4*k,true); l.push(new Blob([new Uint8Array(b,o,t)],{type:'image/webp'})); o+=t; } r.partes=l; r.n=n; r.pos%=n; }).catch(()=>{ if(vez<5) setTimeout(()=>abre(i,vez+1),1500*(vez+1)); }); }
function pega(r,k){ let g=r.img.get(k); if(g) return g; g=new Image(); g.pronto=false; const u=URL.createObjectURL(r.partes[k]), fim=()=>URL.revokeObjectURL(u); g.onload=()=>{ fim(); const ok=()=>{ g.pronto=true; }; g.decode?g.decode().then(ok,ok):ok(); }; g.onerror=fim; g.src=u; r.img.set(k,g); return g; }
function pinta(i,sentido){ const r=rolos[i]; if(!r.partes) return; const k=Math.floor(r.pos)%r.n, perto=new Set(); for(let j=-2;j<=9;j++) perto.add(((k+j*sentido)%r.n+r.n)%r.n);
  for(const q of r.img.keys()) if(!perto.has(q)) r.img.delete(q); for(const q of perto) pega(r,q);
  const g=r.img.get(k); if(g.pronto&&r.feito!==k){ const c=cenas[i]; c.getContext('2d').drawImage(g,0,0); c.desenhou=true; r.feito=k; } }
/* parado, o look anda no próprio ritmo; a rolagem apressa o passo e, para cima, faz voltar */
let antesT=0, antesY=scrollY, embalo=0;
function anda(t){ requestAnimationFrame(anda); const dt=Math.min(.1,(t-antesT)/1000); antesT=t; const dy=scrollY-antesY; antesY=scrollY; embalo+=(Math.max(-60,Math.min(60,dy))-embalo)*.35; if(Math.abs(embalo)<.05) embalo=0;
  const passo=embalo*.11+(calmo||embalo<-.4?0:24*dt), sentido=passo<0?-1:1;
  cenas.forEach((e,i)=>{ const r=rolos[i]; if(!deve(i)){ if(r.img.size&&!ativas().includes(i)) r.img.clear(); return; } if(r.n) r.pos=((r.pos+passo)%r.n+r.n)%r.n; pinta(i,sentido); }); }

/* No computador, o vídeo vem inteiro por fetch porque o Safari não toca vídeo de servidor sem resposta parcial. */
function carrega(i){ const v=cenas[i], u=`video/${nome(i)}.mp4`; if(v.dataset.u) return; v.dataset.u=u; fetch(u).then(r=>{ if(!r.ok) throw r.status; return r.blob(); }).then(b=>URL.createObjectURL(new Blob([b],{type:'video/mp4'}))).catch(()=>u).then(l=>{ v.src=l; v.load(); tocar(); }); }
const tocar=()=>{ if(!cel) cenas.forEach((v,i)=>{ if(!deve(i)||calmo) v.pause(); else if(v.src) v.play().catch(()=>{}); }); };
addEventListener('pointerup',tocar);
function prepara(c){ for(let i=0;i<=Math.min(5,c+1);i++) cel?abre(i):!calmo&&carrega(i); }
function rola(){ if($('#inicio').hidden) return; P=prog(); const v=filme.getBoundingClientRect().bottom>0, c=cenaDe(P); legs.forEach(l=>l.e.classList.toggle('on',P>=l.a&&P<=l.b));
  if(c!==atual){ const antes=atual; atual=c; palco.classList.toggle('dupla',c===6); cenas.forEach((e,i)=>{ const on=ativas(c).includes(i); e.classList.toggle('on',on); }); prepara(c); if(antes>=0&&!calmo) ativas(c).forEach(i=>{ rolos[i].pos=0; if(!cel) try{ cenas[i].currentTime=0; }catch{} }); if(antes>=0) flash(); vis=v; tocar(); }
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
function revela(){ const q=ativas(), n=q[Math.floor(Math.random()*q.length)], e=cenas[n], w=e.videoWidth||(cel?432:0), h=e.videoHeight||768; if(!w||e.readyState<2) return; const f=document.createElement('figure'), c=document.createElement('canvas'), g=c.getContext('2d'); c.width=480; c.height=640; const l=Math.min(w,h*.75), s=l/.75, x=cel?0:Math.min(w-l,Math.max(0,onde(n,e.currentTime)*w-l/2)), y=(h-s)*.3; g.filter='brightness(1.35) contrast(1.15)'; g.drawImage(e,x,y,l,s,0,0,480,640);
  f.className='nova'; c.setAttribute('role','img'); c.setAttribute('aria-label','Sua foto '+(++fotos)); f.append(c); tira.prepend(f); const v=[...tira.querySelectorAll('.v')].pop(); v?v.remove():tira.children.length>8&&tira.lastElementChild.remove(); }
const dispara=(x,y)=>{ if(calmo||flash(x,y)) revela(); };
$('#disparo').addEventListener('click',e=>{ e.stopPropagation(); const r=e.currentTarget.getBoundingClientRect(); dispara(r.left+r.width/2,r.top+r.height/2); });
let px=0,py=0; palco.addEventListener('pointerdown',e=>{px=e.clientX;py=e.clientY;}); palco.addEventListener('click',e=>{ if(e.target.closest('a,button')||Math.hypot(e.clientX-px,e.clientY-py)>12) return; dispara(e.clientX,e.clientY); });

/* em tela estreita o enquadramento acompanha o look */
function segue(){ requestAnimationFrame(segue); if(cel||!vis||$('#inicio').hidden) return; for(const i of ativas()){ const e=cenas[i], W=e.clientWidth, w=e.clientHeight*1.75; if(w<=W*1.05){ e.style.removeProperty('--x'); continue; } const x=onde(i,calmo?1.6:e.currentTime); e.style.setProperty('--x',(100*Math.min(1,Math.max(0,(x*w-W/2)/(w-W)))).toFixed(2)+'%'); } }
if(!cel) cenas.forEach(v=>{ v.muted=true; v.poster=`img/${v.dataset.n}.jpg`; });
rola(); requestAnimationFrame(cel?anda:segue);
}
