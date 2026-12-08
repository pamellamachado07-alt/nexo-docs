const fs = require('fs');
const path = require('path');
const { createWorker } = require('tesseract.js');

async function run() {
  const file = '/home/antigravity/WhatsApp_Image_2026-11-24_at_09.23.29.jpeg';
  console.log('Loading worker...');
  const worker = await createWorker('por+eng', 1, {
    cachePath: path.resolve('.ocr-cache'),
    logger: m => console.log(m.status, Math.round((m.progress || 0) * 100) + '%')
  });

  try {
    console.log('Recognizing image...');
    const { data } = await worker.recognize(file, {}, { text: true, blocks: true });
    console.log('Recognized text length:', data.text.length);
    console.log('Raw text:\n---');
    console.log(data.text);
    console.log('---\nBlocks count:', (data.blocks || []).length);

    const words = [];
    for (const b of data.blocks || []) {
      for (const p of b.paragraphs || []) {
        for (const l of p.lines || []) {
          for (const w of l.words || []) {
            words.push({
              text: w.text,
              x: w.bbox.x0,
              y: w.bbox.y0,
              w: w.bbox.x1 - w.bbox.x0,
              h: w.bbox.y1 - w.bbox.y0,
              confidence: w.confidence
            });
          }
        }
      }
    }

    const fixture = [{
      text: data.text,
      words: words,
      width: Math.max(...words.map(w => w.x + w.w), 1000),
      height: Math.max(...words.map(w => w.y + w.h), 1000)
    }];

    fs.writeFileSync('gurupi-fixture.json', JSON.stringify(fixture, null, 2));
    console.log(`Saved gurupi-fixture.json with ${words.length} words.`);
  } finally {
    await worker.terminate();
  }
}

run().catch(err => {
  console.error('Error running OCR:', err);
  process.exit(1);
});
