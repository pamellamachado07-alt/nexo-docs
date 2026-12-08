from pathlib import Path
p=Path('dist/index.html');s=p.read_text(encoding='utf-8')
engine=Path('copy-summary.js').read_text(encoding='utf-8')
# Insert functions before the main script so rendering and copying share one formatter.
s=s.replace("<script>\n'use strict';","<script>"+engine+"</script><script>\n'use strict';",1)
s=s.replace('[descriptionOnly(r.description),r.brand,r.lot,displayDate(r.fab),displayDate(r.val)]','[summarizeDescription(r.description),r.brand,r.lot,displayDate(r.fab),displayDate(r.val)]')
s=s.replace('${readCell(r.description)}</td>','${readCell(r.description)}<div class="mt-3 border-t border-indigo-100 pt-2 text-[11px] text-indigo-700"><span class="font-semibold block">Ao copiar · ${summarizeDescription(r.description).length}/180 caracteres</span><span>${esc(summarizeDescription(r.description))}</span></div></td>')
s=s.replace('Copiar linha, sem códigos:','Copiar linha: descrição resumida (até 180 caracteres, sem códigos) → marca → lote → fabricação → validade. Descrição completa acima; resumo na prévia. Campos copiados:')
s=s.replace('copiado: descrição, marca, lote, fabricação e validade.','copiado: descrição resumida (até 180 caracteres), marca, lote, fabricação e validade.')
p.write_text(s,encoding='utf-8')
t=Path('check.cjs');v=t.read_text(encoding='utf-8')
v+='''
context.longDescription='AMACIANTE AMACIANTE DE TECIDOS ALTAMENTE PERFUMADO, P/ CENTRIFUGACAO E CALANDRAGEM, DE USO HOSPITALAR. O PRODUTO DEVERÁ ESTAR NOTIFICADO NA ANVISA. BB 50 LT. A EMPRESA VENCEDORA DEVERÁ APRESENTAR DOCUMENTOS.';
let summary=vm.runInContext('summarizeDescription(longDescription)',context);
assert(summary.length<=180);assert(summary.includes('50 LT'));assert(!summary.includes('APRESENTAR DOCUMENTOS'));assert(!summary.includes('AMACIANTE AMACIANTE'));
assert.equal(vm.runInContext("summarizeDescription('2189 - ALCOOL 96% FRASCO COM 500 MILILITROS')",context),'ALCOOL 96% FR C/ 500 ML');
vm.runInContext('items=[{description:longDescription,brand:"Marca",lot:"L1",fab:"2026-08-03",val:"2029-08-03",unit:"UN",code:"0141",qty:1,price:2,total:2,generated:[]}];render()',context);
assert(element('rows').innerHTML.includes(context.longDescription));
assert.equal(vm.runInContext("productText(items[0]).split('\\t').length",context),5);
assert(vm.runInContext("productText(items[0]).split('\\t')[0].length",context)<=180);
assert.equal(vm.runInContext("dataRows()[0][2]",context),context.longDescription);
console.log('Resumo: limite 180, redução de repetições, especificações, original na tela/exportação e 5 campos copiados OK.');
'''
t.write_text(v,encoding='utf-8')
print('Resumo apenas na cópia: até 180 caracteres; descrição original preservada.')
