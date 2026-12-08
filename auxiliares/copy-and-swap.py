from pathlib import Path
p=Path('dist/index.html');s=p.read_text(encoding='utf-8')
a=s.index('function codeFor(');b=s.index('\nfunction suggestions',a)
s=s[:a]+'''function codeFor(u,exclude){let used=new Set(items.filter(x=>x!==exclude).map(x=>x.code));let available=(jdDatabase[u]||[]).filter(c=>!used.has(c)&&c!==exclude?.code);let regular=available.filter(c=>!c.toUpperCase().includes('MD'));return (regular.length?regular:available)[0]||exclude?.code||''}
'''+s[b:]
s=s.replace("<td class=\"font-mono\">${readCell(r.code)}</td>","<td class=\"font-mono\">${readCell(r.code)}<button data-swap=\"${i}\" title=\"Escolher outro código JD da mesma unidade\" class=\"btn secondary mt-2 text-indigo-700 whitespace-nowrap\"><i class=\"fa-solid fa-rotate\"></i> Reprocessar JD</button></td>")
s=s.replace("[r.description,r.brand,r.lot,displayDate(r.fab),displayDate(r.val)]","[descriptionOnly(r.description),r.brand,r.lot,displayDate(r.fab),displayDate(r.val)]")
s=s.replace('function productText(r){','function descriptionOnly(text){return String(text??\'\').replace(/^\\s*(?:[A-Z]{1,5}[-.]?)?\\d[\\d./-]*\\s+[-–—]\\s*/,\'\').trim()}\nfunction productText(r){')
# Strip source identifier from description while retaining it in the provenance.
s=s.replace("row.generated=generated;row.code=codeFor(row.unit)","row.generated=generated;row.documentCode=(row.description.match(/^\\s*((?:[A-Z]{1,5}[-.]?)?\\d[\\d./-]*)\\s+[-–—]\\s*/)||[])[1]||'';row.description=descriptionOnly(row.description);row.code=codeFor(row.unit)")
s=s.replace("$('rows').onclick=async e=>{let copy=e.target.closest('[data-copy-row]');if(copy)await copyProduct(items[+copy.dataset.copyRow],+copy.dataset.copyRow)};","""$('rows').onclick=async e=>{let swap=e.target.closest('[data-swap]');if(swap){let row=items[+swap.dataset.swap],old=row.code,next=codeFor(row.unit,row);if(next===old){status(`Não há outro código disponível para ${row.unit} sem repetir os demais itens.`);return}row.code=next;render();status(`Código JD trocado para ${next}, mantendo a unidade ${row.unit}.`);return}let copy=e.target.closest('[data-copy-row]');if(copy)await copyProduct(items[+copy.dataset.copyRow],+copy.dataset.copyRow)};""")
s=s.replace('Somente visualização. Copiar linha inclui apenas:','Dados somente para visualização; apenas o código JD pode ser reprocessado. Copiar linha, sem códigos:')
s=s.replace('Copiar 5 colunas','Copiar 5 colunas, sem código')
p.write_text(s,encoding='utf-8')
t=Path('check.cjs');v=t.read_text(encoding='utf-8').replace('data-(?:edit|swap|delete)','data-(?:edit|delete)')
v+="\nassert.equal(vm.runInContext(\"productText({description:'2189 - ALCOOL',brand:'PROLINK',lot:'L1',fab:'2026-08-03',val:'2029-08-03'})\",context),'ALCOOL\\tPROLINK\\tL1\\t03/08/2026\\t03/08/2029');\n"
v+="assert.equal(vm.runInContext(\"items=[{code:jdDatabase.CX[0],unit:'CX'}];let r=items[0];let c=codeFor(r.unit,r);c!==r.code&&jdDatabase.CX.includes(c)\",context),true);\n"
t.write_text(v,encoding='utf-8')
print('Cópia sem identificador e reprocessamento de JD instalados.')
