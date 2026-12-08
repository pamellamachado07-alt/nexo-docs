import json,re
from pathlib import Path
p=Path('dist/index.html'); s=p.read_text(encoding='utf-8')
db=json.loads(Path('jd-catalog.json').read_text(encoding='utf-8'))
for u in list(db):
 db[u]=[c for c in db[u] if c not in ['5725','5687','5732']]
 if u=='NULL': del db[u]
s=re.sub(r"const jdDatabase=.*?;\n",'const jdDatabase='+json.dumps(db,ensure_ascii=False)+";\n",s,count=1)
s=s.replace("const $=id=>document.getElementById(id), units=", "const $=id=>document.getElementById(id), units=")
s=s.replace("'SER','FA'];","'SER','FA',"+','.join(json.dumps(u) for u in db if u not in ['UN','UND','UNID','FR','FRASC','COMP','CPR','AMP','BIS','BISN','CX','PCT','ENV','KG','G','ML','L','M','RL','PAR','SER','FA'])+"];")
start=s.index('function codeFor(');end=s.index('\nfunction suggestions',start)
s=s[:start]+'''function codeFor(u,exclude){let used=new Set(items.filter(x=>x!==exclude).map(x=>x.code));let pool=jdDatabase[u]||[];let available=pool.filter(c=>!used.has(c));let regular=available.filter(c=>!c.toUpperCase().includes('MD'));let candidates=regular.length?regular:available;return candidates.find(c=>c!==exclude?.code)||candidates[0]||''}
'''+s[end:]
s=s.replace("units.join('|')","[...units].sort((a,b)=>b.length-a.length).map(u=>u.replace(/[.*+?^${}()|[\\]\\\\]/g,'\\\\$&')).join('|')")
s=s.replace('Fiel — Documentos para Excel','Nexo Docs — Documentos sob controle')
s=s.replace('fa-file-excel','fa-layer-group')
s=s.replace('fiel<span class="text-emerald-600">.</span>','nexo<span class="text-emerald-600"> docs</span>')
s=s.replace('Inteligência documental','Documentos sob controle').replace('Documento entra. Planilha sai.','Seu documento, organizado.').replace('Seu fluxo, simplificado','Nexo Docs • Central de documentos')
s=s.replace('Do documento ao Excel.<br class="sm:hidden"> Com fidelidade.','Menos tarefas repetitivas.<br class="sm:hidden"> Mais controle.')
s=s.replace('Extraia os itens, confira os detalhes e leve tudo para sua planilha.','Transforme documentos em dados organizados, com cada detalhe no lugar.')
s=s.replace('fiel.','nexo docs').replace('fiel-','nexo-docs-')
s=s.replace('campos em amarelo','campos em azul').replace('Campos em amarelo são sugestões locais: códigos JD ilustrativos, lote e datas geradas.','Campos em azul são sugestões. Códigos vêm do catálogo JD enviado; lote e datas podem ser gerados.')
s=s.replace('JD ilustrativo • conferir','Catálogo JD • por unidade').replace('Código JD (sugerido)','Código JD')
s=s.replace('Códigos JD internos são ilustrativos, sem correspondência com catálogo oficial.','Códigos do catálogo JD fornecido. Seleção por unidade, sem repetição; MD apenas após esgotar as demais opções.')
s=s.replace('emerald','indigo').replace('amber','blue')
for a,b in {'#176f59':'#4f46e5','#125b48':'#4338ca','#172c3c':'#20263d','#e9f4ef':'#eef2ff','#24745c':'#4f46e5','#a36b13':'#4f46e5','#fff9ed':'#eef2ff','#e9f7f0':'#eef2ff','#168364':'#6366f1'}.items():s=s.replace(a,b)
s=s.replace('<th></th></tr></thead>','<th>Ações</th></tr></thead>')
s=s.replace('<td><button title="Excluir item ${i+1}"','<td><button title="Copiar descrição até validade do item ${i+1}" data-copy-row="${i}" class="btn secondary mb-2 text-indigo-700"><i class="fa-regular fa-copy"></i> Copiar linha</button><button title="Excluir item ${i+1}"')
s=s.replace('Clique nos campos para editar. Use ↻ para trocar o código sugerido.','Edite os campos e use ↻ para trocar o código. Copiar linha: descrição → marca → lote → fabricação → validade.')
s=s.replace('</style>', '.generated{color:#4f46e5;background:#eef2ff}.primary{background:linear-gradient(120deg,#4f46e5,#7c3aed)}.tag{background:#eef2ff;color:#4f46e5}#validation[data-ok="true"]{border-color:#a7f3d0;background:#ecfdf5;color:#065f46}#validation[data-ok="false"]{border-color:#fecdd3;background:#fff1f2;color:#9f1239}</style>')
panel='''<section class="panel p-5 mb-5" aria-label="Conferência obrigatória dos valores"><div class="flex flex-wrap gap-4 justify-between items-center"><div><h2 class="font-semibold text-sm">Conferência dos valores</h2><p class="text-xs text-slate-500 mt-1">A exportação e a cópia geral exigem itens e total conferidos. Nenhum valor é ajustado automaticamente.</p></div><label class="text-xs text-slate-500">Total dos produtos no documento (R$)<input id="expectedTotal" inputmode="decimal" placeholder="Ex.: 1.234,56" class="block border rounded-lg p-2 mt-1 w-48"></label></div><label class="flex gap-2 items-center text-xs text-slate-600 mt-4"><input type="checkbox" id="confirmed" class="accent-indigo-600"> Conferi todos os itens, descrições, unidades e valores com o documento original.</label><p class="text-[11px] text-slate-400 mt-2">Use o subtotal dos produtos quando houver frete, impostos ou descontos fora dos itens. O total identificado automaticamente precisa ser confirmado.</p><div id="validation" role="status" aria-live="polite" class="border rounded-lg p-3 text-xs mt-3">Aguardando itens.</div></section>'''
s=s.replace('<section class="panel overflow-hidden">',panel+'<section class="panel overflow-hidden">')
extra=Path('enhancements.js').read_text(encoding='utf-8')
s=s.replace('</body>','<script>'+extra+'</script></body>')
p.write_text(s,encoding='utf-8')
print('Catalogue embedded:',sum(map(len,db.values())),'codes; updated HTML:',len(s))
