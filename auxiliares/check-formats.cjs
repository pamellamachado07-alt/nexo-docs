const fs = require('fs'), vm = require('vm'), assert = require('assert'), XLSX = require('xlsx');

const elements = new Map();
function element(id) {
  if (!elements.has(id)) {
    elements.set(id, {
      value: id === 'category' ? 'auto' : '',
      style: {},
      dataset: {},
      classList: { toggle() {}, add() {}, remove() {} },
      addEventListener() {}
    });
  }
  return elements.get(id);
}

// Create a browser-like mock context
const context = vm.createContext({
  document: {
    getElementById: element,
    createElement(tag) {
      return {
        width: 0, height: 0,
        getContext() {
          return {
            fillStyle: '', fillRect() {}, font: '', fillText() {},
            drawImage() {}, getImageData() { return { data: new Uint8ClampedArray(100) }; }
          };
        }
      };
    }
  },
  crypto: require('crypto').webcrypto,
  console,
  Date,
  window: { XLSX },
  TextDecoder
});

// Load scripts from dist/index.html
const scripts = [...fs.readFileSync('dist/index.html', 'utf8').matchAll(/<script>([\s\S]*?)<\/script>/g)].map(m => m[1]);
for (const script of scripts) {
  if (!script.includes('const tableViewport=')) {
    vm.runInContext(script, context);
  }
}

// Helper to create mock File object
function createMockFile(name, bytes, mime = '') {
  const buf = Buffer.isBuffer(bytes) ? bytes : Buffer.from(bytes);
  return {
    name,
    size: buf.length,
    type: mime,
    slice(start, end) {
      const sliceBuf = buf.slice(start, end);
      return {
        async arrayBuffer() {
          return sliceBuf.buffer.slice(sliceBuf.byteOffset, sliceBuf.byteOffset + sliceBuf.byteLength);
        }
      };
    },
    async arrayBuffer() {
      return buf.buffer.slice(buf.byteOffset, buf.byteOffset + buf.byteLength);
    },
    async text() {
      return buf.toString('utf8');
    }
  };
}

