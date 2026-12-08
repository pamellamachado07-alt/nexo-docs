from pathlib import Path
p=Path('dist/index.html');s=p.read_text(encoding='utf-8')
nested=s.find('<!doctype html>',1)
if nested>=0:s=s[nested:s.index('</html>',nested)+7]
s=s.replace("tessedit_char_whitelist:['qty','price','total'].includes(key)?'0123456789.,':''","tessedit_char_whitelist:attempt===2&&['qty','price','total'].includes(key)?(key==='qty'?'0123456789.,':'0123456789.,R$S '):''")
s=s.replace("if((!['qty','price','total'].includes(key)&&confidence>=93)||matching.length>=2)","if(confidence>=95||(!['qty','price','total'].includes(key)&&confidence>=93)||matching.length>=2)")
p.write_text(s,encoding='utf-8')
print('Reconhecimento de moeda preservado; variantes numéricas aplicadas só na última tentativa.')
