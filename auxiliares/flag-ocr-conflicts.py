from pathlib import Path
p=Path('dist/index.html');s=p.read_text(encoding='utf-8')
s=s.replace("code:'',source:block.map", "code:'',documentCode:get('documentCode'),source:block.map")
s=s.replace("row.documentCode=(row.description.match", "row.documentCode=row.documentCode||(row.description.match")
# The expression already ends with ||''; preserve source identifiers in separate fields.
s=s.replace("}else{text+='\\n\\n--- Leitura complementar da imagem ---\\n'+ocrText}","}else{compareReadings(result,ocrResult);text+='\\n\\n--- Leitura complementar da imagem ---\\n'+ocrText}")
helper='''function compareReadings(primary,secondary){const clean=s=>String(s||'').normalize('NFD').replace(/[\\u0300-\\u036f]/g,'').replace(/[^a-z0-9]/gi,'').toUpperCase();let byCode=new Map(secondary.rows.filter(r=>r.documentCode).map(r=>[r.documentCode,r]));for(let row of primary.rows){let other=byCode.get(row.documentCode);if(!other)continue;for(let key of ['qty','price','total'])if(row[key]!==null&&other[key]!==null&&row[key]!==other[key]){row[key]=null;row.warnings.push(`${key}: leituras diferentes entre texto e imagem`)}for(let key of ['unit','brand'])if(row[key]&&other[key]&&clean(row[key])!==clean(other[key])){row[key]='';row.warnings.push(`${key}: leituras diferentes entre texto e imagem`)}if(clean(row.description)!==clean(other.description))row.warnings.push('Descrição: conferir com a imagem original')}}
'''
s=s.replace('function tableQuality(',helper+'function tableQuality(')
s=s.replace("${String(i+1).padStart(2,'0')}</td>","${String(i+1).padStart(2,'0')}${r.warnings?.length?`<span class=\"block mt-2 text-rose-600\" title=\"${esc(r.warnings.join('; '))}\">⚠</span>`:''}</td>")
s=s.replace("'Valores extraídos, sem recálculo'","r.warnings?.join('; ')||'Valores extraídos, sem recálculo'")
p.write_text(s,encoding='utf-8')
print('Campos com leituras conflitantes são sinalizados; números não são inferidos.')
