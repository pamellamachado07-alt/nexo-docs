from pathlib import Path
p=Path('dist/index.html');s=p.read_text(encoding='utf-8')
# Group definitions must initialize before the first render.
s=s.replace('function orderedUnitCodes(unit){',Path('jd-unit-links.js').read_text(encoding='utf-8')+'\nfunction orderedUnitCodes(unit){',1)
s=s.replace("[...new Set(jdDatabase[unit]||[])]","[...new Set(jdUnitSources(unit).flatMap(source=>jdDatabase[source]||[]))]")
s=s.replace('${readCell(r.code)}<button data-swap','${jdCodeCell(r)}<button data-swap')
s=s.replace("clean(row[key])!==clean(other[key])","(key==='unit'?!equivalentJDUnits(row[key],other[key]):clean(row[key])!==clean(other[key]))")
s=s.replace('Códigos vêm do catálogo JD enviado; lote e datas podem ser gerados.','Códigos JD vêm exclusivamente da base fixa enviada, selecionados pela unidade do item e suas equivalências; lote e datas podem ser gerados.')
s=s.replace('Seleção por unidade, sem repetição; MD apenas após esgotar as demais opções.','Seleção pela unidade e equivalências cadastradas (PO → UN autorizado), sem repetição; MD apenas após esgotar as demais opções.')
p.write_text(s,encoding='utf-8')
t=Path('check.cjs');v=t.read_text(encoding='utf-8')
v=v.replace("jdDatabase.FR.filter(c=>!c.includes('MD'))","orderedUnitCodes('FR').filter(c=>!c.includes('MD'))").replace('jdDatabase.FR.map(code=>({code}))',"orderedUnitCodes('FR').map(code=>({code}))").replace('jdDatabase.CX.includes(c)',"orderedUnitCodes('CX').includes(c)")
v+='''
vm.runInContext("items=[]",context);
for(let [source,target] of [['CP','COMP'],['AM','AMP'],['PO','UN']]){context.sourceUnit=source;context.targetUnit=target;assert(vm.runInContext('orderedUnitCodes(sourceUnit).some(c=>(jdDatabase[targetUnit]||[]).includes(c))',context));assert(vm.runInContext("codeFor(sourceUnit)!==''",context));}
assert(vm.runInContext("equivalentJDUnits('AM','AMP')",context));
assert.equal(vm.runInContext("orderedUnitCodes('UNIDADE_INEXISTENTE').length",context),0);
assert(!vm.runInContext("jdCodeCell({unit:'PO',code:'',generated:[]})",context).includes('Não identificado'));
vm.runInContext("items=[{unit:'CP',code:codeFor('CP')},{unit:'COMP',code:''}];items[1].code=codeFor('COMP')",context);
assert(vm.runInContext("items[0].code!==items[1].code",context));
console.log('Base fixa JD: CP/comprimido, AM/ampola, PO→UN autorizado e exclusividade entre unidades equivalentes OK.');
''';t.write_text(v,encoding='utf-8')
print('Associação da base JD por unidade/equivalências instalada, sem consultar códigos do documento.')
