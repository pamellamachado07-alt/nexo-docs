const DESCRIPTION_COPY_LIMIT=180;
function summarizeDescription(value){
  const original=descriptionOnly(value).replace(/\s+/g,' ').trim();
  if(!original)return '';
  const short=s=>s.replace(/\bCOMPRIMIDOS?\b/gi,'COMP').replace(/\bC[AÁ]PSULAS?\b/gi,'CAPS').replace(/\bFRASCOS?\b/gi,'FR').replace(/\bAMPOLAS?\b/gi,'AMP').replace(/\bQUILOGRAMAS?\b/gi,'KG').replace(/\bMILILITROS?\b/gi,'ML').replace(/\bMILIGRAMAS?\b/gi,'MG').replace(/\bCENT[IÍ]METROS?\b/gi,'CM').replace(/\bMIL[IÍ]METROS?\b/gi,'MM').replace(/\bLITROS?\b/gi,'L').replace(/\bCAIXAS?\b/gi,'CX').replace(/\bPACOTES?\b/gi,'PCT').replace(/\bTAMANHO\b/gi,'TAM').replace(/\bEMBALAGEM\s+(?:CONTENDO|COM)\b/gi,'C/').replace(/\bCOM\s+(?=\d)/gi,'C/').replace(/\s+/g,' ').trim();
  let clean=short(original).replace(/\(?\s*OU\s+MELHOR\s*QUALIDADE\s*\)?/gi,'').replace(/\b([\p{L}]+)(\s+\1\b)+/giu,'$1').replace(/\s+([,.;:])/g,'$1').replace(/[,;:]\s*[,;:]/g,',').replace(/\s+/g,' ').trim();
  // Administrative requirements are not product identity; source remains intact.
  let core=clean.split(/\b(?:O\s+PRODUTO\s+DEVER[AÁ]|A\s+EMPRESA\s+(?:VENCEDORA|PARTICIPANTE)|APRESENTAR\s+(?:AS?\s+)?(?:FICHAS?|TAL|JUNTO)|PRODUTO\s+(?:DEVER[AÁ]|NOTIFICADO)|DEVER[AÁ]\s+(?:ESTAR|APRESENTAR)|REGISTRO\s+(?:NA|NO)|CONFORME\s+(?:EDITAL|TERMO))\b/i)[0].replace(/[\s,;:.\-(]+$/,'').trim();
  if(!core)core=clean;
  const specRE=/\b\d+(?:[.,]\d+)?(?:\s*[X×]\s*\d+(?:[.,]\d+)?)*\s*(?:MCG|MG|UI|KG|ML|LT|CM|MM|UNIDADES?|UND|UN|COMP|CAPS|PCT|AMP|G|L|M|H)(?:\s*\/\s*(?:\d+(?:[.,]\d+)?\s*)?(?:MCG|MG|ML|G|L))?\b|\b\d+(?:[.,]\d+)?\s*%|\b(?:CX|PCT|BB|GAL[AÃ]O|FR|AMP)\s*(?:C\s*\/|\/)?\s*\d+(?:[.,]\d+)?(?:\s*(?:UN|UND|ML|L|LT|COMP|CAPS))?\b|\bTAM\s*[:.\-]?\s*(?:PP|GG|EXG|XG|P|M|G|\d+)\b/gi;
  const specs=[...short(original).matchAll(specRE)].map(m=>m[0].replace(/\s+/g,' ').trim()).filter((v,i,a)=>a.findIndex(x=>x.toUpperCase()===v.toUpperCase())===i);
  const crop=(text,max)=>{if(text.length<=max)return text;let chunk=text.slice(0,max+1),last=chunk.lastIndexOf(' ');return (last>0?chunk.slice(0,last):text.slice(0,max)).replace(/[\s,;:.\-/]+$/,'')};
  let result=core;
  // Prefer a concise name plus its specifications over long explanatory clauses.
  if(result.length>125){let clauses=result.split(/(?:\.\s+(?=[A-ZÀ-Ý])|;\s*|,\s*(?=[A-ZÀ-Ý]))/);let name=clauses[0];if(name.length<20&&clauses[1])name+='; '+clauses[1];result=crop(name,110)}
  // Reserve room for measured/presentation details even when they occur late.
  for(const spec of specs){if(result.toUpperCase().includes(spec.toUpperCase()))continue;if(result.length+spec.length+2>DESCRIPTION_COPY_LIMIT){result=crop(result,Math.max(35,DESCRIPTION_COPY_LIMIT-spec.length-2))}if(result.length+spec.length+2<=DESCRIPTION_COPY_LIMIT)result+='; '+spec}
  return crop(result,DESCRIPTION_COPY_LIMIT).trim();
}
