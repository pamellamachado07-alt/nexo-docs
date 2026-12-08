function headerColumns(line){
  let cols=[];const add=(key,w)=>{if(!cols.some(c=>c.key===key))cols.push({key,x:w.x,w:w.w,center:w.x+w.w/2})};
  for(let i=0;i<line.words.length;i++){let w=line.words[i],t=normalizeLabel(w.text).replace(/[.:]/g,'');
    if(/^ITEMC[O?]D/.test(t)){let part=w.w*4/t.length;add('item',{...w,w:part});add('documentCode',{...w,x:w.x+part,w:w.w-part})}
    else if(/^ITEM$|^SEQ$/.test(t))add('item',w);
    else if(/QUANT|^[QO]TDE?$|^[QO]TD$|^QDE$|^QTE$/.test(t))add('qty',w);
    else if(/^(UN|UND|UNID|UNIDADE|UM|U\/M)$/.test(t))add('unit',w);
    else if(/PRODUTO|DESCRI|ESPECIF/.test(t))add('description',w);
    else if(/MARCA|FABRICANT/.test(t))add('brand',w);
    else if(/UNIT/.test(t))add('price',w);
    else if(/^TOTAL$/.test(t))add('total',w);
    else if(/^(?:T|V|VL|YO|%|P)DESC/.test(t))add('extra'+i,w);
    else if(/^(T|V|VL|YO|%)$/.test(t)&&/^DESC/i.test(line.words[i+1]?.text||'')){let next=line.words[++i];add('extra'+i,{...w,w:next.x+next.w-w.x})}
    else if(/^DESC$|DESCONTO/.test(t))add('discount',w);
    else if(/^LOTE$/.test(t))add('lot',w);
    else if(/^FAB$|FABRICA/.test(t))add('fab',w);
    else if(/^VAL$|VALIDADE/.test(t))add('val',w);
    else if(/^COD|C[?]D/.test(t))add('documentCode',w);
  }
  return cols.sort((a,b)=>a.center-b.center);
}
