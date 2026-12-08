from pathlib import Path
import re
p=Path('dist/index.html');s=p.read_text(encoding='utf-8')
s,n=re.subn(r'<div class="grid grid-cols-3 gap-4 my-5">.*?</div></div>','<div class="my-5 text-sm text-slate-500"><span id="count" class="font-semibold text-indigo-700">00</span> itens extraídos do documento • Valores preservados, sem cálculos</div>',s,count=1);assert n==1
s,n=re.subn(r'<section class="panel p-5 mb-5" aria-label="Conferência obrigatória dos valores">.*?</section>','',s,count=1);assert n==1
s,n=re.subn(r'<tfoot>.*?</tfoot>','',s,count=1);assert n==1
a=s.index('function render(){');b=s.index("$('empty').hidden",a)
s=s[:a]+"function render(){$('count').textContent=String(items.length).padStart(2,'0');"+s[b:]
s=s.replace("${Math.abs(r.qty*r.price-r.total)>.02?'⚠ Total divergente':'Catálogo JD • por unidade'}","${r.code?'Catálogo JD • por unidade':'Sem código disponível nesta unidade'}")
a=s.index('let n=items.length+2;');b=s.index("ws['!autofilter']",a);s=s[:a]+s[b:]
s=s.replace("Math.abs(r.qty*r.price-r.total)>.02?'Divergência: quantidade × unitário ≠ total':''","'Valores extraídos, sem recálculo'")
a=s.index('// Exact decimal arithmetic');b=s.index('function displayDate',a)
s=s[:a]+'''const previousChange=$('rows').onchange;$('rows').onchange=e=>{if(e.target.dataset.key==='code'){let r=items[+e.target.dataset.i];if(!(jdDatabase[r.unit]||[]).includes(e.target.value)){status('Use somente um código do catálogo enviado, correspondente à unidade deste item.');render();return}}previousChange(e)};
const previousClick=$('rows').onclick;$('rows').onclick=async e=>{let copy=e.target.closest('[data-copy-row]');if(copy){await copyProduct(items[+copy.dataset.copyRow],+copy.dataset.copyRow);return}previousClick(e)};
'''+s[b:]
a=s.index("for(let id of ['copy','export'])");b=s.index('</script>',a);s=s[:a]+s[b:]
s=s.replace('02</span> Confira os dados extraídos','02</span> Dados extraídos do documento').replace('itens para conferir','itens extraídos')
s=s.replace('Conferência antes de exportar','Copie uma linha ou exporte os dados').replace('Menos digitação. Mais conferência.','Os dados do seu documento, organizados.').replace('Extraia, confira e exporte documentos para Excel com processamento local.','Extraia os dados originais de PDFs e imagens, sem cálculos, diretamente no navegador.')
s=s.replace('Valores numéricos no Excel','Quantidades e preços do arquivo original')
s=s.replace("ws[c+i].z='\"R$\" #,##0.00'","ws[c+i].z='\"R$\" #,##0.00####'")
assert 'financialCheck' not in s and 'items.reduce' not in s and 'r.qty*r.price' not in s
p.write_text(s,encoding='utf-8')
enh=s[s.index('const previousChange='):s.rindex('</script>')];Path('enhancements.js').write_text(enh,encoding='utf-8')
test=Path('check.cjs');t=test.read_text(encoding='utf-8');a=t.index("run('1 PRODUTO UN 3 0,10 0,30');");b=t.index("assert.equal(vm.runInContext(\"productText",a)
t=t[:a]+'''run('1 PRODUTO UN 3 0,10 99,00');
assert.equal(vm.runInContext('items[0].total',context),99);
assert.equal(element('export').disabled,false);
assert.equal(element('copy').disabled,false);
assert(!fs.readFileSync('dist/index.html','utf8').includes('financialCheck'));
assert(!fs.readFileSync('dist/index.html','utf8').includes('items.reduce'));
'''+t[b:];t=t.replace('Conferência: centavos exatos, bloqueio de divergências,','Extração sem recálculo ou bloqueio,')
test.write_text(t,encoding='utf-8')
print('Cálculos, somatórios, painel financeiro e bloqueios removidos.')
