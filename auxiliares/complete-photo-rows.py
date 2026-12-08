from pathlib import Path
p=Path('dist/index.html');s=p.read_text(encoding='utf-8')
s=s.replace('function numericToken(s){','function unitToken(s){let match=String(s||\'\').trim().match(/^([A-Za-z][A-Za-z./]{0,9})(?:\\s+[-–—|]+)?$/);return match?match[1].toUpperCase():\'\'}\nfunction numericToken(s){')
s=s.replace("let t=String(s).replace(","let t=String(s).trim().replace(/^[—–|]+\\s*|\\s*[—–|]+$/g,'').replace(")
old="(/^\\d+$/.test(cell(a.line,'item'))||(numericToken(cell(a.line,'qty'))!==null&&/^[A-Za-z][A-Za-z/.]{0,9}$/.test(cell(a.line,'unit'))))"
new="(/^\\d+$/.test(cell(a.line,'item'))||(unitToken(cell(a.line,'unit'))&&(numericToken(cell(a.line,'qty'))!==null||['price','total'].every(k=>numericToken(cell(a.line,k))!==null))))"
assert old in s;s=s.replace(old,new)
s=s.replace("unit:get('unit').toUpperCase()","unit:unitToken(get('unit'))")
s=s.replace('h:w.bbox.y1-w.bbox.y0}));return','h:w.bbox.y1-w.bbox.y0,confidence:w.confidence}));return')
# Keep low-confidence numeric reads blank for targeted recovery instead of accepting them silently.
needle="for(let key of ['description','brand','qty','price','total'])if(row[key]"
confidence="for(let key of ['qty','price','total']){let c=cols.find(c=>c.key===key);if(c){let confidences=a.line.words.filter(w=>{let x=w.x+w.w/2;return x>=c.left&&x<c.right&&/[0-9]/.test(w.text)&&Number.isFinite(w.confidence)}).map(w=>w.confidence);if(confidences.length&&Math.min(...confidences)<80){row[key]=null;row.warnings.push(key+': leitura com baixa confiança')}}}"
assert needle in s;s=s.replace(needle,confidence+needle)
s=s.replace("items=[];selected=null;documentDate=null;","items=[];selected=null;if($('openOriginal'))$('openOriginal').disabled=true;documentDate=null;")
p.write_text(s,encoding='utf-8')
print('Linhas com quantidade ilegível preservadas para recuperação, sem juntar produtos.')
