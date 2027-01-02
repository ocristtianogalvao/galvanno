/* Loja: rotas pelo #, sacola, busca e telas do pedido. Tudo demonstrativo, nada é enviado nem cobrado. */
{
const $=s=>document.querySelector(s), $$=s=>[...document.querySelectorAll(s)], vista=$('#vista'), inicio=$('#inicio');
const esc=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const le=(k,p)=>{try{return JSON.parse(localStorage.getItem(k))??p}catch{return p}}, grava=(k,v)=>{try{localStorage.setItem(k,JSON.stringify(v))}catch{}};
let sac=le('gv-sacola',[]).filter(i=>peca(i.id)), fav=le('gv-fav',[]), filtro='Tudo', campos={}, frete=0, passo='#inicio';
const total=()=>sac.reduce((s,i)=>s+peca(i.id).p*i.q,0), corac='<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 20S4 15 4 9.2A4.2 4.2 0 0 1 12 7a4.2 4.2 0 0 1 8 2.2C20 15 12 20 12 20z"/></svg>';
const cartao=p=>`<div class="cartao" style="display:block;padding:0"><a href="#peca-${p.id}"><figure><img src="img/${p.id}.jpg" alt="${p.n}" loading="lazy"></figure>${p.bf?'<b class="nova-t">Nova</b>':''}<div><h3>${p.n}</h3><span>${real(p.p)}</span></div></a><button class="fav" data-fav="${p.id}" aria-pressed="${fav.includes(p.id)}" aria-label="Guardar ${p.n}">${corac}</button></div>`;
const clarao=()=>{ if(!matchMedia('(prefers-reduced-motion:reduce)').matches) $('#clarao').animate([{opacity:.55},{opacity:0}],{duration:520,easing:'cubic-bezier(.1,.7,.2,1)'}); };
window.clarao=clarao;

/* sacola */
const linha=(i,k,ed)=>{const p=peca(i.id);return `<div class="item"><img src="img/${p.id}.jpg" alt=""><div><h3>${p.n}</h3><p>${p.g==='b'?p.k:'Tamanho '+esc(i.t)}</p>${ed?`<div class="qtd"><button data-q="${k},-1" aria-label="Tirar um">−</button><span>${i.q}</span><button data-q="${k},1" aria-label="Pôr mais um">+</button></div>`:`<p>${i.q} un.</p>`}</div><span>${real(p.p*i.q)}</span></div>`};
function pintaSacola(){ grava('gv-sacola',sac); $('#qt').textContent=sac.reduce((s,i)=>s+i.q,0);
  $('#gaveta').innerHTML=`<div class="cb"><h2>Sacola</h2><button data-fecha>Fechar</button></div><div class="itens">${sac.length?sac.map((i,k)=>linha(i,k,1)).join(''):'<p style="padding:20px 0">Ninguém comprou nada ainda.</p>'}</div><div class="pe"><div class="tot"><span>Total</span><span>${real(total())}</span></div><a class="bt cheio" href="${sac.length?'#entrega':'#colecao'}">${sac.length?'Fechar pedido':'Ver a coleção'}</a></div>`; }
function poe(id,t){ const j=sac.find(i=>i.id===id&&i.t===t); j?j.q++:sac.push({id,t,q:1}); pintaSacola(); }
let volta=null;
const abre=el=>{ volta=document.activeElement; $('#pano').hidden=false; el.hidden=false; (el.querySelector('input,button')||el).focus(); };
const fecha=()=>{ if($('#gaveta').hidden&&$('#busca').hidden) return; for(const s of ['#pano','#gaveta','#busca']) $(s).hidden=true; volta?.focus?.({preventScroll:true}); };
const menu=v=>{ $('#menu').hidden=!v; $('#bt-menu').textContent=v?'Fechar':'Menu'; $('#bt-menu').setAttribute('aria-expanded',v); };

/* telas */
const V={
 colecao(){ const cs=['Tudo','Bota-fora','Fim da noite','Jaquetas','Camisas','Camisetas','Blazers','Calças'], l=filtro==='Bota-fora'?BOTA:COLECAO.filter(p=>filtro==='Tudo'||p.t===filtro||filtro==='Fim da noite'&&p.nv);
  return `<div class="tit"><h1>A coleção</h1><div class="filtros" role="group" aria-label="Filtrar">${cs.map(c=>`<button data-filtro="${c}" aria-pressed="${c===filtro}">${c}</button>`).join('')}</div></div><div class="grade">${l.map(cartao).join('')}</div>`; },
 'bota-fora':()=>`<div class="bf-abre pag"><img src="img/bota-fora.jpg" alt="À noite, uma caçamba ocre com faixa vinho, um globo de espelhos e um lustre dentro, e uma jaqueta vazia pendurada na borda"><div><h1 class="est">Bota-fora</h1><p>É o descarte da obra. É também a festa de quem vai embora. Esta coleção recolhe os dois.</p></div></div>
  <div class="grade">${BOTA.map(cartao).join('')}</div>
  <div class="m-par bf-par"><div><h2>Tinta sobre tinta</h2><p>Ocre de caçamba, vinho de faixa, ferrugem, cal e hera. A superfície lasca, amassa e escorre, e mostra o que havia por baixo.</p></div><figure><img src="img/jaqueta-cacamba.jpg" alt="Detalhe da tinta craquelada da Jaqueta Caçamba" loading="lazy" style="transform:scale(3);transform-origin:84% 36%"></figure></div>
  <div class="m-par inv bf-par"><figure><img src="img/camiseta-retirada.jpg" alt="Detalhe do número 0600 na Camiseta Retirada" loading="lazy" style="transform:scale(2.1);transform-origin:50% 9%"></figure><div><h2>O número é a hora</h2><p>Toda caçamba leva um número pintado em estêncil. Aqui ele marca quando a noite terminou: 0412 na camisa, 0600 na jaqueta.</p><a class="bt" style="align-self:start" href="#colecao">Ver tudo</a></div></div>`,
 bolsas:()=>`<div class="tit"><h1>Bolsas em couro</h1><p>Da maior para a menor.</p></div><div class="grade">${BOLSAS.map(cartao).join('')}</div>`,
 peca(id){ const p=peca(id); if(!p) return V.colecao();
  return `<div class="prod"><div class="fotos"><figure><img src="img/${p.id}.jpg" alt="${p.n}"></figure>${p.z.map(([x,y,s])=>`<figure><img src="img/${p.id}.jpg" alt="Detalhe de ${p.n}" style="transform:scale(${s});transform-origin:${x}% ${y}%"></figure>`).join('')}${p.f?`<a class="mov" href="#inicio" data-cena="${p.f}"><img src="img/${p.f<.45?'look-1-3':'look-2-3'}.jpg" alt="${p.n} em movimento"><span class="bt">Ver em movimento</span></a>`:''}</div>
  <div class="info"><h1>${p.n}</h1><p class="preco">${real(p.p)}, ou 6 vezes de R$ ${(p.p/6).toLocaleString("pt-BR",{minimumFractionDigits:2,maximumFractionDigits:2})}</p><p>${p.d}</p>
  <div class="lt"><span>${p.g==='b'?p.k:'Tamanho'}</span>${p.g==='b'?'':'<a href="#medidas">Guia de medidas</a>'}</div>${p.g==='b'?'':`<div class="tams" role="group" aria-label="Tamanho">${TAM[p.g].map(t=>`<button data-tam="${t}" aria-pressed="false">${t}</button>`).join('')}</div>`}<p class="erro" role="status"></p>
  <button class="bt cheio" data-poe="${p.id}">Pôr na sacola</button>
  <details open><summary>Material</summary><p>${p.m}. Cor: ${p.c.toLowerCase()}. Etiqueta externa ${p.m.includes('Couro')?'em couro':'de cetim'}, com um rebite de zinco e um de cobre.</p></details><details><summary>Entrega e trocas</summary><p>Envio para todo o Brasil em 5 a 8 dias úteis. Troca grátis em até 30 dias.</p></details><details><summary>Cuidados</summary><p>${p.m.includes('Couro')?'Limpar com pano seco. Guardar no saco de algodão, longe do sol.':p.t==='Jaquetas'?'Limpar com pano úmido. Não lavar, não passar.':p.t==='Camisetas'||p.m.includes('Denim')?'Lavar do avesso, em água fria. Secar à sombra.':'Lavar a seco. Não torcer.'}</p></details></div></div>
  <section class="comp"><h2>Vai com</h2><div class="grade">${[...new Set([...p.x.map(peca),...PECAS.filter(q=>q.t===p.t&&q!==p&&!q.bf===!p.bf),...PECAS.filter(q=>q.t===p.t&&q!==p)])].slice(0,4).map(cartao).join('')}</div></section>`; },
 marca:()=>`<div class="m-abre"><img src="img/faisca.jpg" alt="Faísca entre uma esfera de zinco e uma de cobre"><h1>O corpo fecha o circuito</h1></div>
  <div class="m-par"><div><h2>Ninguém dentro</h2><p>A Galvanno faz roupa que se sustenta sozinha. Ombro, cintura e queda estão na peça, não em quem posa. Por isso não mostramos rosto nem corpo: o lugar é seu.</p></div><img src="img/terno.jpg" alt="Terno sentado, vazio" loading="lazy"></div>
  <div class="m-par inv"><img src="img/sapato.jpg" alt="Um salto abandonado no tapete vermelho molhado" loading="lazy"><div><h2>Fama sem corpo</h2><p>Dos anos 2000 ficou o que sobrou da festa: o flash, o tapete, o salto, a manchete. A roupa vai ao evento por conta própria.</p></div></div>
  <div class="m-par"><div><h2>Zinco e cobre</h2><p>Dois metais que só geram corrente quando algo encosta nos dois. Na etiqueta, eles esperam. O metal aqui trabalha: fecha, prende e atravessa.</p></div><img src="img/aviamentos.jpg" alt="Rebites, hastes e etiquetas da marca" loading="lazy"></div>
  <div class="m-par inv"><img src="img/embalagem.jpg" alt="Sacola, caixa e saco de algodão da Galvanno" loading="lazy"><div><h2>Leve o vazio para casa</h2><p>A sacola usa os mesmos dois rebites. A caixa vai sem nome por fora.</p><a class="bt" style="align-self:start" href="#colecao">Ver a coleção</a></div></div>`,
 passos:n=>`<ol class="passos">${['Entrega','Pagamento','Pedido'].map((t,i)=>`<li class="${i<=n?'on':''}">${t}</li>`).join('')}</ol>`,
 resumo:()=>`<div class="res"><h2>Seu pedido</h2>${sac.map((i,k)=>linha(i,k)).join('')}<div class="ln"><span>Frete</span><span>${frete?real(frete):'Grátis'}</span></div><div class="tot"><span>Total</span><span>${real(total()+frete)}</span></div></div>`,
 vazio:()=>`<div class="tit"><h1>Sacola vazia</h1></div><a class="bt" href="#colecao">Ver a coleção</a>`,
 entrega(){ if(!sac.length) return V.vazio(); const c=(id,r,k='',x='')=>`<label class="${k}" for="${id}">${r}<input id="${id}" value="${esc(campos[id]||'')}" autocomplete="off" ${x}></label>`;
  return `${V.passos(0)}<div class="caixa"><form class="cps" data-vai="#pagamento"><p class="demo">Demonstração: os campos podem ficar em branco e nada é enviado.</p>${c('f-nome','Nome')}${c('f-mail','E-mail','m','type="email"')}${c('f-tel','Telefone','m','inputmode="tel"')}${c('f-cep','CEP','t','inputmode="numeric" maxlength="9" placeholder="00000-000"')}${c('f-cid','Cidade','t')}${c('f-uf','Estado','t','maxlength="2"')}${c('f-rua','Endereço')}
  <fieldset class="op"><legend>Entrega</legend><label><input type="radio" name="fr" value="0" ${frete?'':'checked'}>Padrão, 5 a 8 dias úteis<span>Grátis</span></label><label><input type="radio" name="fr" value="39" ${frete?'checked':''}>Expressa, 2 dias úteis<span>R$ 39</span></label></fieldset><button class="bt cheio">Ir para o pagamento</button></form><div id="resumo">${V.resumo()}</div></div>`; },
 pagamento:()=>!sac.length?V.vazio():`${V.passos(1)}<div class="caixa"><form class="cps" data-vai="#pedido"><fieldset class="op"><legend>Forma de pagamento</legend><label><input type="radio" name="pg" value="Pix" checked>Pix<span>aprovação na hora</span></label><label><input type="radio" name="pg" value="Cartão">Cartão<span>até 6 vezes</span></label><label><input type="radio" name="pg" value="Boleto">Boleto<span>vence em 3 dias</span></label></fieldset><p class="demo">Demonstração: aqui entra a tela segura da empresa de pagamento. Nenhum dado de cartão é pedido.</p><button class="bt cheio">Concluir pedido</button></form><div>${V.resumo()}</div></div>`,
 pedido:()=>`${V.passos(2)}<div class="tit"><h1>Ninguém agradece</h1></div><p style="max-width:46ch;margin-bottom:28px">Pedido de demonstração GV-0001 concluído. Em uma loja no ar, a confirmação chegaria por e-mail com o código de rastreio.</p><a class="bt" href="#colecao">Voltar à coleção</a>`,
 conta:()=>`<div class="tit"><h1>Conta</h1></div><div class="caixa"><form class="cps" data-conta><label for="c-mail">E-mail<input id="c-mail" type="email" autocomplete="off" placeholder="voce@exemplo.com"></label><button class="bt cheio">Receber link de acesso</button><p class="demo" role="status">Demonstração: a entrada é por link no e-mail, sem senha.</p></form><div class="res"><h2>Pedidos</h2><p>Nenhum pedido ainda.</p></div></div>${fav.length?`<section class="comp"><h2>Guardados</h2><div class="grade">${fav.map(peca).filter(Boolean).map(cartao).join('')}</div></section>`:''}`,
 medidas:()=>`<div class="texto"><h1>Guia de medidas</h1><h2>Jaquetas, camisas, camisetas e blazers</h2><table><tr><th>Tamanho</th><th>Ombro</th><th>Peito</th><th>Altura</th></tr>${TAM.r.map((t,i)=>`<tr><td>${t}</td><td>${46+i*2} cm</td><td>${104+i*6} cm</td><td>${70+i*2} cm</td></tr>`).join('')}</table><h2>Calças</h2><table><tr><th>Tamanho</th><th>Cintura</th><th>Quadril</th><th>Altura</th></tr>${TAM.c.map((t,i)=>`<tr><td>${t}</td><td>${68+i*4} cm</td><td>${96+i*4} cm</td><td>${110+i} cm</td></tr>`).join('')}</table><p class="nota" style="margin-top:16px">Medidas fictícias, até a peça-piloto.</p></div>`,
 ajuda:()=>`<div class="texto"><h1>Entrega e trocas</h1><h2>Entrega</h2><p>Envio para todo o Brasil. Padrão grátis, em 5 a 8 dias úteis. Expressa por R$ 39, em 2 dias úteis.</p><h2>Trocas</h2><p>Troca ou devolução em até 30 dias, com a etiqueta e os dois rebites no lugar. O envio de volta é por nossa conta.</p><h2>Atendimento</h2><p>contato@exemplo.com, de segunda a sexta, das 10h às 18h.</p><p class="nota" style="margin-top:32px">Condições fictícias, para mostrar a estrutura da página.</p></div>`
};
function rota(){ const h=location.hash||'#inicio'; fecha(); menu(false); if(h==='#pedido'&&passo==='#pagamento'){ sac=[]; pintaSacola(); }
  const casa=h==='#inicio'||!/^#(colecao|bota-fora|bolsas|peca-|marca|entrega|pagamento|pedido|conta|medidas|ajuda)/.test(h); const nome=h.slice(1); inicio.hidden=!casa; vista.hidden=casa; 
  if(!casa){ vista.innerHTML=nome.startsWith('peca-')?V.peca(nome.slice(5)):V[nome]?V[nome]():V.colecao(); vista.className='tela'+(nome==='marca'||nome==='bota-fora'?' larga':''); }
  $$('header nav a').forEach(a=>a.getAttribute('href')===h?a.setAttribute('aria-current','page'):a.removeAttribute('aria-current'));
  if(passo!==h||!casa){ if(passo!==h) clarao(); scrollTo(0,0); } if(casa&&window.irCena!=null){ const c=window.irCena; window.irCena=null; requestAnimationFrame(()=>{const f=$('#filme'); scrollTo(0,c*(f.offsetHeight-innerHeight));}); }
  passo=h; }
addEventListener('hashchange',rota);

document.addEventListener('click',e=>{ const b=e.target.closest('button,a'); if(!b){ if(e.target.id==='pano') fecha(); return; } const d=b.dataset;
  if(b.id==='bt-sacola') abre($('#gaveta')); else if(b.id==='bt-busca'||d.acao==='busca'){ menu(false); achar(''); $('#q').value=''; abre($('#busca')); } else if(b.id==='bt-menu') menu($('#menu').hidden);
  else if(b.getAttribute('href')==='#colecao') filtro='novas' in d?'Fim da noite':'Tudo'; else if('fecha' in d) fecha(); else if(d.cena) window.irCena=+d.cena;
  else if(d.q){ const [k,n]=d.q.split(',').map(Number); sac[k].q+=n; if(sac[k].q<1) sac.splice(k,1); pintaSacola(); $('#gaveta [data-q]')?.focus(); }
  else if(d.fav){ const l=fav.includes(d.fav); fav=l?fav.filter(x=>x!==d.fav):[...fav,d.fav]; grava('gv-fav',fav); $$(`[data-fav="${d.fav}"]`).forEach(x=>x.setAttribute('aria-pressed',!l)); }
  else if(d.filtro){ filtro=d.filtro; vista.innerHTML=V.colecao(); $(`[data-filtro="${filtro}"]`).focus(); }
  else if(d.tam){ $$('[data-tam]').forEach(x=>x.setAttribute('aria-pressed',x===b)); $('.erro').textContent=''; }
  else if(d.poe){ const p=peca(d.poe), t=p.g==='b'?'Único':$('[data-tam][aria-pressed=true]')?.dataset.tam; if(!t){ $('.erro').textContent='Escolha um tamanho.'; return; } poe(p.id,t); clarao(); abre($('#gaveta')); }
  else if(d.look){ d.look.split(',').forEach(id=>poe(id,TAM[peca(id).g][2])); clarao(); abre($('#gaveta')); }
  else if(d.rola){ const t=b.closest('.faixa').querySelector('.trilho'); t.scrollBy({left:d.rola*t.clientWidth*.7,behavior:'smooth'}); }
  if(b.closest('#gaveta')&&b.hash===location.hash) fecha(); if(b.closest('#menu')&&b.hash===location.hash) menu(false);
});
addEventListener('keydown',e=>{ if(e.key==='Escape'){ fecha(); menu(false); } if(e.key==='Tab'){ const g=[$('#gaveta'),$('#busca')].find(x=>!x.hidden); if(g){ const f=[...g.querySelectorAll('a,button,input')]; if(!f.length) return; const [a,z]=[f[0],f.at(-1)]; if(e.shiftKey&&document.activeElement===a){e.preventDefault();z.focus();} else if(!e.shiftKey&&document.activeElement===z){e.preventDefault();a.focus();} } } });
const sem=s=>s.normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase();
function achar(q){ const l=PECAS.filter(p=>sem(p.n+p.t+p.m+p.c+p.d).includes(sem(q.trim()))); $('#res').innerHTML=l.length?`<div class="grade">${l.slice(0,q?40:4).map(cartao).join('')}</div>`:'<p>Ninguém encontrou. Tente camisa, couro ou preto.</p>'; }
$('#q').addEventListener('input',e=>achar(e.target.value));
document.addEventListener('input',e=>{ const t=e.target; if(t.id==='f-cep'){ const n=t.value.replace(/\D/g,'').slice(0,8); t.value=n.length>5?n.slice(0,5)+'-'+n.slice(5):n; } if(t.id?.startsWith('f-')) campos[t.id]=t.value; if(t.name==='fr'){ frete=+t.value; $('#resumo').innerHTML=V.resumo(); } });
document.addEventListener('submit',e=>{ e.preventDefault(); const f=e.target; if(f.dataset.vai) location.hash=f.dataset.vai; else { f.querySelector('[role=status]').textContent='Demonstração: em uma loja no ar, você receberia um e-mail agora.'; if(f.id==='lista') f.reset(); } });
document.addEventListener('pointermove',e=>{ const f=e.target.closest?.('.cartao figure'); if(f){ const r=f.getBoundingClientRect(); f.style.setProperty('--mx',(e.clientX-r.left)/r.width*100+'%'); f.style.setProperty('--my',(e.clientY-r.top)/r.height*100+'%'); } });

/* início */
$('#trilho').innerHTML=COLECAO.filter(p=>!p.nv&&!p.bf).map(cartao).join(''); $('#trilho-bf').innerHTML=BOTA.map(cartao).join(''); $('#trilho-n').innerHTML=NOVAS.map(cartao).join('');
document.querySelectorAll('.trilho').forEach(t=>t.addEventListener('keydown',e=>{ if(e.key==='ArrowRight'||e.key==='ArrowLeft'){ e.preventDefault(); t.scrollBy({left:(e.key==='ArrowRight'?1:-1)*320,behavior:'smooth'}); } }));
$('#lista-bolsas').innerHTML=BOLSAS.map((b,i)=>`<li><a href="#peca-${b.id}" class="${i?'':'on'}" data-b="${b.id}"><b>${b.n.replace('Bolsa ','')}</b><span>${b.k}</span></a></li>`).join('');
const ver=a=>{ if(a.classList.contains('on')) return; $$('#lista-bolsas a').forEach(x=>x.classList.toggle('on',x===a)); const p=peca(a.dataset.b), i=new Image; i.src=`img/${p.id}.jpg`; i.alt=p.n; i.className='t'; $('#vis').href=a.hash; $('#vis').replaceChildren(i); };
$$('#lista-bolsas a').forEach(a=>{ a.addEventListener('pointerenter',()=>ver(a)); a.addEventListener('focus',()=>ver(a)); });
const mov=!matchMedia('(prefers-reduced-motion:reduce)').matches;
if(mov) addEventListener('scroll',()=>{ for(const i of $$('[data-par]')){ const r=i.parentElement.getBoundingClientRect(); if(r.bottom>0&&r.top<innerHeight) i.style.transform=`translateY(${((r.top+r.height/2)/innerHeight-.5)*-i.dataset.par*100}px)`; } },{passive:true});
pintaSacola(); const hot=window.claude?.hot; hot?.snapshot?.(()=>({campos,frete}));
const comeca=d=>{ if(d?.campos){ campos=d.campos; frete=d.frete||0; } rota(); if((location.hash||'#inicio')==='#inicio'&&scrollY<40){ document.body.classList.add('abre'); setTimeout(()=>document.body.classList.remove('abre'),3400); } };
hot?.ready?hot.ready(comeca):comeca(hot?.data);
}
