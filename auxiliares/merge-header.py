from pathlib import Path
p=Path('dist/index.html');s=p.read_text(encoding='utf-8')
helper='''function detectTableHeader(lines){for(let i=0;i<lines.length;i++){let words=[];for(let j=i;j<Math.min(i+3,lines.length);j++){if(j>i&&lines[j].y-lines[j-1].y>Math.max(lines[j].h,lines[j-1].h)*1.5)break;words.push(...lines[j].words);let columns=headerColumns({words:[...words].sort((a,b)=>a.x-b.x)}),keys=columns.map(c=>c.key);if(['description','qty','unit'].every(k=>keys.includes(k))&&(keys.includes('price')||keys.includes('total')))return {index:j,columns}}}return null}
'''
needle="let lines=positionedLines(page.words),headerIndex=lines.findIndex(l=>{let c=headerColumns(l).map(c=>c.key);return ['description','qty','unit'].every(k=>c.includes(k))&&(c.includes('price')||c.includes('total'))});"
assert needle in s
s=s.replace('function geometryRows(pages){',helper+'function geometryRows(pages){')
s=s.replace(needle,"let lines=positionedLines(page.words),detectedHeader=detectTableHeader(lines),headerIndex=detectedHeader?.index??-1;")
s=s.replace('headerIndex>=0?headerColumns(lines[headerIndex]):','headerIndex>=0?detectedHeader.columns:')
s=s.replace("info={client:ocrInfo.client||info.client,number:ocrInfo.number||info.number,total:ocrInfo.total??info.total}","info={client:info.client||ocrInfo.client,number:info.number||ocrInfo.number,total:ocrInfo.total??info.total}")
p.write_text(s,encoding='utf-8')
