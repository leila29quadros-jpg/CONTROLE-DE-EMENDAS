/* Utilidades, dados, cálculos e regras do controle de emendas */
const $=s=>document.querySelector(s);
const esc=v=>String(v??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const uid=()=>Date.now().toString(36)+Math.random().toString(36).slice(2,9);
const NUM=new Intl.NumberFormat('pt-BR',{minimumFractionDigits:2,maximumFractionDigits:2});
const money=v=>'R$\u00a0'+NUM.format(+v||0);
const r2=v=>Math.round((+v||0)*100)/100;
const iso=d=>d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0');
const today=()=>iso(new Date());
const fd=s=>{const m=String(s||'').match(/^(\d{4})-(\d\d)-(\d\d)/);return m?`${m[3]}/${m[2]}/${m[1]}`:''};
const fdh=s=>new Date(s).toLocaleString('pt-BR',{dateStyle:'short',timeStyle:'short'});
const addDays=(s,n)=>{const [y,m,d]=s.split('-').map(Number);return iso(new Date(y,m-1,d+n))};
const dias=(a,b)=>{const p=s=>{const [y,m,d]=s.split('-').map(Number);return Date.UTC(y,m-1,d)};return Math.round((p(b)-p(a))/864e5)};
const parseBR=s=>{if(typeof s==='number')return r2(s);s=String(s??'').replace(/[^\d,.-]/g,'');if(!s)return 0;if(s.includes(','))s=s.replace(/\./g,'').replace(',','.');else if(/^-?\d{1,3}(\.\d{3})+$/.test(s))s=s.replace(/\./g,'');return r2(parseFloat(s))};
const toISO=s=>{if(!s)return'';if(s instanceof Date)return isNaN(s)?'':iso(s);s=String(s).trim();let y,m,d,k=s.match(/^(\d{4})-(\d\d)-(\d\d)/);if(k)[,y,m,d]=k;else{k=s.match(/^(\d{1,2})[\/.-](\d{1,2})[\/.-](\d{2,4})/);if(!k)return'';[,d,m,y]=k;if(y.length===2)y='20'+y}const t=new Date(+y,m-1,+d);return t.getMonth()===m-1&&t.getDate()===+d?iso(t):''};
const norm=s=>String(s??'').normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase().replace(/[^a-z0-9]+/g,' ').trim();
const chave=s=>norm(s).replace(/ /g,'').replace(/^0+/,'');
const soma=(a,f)=>r2(a.reduce((t,x)=>t+(+f(x)||0),0));
const toast=(m,ms=4500)=>{const t=document.createElement('div');t.className='toast';t.setAttribute('role','status');t.textContent=m;document.body.append(t);setTimeout(()=>t.remove(),ms)};

const ESF={federal:'Federal',estadual:'Estadual',municipal:'Municipal','':'A definir'};
const SIT=['Indicada','Aprovada','Em execução','Concluída','Em prestação de contas','Contas aprovadas','Impedimento técnico','Cancelada'];
const MODAL=['','Transferência especial','Transferência com finalidade definida','Fundo a fundo','Termo de convênio','Convênio ou contrato de repasse','Termo de fomento ou colaboração','Termo de colaboração','Termo de fomento','Acordo de cooperação','Execução direta','Outra'];
/* MAC: média e alta complexidade. PAP: piso da atenção primária. */
const CATS=['','MAC','PAP','Outra'],CATN={MAC:'MAC, média e alta complexidade',PAP:'PAP, atenção primária',Outra:'Entidades','':'Sem categoria'},catL=c=>c==='Outra'?'Entidades':c;
const TIPOE=['','Individual','Bancada','Comissão','Bloco','Impositiva','Outra'];
/* Lei 13.019/2014, art. 2º, VII, VIII e VIII-A: modalidades de parceria com entidade (OSC). */
const MODOSC=['','Termo de colaboração','Termo de fomento','Acordo de cooperação'],MODMUN=['','Execução direta','Termo de colaboração','Termo de fomento','Acordo de cooperação','Outra'];
const DOCT=['Emenda ou indicação','Plano de trabalho','Resolução da CIB','Portaria','Convênio, termo ou contrato','Lei orçamentária (LOA)','Termo aditivo ou prorrogação','Publicação oficial','Nota de empenho','Ordem bancária ou repasse','Nota fiscal','Comprovante de pagamento','Extrato bancário','Relatório ou prestação de contas','Ofício ou notificação','Relação de emendas','Documento da entidade (OSC)','Outro'];
const MOV={recebimento:'Recurso recebido',rendimento:'Rendimento',contrapartida:'Contrapartida',empenho:'Empenho',liquidacao:'Liquidação (nota fiscal)',pagamento:'Pagamento',tarifa:'Tarifa bancária',devolucao:'Devolução de saldo'};
/* Instrumentos que regem a execução. Federal: portaria. Estadual: termo de convênio ou portaria fundo a fundo. Municipal: LOA. */
const INST={portaria:'Portaria',convenio:'Termo de convênio',fundo:'Portaria fundo a fundo',loa:'LOA',termo:'Termo de fomento ou colaboração',outro:'Outro instrumento'};
const RITO={federal:['portaria'],estadual:['convenio','fundo'],municipal:['loa']};
const UN=[['dias','dias'],['meses','meses'],['anos','anos']];
const prazoT=(n,un)=>`${n} ${+n===1?{dias:'dia',meses:'mês',anos:'ano'}[un||'dias']:un||'dias'}`;
const BASE={'':'Escolha',publicacao:'Publicação do instrumento',assinatura:'Assinatura do instrumento',recebimento:'Liberação ou recebimento do recurso',fim:'Vencimento da execução'};
const SPC=['A elaborar','Em elaboração','Enviada','Em análise','Em diligência','Aprovada','Aprovada com ressalvas','Rejeitada'];
const TPC=['Final','Parcial','Anual','Relatório de gestão'];
const GINST=[
['Identificação',[{k:'tipo',l:'Tipo de instrumento',t:'sel',o:Object.entries(INST)},{k:'esfera',l:'Esfera',t:'sel',o:[['','A definir'],['federal','Federal'],['estadual','Estadual'],['municipal','Municipal']]},{k:'numero',l:'Número'},{k:'ano',l:'Ano ou exercício'},{k:'orgao',l:'Órgão que emitiu'},{k:'publicadoEm',l:'Publicação',t:'date'},{k:'assinadoEm',l:'Assinatura',t:'date'},{k:'alcance',l:'Quais emendas seguem este instrumento',t:'sel',o:[['','Só as que citam o número dele ou forem vinculadas'],['geral','Todas as emendas deste tipo no exercício']]},{k:'exercicios',l:'Exercícios a que se aplica (vazio: o ano do instrumento)'}]],
['Prazo de execução',[{k:'inicio',l:'Início da vigência',t:'date'},{k:'fim',l:'Fim da vigência, se houver data',t:'date'},{k:'execN',l:'Ou prazo de execução',t:'num'},{k:'execUn',l:'Em',t:'sel',o:UN},{k:'execBase',l:'Contado de',t:'sel',o:Object.entries(BASE).filter(b=>b[0]!=='fim')}]],
['Prestação de contas',[{k:'pcData',l:'Data limite, se houver',t:'date'},{k:'pcN',l:'Ou prazo para prestar contas',t:'num'},{k:'pcUn',l:'Em',t:'sel',o:UN},{k:'pcBase',l:'Contado de',t:'sel',o:Object.entries(BASE)},{k:'pcOnde',l:'Onde prestar contas (órgão ou sistema)'},{k:'docsPC',l:'Documentos exigidos, um por linha',t:'area',w:1}]],
['Regras de uso do recurso',[{k:'regras',l:'O que o instrumento permite e exige',t:'area',w:1},{k:'vedacoes',l:'O que o instrumento proíbe',t:'area',w:1},{k:'obs',l:'Observações',t:'area',w:1}]]];
const CINST=GINST.flatMap(g=>g[1]);
/* k: campo, l: rótulo, t: tipo, w: largura total */
const GRUPOS=[
['Identificação',[{k:'esfera',l:'Esfera',t:'sel',o:[['','A definir'],['federal','Federal'],['estadual','Estadual'],['municipal','Municipal']]},{k:'numero',l:'Número da emenda'},{k:'processo',l:'Número do processo SEI'},{k:'ano',l:'Ano (competência)'},{k:'anoExec',l:'Exercício de execução'},{k:'autor',l:'Parlamentar'},{k:'partido',l:'Partido'},{k:'tipo',l:'Tipo de emenda',t:'sel',o:TIPOE},{k:'categoria',l:'Categoria (MAC, PAP ou Entidades)',t:'sel',o:CATS.map(c=>[c,c?catL(c):'A definir'])},{k:'modalidade',l:'Modalidade do repasse',t:'sel',o:MODAL},{k:'dotacao',l:'Dotação orçamentária',w:1},{k:'situacao',l:'Situação',t:'sel',o:SIT},{k:'sitFNS',l:'Situação no InvestSUS'},{k:'tipoRec',l:'Tipo no InvestSUS'},{k:'objeto',l:'Objeto',t:'area',w:1}]],
['Processo administrativo',[{k:'procAdm',l:'Número do processo administrativo'},{k:'procAdmData',l:'Data de abertura do processo',t:'date'},{k:'procAdmSetor',l:'Setor responsável pelo processo'},{k:'procAdmAssunto',l:'Assunto do processo',t:'area',w:1}]],
['Valores',[{k:'valor',l:'Valor da emenda',t:'rs'},{k:'custeio',l:'Parte em custeio',t:'rs'},{k:'capital',l:'Parte em capital ou investimento',t:'rs'},{k:'contrapartida',l:'Contrapartida prevista',t:'rs'}]],
['Beneficiário e execução',[{k:'beneficiario',l:'Beneficiário'},{k:'cnpj',l:'CNPJ do beneficiário'},{k:'area',l:'Área (saúde, educação…)'},{k:'concedente',l:'Órgão concedente'},{k:'executor',l:'Secretaria ou órgão executor'}]],
['Instrumento e conta',[{k:'instTipo',l:'Tipo de instrumento',t:'sel',o:[['','Pela esfera e modalidade'],['convenio','Termo de convênio'],['fundo','Portaria fundo a fundo'],['portaria','Portaria'],['loa','LOA'],['termo','Termo de fomento ou colaboração']]},{k:'instId',l:'Instrumento que rege a execução',t:'sel',get o(){return[['','Automático, pelo cadastro da emenda'],...all('inst').map(i=>[i.id,nomeI(i)])]}},{k:'instrumento',l:'Número citado no documento (portaria, convênio, plano de ação)'},{k:'banco',l:'Banco'},{k:'agencia',l:'Agência'},{k:'conta',l:'Conta específica'}]],
['Resolução da CIB',[{k:'cibNumero',l:'Número da resolução'},{k:'cibData',l:'Data da resolução',t:'date'},{k:'cibPub',l:'Publicação no Diário Oficial',t:'date'},{k:'proposta',l:'Número da proposta'},{k:'cibValor',l:'Valor aprovado pela CIB',t:'rs'},{k:'cibObjeto',l:'O que a CIB aprovou',t:'area',w:1}]],
['Datas e prazos',[{k:'indicadaEm',l:'Data da indicação',t:'date'},{k:'inicio',l:'Início da execução',t:'date'},{k:'fim',l:'Vencimento próprio, se diferente do instrumento',t:'date'},{k:'fimProrrogado',l:'Novo vencimento após prorrogação',t:'date'},{k:'prorrogacao',l:'Ato que prorrogou'},{k:'prazoPC',l:'Prazo próprio da prestação de contas',t:'date'},{k:'comunicadoEm',l:'Comunicação à Câmara e aos Tribunais de Contas',t:'date'},{k:'obs',l:'Observações',t:'area',w:1}]]];
GRUPOS.splice(2,0,['Entidade e parceria (Lei 13.019/2014)',[{k:'representante',l:'Representante legal da entidade'},{k:'termoNumero',l:'Número do termo de fomento ou colaboração'},{k:'termoData',l:'Assinatura do termo',t:'date'},{k:'termoPub',l:'Publicação do extrato do termo',t:'date'},{k:'gestor',l:'Gestor da parceria'},{k:'comissao',l:'Comissão de monitoramento e avaliação'}]]);
const CAMPOS=GRUPOS.flatMap(g=>g[1]),CP=Object.fromEntries(CAMPOS.map(c=>[c.k,c]));
/* CNPJ do Fundo Municipal de Saúde de Vilhena: emenda para a própria Secretaria (atenção básica, CAF, UBS) é execução direta. */
const FMS='21467008000132',dg=v=>String(v||'').replace(/\D/g,'');
const PROPRIA=/secretaria|fundo municipal|prefeitura|municipio de|unidade basica|\bubs\b|\bcaf\b|central de abastecimento|vigilancia|centro especializado em reabilitacao|hospital municipal|policlinica|\bcaps\b|samu|\bupa\b|atencao (primaria|basica)|saude basica|laboratorio municipal|farmacia (basica|municipal)/;
/* Emenda municipal destinada a associação ou outra OSC: segue a Lei 13.019/2014 e o decreto municipal (Dec. 59.646/2023). */
const oscDe=e=>e.esfera==='municipal'&&e.modalidade!=='Execução direta'&&(/^(Termo de (fomento|colabora)|Acordo de coopera)/.test(e.modalidade||'')||!!e.beneficiario&&!dg(e.cnpj).startsWith('21467')&&!PROPRIA.test(norm(e.beneficiario)));
/* Na municipal não há processo SEI, só o processo administrativo. A resolução da CIB também não se aplica. Os dados da parceria só aparecem para OSC. */
const gruposDe=e=>{const mu=e.esfera==='municipal',osc=mu&&oscDe(e),mo=L=>e.modalidade&&!L.includes(e.modalidade)?[...L,e.modalidade]:L;return GRUPOS.filter(([g])=>mu?g!=='Resolução da CIB'&&(osc||!/^Entidade/.test(g)):!/^Entidade/.test(g)).map(([g,cs])=>[g,cs.filter(c=>e.esfera==='federal'||!['sitFNS','tipoRec'].includes(c.k)).filter(c=>!mu||c.k!=='processo').map(c=>!mu?c:c.k==='autor'?{...c,l:'Vereador'}:c.k==='tipo'?{...c,o:['Impositiva']}:c.k==='modalidade'?{...c,l:osc?'Modalidade da parceria (Lei 13.019/2014)':c.l,o:mo(osc?MODOSC:MODMUN)}:c)])};

/* O sistema é do Município de Vilhena: emenda de outro município não entra. */
const OUTROS='alta floresta,alto alegre,alto paraiso,alvorada,ariquemes,buritis,cabixi,cacaulandia,cacoal,campo novo,candeias do jamari,castanheiras,cerejeiras,chupinguaia,colorado do oeste,corumbiara,costa marques,cujubim,espigao d oeste,espigao do oeste,governador jorge teixeira,guajara mirim,itapua do oeste,jaru,ji parana,machadinho,ministro andreazza,mirante da serra,monte negro,nova brasilandia,nova mamore,nova uniao,novo horizonte,ouro preto do oeste,parecis,pimenta bueno,pimenteiras,porto velho,presidente medici,primavera de rondonia,rio crespo,rolim de moura,santa luzia,sao felipe,sao francisco do guapore,sao miguel do guapore,seringueiras,teixeiropolis,theobroma,urupa,vale do anari,vale do paraiso'.split(',');
const foraDe=x=>{const m=norm(x.municipio).replace(/ ro$/,''),b=norm(x.beneficiario),o=norm(x.objeto),de=t=>OUTROS.some(n=>new RegExp('\\b'+n+'\\b').test(t));if(/vilhena/.test(m+' '+b))return false;if(m&&(de(m)||m.split(' ').length<5&&!/rondonia|estad|fund|secretaria|hospital|prefeitura/.test(m)))return true;if(de(b))return true;return!/vilhena/.test(o)&&new RegExp('(municip\\w+|municipal|prefeitura|cidade|regional) (de saude )?d[eo] ('+OUTROS.join('|')+')\\b').test(o)};

let agenda=()=>{};
/* ---------- armazenamento ---------- */
const COLS=['emenda','mov','doc','inst','etapa','pc','foto','log'];
const S=Object.fromEntries(COLS.map(c=>[c,new Map()]));
let DB=null,ASSETS=null,DL=null,IA=null,IAIMG=false,modo='init',IDB=null;
const all=c=>[...S[c].values()],get=(c,id)=>S[c].get(id);
const limpo=o=>JSON.parse(JSON.stringify(o));
const idb=(st,mode,fn)=>new Promise((ok,ko)=>{const t=IDB.transaction(st,mode),q=fn(t.objectStore(st));t.oncomplete=()=>ok(q&&q.result);t.onerror=()=>ko(t.error)});
async function abrirLocal(){IDB=await new Promise((ok,ko)=>{const q=indexedDB.open('controle-emendas',1);q.onupgradeneeded=()=>{q.result.createObjectStore('dados');q.result.createObjectStore('arquivos')};q.onsuccess=()=>ok(q.result);q.onerror=()=>ko(q.error)});
 const rs=await idb('dados','readonly',s=>s.getAll());(rs||[]).forEach(r=>S[r.c]?.set(r.o.id,r.o))}
async function grava(c,o){try{if(DB)await DB.doc(c+'/'+o.id).set(limpo(o));else if(IDB)await idb('dados','readwrite',s=>s.put({c,o:limpo(o)},c+'/'+o.id));else throw Error('armazenamento indisponível')}catch(e){toast('Não foi possível gravar: '+(e.message||e.code),7000);throw e}}
async function put(c,o,acao,det){o={...o};if(!o.id){o.id=uid();o.criadoEm=new Date().toISOString()}o.alteradoEm=new Date().toISOString();await grava(c,o);S[c].set(o.id,o);if(acao)await registra(acao,rotulo(c,o),o.emendaId||(c==='emenda'?o.id:''),det);agenda();return o}
async function del(c,id){try{if(DB)await DB.doc(c+'/'+id).delete();else await idb('dados','readwrite',s=>s.delete(c+'/'+id))}catch(e){toast('Não foi possível excluir: '+(e.message||e.code));throw e}S[c].delete(id);agenda()}
async function registra(acao,ref,emendaId,det){const o={id:uid(),em:new Date().toISOString(),acao,ref,emendaId:emendaId||'',det:det||'',...(self.SITE?.nome?{por:self.SITE.nome}:{})};await grava('log',o);S.log.set(o.id,o)}
const nomeE=e=>!e.numero?`Emenda sem número${e.ano?' ('+e.ano+')':''}`:`Emenda ${e.numero}${e.ano&&!String(e.numero||'').includes(e.ano)?'/'+e.ano:''}`;
const nomeI=i=>i?`${INST[i.tipo]||'Instrumento'} ${i.numero||(i.tipo==='loa'?'':'sem número')}${i.ano&&!String(i.numero||'').includes(i.ano)?(i.numero?'/':'')+i.ano:''}`.trim():'';
/* Identificação da emenda em todas as telas: valor e parlamentar. */
const idE=e=>`${e.valor?money(e.valor):'Valor não informado'}${e.autor?' de '+e.autor:', parlamentar não informado'}`;
const rotulo=(c,o)=>c==='inst'?nomeI(o):c==='pc'?'Prestação de contas '+o.tipo.toLowerCase()+(o.referencia?' '+o.referencia:''):c==='etapa'?'Etapa: '+o.descricao:c==='emenda'?nomeE(o)+(o.esfera?' ('+ESF[o.esfera].toLowerCase()+')':''):c==='mov'?`${MOV[o.tipo]} ${money(o.valor)}`:o.nome;

/* ---------- cálculos e alertas ---------- */
const movsDe=id=>all('mov').filter(m=>m.emendaId===id).sort((a,b)=>String(a.data).localeCompare(String(b.data)));
const docsDe=id=>all('doc').filter(d=>(d.emendas||[]).includes(id));
/* O mesmo empenho ou nota costuma aparecer em vários papéis do processo. Vale uma vez só nas somas, e a pessoa pode dizer que não é repetido. */
/* Texto escrito de outro jeito ou número com zero a mais não é divergência. */
const LEVE=['objeto','area','dotacao','executor','concedente','beneficiario','autor','partido','banco','cibObjeto','procAdm','procAdmData','procAdmSetor','procAdmAssunto'];
const semZero=v=>String(v||'').split(/\D+/).map(x=>x.replace(/^0+/,'')).filter(Boolean).join('.');
const divVale=(e,d)=>!LEVE.includes(d.k)&&!(['proposta','processo','agencia','conta'].includes(d.k)&&(x=>x&&x===semZero(e[d.k]))(semZero(d.v)));
const dig=v=>(String(v||'').match(/\d{3,}/)||[''])[0].replace(/^0+/,'');
function repetidos(L){const V={},R=new Set();for(const m of[...L].sort((a,b)=>(a.data?0:1)-(b.data?0:1)||String(a.criadoEm).localeCompare(String(b.criadoEm)))){const cp=m.tipo==='contrapartida'&&(chave(m.cnpj)||norm(m.favorecido));if(m.naoRep||!cp&&(!['empenho','liquidacao','recebimento'].includes(m.tipo)||!dig(m.numero)))continue;const k=[m.tipo,cp||dig(m.numero),r2(m.valor)].join('|');if(V[k])R.add(m.id);else V[k]=1}return R}
const movsOk=id=>{const L=movsDe(id),R=repetidos(L);return L.filter(m=>!R.has(m.id))};
function calc(e){const ms=movsOk(e.id),t=k=>soma(ms.filter(m=>m.tipo===k),m=>m.valor);const o={};for(const k in MOV)o[k]=t(k);o.contraPaga=r2(soma(ms.filter(m=>contraPg(m,ms)),m=>m.valor));o.gasto=r2(o.pagamento+o.contraPaga);o.saldo=r2(o.recebimento+o.rendimento+o.contrapartida-o.gasto-o.tarifa-o.devolucao);return o}
/* Contrapartida lançada para um fornecedor que tem empenho ou nota é pagamento feito com ela, não depósito na conta. */
const mesmoF=(a,b)=>chave(a.cnpj)&&chave(b.cnpj)?chave(a.cnpj)===chave(b.cnpj):!!norm(a.favorecido)&&norm(a.favorecido)===norm(b.favorecido);
const contraPg=(m,L)=>m.tipo==='contrapartida'&&L.some(x=>['empenho','liquidacao'].includes(x.tipo)&&mesmoF(x,m));
const encerrada=e=>['Cancelada','Contas aprovadas'].includes(e.situacao);
/* ---------- controle automático pelo instrumento ----------
   Federal: portaria. Estadual fundo a fundo: portaria. Estadual convênio: termo de convênio. Municipal: LOA do exercício. */
const OBASE={...BASE,'':'Sem data fixa',antesfim:'Antes do vencimento da execução',fim:'Depois do vencimento da execução'};
const familia=t=>t==='fundo'?'portaria':t;
const nki=s=>((String(s||'').match(/\d[\d.]*/)||[''])[0]).replace(/\D/g,'').replace(/^0+/,'');
const exige=e=>e.instTipo&&INST[e.instTipo]?[e.instTipo]:e.esfera!=='estadual'?RITO[e.esfera]||[]:e.modalidade==='Fundo a fundo'?['fundo']:/conv/i.test(e.modalidade||'')?['convenio']:/^Termo/.test(e.modalidade||'')?['termo']:RITO.estadual;
const aceita=(e,i)=>{const x=exige(e);return i.tipo!=='outro'&&(!i.esfera||!e.esfera||i.esfera===e.esfera)&&(!x.length||x.some(t=>familia(t)===familia(i.tipo)))};
const exDe=i=>String(i.exercicios||i.ano||'').match(/20\d\d/g)||[];
/* Portaria, convênio ou LOA que o documento cita para a emenda. Número de proposta, plano de ação ou resolução não conta. */
function cita(e){const s=String(e.instrumento||''),t=String(e.ev?.instrumento?.t||''),z=norm(s+' '+t),n=nki(s);if(!n||n.length>7||(/resolucao|plano de acao|proposta/.test(z)&&!/portaria|convenio|termo|\blei\b|\bloa\b/.test(z)))return{n:''};
 const r=/(?:\/|\bde\s)\s*(20\d\d)/,a=(s.match(r)||t.match(r)||[])[1]||'',x=exige(e),tp=x.length===1?x[0]:/portaria/.test(z)?'portaria':/convenio/.test(z)?'convenio':'';
 return{n,a,nome:`${{portaria:'Portaria',fundo:'Portaria',convenio:'Termo de convênio',loa:'LOA',termo:'Termo'}[tp]||'Instrumento'} ${n}${a?'/'+a:''}`,fem:/portaria|fundo|loa/.test(tp)}}
/* Acha o instrumento que rege a emenda. Número citado manda: se ele não estiver cadastrado, nenhum outro entra no lugar. */
function regraDe(e,docs=docsDe(e.id)){const I=all('inst').filter(i=>aceita(e,i)),c=cita(e),um=(L,m)=>L.length===1?{i:L[0],m}:null,dd=D=>I.filter(i=>D.some(d=>(d.insts||[]).includes(i.id))&&!(i.tipo==='loa'&&exA(e)&&i.ano!==exA(e)));let r;
 if(c.n&&(r=um(I.filter(i=>nki(i.numero)===c.n&&(!c.a||!i.ano||c.a===i.ano)),'pelo número citado no documento da emenda')))return r;
 if(e.esfera==='municipal'){if(exA(e)&&(r=I.find(i=>i.tipo==='loa'&&i.ano===exA(e))))return{i:r,m:'pela LOA do exercício '+exA(e)};return{sug:I}}
 if(c.n){r=um(dd(docs.filter(d=>d.id===e.ev?.instrumento?.doc)),'porque veio no mesmo documento');return r||{sug:I}}
 if(r=um(dd(docs),'porque veio no mesmo documento'))return r;
 if(e.esfera&&exige(e).length===1&&e.ano&&(r=um(I.filter(i=>i.alcance==='geral'&&exDe(i).includes(e.ano)&&(i.tipo!=='fundo'||e.modalidade==='Fundo a fundo')),'pela regra geral do exercício '+e.ano)))return r;
 return{sug:I}}
/* O que falta para a emenda ter instrumento. */
/* Emenda municipal: competência (ano) e exercício de execução (anoExec, LOA seguinte). Pedido da Leila, 30/12/2026. */
const exA=e=>e.anoExec||e.ano;
function faltaI(e){if(instDe(e)||!e.esfera)return'';const c=cita(e),x=exige(e);
 if(e.esfera==='municipal')return exA(e)?`Falta a LOA de ${exA(e)}. Anexe a lei e o sistema vincula sozinho.`:'Falta informar o ano da emenda, para o sistema achar a LOA.';
 if(c.n)return`Esta emenda segue ${c.fem?'a':'o'} ${c.nome}, que ainda não está no sistema. Anexe e o sistema vincula sozinho.`;
 if(x.length>1)return'Falta informar a modalidade: fundo a fundo segue a portaria, convênio segue o termo de convênio.';
 return{portaria:'Falta a portaria desta emenda federal. Anexe e o sistema vincula sozinho.',fundo:'Falta a portaria fundo a fundo desta emenda. Anexe e o sistema vincula sozinho, ou escolha uma já cadastrada.',convenio:'Falta o termo de convênio desta emenda. Anexe na ficha dela e o sistema vincula sozinho.',termo:'Falta o termo de fomento ou colaboração desta emenda. Anexe na ficha dela e o sistema vincula sozinho.'}[x[0]]}
/* Obrigações do instrumento, com a data calculada para esta emenda. */
function obrDe(e){const i=instDe(e);return i?(i.obrs||[]).map(o=>{const n=+o.n||0,f=(e.obrF||{})[o.id];let r={d:'',o:'Sem data fixa'};
  if(o.base==='antesfim'){const v=vence(e).d;r=v?{d:somaPrazo(v,-n,o.un),o:`${prazoT(n,o.un)} antes do vencimento, ${fd(v)}`}:{d:'',o:`${prazoT(n,o.un)} antes do vencimento, que ainda não tem data`}}else if(o.base)r=contado(e,i,n,o.un,o.base);
  return{...o,...r,f}}):[]}
const instDe=e=>get('inst',e.instId),pcsDe=id=>all('pc').filter(p=>p.emendaId===id).sort((a,b)=>String(a.prazo||'9').localeCompare(b.prazo||'9')),etapasDe=id=>all('etapa').filter(t=>t.emendaId===id).sort((a,b)=>String(a.prazo||'9').localeCompare(b.prazo||'9'));
const somaPrazo=(d,n,un)=>{if(un==='anos'){n=n*12;un='meses'}if(un!=='meses')return addDays(d,+n);const[y,m,x]=d.split('-').map(Number),t=new Date(y,m-1+ +n,1);t.setDate(Math.min(x,new Date(t.getFullYear(),t.getMonth()+1,0).getDate()));return iso(t)};
const primeiroRec=e=>(movsDe(e.id).find(m=>m.tipo==='recebimento'&&m.data)||{}).data||'';
const semRec=(e,i)=>(i=fixaI(i))&&!primeiroRec(e)&&(i.execBase==='recebimento'&&!i.fim&&!e.fim&&!e.fimProrrogado||(i.obrs||[]).some(o=>o.base==='recebimento'));
function contado(e,i,n,un,base){const d={publicacao:i.publicadoEm,assinatura:i.assinadoEm,recebimento:primeiroRec(e),fim:base==='fim'?vence(e).d:''}[base]||'',b=(BASE[base]||'').toLowerCase();
 return d?{d:somaPrazo(d,n,un),o:`${prazoT(n,un)} a partir de ${fd(d)} (${b})`}:base==='recebimento'?{d:'',o:`${prazoT(n,un)} depois que o recurso for recebido`}:base==='fim'?{d:'',o:`${prazoT(n,un)} depois do vencimento da execução`}:{d:'',o:base?`${prazoT(n,un)}, mas falta a data de: ${b}`:`${prazoT(n,un)}, mas falta dizer a partir de quando`}}
/* Normas já conferidas com a Leila: a Portaria SESAU 830/2026 tem vigência de 1 ano após a liberação do recurso (o 1º repasse recebido). */
const NORMAS=[{re:/^830\D*(2026)?$/,ano:'2026',fix:{execN:1,execUn:'anos',execBase:'recebimento',fim:''}}];
const normaDe=i=>i&&i.tipo!=='loa'&&NORMAS.find(n=>n.re.test(String(i.numero||'').replace(/\s/g,''))&&(!i.ano||String(i.ano)===n.ano||String(i.numero).includes(n.ano)));
const fixaI=i=>{const n=normaDe(i);if(!n)return i;const f={...i,...n.fix};if(self.put&&Object.keys(n.fix).some(k=>String(i[k]??'')!==String(f[k]))&&!fixaI.feito?.[i.id]){(fixaI.feito||={})[i.id]=1;setTimeout(()=>put('inst',f,'Prazo conferido','Vigência de 1 ano após a liberação do recurso').catch(()=>{}),0)}return f};
/* Vencimento da execução: prorrogação, data própria da emenda, depois a regra do instrumento. */
function vence(e){const i=fixaI(instDe(e));if(e.fimProrrogado)return{d:e.fimProrrogado,o:'Prorrogado'+(e.prorrogacao?': '+e.prorrogacao:'')};if(e.fim)return{d:e.fim,o:'Data própria da emenda'};if(!i)return{d:'',o:'Sem instrumento vinculado'};
 if(i.fim)return{d:i.fim,o:'Vigência: '+nomeI(i)};if(+i.execN)return contado(e,i,i.execN,i.execUn,i.execBase);
 if(i.tipo==='loa'&&/^20\d\d$/.test(i.ano||''))return{d:i.ano+'-12-31',o:'Fim do exercício da LOA'};return{d:'',o:'O instrumento está sem prazo de execução'}}
function vencePC(e){const i=fixaI(instDe(e));if(e.prazoPC)return{d:e.prazoPC,o:'Data própria da emenda'};if(!i)return{d:'',o:'Sem instrumento vinculado'};if(i.pcData)return{d:i.pcData,o:nomeI(i)};if(+i.pcN)return contado(e,i,i.pcN,i.pcUn,i.pcBase);return{d:'',o:'O instrumento está sem prazo de prestação de contas'}}
const pcAberta=p=>['A elaborar','Em elaboração'].includes(p.situacao),pcFinal=e=>pcsDe(e.id).find(p=>p.tipo==='Final');
const pctFin=e=>e.valor?calc(e).pagamento/e.valor:null;
const pctFis=e=>{const T=etapasDe(e.id).filter(t=>+t.previsto&&t.grupo!=='meta');if(!T.length||T.every(t=>t.plano)&&!T.some(t=>+t.realizado))return null;const w=T.every(t=>+t.vPrev)?t=>+t.vPrev:()=>1;return T.reduce((s,t)=>s+w(t)*Math.min(1,(+t.realizado||0)/t.previsto),0)/T.reduce((s,t)=>s+w(t),0)};
/* ---------- plano de trabalho x executado ----------
   Cada item do plano guarda em execs o que foi empenhado e o que foi entregue com nota. */
const planoDe=id=>all('etapa').filter(t=>t.emendaId===id&&t.plano).sort((a,b)=>(+a.ordem||999)-(+b.ordem||999));
const somaEx=(t,f,k)=>r2((t.execs||[]).filter(x=>x.fase===f).reduce((s,x)=>s+(+x[k]||0),0));
const linhasPlano=e=>planoDe(e.id).filter(t=>t.grupo!=='meta').map(t=>{const qP=+t.previsto||0,vP=+t.vPrev||0,qE=somaEx(t,'empenho','qtd'),vE=somaEx(t,'empenho','valor'),qX=somaEx(t,'entrega','qtd'),vX=somaEx(t,'entrega','valor');return{t,qP,vP,qE,vE,qX,vX,falta:Math.max(0,r2(qP-qX)),p:qP?qX/qP:vP?vX/vP:0,sit:qP&&qX>qP?'Acima do previsto':qP&&qX>=qP?'Concluído':qX||vX?'Em parte':qE||vE?'Empenhado':'Não iniciado'}});
const semItem=(e,tipo)=>{const X=planoDe(e.id).flatMap(t=>t.execs||[]).filter(x=>x.fase===(tipo==='empenho'?'empenho':'entrega'));return movsOk(e.id).filter(m=>m.tipo===tipo).map(m=>({m,falta:r2(m.valor-X.filter(x=>x.movId?x.movId===m.id:dig(x.numero)&&dig(x.numero)===dig(m.numero)).reduce((s,x)=>s+(+x.valor||0),0))})).filter(x=>x.falta>.01)};
const totPlano=e=>{const L=linhasPlano(e),c=calc(e),exe=Math.max(c.liquidacao,r2(L.reduce((s,x)=>s+x.vX,0))),itens=r2(L.reduce((s,x)=>s+x.vP,0)),decl=r2((+e.valor||0)+(+e.contrapartida||0)),prev=decl||itens;return{L,c,prev,itens,difP:itens&&Math.abs(itens-prev)>1?r2(itens-prev):0,exe,emp:Math.max(c.empenho,r2(L.reduce((s,x)=>s+x.vE,0))),pago:c.gasto,falta:Math.max(0,r2(prev-exe))}};
const fornec=e=>{const G={},M=movsOk(e.id);for(const m0 of M)if(['empenho','liquidacao','pagamento'].includes(m0.tipo)||contraPg(m0,M)){const m=m0.tipo==='contrapartida'?{...m0,tipo:'pagamento'}:m0;const k=chave(m.cnpj)||norm(m.favorecido)||'?',g=G[k]||={n:m.favorecido||'Fornecedor não informado',cnpj:m.cnpj||'',empenho:0,liquidacao:0,pagamento:0};g[m.tipo]=r2(g[m.tipo]+m.valor)}return Object.values(G).sort((a,b)=>b.empenho-a.empenho||b.liquidacao-a.liquidacao)};
const pct=v=>v===null?'Não informado':(v*100).toFixed(1).replace('.',',').replace(',0','')+'%';
/* Conclusão: 100% se encerrada; senão, a execução física das etapas; sem etapas, o valor pago. */
/* Regra da Leila (30/12/2026): 100% só quando todas as etapas estão cumpridas, inclusive a documentação e a prestação de contas. Execução feita com documento faltando fica em 99%. */
const docsOk=e=>{const c=checklist(e);return!!c.total&&c.feitos>=c.total};
function conclusao(e){if(['Concluída','Executada','Contas aprovadas'].includes(e.situacao)&&(e.situacao==='Contas aprovadas'||docsOk(e)))return{v:1,o:'todas as etapas cumpridas'};const x=execucao(e);if(x.v>=1&&!docsOk(e))return{v:.99,o:'execução feita; falta documentação ou prestação de contas'};return x}
function execucao(e){if(['Concluída','Executada','Em prestação de contas','Contas aprovadas'].includes(e.situacao))return{v:1,o:'execução encerrada'};/* Execução financeira: o que já foi pago da emenda e da contrapartida sobre o total. Vale a maior entre a física e a financeira, para o círculo andar com a execução. */
 const f=pctFis(e),c=calc(e),T=(+e.valor||0)+(+e.contrapartida||0),fin=T?Math.min(1,((c.pagamento||0)+(c.contraPaga||0))/T):0;if(f!==null&&f>=fin&&!(planoDe(e.id).length&&semItem(e,'liquidacao').length))return{v:Math.min(1,f),o:planoDe(e.id).length?'pelos itens do plano já entregues':'pelas etapas realizadas'};return{v:fin,o:'pelo valor já pago'}}
const tresMeses=d=>!!d&&somaPrazo(d,-3,'meses')<=today();
/* Entidade (OSC): prestação de contas que vence em até 90 dias fica em vermelho, para cobrar a entidade. */
const pcEnt=e=>{if(!oscDe(e)||encerrada(e))return'';const f=pcFinal(e);if(f&&!pcAberta(f))return'';return f?.prazo||vencePC(e).d||''};
const critPC=e=>tresMeses(pcEnt(e));
const critica=e=>executando(e)&&tresMeses(vence(e).d)||critPC(e);
const executando=e=>!encerrada(e)&&!['Concluída','Executada','Em prestação de contas'].includes(e.situacao);
/* av: antecedência do aviso em dias; 90 = regra dos três meses do vencimento da execução, em vermelho */
function prazos(e){if(encerrada(e))return[];const P=[],ad=(d,t,av=30)=>d&&P.push({d,t,e,av});
 if(executando(e)){ad(vence(e).d,'Vencimento da execução',90);for(const t of etapasDe(e.id))if(!(+t.previsto&&+t.realizado>=+t.previsto))ad(t.prazo,'Etapa: '+t.descricao)}
 const f=pcFinal(e);if(!f||pcAberta(f))ad(f?.prazo||vencePC(e).d,oscDe(e)?'Prestação de contas da entidade (cobrar a entidade)':'Prestação de contas final',oscDe(e)?90:60);
 for(const p of pcsDe(e.id)){if(p!==f&&pcAberta(p))ad(p.prazo,rotulo('pc',p));if(p.situacao==='Em diligência')ad(p.prazoDilig,'Resposta à diligência da prestação de contas')}
 for(const o of obrDe(e))if(!o.f&&o.d&&!(o.cond&&o.d<today()))ad(o.d,o.t+(o.cond?', se for o caso':''));
 if(e.esfera==='federal'&&e.modalidade==='Transferência especial'&&!e.comunicadoEm){const r=primeiroRec(e);if(r)ad(addDays(r,30),'Comunicar o recebimento à Câmara e aos Tribunais de Contas (LC 210/2024, art. 8º, parágrafo único)')}
 return P}
function alertas(e){const A=[],c=calc(e),h=today();if(e.situacao==='Cancelada')return A;
 if(!e.conferida)A.push(['v','Cadastro automático ainda não conferido.']);
 if(!e.esfera)A.push(['a','Esfera não identificada no documento. Informe se é federal, estadual ou municipal.']);
 if(!e.categoria)A.push(['v','Falta informar a categoria: MAC ou PAP.']);
 for(const d of e.diverg||[])if(divVale(e,d))A.push(['a',`${CP[d.k]?.l||d.k}: o cadastro diz "${mostra(d.k,e[d.k])}" e o documento ${d.nome} diz "${mostra(d.k,d.v)}".`]);
 const falta=['numero','autor','objeto','valor','beneficiario'].filter(k=>!e[k]);if(falta.length)A.push(['v','Falta informar: '+falta.map(k=>CP[k].l.toLowerCase()).join(', ')+'.']);
 const i=instDe(e),rt=exige(e),fi=faltaI(e);
 if(fi)A.push(['a',fi]);
 if(i&&cita(e).n&&i.tipo!=='loa'&&cita(e).n!==nki(i.numero))A.push(['v',`O documento da emenda cita ${cita(e).nome}, mas ela está vinculada a ${nomeI(i)}.`]);
 if(i){if(rt.length&&!rt.some(t=>familia(t)===familia(i.tipo)))A.push(['v',`Emenda ${ESF[e.esfera].toLowerCase()} vinculada a ${INST[i.tipo].toLowerCase()}. O esperado é ${rt.map(t=>INST[t].toLowerCase()).join(' ou ')}.`]);if(i.esfera&&e.esfera&&i.esfera!==e.esfera)A.push(['a','A esfera do instrumento é diferente da esfera da emenda.']);if(!i.conferida)A.push(['v',`As regras de ${nomeI(i)} foram lidas pelo sistema e ainda não foram conferidas.`])
  if(executando(e)&&!vence(e).d)A.push(semRec(e,i)?['v',`O prazo ainda não começou a contar: ${vence(e).o}. Quando o recurso entrar, informe o recebimento e as datas aparecem.`]:['a','Sem data de vencimento da execução. '+vence(e).o+'.']);const f=pcFinal(e);if(vence(e).d&&!encerrada(e)&&!f?.prazo&&(!f||pcAberta(f))&&!vencePC(e).d)A.push(['v','Sem prazo de prestação de contas. '+vencePC(e).o+'.'])}
 if(e.esfera==='estadual'&&e.modalidade==='Fundo a fundo'&&!e.cibNumero&&!encerrada(e))A.push(['v','Falta a resolução da CIB que aprovou o plano de trabalho. Anexe na ficha desta emenda e o sistema preenche os dados dela.']);
 if(+e.cibValor&&+e.valor&&Math.abs(e.cibValor-e.valor)>.01)A.push(['a',`A CIB aprovou ${money(e.cibValor)} e o cadastro da emenda diz ${money(e.valor)}.`]);
 if(foraDe(e))A.push(['a','Esta emenda parece ser de outro município. O sistema é só para as de Vilhena. Confira o beneficiário ou exclua.']);
 const vd=vence(e).d,dep=vd?movsDe(e.id).filter(m=>m.tipo==='pagamento'&&m.data>vd).length:0;if(dep)A.push(['a',`${dep} pagamento(s) depois do vencimento da execução (${fd(vd)}). Confira se o instrumento admite.`]);
 for(const p of pcsDe(e.id)){const ft=(p.itens||[]).filter(x=>!x.doc).length;if(ft&&!(p.auto&&pcAberta(p)&&executando(e)&&!tresMeses(vence(e).d))&&!['Aprovada','Aprovada com ressalvas'].includes(p.situacao))A.push(['v',`${rotulo('pc',p)}: ${ft} documento(s) exigido(s) ainda sem anexo.`]);if(p.situacao==='Rejeitada')A.push(['a',rotulo('pc',p)+' rejeitada.'])}
 if(c.recebimento&&!e.conta)A.push(['v','Recurso recebido sem conta específica informada.']);
 if((e.custeio||e.capital)&&e.valor&&Math.abs(r2((+e.custeio||0)+(+e.capital||0))-e.valor)>.01)A.push(['v','Custeio mais capital não fecha com o valor da emenda.']);
 if(e.esfera==='federal'&&e.modalidade==='Transferência especial'&&e.valor&&(e.custeio||e.capital)&&(+e.capital||0)/e.valor<.7)A.push(['v','Capital abaixo de 70% nesta transferência especial. A Constituição (art. 166-A, § 5º) exige ao menos 70% em despesas de capital, e a LC 210/2024 (art. 10, XIX) apura isso por autor. Confira o conjunto das emendas do autor.']);
 if(e.valor&&c.recebimento>e.valor+.01)A.push(['v','O recebido é maior que o valor da emenda.']);
 if(c.empenho&&c.pagamento>c.empenho+.01)A.push(['a','Os pagamentos passam do valor empenhado.']);
 if(c.saldo<-.01)A.push(['a',`Saldo negativo de ${money(-c.saldo)}: saiu mais do que entrou.`]);
 const sd=movsDe(e.id).filter(m=>m.tipo==='pagamento'&&!m.docId).length;if(sd)A.push(['v',`${sd} pagamento(s) sem documento anexado.`]);
 for(const p of prazos(e)){const n=dias(h,p.d);if(n<0)A.push(['a',`${p.t}: venceu em ${fd(p.d)}.`]);else if(p.av===90?tresMeses(p.d):n<=p.av)A.push([p.av===90?'a':'v',`${p.t}: vence em ${fd(p.d)} (${n} dia(s)).${p.av===90&&e.valor?' Pago até agora: '+pct(pctFin(e))+' do valor.':''}`])}
 return A}
/* ---------- checklist de documentos ----------
   f: etapa. c: campos que o documento preenche. m: lançamento que ele comprova. dt: tipo do documento. dica: orientação da leitura. */
const ETAPAS=[['Proposta','doc','Papéis para aprovar o recurso'],['Recurso na conta','moeda','Conta aberta e valor recebido'],['Execução','carrinho','Compra, serviço e pagamento'],['Prestação de contas','selo','O que comprova que tudo foi feito']];
const ITENS={
regra:{f:0,h:'Define os prazos, as obrigações e a prestação de contas.',dica:'É o ato que rege a emenda. Devolva-o em instrumentos, com prazos e obrigações.'},
oficio:{f:0,l:'Ofício ou indicação do parlamentar',h:'Traz quem indicou, o valor e o processo.',dt:'Ofício ou notificação',c:['autor','valor','processo'],s:1},
plano:{f:0,l:'Plano de trabalho',h:'Traz o objeto e quem vai executar.',dt:'Plano de trabalho',c:['objeto','beneficiario','cnpj'],s:1},
declaracao:{f:0,l:'Declaração de ciência da portaria',h:'Assinada pelo gestor do Fundo Municipal de Saúde.',c:['instrumento'],d:1,s:1},
conselho:{f:0,l:'Apresentação do plano ao Conselho Municipal de Saúde',h:'Ata, ofício ou protocolo de entrega ao Conselho.',d:1,s:1},
cib:{f:0,l:'Resolução da CIB',h:'Aprova o plano de trabalho.',dt:'Resolução da CIB',c:['cibNumero','cibData','cibPub','proposta','cibValor'],s:1},
publicacao:{f:0,l:'Publicação do termo no Diário Oficial',h:'Extrato publicado do convênio.',dt:'Publicação oficial',d:1,s:1},
conta:{f:1,l:'Abertura da conta específica',h:'Contrato, ficha ou extrato que mostre banco, agência e conta.',c:['banco','agencia','conta'],s:1,dica:'Procure o banco, a agência e o número da conta do titular.'},
repasse:{f:1,l:'Comprovante do recurso recebido',h:'Ordem bancária ou extrato com o crédito. É daqui que os prazos começam a contar.',dt:'Ordem bancária ou repasse',m:'recebimento',dica:'Lance em movimentos o crédito do repasse, com a data em que entrou.'},
contrapartida:{f:1,l:'Comprovante da contrapartida',h:'Depósito da parte do Município.',m:'contrapartida',dica:'Lance em movimentos o depósito da contrapartida, com data e valor.'},
notifica:{f:1,l:'Aviso do recebimento ao Conselho Municipal de Saúde',h:'Ofício com cópia do plano de trabalho.',d:1,s:1,obr:/(notific|avis|comunic).*conselho/},
comunica:{f:1,l:'Comunicação à Câmara e aos Tribunais de Contas',h:'Prazo de 30 dias do recebimento (LC 210/2024, art. 8º).',c:['comunicadoEm'],d:1,s:1},
licitacao:{f:2,l:'Licitação ou contrato',h:'Pregão, ata, dispensa ou contrato com o fornecedor.',d:1,s:1},
empenho:{f:2,l:'Notas de empenho',h:'Pode anexar várias.',dt:'Nota de empenho',m:'empenho',v:1,dica:'Lance em movimentos o empenho, com número, data, valor e favorecido.'},
nota:{f:2,l:'Notas fiscais',h:'Pode anexar várias.',dt:'Nota fiscal',m:'liquidacao',v:1,dica:'Lance em movimentos a liquidação, com número, data, valor e favorecido.'},
pagamento:{f:2,l:'Comprovantes de pagamento',h:'Pode anexar vários. O círculo da conclusão cresce com eles.',dt:'Comprovante de pagamento',m:'pagamento',v:1,dica:'Lance em movimentos o pagamento, com data, valor e favorecido.'},
extrato:{f:2,l:'Extratos bancários',h:'Um por mês, com os rendimentos.',dt:'Extrato bancário',v:1,dica:'Lance em movimentos os créditos, rendimentos, tarifas e pagamentos do extrato.'},
o_estatuto:{f:0,g:'Documentos da entidade',l:'Estatuto social registrado e alterações',h:'Dec. 59.646/2023, art. 28, I; Lei 13.019/2014, art. 33.',dt:'Documento da entidade (OSC)'},
o_ata:{f:0,g:'Documentos da entidade',l:'Ata de eleição da diretoria atual',h:'Lei 13.019/2014, art. 34, V (exigida pelo art. 28 do decreto).',dt:'Documento da entidade (OSC)'},
o_dirig:{f:0,g:'Documentos da entidade',l:'Relação dos dirigentes, com RG, CPF, endereço, telefone e e-mail',h:'Dec. 59.646/2023, art. 28, VIII.',dt:'Documento da entidade (OSC)'},
o_rep:{f:0,g:'Documentos da entidade',l:'Documento pessoal do representante legal',h:'RG, CPF ou CNH de quem assina pela entidade.',dt:'Documento da entidade (OSC)'},
o_cnpj:{f:0,g:'Documentos da entidade',l:'Cartão CNPJ',h:'Cadastro ativo há pelo menos 1 ano (Dec. 59.646/2023, art. 28, II).',dt:'Documento da entidade (OSC)',c:['cnpj']},
o_end:{f:0,g:'Documentos da entidade',l:'Comprovante de funcionamento no endereço',h:'Conta de luz, água ou contrato de aluguel (art. 34, VII).',dt:'Documento da entidade (OSC)'},
o_cfed:{f:0,g:'Documentos da entidade',l:'Certidão conjunta federal (Receita Federal e PGFN)',h:'Dec. 59.646/2023, art. 28, IV. Precisa estar válida.',dt:'Documento da entidade (OSC)',val:1},
o_cest:{f:0,g:'Documentos da entidade',l:'Certidão negativa estadual',h:'O decreto municipal não exige. Guarde se a entidade apresentou.',dt:'Documento da entidade (OSC)',val:1,opc:1},
o_cmun:{f:0,g:'Documentos da entidade',l:'Certidão negativa municipal',h:'Dec. 59.646/2023, art. 28, VII. Precisa estar válida.',dt:'Documento da entidade (OSC)',val:1},
o_fgts:{f:0,g:'Documentos da entidade',l:'Certificado de regularidade do FGTS',h:'Dec. 59.646/2023, art. 28, V. Precisa estar válido.',dt:'Documento da entidade (OSC)',val:1},
o_cndt:{f:0,g:'Documentos da entidade',l:'Certidão negativa de débitos trabalhistas',h:'Dec. 59.646/2023, art. 28, VI. Precisa estar válida.',dt:'Documento da entidade (OSC)',val:1},
o_exp:{f:0,g:'Documentos da entidade',l:'Comprovação de experiência de pelo menos 1 ano',h:'Parcerias anteriores, relatórios de atividades, declarações de órgãos ou conselhos (Dec. 59.646/2023, art. 28, III).',dt:'Documento da entidade (OSC)'},
o_decl:{f:0,g:'Documentos da entidade',l:'Declaração de que não incorre nas vedações do art. 39',h:'Do representante legal, com as vedações descritas (Dec. 59.646/2023, art. 28, IX).',dt:'Documento da entidade (OSC)'},
o_d29:{f:0,g:'Documentos da entidade',l:'Declaração sobre dirigentes e remuneração',h:'Sem membro de Poder ou parente nos dirigentes e sem pagar essas pessoas com o recurso (Dec. 59.646/2023, art. 29).',dt:'Documento da entidade (OSC)'},
o_inst:{f:0,g:'Documentos da entidade',l:'Declaração sobre instalações e condições materiais',h:'Ou previsão de contratar ou adquirir com o recurso (Dec. 59.646/2023, art. 28, XII).',dt:'Documento da entidade (OSC)'},
o_cons:{f:0,g:'Documentos da entidade',l:'Registro no conselho de políticas públicas',h:'CMS, CMAS ou CMDCA, conforme a área.',dt:'Documento da entidade (OSC)',opc:1},
o_parT:{f:0,g:'Celebração da parceria',l:'Parecer técnico',h:'Lei 13.019/2014, art. 35, V, e Dec. 59.646/2023, art. 31.',d:1},
o_parJ:{f:0,g:'Celebração da parceria',l:'Parecer jurídico',h:'Art. 35, VI.',d:1},
o_termo:{f:0,g:'Celebração da parceria',l:'Termo de fomento ou colaboração assinado',h:'Sem chamamento público, por ser emenda (art. 29).',c:['termoNumero','termoData'],d:1},
o_gestor:{f:0,g:'Celebração da parceria',l:'Designação do gestor e da comissão de monitoramento',h:'Portaria do Município (art. 35, V, g e h).',c:['gestor','comissao'],d:1},
o_pub:{f:0,g:'Celebração da parceria',l:'Extrato do termo publicado',h:'O termo só vale depois da publicação (art. 38).',c:['termoPub'],dt:'Publicação oficial',d:1},
o_reo:{f:3,l:'Relatório de execução do objeto',h:'Atividades e metas cumpridas (art. 66, I, e Decreto municipal 59.646/2023).',d:1},
o_ref:{f:3,l:'Relatório de execução financeira',h:'Receitas, despesas e conciliação do extrato (art. 66, II).',d:1}};
/* O que identifica cada documento da entidade, pelo nome do arquivo ou pelo texto. */
const OSCK=[['o_inst',/declarac.{0,200}(instalac|condicoes materiais)/],['o_d29',/declarac.{0,300}(membro de poder|remunerad|conjuge|parente|dirigente)/],['o_decl',/^declarac|declaracao (do representante|de que|art)/],['o_cfed',/(certidao|cnd).{0,80}(federa|receita|pgfn|uniao)|tributos federais|divida ativa da uniao/],['o_fgts',/fgts|crf\b|regularidade do empregador/],['o_cndt',/trabalhist|cndt/],['o_cest',/(certidao|cnd).{0,60}estad|sefin|fazenda estadual|estado de rondonia.{0,80}certid|certid.{0,80}estado de rondonia/],['o_cmun',/(certidao|cnd).{0,60}municip|tributos municipais|fazenda municipal/],['o_cnpj',/cartao cnpj|\bcnpj\b.{0,20}cartao|comprovante de inscricao e de situacao cadastral/],['o_ata',/\bata\b.{0,80}(eleic|posse|diretoria|assembleia)|^ata\b/],['o_estatuto',/estatuto/],['o_dirig',/relacao.{0,30}(dirigent|diretoria|membros)|dirigentes/],['o_rep',/\b(rg|cnh|cpf)\b|carteira (nacional )?de (habilitacao|identidade)|documento pessoal|identidade/],['o_end',/comprovante de (endereco|residencia|funcionamento)|energisa|caerd|conta de (luz|agua|energia)|contrato de (locacao|aluguel)/],['o_decl',/declarac/],['o_exp',/experienci|capacidade tecnica|atestado|relatorio de atividades|portfolio/],['o_cons',/\b(cmdca|cmas|cms)\b|conselho municipal/],['o_parJ',/parecer juridic|procuradoria/],['o_parT',/parecer tecnic/],['o_gestor',/(gestor|comissao) d[ae] (parceria|monitoramento)/],['o_termo',/termo de (fomento|colaboracao)/],['o_reo',/execucao do objeto/],['o_ref',/execucao financeira/]];
const oscK=(nome,texto)=>{const n=norm(nome).replace(/\b(pdf|jpg|jpeg|png)\b/g,''),t=norm(String(texto||'').slice(0,1500));for(const z of[n,t])for(const[k,re]of OSCK)if(re.test(z))return k;return''};
/* Em que item do checklist um documento entra: o que a pessoa escolheu ou, sem escolha, pelo tipo e pelo nome. */
function itensDe(d,e){const x=(d.itens||{})[e.id];if(x)return x;if(d.pcId)return['pc'];if(d.alt?.[e.id])return['alt'];if(d.osc&&ITENS[d.osc])return[d.osc];if(e.instId&&(d.insts||[]).includes(e.instId))return['regra'];const z=norm(d.nome),t=d.tipo;
 if(t==='Resolução da CIB')return['cib'];if(/contrato de relacionamento|abertura d[ea] conta/.test(z+' '+norm(d.resumo)))return['conta'];if(t==='Plano de trabalho')return['plano'];
 if(/declara/.test(z))return[/conselho/.test(z)?'conselho':'declaracao'];if(/conselho|\bcms\b/.test(z))return[/notific|receb|aviso|comunic/.test(z)?'notifica':'conselho'];if(/licita|pregao|dispensa|\bcontrato\b/.test(z)&&t!=='Extrato bancário')return['licitacao'];
 const k=Object.keys(ITENS).find(k=>ITENS[k].dt===t);return[k||(t==='Emenda ou indicação'?'oficio':'outros')]}
const nomeRegra=e=>{const c=cita(e),x=exige(e);return instDe(e)?nomeI(instDe(e)):e.esfera!=='municipal'&&c.n?c.nome:x.length===1?{portaria:'Portaria da emenda',fundo:'Portaria fundo a fundo',convenio:'Termo de convênio',loa:'LOA'+(exA(e)?' de '+exA(e):''),termo:'Termo de fomento ou colaboração'}[x[0]]:'Portaria ou termo de convênio'};
function checklist(e){const i=instDe(e),ff=e.esfera==='estadual'&&(e.modalidade==='Fundo a fundo'||e.instTipo==='fundo'),cv=e.esfera==='estadual'&&(/conv/i.test(e.modalidade||'')||e.instTipo==='convenio'),mu=e.esfera==='municipal',sus=e.modalidade==='Fundo a fundo'||['MAC','PAP'].includes(e.categoria),D=docsDe(e.id),na=e.chkNA||{};
 const os=oscDe(e),KO=Object.keys(ITENS).filter(k=>k[1]==='_'&&ITENS[k].f===0);
 const K=os?['regra','oficio','plano',...KO,'conta','repasse',...(+e.contrapartida?['contrapartida']:[]),'empenho','nota','pagamento','extrato','o_reo','o_ref']:['regra','oficio','plano',...(ff?['declaracao']:[]),...(sus&&!mu&&!cv?['conselho']:[]),...(ff?['cib']:[]),...(cv?['publicacao']:[]),...(mu?[]:['conta','repasse']),...(+e.contrapartida?['contrapartida']:[]),...(sus&&!mu&&!cv?['notifica']:[]),...(e.esfera==='federal'&&e.modalidade==='Transferência especial'?['comunica']:[]),'licitacao','empenho','nota','pagamento',...(mu?[]:['extrato'])];
 const L=K.map(k=>{const t=ITENS[k],docs=k==='regra'?(i?all('doc').filter(d=>(d.insts||[]).includes(i.id)):[]):D.filter(d=>itensDe(d,e).includes(k));return{...t,k,l:k==='regra'?nomeRegra(e):k==='oficio'&&mu?'Emenda ou indicação do vereador':k==='plano'&&os?'Plano de trabalho da entidade (art. 22)':k==='contrapartida'?`${t.l}, ${money(e.contrapartida)}`:t.l,docs,ok:k==='regra'?!!i:docs.length>0||!!t.m&&movsDe(e.id).some(m=>m.tipo===t.m),na:!!na[k]}}).map(x=>{if(!x.val||!x.docs.length)return x;const v=x.docs.map(d=>d.validade).filter(Boolean).sort().pop();return v&&v<today()?{...x,ok:false,venc:v}:{...x,validade:v}});
 const p=pcFinal(e);(p?.itens||[]).forEach((x,n)=>{const d=get('doc',x.doc);L.push({k:'pc:'+n,pc:p.id,f:3,l:x.t.replace(/,? em caso de.*$/i,''),h:/em caso de|se houver|quando houver/i.test(x.t)?x.t.replace(/^.*?(em caso de|se houver|quando houver)/i,(m,a)=>'Só '+a.toLowerCase()):'',opc:/em caso de|se houver|quando houver/i.test(x.t),docs:d?[d]:[],ok:!!d,na:x.doc==='na',d:!!d})});
 const V=L.filter(x=>!x.na&&!(x.opc&&!x.ok)),usados=new Set(L.flatMap(x=>x.docs.map(d=>d.id)));
 return{L,feitos:V.filter(x=>x.ok).length,total:V.length,prox:V.find(x=>!x.ok),outros:D.filter(d=>!usados.has(d.id))}}
const mostra=(k,v)=>{const c=CP[k];if(v===undefined||v===null||v==='')return'';if(k==='esfera')return ESF[v]||v;if(k==='instTipo')return INST[v]||v;if(k==='instId')return nomeI(get('inst',v));if(k==='alcance')return v==='geral'?'Todas as emendas deste tipo no exercício':'';if(k==='execBase'||k==='pcBase')return BASE[v]||'';return c?.t==='rs'?money(v):c?.t==='date'?fd(v):String(v)};