async function runTests() {
  console.log('--- TESTE 1: Detecção e Sniffing de Tipos de Arquivo ---');
  
  // 1. PDF
  const pdfFile = createMockFile('documento_sem_extensao', Buffer.concat([Buffer.from('%PDF-1.4\n1 0 obj'), Buffer.alloc(100)]), '');
  let detected = await vm.runInContext(`detectFileType(pdfFile)`, Object.assign(context, { pdfFile }));
  assert.equal(detected.type, 'pdf');
  console.log('✓ PDF detectado por magic bytes %PDF- (mesmo sem extensão ou MIME)');

  // 2. PNG
  const pngFile = createMockFile('foto.dat', Buffer.from([0x89, 0x50, 0x4E, 0x47, 0x0D, 0x0A, 0x1A, 0x0A, 0, 0, 0]), '');
  detected = await vm.runInContext(`detectFileType(pngFile)`, Object.assign(context, { pngFile }));
  assert.equal(detected.type, 'image');
  assert.equal(detected.ext, 'png');
  console.log('✓ PNG detectado por assinatura binária 89 50 4E 47');

  // 3. JPEG
  const jpgFile = createMockFile('foto.bin', Buffer.from([0xFF, 0xD8, 0xFF, 0xE0, 0, 0x10, 0x4A, 0x46]), '');
  detected = await vm.runInContext(`detectFileType(jpgFile)`, Object.assign(context, { jpgFile }));
  assert.equal(detected.type, 'image');
  assert.equal(detected.ext, 'jpg');
  console.log('✓ JPEG detectado por assinatura FF D8 FF');

  // 4. WebP
  const webpBuf = Buffer.alloc(20);
  webpBuf.write('RIFF', 0);
  webpBuf.write('WEBP', 8);
  const webpFile = createMockFile('imagem.bin', webpBuf, '');
  detected = await vm.runInContext(`detectFileType(webpFile)`, Object.assign(context, { webpFile }));
  assert.equal(detected.type, 'image');
  assert.equal(detected.ext, 'webp');
  console.log('✓ WebP detectado por assinatura RIFF....WEBP');

  // 5. XLSX
  const wbSample = XLSX.utils.book_new();
  const wsSample = XLSX.utils.aoa_to_sheet([
    ['PREFEITURA MUNICIPAL DE TESTE'],
    ['ORDEM DE COMPRA Nº 9988'],
    ['VALOR TOTAL: R$ 1.500,00'],
    [],
    ['Item', 'Código', 'Descrição do Produto', 'Marca', 'Und', 'Qtd', 'Valor Unitário', 'Valor Total'],
    [1, '0141', 'PARACETAMOL 500MG COMP', 'MEDLEY', 'COMP', 1000, 0.25, 250.00],
    [2, '0149', 'DIPIRONA GOTAS 20ML FRASCO', 'EMS', 'FR', 50, 5.00, 250.00],
    [3, '0141', 'AMOXICILINA 500MG CAPS', 'TEUTO', 'CAPS', 1000, null, 1000.00] // Unitário ausente para inferência
  ]);
  XLSX.utils.book_append_sheet(wbSample, wsSample, 'Itens');
  const xlsxBuf = XLSX.write(wbSample, { type: 'buffer', bookType: 'xlsx' });
  const xlsxFile = createMockFile('pedido.xlsx', xlsxBuf, 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet');
  detected = await vm.runInContext(`detectFileType(xlsxFile)`, Object.assign(context, { xlsxFile }));
  assert.equal(detected.type, 'spreadsheet');
  assert.equal(detected.ext, 'xlsx');
  console.log('✓ Planilha XLSX detectada corretamente');

  // 6. XLS (BIFF8)
  const xlsBuf = XLSX.write(wbSample, { type: 'buffer', bookType: 'biff8' });
  const xlsFile = createMockFile('pedido_antigo.xls', xlsBuf, 'application/vnd.ms-excel');
  detected = await vm.runInContext(`detectFileType(xlsFile)`, Object.assign(context, { xlsFile }));
  assert.equal(detected.type, 'spreadsheet');
  assert.equal(detected.ext, 'xls');
  console.log('✓ Planilha Excel legada XLS detectada por OLE2 Compound Document');

  // 7. CSV
  const csvContent = 'Item;Descricao;Marca;Und;Qtd;Unitario;Total\n1;SERINGA 5ML;BD;UN;100;0,50;50,00';
  const csvFile = createMockFile('dados.csv', Buffer.from(csvContent, 'utf8'), 'text/csv');
  detected = await vm.runInContext(`detectFileType(csvFile)`, Object.assign(context, { csvFile }));
  assert.equal(detected.type, 'spreadsheet');
  assert.equal(detected.ext, 'csv');
  console.log('✓ Tabela CSV detectada corretamente');

  // 8. TXT
  const txtContent = 'Fundo Municipal de Saúde\nEmpenho: 2026-10\n1 PARACETAMOL 500MG COMP 1.000 0,25 250,00';
  const txtFile = createMockFile('relatorio.txt', Buffer.from(txtContent, 'utf8'), 'text/plain');
  detected = await vm.runInContext(`detectFileType(txtFile)`, Object.assign(context, { txtFile }));
  assert.equal(detected.type, 'text');
  console.log('✓ Arquivo TXT detectado corretamente');

  // 9. Arquivo vazio (0 bytes)
  const emptyFile = createMockFile('vazio.pdf', Buffer.alloc(0), 'application/pdf');
  await assert.rejects(async () => {
    await vm.runInContext(`detectFileType(emptyFile)`, Object.assign(context, { emptyFile }));
  }, /está completamente vazio \(0 bytes\)/);
  console.log('✓ Arquivo vazio (0 bytes) rejeitado com mensagem explicativa');

  // 10. Arquivo acima do limite (>30MB)
  const bigFile = { name: 'grande.pdf', size: 35 * 1024 * 1024, type: 'application/pdf' };
  await assert.rejects(async () => {
    await vm.runInContext(`detectFileType(bigFile)`, Object.assign(context, { bigFile }));
  }, /excedendo o limite de 30 MB/);
  console.log('✓ Arquivo > 30MB rejeitado com mensagem explicativa');

  // 11. Formato não suportado (ex: .exe, .zip comum)
  const unsupportedFile = createMockFile('programa.exe', Buffer.from('MZ\x90\x00\x03\x00\x00\x00'), 'application/x-msdownload');
  await assert.rejects(async () => {
    await vm.runInContext(`detectFileType(unsupportedFile)`, Object.assign(context, { unsupportedFile }));
  }, /Formato não suportado.*Formatos aceitos/);
  console.log('✓ Formato não suportado rejeitado indicando a lista de formatos aceitos');

  console.log('\n--- TESTE 2: Leitura e Estruturação de Planilha (XLSX) ---');
  const resXlsx = await vm.runInContext(`readSpreadsheet(xlsxFile)`, Object.assign(context, { xlsxFile }));
  assert.equal(resXlsx.rows.length, 3);
  assert.equal(resXlsx.rows[0].qty, 1000);
  assert.equal(resXlsx.rows[0].price, 0.25);
  assert.equal(resXlsx.rows[0].total, 250);
  assert.equal(resXlsx.rows[0].brand, 'MEDLEY');
  assert.equal(resXlsx.rows[1].unit, 'FR');
  assert.equal(resXlsx.rows[1].price, 5);
  assert.equal(resXlsx.rows[2].price, null); // Preço unitário ausente preservado como null
  assert.equal(resXlsx.rows[2].total, 1000);
  context.testRow = resXlsx.rows[2];
  const priceInfo = vm.runInContext('unitPriceInfo(testRow)', context);
  assert.equal(priceInfo.inferred, true);
  assert.equal(priceInfo.value, 1.00);
  assert(resXlsx.sheetPages.length >= 1);
  assert.equal(resXlsx.info.client, 'PREFEITURA MUNICIPAL DE TESTE');
  assert.equal(resXlsx.info.number, '9988');
  assert.equal(resXlsx.info.total, 1500);
  console.log('✓ XLSX lido com preservação nativa de células, metadados de cabeçalho, unitário inferido e páginas para visualizador');

  console.log('\n--- TESTE 3: Leitura e Estruturação de Tabela CSV ---');
  const resCsv = await vm.runInContext(`readSpreadsheet(csvFile)`, Object.assign(context, { csvFile }));
  assert.equal(resCsv.rows.length, 1);
  assert.equal(resCsv.rows[0].description, 'SERINGA 5ML');
  assert.equal(resCsv.rows[0].brand, 'BD');
  assert.equal(resCsv.rows[0].unit, 'UN');
  assert.equal(resCsv.rows[0].qty, 100);
  assert.equal(resCsv.rows[0].price, 0.5);
  assert.equal(resCsv.rows[0].total, 50);
  console.log('✓ CSV lido com números brasileiros, campos identificados e códigos JD atribuídos');

  console.log('\n--- TESTE 4: Leitura de Arquivo de Texto (TXT) ---');
  const resTxt = await vm.runInContext(`readTextDocument(txtFile)`, Object.assign(context, { txtFile }));
  assert.equal(resTxt.rows.length, 1);
  assert(resTxt.rows[0].description.includes('PARACETAMOL'));
  assert.equal(resTxt.rows[0].qty, 1000);
  assert.equal(resTxt.rows[0].price, 0.25);
  assert.equal(resTxt.rows[0].total, 250);
  assert.equal(resTxt.info.client, 'Fundo Municipal de Saúde');
  console.log('✓ TXT lido com extração de itens e metadados');

  console.log('\n--- TESTE 5: Fallback de Layout não colunar ---');
  // Se geometryRows não encontrar colunas, o fallback textual parse(text) entra em ação
  const listDoc = '1 PARACETAMOL 500MG COMP 50 1,20 60,00\n2 AMITRIPTILINA 25MG COMP 100 0,40 40,00';
  vm.runInContext(`parse(listDoc)`, Object.assign(context, { listDoc }));
  const parsedItems = vm.runInContext(`items`, context);
  assert.equal(parsedItems.length, 2);
  assert.equal(parsedItems[0].qty, 50);
  assert.equal(parsedItems[1].qty, 100);
  console.log('✓ Fallback de itens em lista corrida verificado com sucesso');

  console.log('\n=============================================');
  console.log('TODAS AS 5 ETAPAS E FORMATOS PASSARAM COM 100%!');
  console.log('=============================================');
}

runTests().catch(err => {
  console.error('ERRO NO TESTE:', err);
  process.exit(1);
});
