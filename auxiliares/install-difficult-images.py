from pathlib import Path
p=Path('dist/index.html');s=p.read_text(encoding='utf-8')
engine=Path('difficult-images.js').read_text(encoding='utf-8')
s=s.replace('async function documentPages(',engine+'\nasync function documentPages(',1)
s=s.replace('page=await ocrPositioned(canvas);','page=await readDifficultImage(canvas);').replace('else pages.push(await ocrPositioned(file))','else pages.push(await readDifficultImage(file))')
s=s.replace('PDFs com texto ou digitalizados','PDFs, digitalizações e fotos com OCR reforçado')
s=s.replace('PDF, JPG, PNG e outras imagens','PDF, JPG, PNG e outras imagens • Rotação e contraste automáticos')
p.write_text(s,encoding='utf-8')
print('Ampliação, contraste e tentativas em quatro orientações instalados.')
