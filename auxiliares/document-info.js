function extractDocumentInfo(text){
  const lines=String(text||'').split(/\r?\n/).map(s=>s.replace(/\s+/g,' ').trim()).filter(Boolean);
  const clean=s=>String(s||'').replace(/\s+(?:CNPJ|CPF|INSCRI[CÇ][AÃ]O|TELEFONE|FONE|C[ÓO]D(?:IGO)?\.?|DATA|ENDERE[CÇ]O)\s*[:/].*$/i,'').trim();
  let info={client:'',number:'',total:null};
  for(let line of lines){let match=line.match(/^(?:CLIENTE|COMPRADOR|CONTRATANTE|[ÓO]RG[AÃ]O(?:\s+(?:REQUISITANTE|COMPRADOR))?|ENTIDADE|DESTINAT[AÁ]RIO(?:\s*\/\s*REMETENTE)?)\s*[:\-]\s*(.+)$/i);if(match&&!info.client)info.client=clean(match[1]);}
  if(!info.client){let index=lines.findIndex(l=>/^DESTINAT[AÁ]RIO\s*(?:\/\s*REMETENTE)?$/i.test(l));if(index>=0){let part=lines.slice(index+1,index+6);let label=part.findIndex(l=>/NOME\s*\/?\s*RAZ[AÃ]O\s+SOCIAL/i.test(l));if(label>=0){let candidate=part[label].replace(/^.*?NOME\s*\/?\s*RAZ[AÃ]O\s+SOCIAL\s*[:\-]?\s*/i,'');if(candidate&&!/CNPJ|CPF|DATA/i.test(candidate))info.client=clean(candidate);else if(part[label+1]&&!/^[\d./\-\s]+$/.test(part[label+1]))info.client=clean(part[label+1]);}}}
  // Public purchase documents identify the buying institution in their letterhead.
  if(!info.client){let candidate=lines.slice(0,12).find(l=>/^(?:FUNDO\s+(?:MUNICIPAL|ESTADUAL)|PREFEITURA\s+|MUNIC[IÍ]PIO\s+DE\s+|SECRETARIA\s+(?:MUNICIPAL|ESTADUAL|DE)\s+|C[AÂ]MARA\s+MUNICIPAL|HOSPITAL\s+)/i.test(l));if(candidate)info.client=candidate.replace(/\s+P[AÁ]G(?:INA)?\s*[:.]?\s*\d+.*$/i,'').trim();}
  const numberPatterns=[/(?:AUTORIZA[CÇ][AÃ]O\s+(?:DE\s+)?COMPRA|ORDEM\s+(?:DE\s+)?COMPRA|PEDIDO(?:\s+DE\s+COMPRA)?|NOTA\s+FISCAL(?:\s+ELETR[ÔO]NICA)?|NOTA\s+DE\s+EMPENHO|EMPENHO|ATA\s+(?:DE\s+)?REGISTRO\s+(?:DE\s+)?PRE[CÇ]O[S]?)\s*[-–:]?\s*(?:N(?:[ÚU]MERO|[º°O.]|[.º°O]\.)?\s*[:.\-]?\s*)?([0-9][0-9./-]*)\b/i,/(?:N[ÚU]MERO\s+DO\s+DOCUMENTO|N[º°.]?\s*DOCUMENTO)\s*[:\-]?\s*([0-9][0-9./-]*)/i];
  for(let regex of numberPatterns){let found=lines.map(l=>l.match(regex)).find(Boolean);if(found){info.number=found[1];break}}
  if(!info.number){let nfe=lines.findIndex(l=>/DANFE|NF-?E\b/i.test(l));if(nfe>=0){let found=lines.slice(nfe,nfe+20).map(l=>l.match(/^N[º°.O]?\s*[:.]?\s*(\d[\d.]*)\b/i)).find(Boolean);if(found)info.number=found[1]}}
  const moneyPattern='(-?(?:\\d{1,3}(?:\\.\\d{3})+|\\d+)(?:,\\d{2,6})|-?\\d+\\.\\d{2})';
  const labels=[['VALOR\\s+TOTAL\\s+DA\\s+NOTA|VALOR\\s+(?:TOTAL\\s+)?DO\\s+DOCUMENTO|TOTAL\\s+(?:DO|DA)\\s+(?:PEDIDO|NOTA|DOCUMENTO)',3],['TOTAL\\s+GERAL|TOTAL\\s+A\\s+PAGAR|VALOR\\s+GLOBAL',2],['TOTAL\\s+DOS\\s+PRODUTOS|VALOR\\s+TOTAL\\s+DOS\\s+PRODUTOS|VALOR\\s+TOTAL\\s+DO\\s+PEDIDO',1]];
  let candidates=[];for(let [label,priority] of labels){let regex=new RegExp('(?:'+label+')\\s*[:=\\-]?\\s*(?:R\\$\\s*)?'+moneyPattern,'i');for(let [index,line] of lines.entries()){let match=line.match(regex);if(match)candidates.push({priority,index,value:number(match[1])});else if(new RegExp('^(?:'+label+')\\s*[:=\\-]?\\s*$','i').test(line)){let next=lines[index+1]?.match(new RegExp('^(?:R\\$\\s*)?'+moneyPattern+'$'));if(next)candidates.push({priority,index,value:number(next[1])})}}}
  candidates.sort((a,b)=>b.priority-a.priority||b.index-a.index);if(candidates.length&&Number.isFinite(candidates[0].value))info.total=candidates[0].value;
  return info;
}
function showDocumentInfo(info){$('documentClient').textContent=info.client||'Não identificado';$('documentNumber').textContent=info.number||'Não identificado';$('documentTotal').textContent=info.total===null?'Não identificado':money(info.total)}
