from pathlib import Path
import re
p=Path('dist/index.html');s=p.read_text(encoding='utf-8')
# Remove document-changing actions, including older text and modal editors.
for id in ['add','copy','reparse']:
 s,n=re.subn(r'<button id="'+id+r'".*?</button>','',s,count=1);assert n==1,id
s,n=re.subn(r'<details class="panel mt-5 p-5">.*?</details>','''<details class="panel mt-5 p-5"><summary class="text-xs font-semibold cursor-pointer">Visualizar texto extraído do arquivo</summary><p class="text-xs text-slate-500 mt-3">Conteúdo original para consulta, sem edição.</p><textarea id="raw" readonly aria-label="Texto original somente leitura" class="w-full h-52 border rounded-lg mt-3 p-3 text-xs font-mono bg-slate-50" placeholder="O texto extraído aparecerá aqui."></textarea></details><input id="category" type="hidden" value="auto"><input id="baseDate" type="hidden" value="">''',s,count=1);assert n==1
s=s.replace('Clique em Editar para abrir todos os campos, ou altere diretamente na tabela. Use ↻ para trocar o código. Copiar linha: descrição → marca → lote → fabricação → validade.','Somente visualização. Copiar linha inclui apenas: descrição → marca → lote → fabricação → validade.')
s=s.replace('Código & reprocessar','Código JD').replace('Ações / editar','Copiar 5 colunas').replace('min-width:1900px','min-width:1500px')
lines=s.splitlines();kept=[]
for line in lines:
 if line.startswith(("$('rows').onchange=","$('rows').onclick=","$('add').onclick=","$('copy').onclick=",'const previousChange=','const previousClick=','function openItemEditor','const copyClick=','const normalizedHeader=',"$('reparse').onclick=")):
  continue
 if line.startswith('function lock('):
  line="function lock(v){busy=v;for(let id of ['process','clear','export','file','forceOCR'])$(id).disabled=v;$('process').disabled=v||!selected;$('export').disabled=v||!items.length;$('rows').style.pointerEvents=v?'none':''}"
 if line.startswith('function input('):continue
 if line.startswith('function render('):
  line='''function readCell(value,generated=false,date=false){let missing=value===null||value===undefined||value==='';return `<span class="data-cell ${generated?'generated':''} ${missing?'missing':''}">${missing?'Não identificado':esc(date?displayDate(value):value)}</span>`}
function render(){$('count').textContent=String(items.length).padStart(2,'0');$('empty').hidden=!!items.length;$('badge').textContent=items.length?items.length+' itens extraídos':'Aguardando arquivo';$('step2').classList.toggle('active',!!items.length);$('rows').innerHTML=items.map((r,i)=>`<tr><td class="text-slate-400">${String(i+1).padStart(2,'0')}</td><td class="font-mono">${readCell(r.code)}</td><td class="min-w-[260px] max-w-[480px]">${readCell(r.description)}</td><td>${readCell(r.brand)}</td><td>${readCell(r.lot,r.generated.includes('lot'))}</td><td>${readCell(r.fab,r.generated.includes('fab'),true)}</td><td>${readCell(r.val,r.generated.includes('val'),true)}</td><td>${readCell(r.unit)}</td><td>${readCell(r.qty===null?null:fmt(r.qty))}</td><td>${readCell(r.price===null?null:fmt(r.price))}</td><td>${readCell(r.total===null?null:fmt(r.total))}</td><td><button title="Copiar descrição, marca, lote, fabricação e validade do item ${i+1}" data-copy-row="${i}" class="btn primary whitespace-nowrap"><i class="fa-regular fa-copy"></i> Copiar linha</button></td></tr>`).join('');$('export').disabled=!items.length||busy}
$('rows').onclick=async e=>{let copy=e.target.closest('[data-copy-row]');if(copy)await copyProduct(items[+copy.dataset.copyRow],+copy.dataset.copyRow)};'''
 kept.append(line)
s='\n'.join(kept)
# displayDate must be initialized before the initial render (function declarations are hoisted).
# The inline script boundary shares its line with an old handler: retain the boundary only.
s=re.sub(r'</script><script>const previousChange=.*?\n','</script><script>\n',s)
s=s.replace('area.value=text;','area.value=text;area.readOnly=true;')
s=s.replace('Use o mapeamento manual ou adicione os itens.','Consulte o texto original e envie um arquivo mais legível.')
s=s.replace('Consulte o texto extraído ou adicione os itens manualmente.','Consulte o texto original e envie um arquivo mais legível.')
s=s.replace('Nenhum item reconhecido. Revise o texto extraído, reorganize as colunas ou adicione itens manualmente.','Nenhum item reconhecido. Consulte o texto original e envie um arquivo mais legível.')
s=s.replace('</style>','.data-cell{display:block;white-space:pre-wrap;overflow-wrap:anywhere;line-height:1.6;padding:5px;border-radius:5px;min-width:65px}th:nth-child(n+3):nth-child(-n+7){background:#e8edff;color:#3730a3}td:nth-child(n+3):nth-child(-n+7){background:#fafbff}</style>')
assert 'data-edit=' not in s and 'data-delete=' not in s and 'data-swap=' not in s
assert 'openItemEditor' not in s
p.write_text(s,encoding='utf-8')
print('Tabela somente leitura; cópia limitada às cinco colunas.')
