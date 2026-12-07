/* Citihaus · funções do sistema: o administrador liga e desliga áreas sem perder nada */
(function(){
if(TOKEN) return;
const LISTA = [
  ['Início',      'agenda',      'Agenda e tela inicial',    'A tela de abertura com a agenda e os cartões do dia'],
  ['Painel',      'dashboard',   'Dashboard',                'Carteira, metas, funil e gráficos'],
  ['Comercial',   'captacoes',   'Captação',                 'Esteira de captação de imóveis, do contato à publicação'],
  ['Comercial',   'negocios',    'Negócios',                 'Funil comercial: lead, visita, proposta, cliente'],
  ['Comercial',   'imoveis',     'Imóveis',                  'Carteira de imóveis e a ficha completa de cada um'],
  ['Comercial',   'lancamentos', 'Lançamentos',              'Empreendimentos, unidades disponíveis e tabelas de pagamento'],
  ['Locação',     'contratos',   'Contratos em andamento',   'Esteira do cadastro até a entrega das chaves'],
  ['Locação',     'ativos',      'Imóveis ativos',           'Contratos vigentes, reajustes e seguros'],
  ['Locação',     'desoc',       'Desocupação',              'Esteira de saída do inquilino'],
  ['Atendimento', 'chamados',    'Chamados',                 'Chamados de contrato, de imóvel captado e internos da equipe'],
  ['Documentos',  'docs',        'Documentos e comunicados', 'Biblioteca de modelos e envio de documento ao cliente'],
  ['Cadastros',   'pessoas',     'Pessoas',                  'Cadastro de clientes e acesso ao Citihaus+'],
  ['Cadastros',   'mensagens',   'Mensagens',                'Modelos de mensagem da equipe'],
  ['Cadastros',   'whatsapp',    'WhatsApp',                 'Fila e disparo das mensagens']];
const BASICO = ['agenda','contratos','chamados','pessoas'];

const chave = s => s.sec ? (s.sec==='comercial' ? 'negocios' : s.sec) : s.t;
const ligada = k => !(D.func && D.func[k] === false);          /* sem registro = ligada */
const adm = () => S.me && S.me.papel==='admin';
window.funcOn = ligada;
window.funcVisivel = s => chave(s)==='acessos' || ligada(chave(s));

/* ---------- dados ---------- */
const carregarFn = carregar;
carregar = async function(){
  await carregarFn.apply(this, arguments);
  if(!S.me) return;
  try{ const r = await q(sb.from('funcoes').select('chave,ligada')); D.func={}; (r||[]).forEach(f=>D.func[f.chave]=f.ligada); }
  catch(_){ D.func = D.func || {}; }                            /* se não der para ler, tudo continua ligado */
};

/* ---------- painel na tela de Configuração ---------- */
const renderFn = render;
render = function(){
  renderFn.apply(this, arguments);
  if(!S.me) return;
  /* um atalho que leva a uma área desligada não deve aparecer */
  document.querySelectorAll('#app [data-navgo]').forEach(b=>{ const [t,s]=String(b.dataset.navgo).split('|');
    if(!window.funcVisivel({t, sec:s||null})) b.style.display='none'; });
  if(S.tab!=='acessos' || !adm()) return;
  const w=document.querySelector('#app .wrap'); if(!w || w.querySelector('#fn-box')) return;
  const desl = LISTA.filter(l=>!ligada(l[1])).length;
  const grupos = [...new Set(LISTA.map(l=>l[0]))];
  w.insertAdjacentHTML('beforeend', `<div class="box" id="fn-box" style="margin-top:16px">
    <div class="row between" style="gap:10px;flex-wrap:wrap;margin-bottom:4px"><h2 style="margin:0">🎛️ Funções do sistema</h2>
      <div class="row" style="gap:8px;flex-wrap:wrap"><button class="btn sm" data-fnpreset="basico">Só chamados e contratos</button><button class="btn sm ghost" data-fnpreset="tudo">Ligar tudo</button></div></div>
    <p class="muted" style="margin:0 0 12px;font-size:13.5px">Desligar uma função só tira a aba do menu de todo mundo. Nada é apagado e ligar de volta é um clique.
      ${desl?`<b>${desl} função${desl>1?'ões':''} desligada${desl>1?'s':''} agora.</b>`:'Tudo ligado.'}</p>
    ${grupos.map(g=>`<div style="margin-bottom:10px"><div style="font-size:11.5px;font-weight:700;color:var(--muted);text-transform:uppercase;letter-spacing:.04em;margin-bottom:6px">${esc(g)}</div>
      ${LISTA.filter(l=>l[0]===g).map(([,k,n,d])=>`<label style="display:flex;gap:10px;align-items:flex-start;padding:9px 12px;border:1px solid var(--line);border-radius:12px;margin-bottom:6px;cursor:pointer;${ligada(k)?'':'opacity:.62'}">
        <input type="checkbox" data-fn="${k}" ${ligada(k)?'checked':''} style="width:20px;height:20px;accent-color:var(--accent);flex:none;margin-top:1px">
        <span style="min-width:0"><b style="font-size:14px">${esc(n)}</b><span class="muted" style="display:block;font-size:12px">${esc(d)}</span></span>
        <span class="pill ${ligada(k)?'p-ok':'p-mute'}" style="margin-left:auto;flex:none">${ligada(k)?'Ligada':'Desligada'}</span></label>`).join('')}</div>`).join('')}
    <p class="muted" style="font-size:12px;margin:4px 0 0">A Configuração nunca desliga, para você sempre conseguir voltar aqui.</p></div>`);
};

/* ---------- eventos ---------- */
async function gravar(mudancas){
  const linhas = Object.entries(mudancas).map(([chave,ligada])=>({chave, ligada, por:S.me.nome, updated_at:new Date().toISOString()}));
  await q(sb.from('funcoes').upsert(linhas, {onConflict:'chave'}));
}
document.addEventListener('change', e=>{
  const el=e.target; if(!S.me || !el.dataset || !el.dataset.fn) return; e.stopImmediatePropagation();
  const k=el.dataset.fn, v=el.checked;
  if(!adm()){ el.checked=!v; return toast('Só o administrador muda as funções'); }
  acao(async()=>{ await gravar({[k]:v}); }, (LISTA.find(l=>l[1]===k)||[,,k])[2] + (v?' ligada':' desligada'));
}, true);
document.addEventListener('click', e=>{
  const b=e.target.closest('button'); if(!b || !b.dataset.fnpreset || !S.me) return; e.stopImmediatePropagation();
  if(!adm()) return toast('Só o administrador muda as funções');
  const tudo = b.dataset.fnpreset==='tudo', m={};
  LISTA.forEach(([,k])=>m[k] = tudo ? true : BASICO.includes(k));
  acao(async()=>{ await gravar(m); }, tudo?'Todas as funções ligadas':'Só chamados e contratos ligados');
}, true);
})();
