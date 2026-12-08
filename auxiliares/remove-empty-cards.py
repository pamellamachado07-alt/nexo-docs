from pathlib import Path
p=Path('dist/index.html');s=p.read_text(encoding='utf-8');a=s.index('<div class="my-5');b=s.index('<section class="panel overflow-hidden',a)
s=s[:a]+'<div class="my-5 text-sm text-slate-500"><span id="count" class="font-semibold text-indigo-700">00</span> itens extraídos do documento • Valores preservados, sem cálculos</div>'+s[b:]
p.write_text(s,encoding='utf-8')
