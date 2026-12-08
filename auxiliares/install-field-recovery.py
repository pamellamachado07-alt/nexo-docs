from pathlib import Path
p=Path('dist/index.html');s=p.read_text(encoding='utf-8')
helper="""let fieldBoxes={};for(let key of ['description','brand','unit','qty','price','total']){let c=cols.find(c=>c.key===key);if(!c)continue;let first=key==='description'||key==='brand'?block[0]:a.line,last=key==='description'||key==='brand'?block[block.length-1]:a.line;fieldBoxes[key]={x:c.left,y:Math.max(0,first.y-first.h*.75),w:c.right-c.left,h:last.y-first.y+(first.h+last.h)*.75}};"""
needle="let row={description,brand,unit:get('unit').toUpperCase()"
assert needle in s;s=s.replace(needle,helper+"let row={fieldBoxes,description,brand,unit:get('unit').toUpperCase()")
s=s.replace('async function documentPages(',Path('field-recovery.js').read_text(encoding='utf-8')+'\nasync function documentPages(',1)
# Retain only the selected OCR rendering, so targeted crops use the same coordinates.
s=s.replace('best=page;bestQuality=quality','if(variant.toBlob)page.rasterBlob=await new Promise(resolve=>variant.toBlob(resolve,\'image/png\'));best=page;bestQuality=quality')
s=s.replace("$('raw').value=text;showDocumentInfo(info);if(result.rows.length)","if(result.rows.length)await recoverMissingFields(selected,extractedPages,result);$('raw').value=text;showDocumentInfo(info);if(result.rows.length)")
s=s.replace("function render(){$('count')","function render(){updateReadingCoverage();$('count')")
s=s.replace('<section class="panel overflow-hidden">','<div id="readingCoverage" hidden role="status" class="mb-4 rounded-lg border border-indigo-100 bg-white p-3 text-xs text-slate-600"></div><section class="panel overflow-hidden">',1)
p.write_text(s,encoding='utf-8')
print('Recuperação direcionada dos campos ausentes, três variações por trecho e painel de pendências instalados.')
