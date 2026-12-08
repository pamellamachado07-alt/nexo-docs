from pathlib import Path
p=Path('dist/index.html');s=p.read_text(encoding='utf-8');a=s.index('function codeFor(');b=s.index('\nfunction suggestions',a)
s=s[:a]+Path('code-cycle.js').read_text(encoding='utf-8')+s[b:]
s=s.replace('title="Trocar código JD por outro da mesma unidade"','title="Percorrer todos os códigos JD desta unidade; MD- por último"')
p.write_text(s,encoding='utf-8')
# Initial assignments now sort numeric codes before other ordinary codes.
t=Path('check.cjs');v=t.read_text(encoding='utf-8')
v+='''
vm.runInContext("items=[];const cycleRow={unit:'CX',code:codeFor('CX')};items.push(cycleRow);const allCX=orderedUnitCodes('CX');const observedCX=[cycleRow.code];for(let i=1;i<allCX.length;i++){cycleRow.code=codeFor('CX',cycleRow);observedCX.push(cycleRow.code)}",context);
assert.equal(vm.runInContext('new Set(observedCX).size',context),vm.runInContext('allCX.length',context));
assert(vm.runInContext('/^\\\\d+$/.test(observedCX[0])',context));
assert(vm.runInContext("observedCX.every((c,i)=>!/^MD-/i.test(c)||observedCX.slice(i).every(x=>/^MD-/i.test(x)))",context));
assert(vm.runInContext("items.push({unit:'CX',code:allCX.find(c=>c!==cycleRow.code)});let occupied=items[1].code;let valid=true;for(let i=0;i<allCX.length*2;i++){cycleRow.code=codeFor('CX',cycleRow);if(cycleRow.code===occupied)valid=false}valid",context));
console.log('Reprocessamento CX: todas as opções percorridas sem alternância prematura, numéricos primeiro, MD- por último e sem duplicar itens.');
'''
t.write_text(v,encoding='utf-8')
print('Ciclo completo por unidade instalado.')
