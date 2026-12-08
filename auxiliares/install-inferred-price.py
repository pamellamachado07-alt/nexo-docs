from pathlib import Path
p=Path('dist/index.html');s=p.read_text(encoding='utf-8')
s=s.replace('function readCell(',Path('inferred-price.js').read_text(encoding='utf-8')+'\nfunction readCell(',1)
s=s.replace('${readCell(r.price===null?null:fmt(r.price))}','${unitPriceCell(r)}')
s=s.replace('r.unit,r.qty,r.price,r.total])','r.unit,r.qty,unitPriceInfo(r).value,r.total])')
s=s.replace("r.warnings?.join('; ')||'Valores extraídos, sem recálculo']","r.warnings?.join('; ')||'Valores originais preservados',unitPriceProvenance(r)]")
s=s.replace("'Linha original','Observação']","'Linha original','Observação','Origem do valor unitário']")
s=s.replace("if(ws[c+i])ws[c+i].z='\"R$\" #,##0.00####'","if(ws[c+i])ws[c+i].z='\"R$\" #,##0.00########'")
s=s.replace("ws['!autofilter']={ref:","items.forEach((r,i)=>{if(unitPriceInfo(r).inferred&&ws['J'+(i+2)])ws['J'+(i+2)].c=[{a:'Nexo Docs',t:unitPriceProvenance(r)}]});ws['!autofilter']={ref:")
s=s.replace('itens extraídos do documento • Valores preservados, sem cálculos','itens extraídos do documento • Unitário ausente pode ser recuperado por total ÷ quantidade, com identificação')
s=s.replace('Extraia os dados originais de PDFs e imagens, sem cálculos, diretamente no navegador.','Extraia dados de PDFs e imagens no navegador; unitários ausentes podem ser recuperados com identificação de origem.')
p.write_text(s,encoding='utf-8')
t=Path('check.cjs');v=t.read_text(encoding='utf-8');v+='''
context.priceFixture={price:null,qty:350,total:1851.5};
let recovered=vm.runInContext('unitPriceInfo(priceFixture)',context);
assert.equal(recovered.value,5.29);assert.equal(recovered.inferred,true);assert.equal(context.priceFixture.price,null);
assert.equal(vm.runInContext("unitPriceInfo({price:9,qty:350,total:1851.5}).value",context),9);
assert.equal(vm.runInContext("unitPriceInfo({price:0,qty:350,total:1851.5}).inferred",context),false);
for(let qty of [0,null,-2]){context.testQty=qty;assert.equal(vm.runInContext('unitPriceInfo({price:null,qty:testQty,total:10}).value',context),null)}
assert(vm.runInContext("unitPriceCell(priceFixture).includes('Calculado')",context));
vm.runInContext("items=[{...priceFixture,description:'Produto',brand:'Marca',lot:'L1',fab:'2026-01-01',val:'2028-01-01',unit:'FR',code:'0149',generated:[]}];render()",context);
assert.equal(vm.runInContext('dataRows()[0][9]',context),5.29);assert.equal(vm.runInContext('dataRows()[0][8]',context),350);assert.equal(vm.runInContext('dataRows()[0][10]',context),1851.5);
console.log('Unitário ausente: 1851,50 ÷ 350 = 5,29 identificado; original preservado; quantidade zero e ausência de dados tratadas.');
''';t.write_text(v,encoding='utf-8')
print('Unitário ausente recuperado em campo identificado, sem substituir a leitura original.')
