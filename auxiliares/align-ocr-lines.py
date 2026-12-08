from pathlib import Path
p=Path('dist/index.html');s=p.read_text(encoding='utf-8')
a=s.index('function positionedLines(');b=s.index('\nfunction headerColumns',a)
s=s[:a]+'''function positionedLines(words){let lines=[];for(let w of [...words].filter(w=>/[\\p{L}\\p{N}%]/u.test(w.text)).sort((a,b)=>(a.y+a.h/2)-(b.y+b.h/2)||a.x-b.x)){let cy=w.y+w.h/2,line=lines.findLast(l=>Math.abs(l.y-cy)<Math.max(2,Math.min(l.h,w.h)*.75));if(!line){line={y:cy,h:w.h,words:[]};lines.push(line)}line.words.push(w)}for(let l of lines){l.words.sort((a,b)=>a.x-b.x);l.text=l.words.map(w=>w.text).join(' ')}return lines.sort((a,b)=>a.y-b.y)}
'''+s[b:]
s=s.replace("if(tableQuality(ocrResult)>tableQuality(result))","if(!result.rows.length&&ocrResult.rows.length)")
# Keep the original table when it already has identifiable rows; OCR complements metadata.
s=s.replace("'use strict';", "'use strict';",1)
p.write_text(s,encoding='utf-8')
