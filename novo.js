/* Citihaus+ · novo formato: menu lateral, Início, Contratos, Chamados, Indicadores, Usuários e entrada.
   Carrega por último e reaproveita as funções das outras camadas (gavetas, modais, regras, gravações). */
(function(){
if(TOKEN) return;

/* ---------- peças ---------- */
const PATH = {home:'M4 20V11a8 8 0 0 1 16 0v9H4z M12 13.5v.01', trend:'M4 17l5-6 4 3 7-9 M15 5h5v5', alvo:'M12 4a8 8 0 1 1 0 16a8 8 0 0 1 0-16z M12 8a4 4 0 1 1 0 8a4 4 0 0 1 0-8z',
  mega:'M4 10v4h3l8 4V6l-8 4z M18.5 9.5a4 4 0 0 1 0 5', doc:'M7 3h7l4 4v14H7z M14 3v4h4 M10 12h5 M10 16h5', chat:'M4 5h16v11H10l-5 4v-4H4z', wal:'M4 7h16v12H4z M4 7l11-3v3 M16 13v.01',
  chart:'M4 20h16 M7 16v-5 M12 16V6 M17 16v-8', users:'M9 5a3.5 3.5 0 1 1 0 7a3.5 3.5 0 0 1 0-7z M3 20a6 6 0 0 1 12 0 M16 5.5a3.5 3.5 0 0 1 0 6 M17.5 14.5a6 6 0 0 1 3.5 5.5',
  gear:'M4 7h10 M18 7h2 M4 17h2 M10 17h10 M16 5v4 M8 15v4', cal:'M4 6h16v14H4z M4 10h16 M8 3v4 M16 3v4', search:'M11 4a7 7 0 1 1 0 14a7 7 0 0 1 0-14z M16 16l4.5 4.5',
  plus:'M12 5v14 M5 12h14', left:'M15 5l-7 7 7 7', right:'M9 5l7 7-7 7', check:'M5 12.5l4.5 4.5L19 7.5', out:'M14 4h5v16h-5 M4 12h10 M10 8l4 4-4 4', mais:'M5 12v.01 M12 12v.01 M19 12v.01'};
const ic = (n,s=20) => `<svg class="ic" aria-hidden="true" width="${s}" height="${s}" viewBox="0 0 24 24"><path d="${PATH[n]}"/></svg>`;
const marca = claro => `<span class="marca"><img src="${claro?'logo-branca.png':'logo-laranja.png'}" alt="Citihaus"><svg viewBox="0 0 15 15" role="img" aria-label="mais"><path d="M7.5 1.5v12M1.5 7.5h12"/></svg></span>`;
const chip = (t,k) => `<span class="chip c-${k||'pu'}">${esc(t)}</span>`;
const porta = (n,g) => `<span class="porta${g?' g':''}">${esc(n)}</span>`;
const adm = () => S.me && S.me.papel==='admin';
const so = t => String(t||'').replace(/\D/g,'');
const cel = t => { let d=so(t); return d.length===13 && d.startsWith('55') ? d.slice(2) : d; };
const fmtCel = t => { const d=cel(t); return d.length===11?`(${d.slice(0,2)}) ${d.slice(2,7)}-${d.slice(7)}`:d.length===10?`(${d.slice(0,2)}) ${d.slice(2,6)}-${d.slice(6)}`:String(t||''); };
const norm = s => String(s||'').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'');
const real = v => 'R$ '+Math.round(Number(v)||0).toLocaleString('pt-BR');
const pri = n => String(n||'').trim().split(/\s+/)[0]||'';
const plur = (n,a,b) => n+' '+(n===1?a:b);
const MES = ['janeiro','fevereiro','março','abril','maio','junho','julho','agosto','setembro','outubro','novembro','dezembro'];
const hoje0 = () => { const d=new Date(); d.setHours(12,0,0,0); return d; };
const dia = s => s ? new Date(String(s).slice(0,10)+'T12:00:00') : null;
const falta = d => d ? Math.round((d-hoje0())/864e5) : null;
const dm = d => d ? d.toLocaleDateString('pt-BR',{day:'2-digit',month:'2-digit'}) : '';
const curto = s => { const d=new Date(s), f=Math.round((hoje0()-new Date(new Date(s).setHours(12,0,0,0)))/864e5); return f===0?'Hoje':f===1?'Ontem':d.toLocaleDateString('pt-BR',{day:'2-digit',month:'2-digit',...(d.getFullYear()!==new Date().getFullYear()?{year:'2-digit'}:{})}); };
const quandoE = s => s ? curto(s)+', '+new Date(s).toLocaleTimeString('pt-BR',{hour:'2-digit',minute:'2-digit'}) : '';

/* ---------- o que cada perfil vê ---------- */
const TELAS = [['indicadores','Indicadores','Números da locação e do atendimento'],['contratos','Contratos','Fichas, reajustes, imóveis e desocupação'],['chamados','Chamados','Pedidos de inquilinos e proprietários'],['clientes','Clientes','Cadastro e acesso de inquilinos e proprietários'],['financeiro','Contas e DRE','Contas, repasses, cobrança, extrato e resultado'],['metas','Metas','Metas do mês e números comerciais'],['marketing','Marketing','Leads, Instagram e anúncios']];
/* nascem fechadas e têm dois níveis: consulta ou altera. A trava também está no banco */
const FECHADAS={financeiro:'Alterar o financeiro',metas:'Definir as metas',marketing:'Alterar os números de marketing'};
const PERFIS = {adm:['Administrador','Acesso total, inclusive a esta tela',[1,1,1,1,2,2,2]], soc:['Sócio','Consulta todas as telas, sem alterar financeiro e metas',[1,1,1,1,1,1,1]], fin:['Administrativo','Contratos, chamados, clientes e financeiro',[0,1,1,1,2,0,0]],
  cor:['Corretor','Contratos, chamados e metas',[0,1,1,0,0,1,0]], mkt:['Marketing','Marketing e metas',[0,0,0,0,0,1,2]]};
const ve = (t,u) => { u=u||S.me; if(!u) return false; if(u.papel==='admin') return true; const a=u.acessos||{}; if(FECHADAS[t]) return a[t]==='ver'||a[t]==='edita'; return a[t]!==false && !(t==='clientes' && a.pessoas===false); };
const nivel = (t,u) => { u=u||S.me; return !ve(t,u)?0:FECHADAS[t]&&(u.papel==='admin'||u.acessos[t]==='edita')?2:1; };
const perfilDe = u => { if(u.papel==='admin') return 'adm'; const v=TELAS.map(t=>nivel(t[0],u)).join(''), p=(u.acessos||{}).perfil;
  if(p && PERFIS[p] && PERFIS[p][2].join('')===v) return p; if(p) return 'x'; return Object.keys(u.acessos||{}).length ? 'x' : 'cor'; };
const nomePerfil = u => (PERFIS[perfilDe(u)]||['Personalizado'])[0];

/* ---------- leitura dos contratos ---------- */
const sitDe = c => c.situacao||{};
const desoc = c => { const d=sitDe(c).desocupacao; return !!d && d.etapa<4; };
const encerrado = c => { const d=sitDe(c).desocupacao; return !!d && d.etapa>=4; };
const ativos = () => D.contratos.filter(c=>c.etapa===6 && !encerrado(c)).sort((a,b)=>b.numero-a.numero);
const andamento = () => D.contratos.filter(c=>c.etapa<6);
const parte = (c,p) => { const x=partesDe(c).find(k=>k.papel===p); return x ? P(x.pessoa_id) : null; };
const onde = c => { const i=imvDe(c); return i.endereco || i.titulo || 'Imóvel sem endereço'; };
const lados = c => { const i=parte(c,'inquilino'), p=parte(c,'proprietario'); return [i&&i.nome?'I '+pri(i.nome):'', p&&p.nome?'P '+pri(p.nome):''].filter(Boolean).join(' '); };
/* próximo reajuste: aniversário do início, a cada 12 meses. Some da lista quando a equipe registra; se a data passar sem registro, segue pendente por 45 dias */
const AVISO = 45, isoD = d => `${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,'0')}-${String(d.getDate()).padStart(2,'0')}`;
const reajFeitos = c => sitDe(c).reajustes||[];
const reajuste = c => { const e=dia(c.entrada); if(!e) return null; const r=new Date(e), feito=()=>reajFeitos(c).some(x=>Math.abs(dia(x.ref)-r)<180*864e5);
  r.setFullYear(e.getFullYear()+1); while(falta(r)<-AVISO || feito()) r.setFullYear(r.getFullYear()+1); return r; };
const reajPerto = c => { const r=c.etapa===6 && !desoc(c) && !encerrado(c) && reajuste(c); return !!r && falta(r)<=AVISO; };
const reajTxt = (r,ind) => (falta(r)<0 ? 'Reajuste de '+r.getDate()+' de '+MES[r.getMonth()]+' ainda sem registro' : 'Reajuste em '+r.getDate()+' de '+MES[r.getMonth()])+(ind?', '+ind:'');
const valor = v => Number.isInteger(Number(v)) ? real(v) : brl(v);
const fim = c => dia(sitDe(c).fim);
function statusC(c){
  if(desoc(c)) return ['Em desocupação','warn','fim'];
  if(sitDe(c).boleto==='aberto') return ['Boleto em aberto','bad','atraso'];
  const f=falta(fim(c)); if(f!=null && f<0) return ['Prazo encerrado','warn','fim']; if(f!=null && f<=90) return [f===0?'Vence hoje':'Vence em '+plur(f,'dia','dias'),'warn','fim'];
  const sg=falta(dia(sitDe(c).seguro_venc)); if(sg!=null && sg<0) return ['Seguro vencido','bad','atraso'];
  const r=reajuste(c); if(r && falta(r)<=AVISO) return [falta(r)<0?'Reajuste pendente':'Reajuste em '+MES[r.getMonth()],'warn','reajuste'];
  return sitDe(c).boleto==='em_dia' ? ['Em dia','ok',''] : ['Sem pendência','ok',''];
}
const chAb = () => D.chamados.filter(h=>h.status!=='resolvido' && !h.arquivado_em);
const atrasado = h => h.status!=='resolvido' && window.chPrazoDe && window.chUteisEntre(new Date(), window.chPrazoDe(h))<0;
const stCh = h => atrasado(h) ? [h.status==='aguardando'?'Aguardando, atrasado':'Atrasado','bad'] : ({aberto:['Novo','bad'],atendimento:['Em andamento','pu'],aguardando:['Aguardando','warn'],resolvido:['Resolvido','ok']})[h.status]||[h.status,'pu'];
const quemCh = h => h.interno ? 'Equipe'+(h.responsavel?', '+pri(h.responsavel):'') : (P(h.pessoa_id).nome||PAPEL[h.papel]||'Cliente');
/* o título guardado repete tipo e imóvel; na lista basta o assunto */
const titCh = h => { const p=String(h.titulo||'').split(' · '); return p.length>2 ? p.slice(2).join(' · ') : p[p.length-1]; };

/* ---------- tabela que vira lista no celular ---------- */
const tabela = (cab, linhas, vazio) => `<div class="tb"><table><thead><tr>${cab.map(c=>`<th${c[1]?` class="${c[1]}"`:''}>${c[0]}</th>`).join('')}</tr></thead><tbody>${linhas||`<tr><td colspan="${cab.length}" class="vz">${vazio}</td></tr>`}</tbody></table></div>`;
const item = (attr, esq, tit, sub, extra) => `<button class="li" ${attr}>${esq||''}<span class="li-t"><strong>${tit}</strong><span>${sub}</span>${extra||''}</span>${ic('right',18)}</button>`;
const cabeca = (t, sub, acao) => `<header class="cab"><div><h1>${t}</h1>${sub?`<p>${sub}</p>`:''}</div>${acao?`<div class="cab-a">${acao}</div>`:''}</header>`;
const abas = (l, atual, attr) => `<div class="abas" role="group">${l.map(([k,n])=>`<button data-${attr}="${k}" aria-pressed="${k===atual}">${n}</button>`).join('')}</div>`;
const num_ = (l) => `<section class="nums">${l.map(([t,v,s])=>`<div><span>${t}</span><b>${v}</b>${s?`<small>${s}</small>`:''}</div>`).join('')}</section>`;

/* ---------- Início ---------- */
function precisa(){
  const L=[], add=(c,tipo,cor,txt,d,ord,attr,rot)=>L.push({c,tipo,cor,txt,d,ord,attr,rot});
  if(ve('contratos')){
    ativos().forEach(c=>{ const s=sitDe(c), ab=`data-open="${c.id}"`;
      if(desoc(c)){ const p=dia(s.desocupacao.saida_prevista); add(c,'Desocupação','warn','Saída do inquilino em andamento',p,p?falta(p):30,ab,'Abrir'); return; }
      if(s.boleto==='aberto') add(c,'Cobrança','bad','Boleto em aberto'+(s.boleto_obs?': '+s.boleto_obs:''),null,-50,ab,'Abrir');
      const f=fim(c), nf=falta(f); if(nf!=null && nf<=90) add(c,'Renovação','warn',nf<0?'Prazo do contrato encerrado':'Contrato vence em '+plur(nf,'dia','dias'),f,nf,ab,'Abrir');
      const r=reajuste(c), nr=falta(r); if(nr!=null && nr<=AVISO && !(nf!=null && nf<=nr)) add(c,'Reajuste','warn',reajTxt(r,s.indice),r,nr,`data-rjreg="${c.id}"`,'Registrar');
      const g=dia(s.seguro_venc), ng=falta(g); if(ng!=null && ng<=30) add(c,'Seguro',ng<0?'bad':'warn',ng<0?'Seguro incêndio vencido':'Seguro incêndio vence em '+plur(ng,'dia','dias'),g,ng,ab,'Abrir'); });
    andamento().forEach(c=>{ const n=aConferir(c), ab=`data-open="${c.id}"`; if(n) add(c,'Documentos','pu',plur(n,'documento para conferir','documentos para conferir'),null,1,ab,'Conferir');
      else if(!gate(c).length) add(c,'Contrato','ok','Pronto para avançar para '+ETAPAS[c.etapa+1],null,2,ab,'Avançar'); });
  }
  if(ve('chamados')) chAb().filter(atrasado).forEach(h=>{ const c=D.contratos.find(x=>x.id===h.contrato_id); add(c,'Chamado','bad',titCh(h)+', prazo vencido',window.chPrazoDe(h),-20,`data-chteam="${h.id}"`,'Abrir'); });
  return L.sort((a,b)=>a.ord-b.ord);
}
function inicio(){
  const L=precisa(), at=ativos(), ch=chAb(), atr=at.filter(c=>sitDe(c).boleto==='aberto'), novos=at.filter(c=>{ const e=dia(c.entrada), h=new Date(); return e && e.getMonth()===h.getMonth() && e.getFullYear()===h.getFullYear(); }).length;
  const ag=(D.agenda||[]).filter(a=>a.responsavel===S.me.nome && !a.feito_em && falta(new Date(a.quando))<=0).sort((a,b)=>new Date(a.quando)-new Date(b.quando));
  const data=new Date().toLocaleDateString('pt-BR',{weekday:'long',day:'numeric',month:'long'}), vc=ve('contratos'), vh=ve('chamados');
  const n=[vc&&['Contratos ativos',at.length,novos?plur(novos,'novo no mês','novos no mês'):''], vc&&['Em andamento',andamento().length,'até a entrega das chaves'], vc&&['Boletos em aberto',atr.length,atr.length?real(atr.reduce((s,c)=>s+Number(c.aluguel||0),0)):'nenhum marcado'], vh&&['Chamados abertos',ch.length,plur(ch.filter(atrasado).length,'atrasado','atrasados')]].filter(Boolean);
  return `<section class="ola"><div><h1>Olá, ${esc(pri(S.me.nome))}</h1><p>${data[0].toUpperCase()+data.slice(1)}. ${L.length?plur(L.length,'assunto precisa','assuntos precisam')+' de você.':'Tudo em ordem por aqui.'}</p></div>
    <div class="cab-a">${vh?`<button class="btn" data-chnovo="1">${ic('plus',18)}Abrir chamado</button>`:''}${vc?`<button class="btn" data-nvct="1">${ic('plus',18)}Novo contrato</button>`:''}</div></section>
  ${n.length?num_(n):''}
  ${L.length?`<section class="bl pv"><div class="bl-h"><h2>Precisa de você</h2><span class="mu">${plur(L.length,'item','itens')}</span></div>
    ${tabela([['Contrato'],['Tipo'],['Descrição'],['Inquilino e imóvel'],['Prazo'],['']], L.map(x=>{ const i=x.c&&parte(x.c,'inquilino'); return `<tr><td><strong>${x.c?x.c.numero:'Equipe'}</strong></td><td>${chip(x.tipo,x.cor)}</td><td>${esc(x.txt)}</td><td>${x.c?esc([i&&i.nome,onde(x.c)].filter(Boolean).join(', ')):''}</td><td class="n">${dm(x.d)}</td><td class="r"><button class="lk" ${x.attr}>${x.rot}</button></td></tr>`; }).join(''))}
    <div class="lst">${L.map(x=>{ const i=x.c&&parte(x.c,'inquilino'); return item(x.attr, porta(x.c?x.c.numero:'+'), esc(x.txt), esc(i&&i.nome||'')); }).join('')}</div></section>`:''}
  <section class="bl"><div class="bl-h"><h2>Minha agenda</h2><button class="lk" data-ir="agenda">Ver a semana</button></div>
    ${ag.length?`<div class="lst fixo">${ag.slice(0,6).map(a=>item(`data-agedit="${a.id}"`,`<span class="hr">${falta(new Date(a.quando))<0?dm(new Date(a.quando)):new Date(a.quando).toLocaleTimeString('pt-BR',{hour:'2-digit',minute:'2-digit'})}</span>`,esc(a.titulo),esc(a.tipo)+(falta(new Date(a.quando))<0?', atrasado':''))).join('')}</div>`:'<p class="vz">Nada marcado para hoje.</p>'}</section>`;
}
const busca = () => `<label class="bus">${ic('search',18)}<input id="nv-q" value="${esc(S.nvq||'')}" placeholder="Número, inquilino, proprietário ou rua" aria-label="Buscar contrato"></label>`;
const acha = c => { const q=norm(S.nvq).trim(); if(!q) return true; const t=norm([c.numero,onde(c),imvDe(c).titulo,...partesDe(c).map(x=>P(x.pessoa_id).nome)].join(' ')); return q.split(/\s+/).every(w=>t.includes(w)); };

/* ---------- Contratos ---------- */
const subCt = () => { const d=D.contratos.filter(desoc).length, a=andamento().length; return abas([['ativos','Ativos'],['contratos','Em andamento'+(a?' '+a:'')],['desoc','Desocupação'+(d?' '+d:'')],['imoveis','Imóveis']], S.tab==='imoveis'?'imoveis':S.sec, 'irct'); };
function contratos(){
  const T=ativos();
  return cabeca('Contratos', plur(T.length,'ativo','ativos'), `<button class="btn pri" data-nvct="1">${ic('plus',18)}Novo contrato</button>`)+subCt()
    +`<div class="filt">${busca()}<div class="fs" role="group" aria-label="Filtrar">${[['','Todos'],['reajuste','Reajuste próximo'],['fim','Vencendo'],['atraso','Em atraso']].map(([k,n])=>`<button data-nvf="${k}" aria-pressed="${(S.nvf||'')===k}">${n}</button>`).join('')}</div></div><div id="nv-lista">${listaAtivos()}</div>`;
}
function listaAtivos(){
  const st=c=>c.etapa<6?[ETAPAS[c.etapa],'pu']:statusC(c);
  const T=S.nvq&&!S.nvf?[...ativos(),...andamento()]:ativos(), L=T.filter(c=>acha(c) && (!S.nvf || statusC(c)[2]===S.nvf)), vz='Nenhum contrato neste filtro.';
  const nm=(c,p)=>{ const x=parte(c,p); return esc(x&&x.nome||'A cadastrar'); };
  return `<section class="bl">${tabela([['Nº'],['Imóvel'],['Inquilino'],['Proprietário'],['Aluguel','n'],['Reajuste'],['Fim'],['Situação']], L.map(c=>{ const r=reajuste(c), f=fim(c); return `<tr class="cl" data-abre="${c.id}"><td><strong>${c.numero}</strong></td><td><button class="lk" data-open="${c.id}">${esc(onde(c))}</button></td><td>${nm(c,'inquilino')}</td><td>${nm(c,'proprietario')}</td><td class="n"><strong>${real(c.aluguel)}</strong></td><td class="nw">${r?r.toLocaleDateString('pt-BR',{month:'short'}).replace('.','')+'/'+String(r.getFullYear()).slice(2):'Sem início'}</td><td class="nw">${f?f.toLocaleDateString('pt-BR'):'Não informado'}</td><td>${chip(...st(c))}</td></tr>`; }).join(''),vz)}
    <div class="lst cartoes">${L.map(c=>item(`data-open="${c.id}"`,porta(c.numero),esc(onde(c)),esc(lados(c))+', '+real(c.aluguel),chip(...st(c)))).join('')||`<p class="vz">${vz}</p>`}</div></section><p class="mu">Mostrando ${L.length} de ${T.length}</p>`;
}

/* ---------- ficha do contrato: as mesmas seções da gaveta antiga, em página e com abas ---------- */
const CONTAS = [['agua','Água','SeMAE','Número do cadastro, sem o dígito','0800 770 6666 ou WhatsApp (17) 99638-8593'],['energia','Energia','CPFL','Código da instalação',''],['condominio','Condomínio','','Unidade ou bloco',''],['iptu','IPTU','Prefeitura','Cadastro do imóvel',''],['gas','Gás','','Código do cliente','']];
function contasImovel(c){
  const v=sitDe(c).contas||{};
  return `<form class="contas" id="f-contas" data-c="${c.id}">${CONTAS.map(([k,n,emp,cod,ond])=>{ const x=v[k]||{}, g=(f,p)=>x[f]!==undefined?x[f]:p;
    return `<section class="bl cx"><div class="bl-h"><h2>${n}</h2>${x.codigo?chip('Pronta para pedir','ok'):chip('Falta o código','warn')}</div><div class="cx-b">
      <label class="f">Empresa<input name="${k}.empresa" value="${esc(g('empresa',emp))}"></label><label class="f">${cod}<input name="${k}.codigo" value="${esc(g('codigo',''))}"></label>
      <label class="f">Onde pedir a segunda via<input name="${k}.onde" value="${esc(g('onde',ond))}" placeholder="Site, telefone ou WhatsApp"></label>
      <label class="f">Quem paga<select name="${k}.paga">${['Inquilino','Proprietário','Não se aplica'].map(o=>`<option ${g('paga','Inquilino')===o?'selected':''}>${o}</option>`).join('')}</select></label>
      ${x.codigo?`<button type="button" class="btn sm" data-copytxt="${esc(`${n}, ${onde(c)}\nEmpresa: ${x.empresa||''}\n${cod}: ${x.codigo}\nOnde pedir: ${x.onde||''}`)}">Copiar dados</button>`:''}</div></section>`; }).join('')}
    <div class="cx-s"><button class="btn pri" type="submit">Salvar contas</button><span class="mu">Não anote CPF nem senha aqui: o cliente pode ver os dados do contrato no portal.</span></div></form>`;
}
function ficha(c, gaveta){
  const r=reajuste(c), f=fim(c), i=parte(c,'inquilino'), p=parte(c,'proprietario'), aba=S.ftb||'resumo', s=sitDe(c), rj=reajFeitos(c), ul=rj[rj.length-1];
  const el=document.createElement('div'); el.className='ficha';
  el.innerHTML=`<button class="vol" data-close="1">${ic('left',18)}Contratos</button>
    <header class="cab"><div class="cab-n">${porta(c.numero,1)}<div><h1>${esc(onde(c))}</h1><p>${esc([i&&i.nome?'Inquilino '+i.nome:'Inquilino a cadastrar',p&&p.nome?'proprietário '+p.nome:'proprietário a cadastrar'].join(', '))}</p></div></div>
      <div class="cab-a">${c.etapa===6?chip(...statusC(c)):chip(ETAPAS[c.etapa],'pu')}<button class="btn" data-chnovo="1" data-chnovoct="${c.id}">${ic('chat',18)}Abrir chamado</button></div></header>
    <section class="dados">${[['Aluguel',valor(c.aluguel),ul&&ul.para!==ul.de?(falta(dia(ul.vale))>0?'a partir de ':'reajustado em ')+dataBR(ul.vale):'por mês'],['Início',c.entrada?dataBR(c.entrada):'Não informado',c.corretor?'Corretor '+pri(c.corretor):''],['Próximo reajuste',c.etapa===6&&r?r.toLocaleDateString('pt-BR'):'Após a entrada',s.indice?'Índice '+s.indice:'Índice não informado'],['Fim do contrato',f?f.toLocaleDateString('pt-BR'):'Não informado',f&&falta(f)>0?'faltam '+plur(falta(f),'dia','dias'):''],['Garantia',esc(c.garantia||'Não informada'),'']].map(([a,b,d])=>`<div><span>${a}</span><b>${b}</b>${d?`<small>${esc(d)}</small>`:''}</div>`).join('')}</section>
    ${reajPerto(c)?`<section class="bl rj"><p><strong>${reajTxt(r)}</strong><span>Quando o reajuste for feito, registre aqui para atualizar o aluguel e tirar o aviso.</span></p><button class="btn pri" data-rjreg="${c.id}">${ic('check',18)}Registrar reajuste</button></section>`:''}
    ${abas([['resumo','Resumo'],...(ve('financeiro')&&window.GES?[['cobranca','Cobrança e repasse']]:[]),['partes','Pessoas e documentos'],['contas','Contas do imóvel']],aba,'ftb')}<div class="f-c"></div>`;
  const alvo=el.querySelector('.f-c');
  if(aba==='cobranca'&&ve('financeiro')&&window.GES){ alvo.innerHTML=GES.cobranca(c); return el; }
  if(aba==='contas'){ alvo.innerHTML=contasImovel(c); return el; }
  const corpo=gaveta && gaveta.querySelector('.d-body'); if(!corpo) return el;
  const tit=x=>((x.querySelector('h3')||{}).textContent||'').trim();
  const zip=gaveta.querySelector('[data-zip]');
  if(aba==='partes'){ if(zip){ const d=document.createElement('div'); d.className='cab-a'; zip.className='btn'; d.append(zip); alvo.append(d); } [...corpo.children].filter(x=>/^Partes do contrato/.test(tit(x))).forEach(x=>alvo.append(x)); return el; }
  const E=document.createElement('div'), R=document.createElement('div'), F=document.createElement('div'); E.className=R.className='f-col'; F.className='f-fim';
  const ch=D.chamados.filter(h=>h.contrato_id===c.id && !h.arquivado_em).sort((a,b)=>new Date(b.created_at)-new Date(a.created_at));
  R.innerHTML=`<div class="sec"><h3>Chamados deste contrato</h3>${ch.length?`<div class="lst fixo">${ch.slice(0,6).map(h=>item(`data-chteam="${h.id}"`,'',esc(titCh(h)),esc(quemCh(h)+', '+curto(h.created_at)),chip(...stCh(h)))).join('')}</div>`:'<p class="mu">Nenhum chamado.</p>'}</div>`;
  if(rj.length) R.insertAdjacentHTML('beforeend',`<div class="sec"><h3>Reajustes registrados</h3><div class="rj-l">${rj.slice().reverse().map((x,k)=>`<div><p><strong>${dataBR(x.vale)}</strong><span>${x.para===x.de?'Valor mantido em '+brl(x.para):`${brl(x.de)} para ${brl(x.para)} (${pctBR(x.pct)}%${x.indice?', '+esc(x.indice):''})`}</span></p>${k===0&&Number(c.aluguel)===Number(x.para)?`<button class="lk" data-rjdes="${c.id}">${S.rjCf===c.id?'Confirmar: desfazer':'Desfazer'}</button>`:''}</div>`).join('')}</div></div>`);
  [...corpo.children].forEach(x=>{ const t=tit(x);
    if(/^Partes do contrato/.test(t) || (x.querySelector('[data-chnovoct]') && x.children.length===1)) return;
    if(x.classList.contains('gate') && /^Contrato ativo desde/.test(x.textContent.trim())) return;
    if(x.querySelector('[data-excluir],[data-back],[data-desocini]')) return F.append(x);
    if(!x.textContent.trim()) return;
    (/^Histórico|Follow-up/.test(t.replace(/^\P{L}+/u,'')) ? R : E).append(x); });
  const d=document.createElement('div'); d.className='f-2'; d.append(E,R); alvo.append(d,F); return el;
}

/* ---------- registrar o reajuste ---------- */
const pctBR = v => (Math.round(Number(v)*100)/100).toLocaleString('pt-BR',{maximumFractionDigits:2});
const vBR = v => Number(v).toLocaleString('pt-BR',{minimumFractionDigits:2,maximumFractionDigits:2});
const nBR = t => { t=String(t||'').replace(/[^\d.,-]/g,''); if(!t) return NaN; if(t.includes(',')) t=t.replace(/\./g,'').replace(',','.'); else if(/^-?\d{1,3}(\.\d{3})+$/.test(t)) t=t.replace(/\./g,''); return Number(t); };
const cent = v => Math.round(v*100)/100;
function modalReaj(m){ const c=D.contratos.find(x=>x.id===m.c), r=c&&dia(m.ref); if(!c) return '';
  return `<div class="ov center"><div class="modal" role="dialog" aria-label="Registrar reajuste"><form id="f-reaj"><div class="m-h"><h2>Registrar reajuste</h2><p class="mu">Contrato ${c.numero}, ${esc(onde(c))}. Aluguel atual: <strong>${brl(c.aluguel)}</strong></p></div>
    <div class="rj-f"><div class="g2"><label class="f">Índice<select id="rj-ind">${['','IGP-M','IPCA','IVAR','INPC','Acordo'].map(x=>`<option value="${x}" ${m.ind===x?'selected':''}>${x||'Não informado'}</option>`).join('')}</select></label><label class="f">Vale a partir de<input id="rj-dt" type="date" value="${esc(m.dt)}" required></label>
      <label class="f">Percentual (%)<input id="rj-pct" inputmode="decimal" value="${esc(m.pct)}" placeholder="4,50" autocomplete="off"></label><label class="f">Novo aluguel (R$)<input id="rj-novo" inputmode="decimal" value="${esc(m.novo)}" placeholder="${vBR(c.aluguel)}" autocomplete="off"></label></div>
      <p class="mu">Preencha o percentual ou o valor: o outro é calculado. O próximo aviso será para ${MES[r.getMonth()]} de ${r.getFullYear()+1}.</p>${m.er?`<div class="err" role="alert">${esc(m.er)}</div>`:''}</div>
    <div class="m-f"><button type="button" class="btn" data-mclose="1">Cancelar</button><button type="button" class="btn" data-rjmant="1">Manter o valor</button><button class="btn pri" type="submit">${m.cf?'Confirmar mesmo assim':'Salvar reajuste'}</button></div></form></div></div>`; }
async function gravaReaj(m,para,pct){ const c=D.contratos.find(x=>x.id===m.c), a=await q(sb.from('contratos').select('situacao,aluguel').eq('id',c.id).single()), st=a.situacao||{}, l=st.reajustes||[], de=Number(a.aluguel);
  if(de!==Number(c.aluguel) || l.length!==reajFeitos(c).length){ S.modal=null; throw new Error('Este contrato foi alterado por outra pessoa. Confira os dados e registre de novo.'); }
  await q(sb.from('contratos').update({aluguel:para, situacao:Object.assign({},st,{reajustes:[...l,{ref:m.ref,vale:m.dt,indice:m.ind,pct,de,para}]},m.ind&&m.ind!=='Acordo'?{indice:m.ind}:{})}).eq('id',c.id)); S.modal=null;
  await log(c.id,(para===de?'Reajuste anual: valor mantido em '+brl(de):`Reajuste registrado: ${brl(de)} para ${brl(para)} (${pctBR(pct)}%${m.ind?', '+m.ind:''})`)+`, a partir de ${dataBR(m.dt)}, por ${S.me.nome}`); }
async function desfazReaj(c){ const a=await q(sb.from('contratos').select('situacao,aluguel').eq('id',c.id).single()), l=((a.situacao||{}).reajustes||[]).slice(), x=l.pop();
  if(!x || Number(a.aluguel)!==Number(x.para)) throw new Error('O aluguel mudou depois deste registro. Confira os dados.');
  await q(sb.from('contratos').update({aluguel:x.de, situacao:Object.assign({},a.situacao,{reajustes:l})}).eq('id',c.id)); await log(c.id,`Registro de reajuste desfeito: aluguel volta para ${brl(x.de)}, por ${S.me.nome}`); }

/* ---------- Chamados ---------- */
function chamados(){
  const f=S.chFil||'todos', T=D.chamados.filter(h=>!h.arquivado_em), ab=chAb(), n=s=>T.filter(h=>h.status===s).length, arq=D.chamados.filter(h=>h.arquivado_em);
  const h0=new Date(), rm=D.chamados.filter(h=>h.status==='resolvido' && new Date(h.updated_at).getMonth()===h0.getMonth() && new Date(h.updated_at).getFullYear()===h0.getFullYear()).length;
  const ord={aberto:0,atendimento:1,aguardando:2,resolvido:3};
  const L=(f==='arquivados'?arq:T.filter(h=>f==='todos'||(f==='interno'&&h.interno)||(f==='cliente'&&!h.interno)||(f==='atrasado'&&atrasado(h)))).slice().sort((a,b)=>ord[a.status]-ord[b.status] || (atrasado(b)-atrasado(a)) || new Date(b.created_at)-new Date(a.created_at));
  const ct=h=>D.contratos.find(c=>c.id===h.contrato_id), pz=h=>h.status==='resolvido'||!window.chPrazoDe?'':dm(window.chPrazoDe(h)), nres=n('resolvido'), vz='Nenhum chamado neste filtro.';
  return cabeca('Chamados', plur(ab.length,'aberto','abertos'), `<button class="btn pri" data-chnovo="1">${ic('plus',18)}Novo chamado</button>`)
    +num_([['Novos',n('aberto')],['Em andamento',n('atendimento')],['Aguardando',n('aguardando'),plur(ab.filter(atrasado).length,'atrasado','atrasados')],['Resolvidos em '+MES[h0.getMonth()],rm]])
    +`<div class="filt"><div class="fs" role="group" aria-label="Filtrar">${[['todos','Todos'],['cliente','De clientes'],['interno','Da equipe'],['atrasado','Atrasados'],['arquivados','Arquivados']].map(([k,t])=>`<button data-chfil="${k}" aria-pressed="${f===k}">${t}</button>`).join('')}</div>${nres&&f!=='arquivados'?`<button class="lk" data-charqall="1">${S.chArqAll?'Confirmar: arquivar '+nres:'Arquivar resolvidos ('+nres+')'}</button>`:''}</div>
    <section class="bl">${tabela([['Chamado'],['Contrato'],['Descrição'],['Solicitante'],['Assunto'],['Abertura'],['Prazo'],['Situação']], L.map(h=>{ const c=ct(h); return `<tr class="cl" data-abrech="${h.id}"><td class="nw">${esc(String(h.protocolo).replace(/^PROT-/,''))}</td><td><strong>${c?c.numero:'Nenhum'}</strong></td><td><button class="lk" data-chteam="${h.id}">${esc(titCh(h))}</button></td><td>${esc(quemCh(h))}</td><td>${esc(h.tipo)}</td><td class="nw">${curto(h.created_at)}</td><td class="nw">${pz(h)}</td><td>${chip(...stCh(h))}</td></tr>`; }).join(''),vz)}
    <div class="lst cartoes">${L.map(h=>{ const c=ct(h); return item(`data-chteam="${h.id}"`,porta(c?c.numero:'+'),esc(titCh(h)),esc(quemCh(h)+', '+curto(h.created_at)),chip(...stCh(h))); }).join('')||`<p class="vz">${vz}</p>`}</div></section>`;
}

/* ---------- Indicadores (só o que o sistema já registra) ---------- */
function indicadores(){
  const tb=S.ind||'loc', at=ativos(), hj=new Date(), barras=(l,fmt)=>{ const m=Math.max(1,...l.map(x=>x[1])); return `<div class="brs">${l.map(([t,v])=>`<div><span>${esc(t)}</span><i><b style="width:${Math.round(v/m*100)}%"></b></i><strong>${fmt?fmt(v):v}</strong></div>`).join('')}</div>`; };
  let h=cabeca('Indicadores','Calculados com os dados do Citihaus+')+abas([['loc','Locação'],...(ve('financeiro')&&window.GES?[['fin','Financeiro']]:[]),['ate','Atendimento']],tb,'ind');
  if(tb==='fin'&&ve('financeiro')&&window.GES) return h+GES.indFin();
  if(tb==='loc'){
    const soma=at.reduce((s,c)=>s+Number(c.aluguel||0),0), meses=[...Array(6)].map((_,k)=>{ const d=new Date(hj.getFullYear(),hj.getMonth()-5+k,1); return [MES[d.getMonth()][0].toUpperCase()+MES[d.getMonth()].slice(1), D.contratos.filter(c=>{ const e=dia(c.entrada); return c.etapa===6 && e && e.getMonth()===d.getMonth() && e.getFullYear()===d.getFullYear(); }).length]; });
    const gar={}; at.forEach(c=>{ const g=c.garantia||'Não informada'; gar[g]=(gar[g]||0)+1; }); const venc=at.filter(c=>{ const f=falta(fim(c)); return f!=null && f<=90; }).length, sem=at.filter(c=>!fim(c)).length;
    h+=num_([['Contratos ativos',at.length],['Aluguéis administrados',real(soma),'por mês'],['Aluguel médio',at.length?real(soma/at.length):'R$ 0'],['Vencem em 90 dias',venc,sem?plur(sem,'contrato sem data de fim','contratos sem data de fim'):'']])
      +`<div class="f-2"><section class="bl pd"><h2>Entradas de contrato, últimos 6 meses</h2>${barras(meses)}</section><section class="bl pd"><h2>Garantia dos contratos ativos</h2>${at.length?barras(Object.entries(gar).sort((a,b)=>b[1]-a[1])):'<p class="mu">Nenhum contrato ativo.</p>'}</section></div>`;
  } else {
    const d90=D.chamados.filter(x=>hj-new Date(x.created_at)<90*864e5), res=d90.filter(x=>x.status==='resolvido'), md=res.length?res.reduce((s,x)=>s+(new Date(x.updated_at)-new Date(x.created_at)),0)/res.length/864e5:null, tp={}; d90.forEach(x=>tp[x.tipo]=(tp[x.tipo]||0)+1);
    const nt=D.chamados.filter(x=>x.avaliacao), mn=nt.length?nt.reduce((s,x)=>s+x.avaliacao,0)/nt.length:null, dc=v=>v.toLocaleString('pt-BR',{maximumFractionDigits:1});
    h+=num_([['Abertos agora',chAb().length,plur(chAb().filter(atrasado).length,'atrasado','atrasados')],['Resolvidos em 90 dias',res.length,'de '+plur(d90.length,'aberto','abertos')],['Tempo até resolver',md==null?'Sem dados':dc(md)+(md<=1?' dia':' dias'),'média em 90 dias'],['Nota do atendimento',mn==null?'Sem notas':dc(mn)+' de 5',nt.length?plur(nt.length,'avaliação','avaliações'):'']])
      +`<section class="bl pd"><h2>Assuntos dos últimos 90 dias</h2>${d90.length?barras(Object.entries(tp).sort((a,b)=>b[1]-a[1])):'<p class="mu">Nenhum chamado no período.</p>'}</section>`;
  }
  return h;
}

/* ---------- Usuários ---------- */
const U = S.us = {tb:'e', v:'lista', id:null, q:'', cf:'', nv:{nome:'',cel:'',pf:'cor'}, er:'', pr:null, ed:null, aj:false};
const senhaNova = () => { const a='abcdefghjkmnpqrstuvwxyz23456789'; let s=''; crypto.getRandomValues(new Uint32Array(8)).forEach(n=>s+=a[n%a.length]); return s; };
const time = () => (D.eqAll||[]).slice().sort((a,b)=>(b.papel==='admin')-(a.papel==='admin')||a.nome.localeCompare(b.nome));
const stU = u => u.bloqueado ? ['Bloqueado','bad'] : u.ultima_entrada ? ['Ativo','ok'] : 'ultima_entrada' in u ? ['Aguardando 1ª entrada','warn'] : ['Ativo','ok'];
const site = () => window.SITE_TESTE || location.origin + location.pathname;
const msgU = p => `Olá, ${pri(p.nome)}! Seu acesso ao Citihaus+ está pronto.\n\nSite: ${site()}\nCelular: ${fmtCel(p.tel)}\nSenha: ${p.senha}${p.equipe?'\n\nNa primeira entrada, você escolhe uma senha sua.':'\n\nDepois de entrar, você pode trocar a senha em "Meus dados".'}`;
const volta = '<button class="vol" data-us="lista">'+ic('left',18)+'Voltar à lista</button>';
const perfis = (atual, attr, semAdm) => `<div class="pfs" role="group" aria-label="Perfil">${Object.entries(PERFIS).filter(([k])=>!(semAdm&&k==='adm')).map(([k,p])=>`<button type="button" data-${attr}="${k}" aria-pressed="${atual===k}"><strong>${p[0]}</strong><span>${p[1]}</span></button>`).join('')}</div>`;
function usuarios(){
  const a=adm(); if(!a) U.tb='c';
  const t=U.v==='lista' ? cabeca(a?'Usuários':'Clientes','', U.tb==='e'?`<button class="btn pri" data-us="novo">${ic('plus',18)}Novo usuário</button>`:`<button class="btn pri" data-newcli="1">${ic('plus',18)}Novo cliente</button>`) + (a?abas([['e','Equipe'],['c','Clientes']],U.tb,'ustb'):'') : cabeca(a?'Usuários':'Clientes');
  if(U.v==='novo') return t+volta+`<form class="bl pd est" id="f-usnovo"><h2>Novo usuário</h2><div class="g2"><label class="f">Nome<input id="us-nome" value="${esc(U.nv.nome)}" placeholder="Nome da pessoa" autocomplete="off"></label><label class="f">Celular, será o login<input id="us-cel" value="${esc(U.nv.cel)}" inputmode="tel" placeholder="(17) 90000-0000" autocomplete="off"></label></div>
    <div><strong class="rot">Perfil</strong>${perfis(U.nv.pf,'uspf')}</div>${U.er?`<div class="err" role="alert">${esc(U.er)}</div>`:''}<div class="cab-a"><button class="btn pri" type="submit">Criar acesso</button><button class="btn" type="button" data-us="lista">Cancelar</button></div></form>`;
  if(U.v==='pronto' && U.pr){ const p=U.pr; return t+volta+`<section class="bl pd est"><h2 class="okt">${ic('check',22)}${p.nova?'Nova senha criada':'Acesso criado'} para ${esc(p.nome)}</h2><dl class="kv2"><div><dt>Celular</dt><dd>${esc(fmtCel(p.tel))}</dd></div><div><dt>Senha</dt><dd>${esc(p.senha)}</dd></div></dl>
    <div class="msgp">${esc(msgU(p))}</div><div class="cab-a"><a class="btn pri" target="_blank" rel="noopener" href="https://wa.me/55${cel(p.tel)}?text=${encodeURIComponent(msgU(p))}">Enviar por WhatsApp</a><button class="btn" data-copytxt="${esc(msgU(p))}">Copiar mensagem</button><button class="btn" data-us="lista">Concluir</button></div><p class="mu">A senha aparece só agora. Se perder, gere outra na ficha da pessoa.</p></section>`; }
  const u=U.v==='ficha' && time().find(x=>x.user_id===U.id);
  if(u){ const eu=u.user_id===S.me.user_id, ed=U.ed||{pf:perfilDe(u),t:TELAS.map(x=>nivel(x[0],u))}, tl=ed.pf==='adm'?[1,1,1,1,2]:ed.t, menu=['Início',...TELAS.filter((x,k)=>tl[k]).map(x=>x[1]),...(ed.pf==='adm'?['Usuários','Configurações']:[])].join(', ');
    return t+volta+`<h2 class="nome">${esc(u.nome)}</h2><div class="f-2 f-u"><section class="bl pd"><div class="bl-l"><h2>Acesso</h2>${chip(...stU(u))}</div><dl class="kv2"><div><dt>Login</dt><dd>${esc(u.telefone?fmtCel(u.telefone):'E-mail antigo')}</dd></div><div><dt>Última entrada</dt><dd>${esc(quandoE(u.ultima_entrada)||'Ainda não entrou')}</dd></div></dl>
      <div class="cab-a">${u.telefone?`<button class="btn" data-ussen="${u.user_id}">${U.cf==='s'?'Confirmar nova senha':'Gerar nova senha'}</button>`:''}${eu?'':`<button class="btn per" data-usbl="${u.user_id}">${u.bloqueado?'Liberar acesso':U.cf==='b'?'Confirmar bloqueio':'Bloquear acesso'}</button>`}</div></section>
      <section class="bl pd"><h2>Perfil e permissões</h2>${eu?`<p class="mu">Você é administrador. Outra pessoa administradora precisa alterar o seu perfil.</p>`:perfis(ed.pf,'usedpf')}<p class="vem"><strong>${esc(pri(u.nome))} vê no menu:</strong> ${menu}</p>
      ${eu?'':(ed.pf==='adm'?'':`<button class="lk esq" data-usaj="1">${U.aj?'Ocultar ajuste por tela':'Ajustar tela por tela'}</button>${U.aj?`<div class="swl">${TELAS.map((x,k)=>`<button role="switch" aria-checked="${!!tl[k]}" data-ustl="${k}"><span><strong>${x[1]}</strong><span>${x[2]}</span></span><i></i></button>`).join('')}${TELAS.map((x,k)=>FECHADAS[x[0]]&&tl[k]?`<button role="switch" aria-checked="${tl[k]===2}" data-ustl="${k}+"><span><strong>${FECHADAS[x[0]]}</strong><span>Desligado, a pessoa só consulta</span></span><i></i></button>`:'').join('')}</div>`:''}`)+`<button class="btn pri" data-ussalva="${u.user_id}" ${U.ed?'':'disabled'}>Salvar permissões</button>`}</section></div>`; }
  U.v='lista';
  if(U.tb==='e') return t+`<section class="bl">${tabela([['Nome'],['Celular (login)'],['Perfil'],['Última entrada'],['Situação'],['']], time().map(x=>`<tr class="cl" data-usabre="${x.user_id}"><td><strong>${esc(x.nome)}</strong></td><td class="nw">${esc(x.telefone?fmtCel(x.telefone):'E-mail antigo')}</td><td>${nomePerfil(x)}</td><td>${esc(quandoE(x.ultima_entrada)||'Ainda não entrou')}</td><td>${chip(...stU(x))}</td><td class="r"><button class="lk" data-usf="${x.user_id}">Abrir</button></td></tr>`).join(''),'Ninguém na equipe ainda.')}
    <div class="lst">${time().map(x=>item(`data-usf="${x.user_id}"`,'',esc(x.nome),nomePerfil(x)+', '+esc(x.telefone?fmtCel(x.telefone):'e-mail antigo'),chip(...stU(x)))).join('')}</div></section><p class="mu">O login é o celular. Você cria o acesso e entrega a senha, sem link de cadastro.</p>`;
  return t+`<div class="filt"><label class="bus">${ic('search',18)}<input id="us-q" value="${esc(U.q)}" placeholder="Nome, celular ou contrato" aria-label="Buscar cliente"></label></div><div id="us-lista">${clientes()}</div>`;
}
function clientes(){
  const R={}, pega=id=>R[id]||(R[id]={p:P(id),pp:new Set(),ct:new Set()});
  D.partes.forEach(x=>{ const c=D.contratos.find(k=>k.id===x.contrato_id); if(!c) return; const r=pega(x.pessoa_id); r.pp.add(PAPEL[x.papel]); r.ct.add(c.numero); });
  D.imoveis.forEach(i=>{ if(i.proprietario_id) pega(i.proprietario_id).pp.add('Proprietário'); });
  Object.values(D.pessoas).forEach(p=>{ if(p.nome||p.telefone) pega(p.id); });
  const qq=norm(U.q).trim(), T=Object.values(R).filter(r=>r.p.id), L=T.filter(r=>!qq||norm([r.p.nome,r.p.telefone,so(r.p.telefone),...r.ct].join(' ')).includes(qq)).sort((a,b)=>(a.p.nome||'zz').localeCompare(b.p.nome||'zz'));
  const st=r=>r.p.senha_hash?['Com acesso','ok']:['Sem acesso','pu'], rot=r=>!cel(r.p.telefone)?'Completar cadastro':r.p.senha_hash?(U.cf==='c'+r.p.id?'Confirmar nova senha':'Nova senha'):'Criar acesso', at=r=>cel(r.p.telefone)?`data-uscli="${r.p.id}"`:`data-editp="${r.p.id}"`;
  const pp=r=>[...r.pp].join(' e ')||'Cliente', ct=r=>[...r.ct].sort((a,b)=>b-a).join(', '), vz='Nenhum cliente encontrado.';
  return `<section class="bl">${tabela([['Nome'],['Papel'],['Contratos'],['Celular (login)'],['Situação'],['']], L.map(r=>`<tr><td><strong>${esc(r.p.nome||'A cadastrar')}</strong></td><td>${pp(r)}</td><td>${ct(r)||'Nenhum'}</td><td class="nw">${esc(r.p.telefone?fmtCel(r.p.telefone):'Falta o celular')}</td><td>${chip(...st(r))}</td><td class="r nw"><button class="lk" data-editp="${r.p.id}">Editar</button><button class="lk" ${at(r)}>${rot(r)}</button></td></tr>`).join(''),vz)}
    <div class="lst">${L.map(r=>`<div class="li"><span class="li-t"><strong>${esc(r.p.nome||'A cadastrar')}</strong><span>${pp(r)}${ct(r)?', contrato '+ct(r):''}</span>${chip(...st(r))}</span><button class="lk" ${at(r)}>${rot(r)}</button></div>`).join('')||`<p class="vz">${vz}</p>`}</div></section><p class="mu">${plur(T.length,'cliente','clientes')}. Cada um entra com o próprio celular e vê somente os próprios contratos.</p>`;
}

/* ---------- navegação ---------- */
const LIGA = s => !window.funcOn || window.funcOn(s);
const MENU = () => [['inicio','home','Início',1],['indicadores','trend','Indicadores',ve('indicadores')],['metas','alvo','Metas',ve('metas')],['marketing','mega','Marketing',ve('marketing')],['contratos','doc','Contratos',ve('contratos')],['chamados','chat','Chamados',ve('chamados')],['contas','wal','Contas',ve('financeiro')],['dre','chart','DRE',ve('financeiro')],['usuarios','users',adm()?'Usuários':'Clientes',adm()||ve('clientes')],['acessos','gear','Configurações',adm()]].filter(x=>x[3]);
const ativo = () => S.open||S.tab==='imoveis' ? 'contratos' : ({agenda:'inicio',docs:'acessos',mensagens:'acessos',whatsapp:'acessos'})[S.tab] || S.tab;
/* endereços antigos continuam valendo (#contratos:chamados, #pessoas…); vendas cai no Início */
function rota(h){ const [t,s]=String(h||'').split(/[:-]/);
  if(t==='chamados' || s==='chamados') return ['chamados']; if(t==='pessoas'||t==='clientes') return ['usuarios','c']; if(t==='ativos') return ['contratos','ativos']; if(t==='dashboard') return ['indicadores'];
  if(['captacoes','lancamentos','negocios'].includes(t) || s==='comercial') return ['inicio']; if(t==='contratos') return ['contratos',['contratos','desoc','ativos'].includes(s)?s:'ativos'];
  return [['inicio','indicadores','imoveis','usuarios','acessos','agenda','docs','mensagens','whatsapp','contas','dre','metas','marketing'].includes(t)?t:'inicio']; }
const podeIr = t => ({contratos:ve('contratos'),imoveis:ve('contratos'),chamados:ve('chamados'),indicadores:ve('indicadores'),usuarios:adm()||ve('clientes'),acessos:adm(),contas:ve('financeiro'),dre:ve('financeiro'),metas:ve('metas'),marketing:ve('marketing')})[t]!==false;
window.irPara = function(t, sec){ let [a,b]=rota(sec?t+':'+sec:t); if(!podeIr(a)){ a='inicio'; b=null; }
  Object.assign(S,{tab:a, sec:a==='contratos'?b:null, open:null, chTeam:null, capOpen:null, imvOpen:null, negOpen:null, nvq:'', ftb:'resumo'}); Object.assign(U,{v:'lista',cf:'',er:'',ed:null,aj:false}); if(a==='usuarios') U.tb=b||'e';
  try{ history.replaceState(null,'','#'+a+(b&&a==='contratos'?'-'+b:'')); }catch(_){ } render(); window.scrollTo(0,0); };

/* ---------- textos das telas antigas: sem emoji (mensagens das pessoas ficam como estão) ---------- */
const EMO=/(?![★☆✓✔©®])\p{Extended_Pictographic}[\uFE0F\u200D\u{1F3FB}-\u{1F3FF}]*\s*/gu, EM1=/(?![★☆✓✔©®])\p{Extended_Pictographic}/u, FORA='.msg,.msgp,textarea,pre,[contenteditable],.dx-papel,script,style';
function limpa(raiz){ if(!raiz) return; const w=document.createTreeWalker(raiz,NodeFilter.SHOW_TEXT), L=[]; while(w.nextNode()) if(EM1.test(w.currentNode.data)) L.push(w.currentNode);
  L.forEach(n=>{ const p=n.parentElement; if(!p || p.closest(FORA)) return; n.data=n.data.replace(EMO,''); const b=p.closest('button,a'); if(b && !b.textContent.trim()) b.textContent=(b.getAttribute('aria-label')||b.title||'Abrir').replace(/ este arquivo$/,''); }); }

/* ---------- desenho ---------- */
function menu(){
  const a=ativo(), n=chAb().filter(h=>h.status==='aberto').length, M=MENU(), bt=([k,i,t])=>`<button data-ir="${k}" ${k===a?'aria-current="page"':''}>${ic(i,20)}<span>${t}</span>${k==='chamados'&&n?`<b class="bg" aria-label="${n} novos">${n}</b>`:''}</button>`;
  topEl.hidden=false; topEl.className='lado';
  topEl.innerHTML=`<div class="lado-m">${marca()}</div><nav aria-label="Principal">${M.map(bt).join('')}</nav>
    <div class="eu"><button class="av" ${adm()?'data-ir="acessos" aria-label="Configurações" title="Configurações"':'disabled'}>${esc(pri(S.me.nome)[0]||'')}</button><span class="eu-t"><strong>${esc(pri(S.me.nome))}</strong><span>${nomePerfil(S.me)}</span></span><button data-sair="1" aria-label="Sair" title="Sair">${ic('out',20)}</button></div>`;
  let r=document.getElementById('rodape'); if(!r){ r=document.createElement('nav'); r.id='rodape'; r.setAttribute('aria-label','Principal'); document.body.append(r); }
  r.hidden=false; const T=M.filter(x=>x[0]!=='acessos'), g=['inicio','contratos','chamados','contas'], fixos=T.length>5?T.filter(x=>g.includes(x[0])):T; r.innerHTML=fixos.map(bt).join('')+(T.length>5?`<button data-nvmais="1" ${fixos.some(x=>x[0]===a)?'':'aria-current="page"'}>${ic('mais',20)}<span>Mais</span></button>`:'');
}
let primeira=true, vista='';
const renderV = render;
render = function(){
  if(!S.me) return renderV.apply(this,arguments);
  if(S.me.trocar_senha) return trocaSenha();
  if(primeira){ primeira=false; const [a,b]=rota((location.hash||'').slice(1)||'inicio'); S.tab=podeIr(a)?a:'inicio'; S.sec=b||null; if(a==='usuarios'&&b) U.tb=b; }
  if(!podeIr(S.tab)||['captacoes','lancamentos','pessoas','dashboard'].includes(S.tab)) [S.tab,S.sec]=S.tab==='pessoas'&&podeIr('usuarios')?(U.tb='c',['usuarios']):['inicio'];
  if(S.tab==='contratos' && !['ativos','contratos','desoc'].includes(S.sec)) S.sec='ativos';
  if(S.open && !ve('contratos')) S.open=null;
  if(S.dModal && S.modal && S.modal.tipo==='nvct') S.modal=null;     /* escolheu "já em vigor": fica só o formulário */
  const y=window.scrollY, foco=document.activeElement&&document.activeElement.id, chd=layer.querySelector('.drawer'), cy=chd?chd.scrollTop:0;
  const t=S.tab; S.tab = t==='chamados' ? 'nv-chamados' : t;       /* o nome antigo desviaria para Contratos */
  try{ renderV.apply(this,arguments); } finally{ if(S.tab==='nv-chamados'||S.tab===t) S.tab=t; }
  document.body.classList.add('equipe'); menu();
  const w=document.querySelector('#app .wrap'), nav=w&&w.querySelector('nav.sub'); if(!w) return; if(nav) nav.remove(); w.querySelectorAll('.subnav').forEach(x=>x.remove());
  const c=S.open && D.contratos.find(x=>x.id===S.open), tela=h=>{ w.innerHTML=h; };
  const gav=layer.querySelector('aside.drawer[aria-label^="Contrato "]');
  if(c){ w.innerHTML=''; w.append(ficha(c,gav)); } if(gav) gav.closest('.ov').remove();
  if(!c){
    if(S.tab==='inicio') tela(inicio()); else if(S.tab==='chamados') tela(chamados()); else if(S.tab==='indicadores') tela(indicadores()); else if(S.tab==='usuarios') tela(usuarios()); else if(S.tab==='contas'&&window.FIN) tela(FIN.contas()); else if(S.tab==='dre'&&window.FIN) tela(FIN.dre()); else if(S.tab==='metas'&&window.GES) tela(GES.metas()); else if(S.tab==='marketing'&&window.GES) tela(GES.marketing());
    else if(S.tab==='contratos' && S.sec==='ativos') tela(contratos());
    else if(S.tab==='contratos'){ const sec=document.getElementById('sec-'+S.sec); w.innerHTML=''; if(sec){ sec.removeAttribute('style'); const h=sec.querySelector('.head'), p=h&&h.querySelector('p'), tx=S.sec==='desoc'?'Do aviso de saída até a entrega das chaves.':p?p.textContent:''; if(h) h.remove(); w.innerHTML=cabeca('Contratos',tx,`<button class="btn pri" data-nvct="1">${ic('plus',18)}Novo contrato</button>`)+subCt(); w.append(sec); } }
    else if(S.tab==='imoveis'){ const h=w.querySelector('.head'), sg=w.querySelector('.seg-b'); if(h) h.remove(); if(sg) sg.remove(); w.insertAdjacentHTML('afterbegin',cabeca('Contratos','Carteira de imóveis. Escolha um disponível para iniciar um contrato.','<button class="btn pri" data-newimv="1">'+ic('plus',18)+'Cadastrar imóvel</button>')+subCt()); w.querySelectorAll('.pill').forEach(x=>{ if(/^(Venda|Locação|Venda e locação)$/.test(x.textContent)) x.remove(); }); }
    else if(S.tab==='agenda'){ const h=w.querySelector('.head'); if(h){ h.querySelector('h1').textContent='Agenda'; h.querySelector('p').textContent='Compromissos da equipe'; const g=h.nextElementSibling; if(g && g.querySelector('[data-navgo]')) g.remove(); const h2=[...w.children].find(x=>x.tagName==='H2'); if(h2) h2.remove(); } }
    else if(S.tab==='acessos'){ const fn=document.getElementById('fn-box'); w.innerHTML=cabeca('Configurações','Ferramentas de apoio. Acessos ficam em Usuários.')+`<section class="bl"><div class="lst fixo">${[['agenda','cal','Agenda','Compromissos da equipe'],['docs','doc','Documentos e comunicados','Modelos e envio ao cliente'],['mensagens','mega','Mensagens','Avisos no portal do cliente'],['whatsapp','chat','WhatsApp','Fila e envio das mensagens']].filter(x=>LIGA(x[0])).map(x=>item(`data-ir="${x[0]}"`,`<span class="qd">${ic(x[1],20)}</span>`,x[2],x[3])).join('')}</div></section>`; if(fn) w.append(fn); }
    if(['docs','mensagens','whatsapp'].includes(S.tab)) w.insertAdjacentHTML('afterbegin',`<button class="vol" data-ir="acessos">${ic('left',18)}Configurações</button>`);
  }
  limpa(app); limpa(layer); document.querySelectorAll('#app [placeholder],#layer [placeholder]').forEach(x=>{ if(EM1.test(x.placeholder)) x.placeholder=x.placeholder.replace(EMO,''); });
  w.querySelectorAll('.abas,.fs').forEach(x=>{ const a=x.querySelector('[aria-pressed=true]'); if(a) x.scrollLeft=a.offsetLeft-x.offsetLeft-60; });
  const v=[S.tab,S.sec,S.open,S.ftb,U.v,U.id,S.ind,(window.FIN||{}).aba,(window.GES||{}).vista].join(); if(v===vista) window.scrollTo(0,y); vista=v;
  const nd=layer.querySelector('.drawer'); if(nd && cy) nd.scrollTop=cy;
  if(foco && !(document.activeElement&&document.activeElement.id===foco)){ const f=document.getElementById(foco); if(f && /^(nv-q|us-)/.test(foco)) f.focus(); }
};
const toastV=toast; toast=function(t){ return toastV.call(this,String(t).replace(EMO,'').trim()); };

/* ---------- novo contrato: escolher o caminho ---------- */
const modalV=modalHtml;
modalHtml=function(){ const m=S.modal; if(m&&m.tipo==='reaj') return modalReaj(m); if(m&&m.tipo==='mais') return `<div class="ov center"><div class="modal" role="dialog" aria-label="Mais telas"><div class="m-h"><h2>Mais telas</h2></div><div class="lst fixo">${MENU().filter(x=>!['inicio','contratos','chamados','contas'].includes(x[0])).map(x=>item(`data-ir="${x[0]}"`,`<span class="qd">${ic(x[1],20)}</span>`,x[2],'')).join('')}</div><div class="m-f"><button type="button" class="btn" data-mclose="1">Fechar</button></div></div></div>`;
  if(!m||m.tipo!=='nvct') return modalV.apply(this,arguments);
  return `<div class="ov center"><div class="modal" role="dialog" aria-label="Novo contrato"><div class="m-h"><h2>Novo contrato</h2></div><div class="esc"><button data-irct="imoveis"><strong>Começar uma locação</strong><span>Escolha o imóvel, colete documentos e siga até as chaves</span></button><button data-dativo="1"><strong>Incluir um contrato já em vigor</strong><span>Entra direto em Ativos</span></button></div><div class="m-f"><button type="button" class="btn" data-mclose="1">Cancelar</button></div></div></div>`; };

/* ---------- entrada ---------- */
const FRASE='<p class="frase">Com<br><b>parceria</b><br>e <b>dedicação</b><br>em cada m².</p>';
const moldura = f => `<div class="ent"><div class="ent-l"><div class="ent-a">${marca(1)}${FRASE}</div><div class="ent-f" role="img" aria-label="Casal abrindo caixas da mudança"></div></div><div class="ent-r">${f}</div></div>`;
const loginV=loginRender;
loginRender=async function(msg){
  if(msg && /ainda não foi liberado/.test(msg)) msg='Este usuário está bloqueado ou ainda não foi liberado. Fale com o administrador.';
  S.tab='inicio'; document.body.classList.remove('equipe'); const rp=document.getElementById('rodape'); if(rp) rp.hidden=true; topEl.hidden=true;
  const r=await loginV.call(this,msg); const f=document.getElementById('login'); if(!f) return r;
  const setup=!!f.querySelector('[data-setup]'), err=f.querySelector('.err');
  app.innerHTML=moldura(`<form class="ent-form" id="login"><h1>Entrar</h1>${err?`<div class="err" role="alert">${err.innerHTML}</div>`:''}<label class="f">Celular<input id="l-cel" inputmode="tel" autocomplete="username" placeholder="(17) 90000-0000" required></label><label class="f">Senha<input id="l-senha" type="password" autocomplete="current-password" placeholder="Senha recebida" required></label>
    <button class="btn pri" type="submit">Entrar</button><p class="mu">Equipe e clientes entram aqui. Esqueceu a senha? Fale com a Citihaus pelo WhatsApp ${esc(CFG.WHATSAPP)}.</p>${setup?'<button class="btn" type="button" data-setup="1">Primeiro acesso do administrador</button>':''}</form>`);
  if(window.aoEntrar) window.aoEntrar(); return r;
};
function trocaSenha(er){ topEl.hidden=true; document.body.classList.remove('equipe'); layer.innerHTML='';
  if(!er && document.getElementById('f-troca')) return;
  app.innerHTML=moldura(`<form class="ent-form" id="f-troca"><h1>Escolha a sua senha</h1><p class="mu">Só nesta primeira entrada.</p><label class="f">Nova senha, 8 caracteres ou mais<input id="t-s1" type="password" autocomplete="new-password" required></label><label class="f">Repita a senha<input id="t-s2" type="password" autocomplete="new-password" required></label>${er?`<div class="err" role="alert">${esc(er)}</div>`:''}<button class="btn pri" type="submit">Salvar e entrar</button></form>`); }
/* registra a entrada uma vez por abertura do sistema */
let marcou=false; const carregarV=carregar;
carregar=async function(){ await carregarV.apply(this,arguments); if(S.me && !marcou){ marcou=true; try{ await q(sb.rpc('minha_entrada')); }catch(_){ } } };

/* ---------- ações ---------- */
const gravaPerfil=(uid,pf,tl)=>{ const ac={}; TELAS.forEach((x,k)=>{ if(FECHADAS[x[0]]){ if(pf!=='adm' && tl[k]) ac[x[0]]=tl[k]===2?'edita':'ver'; } else if(pf!=='adm' && !tl[k]) ac[x[0]]=false; }); if(ac.clientes===false) ac.pessoas=false; ac.perfil=pf; return q(sb.rpc('admin_perfil_equipe',{p_user:uid,p_papel:pf==='adm'?'admin':'corretor',p_acessos:ac})); };
async function senhaEquipe(u,nome,tel,papel,nova){ const s=senhaNova(); await q(sb.rpc('admin_salvar_equipe',{p_nome:nome,p_tel:tel,p_senha:s,p_papel:papel})); U.pr={nome,tel,senha:s,nova,equipe:true};
  const n=u||(await q(sb.from('equipe').select('user_id,telefone'))).find(x=>cel(x.telefone)===cel(tel)); if(!n) throw new Error('O acesso foi criado, mas a ficha não apareceu. Atualize a página.'); await q(sb.rpc('admin_pedir_troca',{p_user:n.user_id})); return n; }
const pare=e=>{ e.preventDefault(); e.stopImmediatePropagation(); };
document.addEventListener('click',e=>{
  if(!S.me) return; const b=e.target.closest('button,a'), d=b?b.dataset:{};
  if(!b){ const tr=e.target.closest('tr.cl'); if(!tr||String(getSelection())) return; pare(e); if(tr.dataset.abre) S.open=tr.dataset.abre; else if(tr.dataset.abrech) S.chTeam=tr.dataset.abrech; else if(tr.dataset.usabre) Object.assign(U,{v:'ficha',id:tr.dataset.usabre,ed:null,cf:'',aj:false}); render(); return; }
  if(d.nvmais){ pare(e); S.modal={tipo:'mais'}; return render(); }
  if(d.ir){ pare(e); if(S.modal&&S.modal.tipo==='mais') S.modal=null; return irPara(d.ir); }
  if(d.irct){ pare(e); S.modal=null; return d.irct==='imoveis'?irPara('imoveis'):irPara('contratos',d.irct); }
  if(d.navgo){ pare(e); const [t,s]=d.navgo.split('|'); return irPara(t,s); }
  if(d.tab && !d.sec && ['contratos','imoveis','pessoas'].includes(d.tab)){ pare(e); return irPara(d.tab); }
  if(d.nvct){ pare(e); S.modal={tipo:'nvct'}; return render(); }
  if(d.rjreg){ pare(e); const c=D.contratos.find(x=>x.id===d.rjreg), r=c&&reajuste(c); if(!r) return; if(S.open!==c.id) S.ftb='resumo'; S.open=c.id; S.rjCf=null; S.modal={tipo:'reaj',c:c.id,ref:isoD(r),dt:isoD(r),ind:sitDe(c).indice||'',pct:'',novo:''}; render(); const x=document.getElementById('rj-pct'); x&&x.focus(); return; }
  if(d.rjmant){ pare(e); const m=S.modal, c=D.contratos.find(x=>x.id===m.c); return acao(()=>gravaReaj(m,Number(c.aluguel),0),'Registrado: valor mantido'); }
  if(d.rjdes){ pare(e); if(S.rjCf!==d.rjdes){ S.rjCf=d.rjdes; return render(); } S.rjCf=null; return acao(()=>desfazReaj(D.contratos.find(x=>x.id===d.rjdes)),'Registro desfeito'); }
  if(d.nvf!==undefined){ pare(e); S.nvf=d.nvf; return render(); }
  if(d.ftb){ pare(e); S.ftb=d.ftb; return render(); }
  if(d.ind){ pare(e); S.ind=d.ind; return render(); }
  if(d.open && S.open!==d.open) S.ftb='resumo';
  if(d.us){ pare(e); Object.assign(U,{v:d.us,er:'',cf:'',ed:null,pr:null}); if(d.us==='novo') U.nv={nome:'',cel:'',pf:'cor'}; render(); if(d.us==='novo'){ const x=document.getElementById('us-nome'); x&&x.focus(); } window.scrollTo(0,0); return; }
  if(d.ustb){ pare(e); Object.assign(U,{tb:d.ustb,v:'lista',cf:'',q:''}); return render(); }
  if(d.usf){ pare(e); Object.assign(U,{v:'ficha',id:d.usf,ed:null,cf:'',aj:false}); return render(); }
  if(d.uspf){ pare(e); leNovo(); U.nv.pf=d.uspf; return render(); }
  const u=time().find(x=>x.user_id===U.id);
  if(d.usedpf){ pare(e); U.ed={pf:d.usedpf,t:PERFIS[d.usedpf][2].slice()}; return render(); }
  if(d.usaj){ pare(e); U.aj=!U.aj; return render(); }
  if(d.ustl){ pare(e); const ed=U.ed||{pf:perfilDe(u),t:TELAS.map(x=>nivel(x[0],u))}, t=ed.t.slice(); if(d.ustl.endsWith('+')){ const k=parseInt(d.ustl); t[k]=t[k]===2?1:2; } else t[+d.ustl]=t[+d.ustl]?0:1; const ig=Object.keys(PERFIS).find(k=>k!=='adm'&&k!=='soc'&&PERFIS[k][2].join()===t.join()); U.ed={pf:ig||'x',t}; return render(); }
  if(d.ussalva){ pare(e); const ed=U.ed; return acao(async()=>{ await gravaPerfil(d.ussalva,ed.pf,ed.t); U.ed=null; },'Permissões salvas'); }
  if(d.ussen){ pare(e); if(U.cf!=='s'){ U.cf='s'; return render(); } return acao(async()=>{ await senhaEquipe(u,u.nome,u.telefone,u.papel,true); Object.assign(U,{v:'pronto',cf:''}); }); }
  if(d.usbl){ pare(e); if(!u.bloqueado && U.cf!=='b'){ U.cf='b'; return render(); } return acao(async()=>{ await q(sb.rpc('admin_bloquear_equipe',{p_user:u.user_id,p_bloquear:!u.bloqueado})); U.cf=''; },u.bloqueado?'Acesso liberado':'Acesso bloqueado'); }
  if(d.uscli){ pare(e); const p=P(d.uscli); if(p.senha_hash && U.cf!=='c'+p.id){ U.cf='c'+p.id; return render(); }
    return acao(async()=>{ const s=senhaNova(), nova=!!p.senha_hash; await q(sb.rpc('equipe_senha_cliente',{p_pessoa:p.id,p_senha:s})); U.pr={nome:p.nome||'cliente',tel:p.telefone,senha:s,nova}; Object.assign(U,{v:'pronto',cf:''}); }); }
},true);
/* fechar o chamado aberto dentro de uma ficha volta para a ficha, não para a lista */
document.addEventListener('click',e=>{ if(!S.me||!S.open||!S.chTeam) return; const t=e.target.closest('[data-close]'); if(t && (e.target===t||t.tagName==='BUTTON')){ pare(e); S.chTeam=null; render(); } },true);
document.addEventListener('keydown',e=>{ if(e.key==='Escape' && S.me && S.open && (S.chTeam||S.modal)){ pare(e); if(S.modal) S.modal=null; else S.chTeam=null; render(); } },true);
const leNovo=()=>{ const g=i=>{ const x=document.getElementById(i); return x?x.value:''; }; U.nv.nome=g('us-nome'); U.nv.cel=g('us-cel'); };
document.addEventListener('input',e=>{ const i=e.target.id;
  if(/^rj-/.test(i) && S.modal && S.modal.tipo==='reaj'){ const m=S.modal, al=Number(D.contratos.find(x=>x.id===m.c).aluguel), v=e.target.value, n=nBR(v), o=k=>document.getElementById(k); m.er=''; if(m.cf){ m.cf=0; const b=o('f-reaj').querySelector('[type=submit]'); b.textContent='Salvar reajuste'; }
    if(i==='rj-ind') m.ind=v; if(i==='rj-dt') m.dt=v;
    if(i==='rj-pct'){ m.pct=v; m.novo=isNaN(n)?'':vBR(cent(al*(1+n/100))); o('rj-novo').value=m.novo; }
    if(i==='rj-novo'){ m.novo=v; m.pct=isNaN(n)||!al?'':pctBR((n/al-1)*100); o('rj-pct').value=m.pct; } }
  if(i==='nv-q'){ S.nvq=e.target.value; const l=document.getElementById('nv-lista'); if(l) l.innerHTML=listaAtivos(); }
  if(i==='us-q'){ U.q=e.target.value; const l=document.getElementById('us-lista'); if(l) l.innerHTML=clientes(); }
  if(i==='us-nome'||i==='us-cel') leNovo(); });
document.addEventListener('submit',e=>{ const f=e.target;
  if(f.id==='f-usnovo'){ pare(e); leNovo(); const nome=U.nv.nome.trim(), t=cel(U.nv.cel), ja=time().find(x=>cel(x.telefone)===t); U.er=!nome?'Informe o nome.':t.length<10||t.length>11?'Informe o celular com DDD.':ja?'Este celular já é de '+ja.nome+'.':''; if(U.er) return render();
    const {pf}=U.nv; return acao(async()=>{ const n=await senhaEquipe(null,nome,fmtCel(t),pf==='adm'?'admin':'corretor',false); if(pf!=='adm') await gravaPerfil(n.user_id,pf,PERFIS[pf][2]); Object.assign(U,{v:'pronto',er:''}); }); }
  if(f.id==='f-reaj'){ pare(e); const m=S.modal, al=Number(D.contratos.find(k=>k.id===m.c).aluguel), n=cent(nBR(m.novo)), p=al?(n/al-1)*100:0; m.er=!(n>0)?'Informe o percentual ou o novo aluguel.':!m.dt?'Informe a data.':''; if(m.er) return render();
    if(al && Math.abs(p)>30 && !m.cf){ m.cf=1; m.er=`O aluguel vai de ${brl(al)} para ${brl(n)}, variação de ${pctBR(p)}%. Confira o valor.`; return render(); }
    return acao(()=>gravaReaj(m,n,p),'Reajuste registrado'); }
  if(f.id==='f-contas'){ pare(e); const c=D.contratos.find(k=>k.id===f.dataset.c), v={}; new FormData(f).forEach((x,k)=>{ const [a,b]=k.split('.'); (v[a]=v[a]||{})[b]=String(x).trim(); });
    return acao(async()=>{ const a=await q(sb.from('contratos').select('situacao').eq('id',c.id).single()); await q(sb.from('contratos').update({situacao:Object.assign({},a.situacao||{},{contas:v})}).eq('id',c.id)); },'Contas do imóvel salvas'); }
  if(f.id==='f-troca'){ pare(e); const a=f.querySelector('#t-s1').value, b=f.querySelector('#t-s2').value; if(a.length<8) return trocaSenha('Use pelo menos 8 caracteres.'); if(a!==b) return trocaSenha('As duas senhas não são iguais.');
    (async()=>{ try{ const r=await sb.auth.updateUser({password:a}); if(r.error) throw r.error; await q(sb.rpc('senha_trocada')); S.me.trocar_senha=false; render(); toast('Senha salva'); }catch(err){ trocaSenha(err.message||'Não deu para salvar a senha.'); } })(); }
},true);

/* peças usadas pelo financeiro.js */
window.NV={P:id=>P(id),reajuste,cel,esc,ic,chip,item,cabeca,abas,num_,plur,MES,hoje0,dia,falta,dm,isoD,norm,vBR,nBR,cent,pctBR,ve,nivel,adm,pare,ativos,parte,onde,desoc};
if(S.me) carregar().then(render).catch(falha); else if(document.getElementById('login')) loginRender();
})();
