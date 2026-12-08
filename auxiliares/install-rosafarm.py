from pathlib import Path
p=Path('dist/index.html');s=p.read_text(encoding='utf-8')
a=s.index('function headerColumns(');b=s.index('\nfunction makeRanges',a);s=s[:a]+Path('robust-headers.js').read_text(encoding='utf-8')+s[b:]
s=s.replace('let result=[],reports=[];for(let [pageIndex,page]','let result=[],reports=[],previousColumns=null,previousWidth=null;for(let [pageIndex,page]')
old="if(headerIndex<0){reports.push(`Página ${pageIndex+1}: cabeçalho de itens não reconhecido.`);continue}let cols=makeRanges(headerColumns(lines[headerIndex]),page.width),cell="
new="if(headerIndex<0&&!previousColumns){reports.push(`Página ${pageIndex+1}: cabeçalho de itens não reconhecido.`);continue}let header=headerIndex>=0?headerColumns(lines[headerIndex]):previousColumns.map(c=>({...c,x:c.x*page.width/previousWidth,w:c.w*page.width/previousWidth,center:c.center*page.width/previousWidth}));if(headerIndex>=0){previousColumns=header;previousWidth=page.width}let cols=makeRanges(header,page.width),cell="
assert old in s;s=s.replace(old,new)
s=s.replace('TOTAL DA NOTA|IMPORTA A)','TOTAL DA NOTA|TOTAL\\s*:|N[.º°]?\\s*ITENS?\\s*:|OBSERVA|IMPORTA A)')
# Headings such as DAV and a standalone printed TOTAL are valid document labels.
s=s.replace('AUTORIZA[CÇ][AÃ]O\\s+', 'DAV|AUTORIZA[CÇ][AÃ]O\\s+',1)
s=s.replace("const clean=s=>String(s||'').replace(","const clean=s=>String(s||'').replace(/^\\s*\\d+\\s*[-–]\\s*/,'').replace(/\\s+FANTASIA\\s*:.*$/i,'').replace(",1)
s=s.replace("let candidates=[];for(let [label,priority] of labels)","labels.push(['^TOTAL',1]);let candidates=[];for(let [label,priority] of labels)")
s=s.replace('async function documentPages(file){','async function documentPages(file,forceOCR=false){')
s=s.replace("if($('forceOCR').checked||words.map", "if(forceOCR||$('forceOCR').checked||words.map")
# Re-read the image when hidden PDF text is incomplete. Keep the more complete table.
a=s.index("$('process').onclick=async()=>",s.index('async function documentPages'))
b=s.index('\n</script>',a)
handler='''function tableQuality(result){return result.rows.reduce((score,row)=>score+10+['description','brand','unit','qty','price','total'].filter(k=>row[k]!==null&&row[k]!==undefined&&row[k]!=='').length,0)}
function pagesText(pages){return pages.map(p=>positionedLines(p.words).map(l=>l.text).join('\\n')).join('\\n\\n')}
$('process').onclick=async()=>{if(!selected||busy)return;lock(true);items=[];extractedPages=[];showDocumentInfo({});render();try{extractedPages=await documentPages(selected);let text=pagesText(extractedPages),result=geometryRows(extractedPages),info=extractDocumentInfo(text);const pdf=selected.type==='application/pdf'||/\\.pdf$/i.test(selected.name);if(pdf&&!$('forceOCR').checked&&(!result.rows.length||info.total===null||result.rows.some(r=>r.qty===null||r.price===null||r.total===null))){status('Conferindo a imagem com OCR: o texto embutido está incompleto…',0);try{let ocrPages=await documentPages(selected,true),ocrText=pagesText(ocrPages),ocrResult=geometryRows(ocrPages),ocrInfo=extractDocumentInfo(ocrText);info={client:ocrInfo.client||info.client,number:ocrInfo.number||info.number,total:ocrInfo.total??info.total};if(tableQuality(ocrResult)>tableQuality(result)){extractedPages=ocrPages;result=ocrResult;text=ocrText}else{text+='\\n\\n--- Leitura complementar da imagem ---\\n'+ocrText}}catch(ocrError){status('OCR complementar indisponível: '+ocrError.message)}}$('raw').value=text;showDocumentInfo(info);if(result.rows.length)setExtractedRows(result,text);else{items=[];render();status('O texto foi lido, mas o layout das colunas não foi reconhecido. Nenhum item foi presumido.');$('parseNote').textContent=result.reports.join(' ')}}catch(e){status('Falha na leitura: '+e.message)}finally{if(worker){await worker.terminate().catch(()=>{});worker=null}lock(false)}};'''
s=s[:a]+handler+s[b:]
p.write_text(s,encoding='utf-8')
ignore=Path('.gitignore');ignore.write_text(ignore.read_text()+'\nrosafarm-*.json\nrosafarm-*.png\n.ocr-cache/\n',encoding='utf-8')
print('Cabeçalhos abreviados, DAV, continuidade de páginas e OCR complementar instalados.')
