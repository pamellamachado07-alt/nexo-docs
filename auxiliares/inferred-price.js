// Preserve the extracted price. A derived price is a separately identified view.
function unitPriceInfo(row){
  if(typeof row.price==='number'&&Number.isFinite(row.price))return {value:row.price,inferred:false};
  if(typeof row.qty!=='number'||!Number.isFinite(row.qty)||row.qty<=0||typeof row.total!=='number'||!Number.isFinite(row.total)||row.total<0)return {value:null,inferred:false};
  const value=Number((row.total/row.qty).toPrecision(15));
  return Number.isFinite(value)?{value,inferred:true}:{value:null,inferred:false};
}
function unitPriceProvenance(row){let info=unitPriceInfo(row);return info.inferred?`Calculado: total ${fmt(row.total)} ÷ quantidade ${fmt(row.qty)}. Unitário original não identificado; conferir descontos/acréscimos no documento.`:info.value===null?'Unitário não identificado':'Unitário extraído do documento'}
function unitPriceCell(row){let info=unitPriceInfo(row);if(!info.inferred)return readCell(info.value===null?null:fmt(info.value));let display=info.value.toLocaleString('pt-BR',{maximumFractionDigits:10});return `<span class="data-cell generated" title="${esc(unitPriceProvenance(row))}">${esc(display)}</span><span class="block text-[9px] text-indigo-700 mt-1" title="${esc(unitPriceProvenance(row))}">Calculado<br>total ÷ qtd.</span>`}
