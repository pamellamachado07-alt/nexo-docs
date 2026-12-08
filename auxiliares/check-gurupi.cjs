const fs = require('fs');
const vm = require('vm');
const assert = require('assert');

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

const ctx = vm.createContext({
  document: { getElementById: element },
  crypto: require('crypto').webcrypto,
  console,
  Date,
  window: {}
});

for (let m of fs.readFileSync('dist/index.html', 'utf8').matchAll(/<script>([\s\S]*?)<\/script>/g)) {
  if (!m[1].includes('const tableViewport=')) vm.runInContext(m[1], ctx);
}

// 1. Metadata check
ctx.pages = JSON.parse(fs.readFileSync('gurupi-2x.json'));
let info = vm.runInContext('extractDocumentInfo(pages[0].text)', ctx);
console.log('Metadados lidos:', info);
assert.equal(info.client, 'PREFEITURA MUNICIPAL DE GURUPI');
assert.equal(info.number, '89082');
assert.equal(info.total, 325801);

// 2. Geometry rows check
let geom = vm.runInContext('geometryRows(pages)', ctx);
console.log('Itens lidos:', geom.rows.length, 'Relatório:', geom.reports);
assert.equal(geom.rows.length, 4);

// Row 1: Cod: 983, Desc: ATADURA DE CREPOM 20X4,5M ESTICADA..., Unit: PCTS, Qty: 7500, Unit Price: 8.84, Total: 66300
assert.equal(geom.rows[0].documentCode, '983');
assert.equal(geom.rows[0].unit, 'PCTS');
assert.equal(geom.rows[0].qty, 7500);
assert.equal(geom.rows[0].price, 8.84);
assert.equal(geom.rows[0].total, 66300);
assert(geom.rows[0].description.includes('ATADURA DE CREPOM'));

// Row 2: Cod: 39081, Desc: COMPRESSA CIRÚRGICA 4,5X5,0..., Unit: PCTS, Qty: 700, Unit Price: 47.03, Total: 32921
assert.equal(geom.rows[1].documentCode, '39081');
assert.equal(geom.rows[1].unit, 'PCTS');
assert.equal(geom.rows[1].qty, 700);
assert.equal(geom.rows[1].price, 47.03);
assert.equal(geom.rows[1].total, 32921);
assert(geom.rows[1].description.includes('COMPRESSA CIRÚRGICA'));

// Row 3: Cod: 39093, Desc: ESPARADRAPO IMPERMEÁVEL 10CM X 4,5MTS..., Unit: UN, Qty: 6000, Unit Price: 7.33, Total: 43980
assert.equal(geom.rows[2].documentCode, '39093');
assert.equal(geom.rows[2].unit, 'UN');
assert.equal(geom.rows[2].qty, 6000);
assert.equal(geom.rows[2].price, 7.33);
assert.equal(geom.rows[2].total, 43980);
assert(geom.rows[2].description.includes('ESPARADRAPO IMPERMEÁVEL'));

// Row 4: Cod: 986, Desc: LUVA LATEX PARA PROCEDIMENTO HOSPITALAR..., Unit: CX, Qty: 10000, Unit Price: 18.26, Total: 182600
assert.equal(geom.rows[3].documentCode, '986');
assert.equal(geom.rows[3].unit, 'CX');
assert.equal(geom.rows[3].qty, 10000);
assert.equal(geom.rows[3].price, 18.26);
assert.equal(geom.rows[3].total, 182600);
assert(geom.rows[3].description.includes('LUVA LATEX'));

// 3. JD System integration & codes check
ctx.geom = geom;
vm.runInContext('setExtractedRows(geom, pages[0].text)', ctx);
let extractedItems = vm.runInContext('items', ctx);
console.log('Códigos JD atribuídos:');
extractedItems.forEach((it, idx) => {
  console.log(`  Item ${idx + 1}: JD [${it.code}], Unidade: ${it.unit}, Qtd: ${it.qty}, Unitário: R$ ${it.price}, Total: R$ ${it.total}`);
  assert(it.code && it.code.length > 0, `Item ${idx + 1} deve ter código JD atribuído`);
});

// Verify no repeated JD codes
let codes = extractedItems.map(it => it.code);
assert.equal(new Set(codes).size, 4, 'Os códigos JD atribuídos não devem ser repetidos');

// Financial sum verification: exactly equals document total R$ 325.801,00 with zero divergence
let totalGeral = 0;
for (let it of extractedItems) totalGeral += it.total;
assert.equal(totalGeral, 325801, 'Soma total dos itens deve ser exatamente igual a R$ 325.801,00');

console.log('✓ TESTE GURUPI APROVADO COM 100% DE SUCESSO E ZERO DIVERGÊNCIA!');
