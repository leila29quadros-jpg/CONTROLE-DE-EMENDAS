// Busca no Fundo Nacional de Saúde (consulta pública, sem login) as propostas fundo a fundo de Vilhena/RO e grava fns.json.
import fs from 'fs';
const B='https://consultafns.saude.gov.br/recursos/proposta/',IBGE='110030',UF='RO',ANO0=2024,ANO1=new Date().getFullYear();
const pega=async u=>{for(let i=0;i<4;i++){try{const r=await fetch(B+u,{headers:{accept:'application/json'}});if(r.ok)return(await r.json()).resultado}catch(e){}await new Promise(r=>setTimeout(r,3000*(i+1)))}throw Error('falhou '+u)};
const out=[];
for(let ano=ANO0;ano<=ANO1;ano++){const G=(await pega(`consultar?ano=${ano}&coEsfera=&coMunicipioIbge=${IBGE}&count=100&page=1&sgUf=${UF}`))?.itensPagina||[];
 for(const g of G){if(!/EMENDA/i.test(g.dsTipoRecurso))continue;const L=(await pega(`consultar?ano=${ano}&coEsfera=&coMunicipioIbge=${IBGE}&count=100&page=1&sgUf=${UF}&tpProposta=${encodeURIComponent(g.coTipoProposta)}&tpRecurso=${encodeURIComponent(g.dsTipoRecurso)}`))?.itensPagina||[];
  for(const p of L){const d=await pega(`obter-proposta?nuProposta=${p.nuProposta}`);if(!d)continue;out.push({...d,tipoEmenda:g.dsTipoRecurso.replace(/^EMENDA\s*/i,'')})}}}
fs.writeFileSync('fns.json',JSON.stringify({atualizado:new Date().toISOString(),municipio:'Vilhena/RO',propostas:out}));console.log(out.length,'propostas');
