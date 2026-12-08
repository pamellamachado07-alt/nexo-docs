from pathlib import Path
p=Path('dist/index.html');s=p.read_text(encoding='utf-8')
preview='<div class="mt-3 border-t border-indigo-100 pt-2 text-[11px] text-indigo-700"><span class="font-semibold block">Ao copiar · ${summarizeDescription(r.description).length}/180 caracteres</span><span>${esc(summarizeDescription(r.description))}</span></div>'
assert preview in s;s=s.replace(preview,'')
s=s.replace('Descrição completa acima; resumo na prévia.','Descrição completa na tabela; o resumo é aplicado somente ao copiar.')
s=s.replace('<div class="overflow-x-auto"><table','<div id="tableViewport" class="overflow-x-auto"><table',1)
s=s.replace('</main>','</main><div id="stickyScrollbar" hidden role="region" aria-label="Rolagem horizontal da tabela de produtos" tabindex="0" style="position:fixed;bottom:0;z-index:40;height:26px;overflow-x:scroll;overflow-y:hidden;background:#fff;border:1px solid #dbe2ed;border-radius:8px 8px 0 0;box-shadow:0 -3px 12px #1e293b12"><div id="scrollTrack" style="height:1px"></div></div>')
s=s.replace('</body>','<script>'+Path('sticky-scroll.js').read_text(encoding='utf-8')+'</script></body>')
s=s.replace('</style>','#stickyScrollbar[hidden]{display:none}body{padding-bottom:30px}#stickyScrollbar::-webkit-scrollbar{height:14px}#stickyScrollbar::-webkit-scrollbar-thumb{background:#8c91a5;border-radius:20px;border:3px solid #fff}#stickyScrollbar::-webkit-scrollbar-track{background:#f1f3f8}</style>')
p.write_text(s,encoding='utf-8')
# Unit-level extraction tests skip the separate browser-only scrollbar setup.
for name in ['check.cjs','check-columns.cjs']:
 t=Path(name);v=t.read_text(encoding='utf-8')
 if name=='check.cjs':v=v.replace('for(const script of scripts)vm.runInContext(script,context);',"for(const script of scripts)if(!script.includes('const tableViewport='))vm.runInContext(script,context);")
 else:v=v.replace('vm.runInContext(m[1],ctx);',"if(!m[1].includes('const tableViewport='))vm.runInContext(m[1],ctx);")
 t.write_text(v,encoding='utf-8')
print('Prévia removida; barra horizontal fixa e sincronizada instalada.')
