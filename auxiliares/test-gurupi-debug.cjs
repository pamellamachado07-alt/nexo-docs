const fs = require('fs');
const vm = require('vm');
const elements = new Map();
function element(id){ if(!elements.has(id)) elements.set(id,{value:'',style:{},dataset:{},classList:{toggle(){},add(){},remove(){}},addEventListener(){}}); return elements.get(id); }
const ctx = vm.createContext({ document: { getElementById: element }, console, Date, window: {} });

for(let m of fs.readFileSync('dist/index.html','utf8').matchAll(/<script>([\s\S]*?)<\/script>/g)) {
  if(!m[1].includes('const tableViewport=')) vm.runInContext(m[1], ctx);
}

// Add PCTS and ox to unit mappings
vm.runInContext(`
units.push('PCTS');
JD_UNIT_GROUPS.find(g => g.includes('PCT')).push('PCTS');
JD_UNIT_GROUPS.find(g => g.includes('CX')).push('OX');
JD_USER_LINKS['OX'] = 'CX';
JD_USER_LINKS['PCTS'] = 'PCT';

headerColumns = function(line) {
  let cols = [];
  const add = (key, w) => { if (!cols.some(c => c.key === key)) cols.push({ key, x: w.x, w: w.w, center: w.x + w.w / 2 }); };
  for (let i = 0; i < line.words.length; i++) {
    let w = line.words[i], t = normalizeLabel(w.text).replace(/[^A-Z0-9/%]/g, '');
    if (/^ITEMC[O?]D/.test(t)) { let part = w.w * 4 / t.length; add('item', { ...w, w: part }); add('documentCode', { ...w, x: w.x + part, w: w.w - part }); }
    else if (/^ITEM$|^SEQ$|^IT$|^ORDEM$/.test(t)) add('item', w);
    else if (/QUANT|^[AQO]TDE?S?$|^[AQO]TD$|^QDE$|^QTE$|^QTD\\b|^AM[OE]E?$|^AME$/.test(t)) add('qty', w);
    else if (/^(UN|UND|UNID|UNIDADE|UM|U\\/M|MEDIDA|EMB|EMBALAGEM|APRES|UWONOE|UWOAOE)$/.test(t) || /^U[NW][I1O0A][DO0A]/.test(t)) add('unit', w);
    else if (/PRODUTO|DESCRI|ESPECIF|DISCRIMIN|MATERIAL|OBJETO/.test(t)) add('description', w);
    else if (/MARCA|FABRICANT/.test(t)) add('brand', w);
    else if (/UNIT|VLR?\\.?\\s*UNIT|PRE[CÇ]O|VA[CL]OR\\s*UN[IMT]|VA[CL]ORUNM/.test(t)) add('price', w);
    else if (/^(?:VALOR|VL|VLR)?\\s*TOTAL$|PRE[CÇ]O\\s*TOTAL/.test(t)) add('total', w);
    else if (/^(?:T|V|VL|YO|%|P)DESC/.test(t)) add('extra' + i, w);
    else if (/^(T|V|VL|YO|%)$/.test(t) && /^DESC/i.test(line.words[i + 1]?.text || '')) { let next = line.words[++i]; add('extra' + i, { ...w, w: next.x + next.w - w.x }); }
    else if (/^DESC$|DESCONTO/.test(t)) add('discount', w);
    else if (/^LOTE$/.test(t)) add('lot', w);
    else if (/^FAB$|FABRICA/.test(t)) add('fab', w);
    else if (/^VAL$|VALIDADE/.test(t)) add('val', w);
    else if (/^CO[DO0]|C[?]D|REF|REFERENCIA/.test(t)) add('documentCode', w);
  }
  if (!cols.some(c => c.key === 'qty')) {
    let price = cols.find(c => c.key === 'price'), total = cols.find(c => c.key === 'total');
    if (price && total && price.center < total.center) {
      let candidate = line.words.filter(w => w.x + w.w / 2 > price.x + price.w && w.x + w.w / 2 < total.x && /[A-Z]/i.test(w.text) && !/^R[$S]$/i.test(w.text)).sort((a, b) => b.w - a.w)[0];
      if (candidate) add('qty', candidate);
    }
  }
  return cols.sort((a, b) => a.center - b.center);
};

makeRanges = function(cols, width) {
  let edges = [0];
  for (let i = 1; i < cols.length; i++) {
    let left = cols[i - 1], right = cols[i], edge = (left.center + right.center) / 2;
    if (right.key === 'description' && i > 1) edge = left.center + (left.center - cols[i - 2].center) / 2;
    else if (right.key === 'description' && (left.key === 'item' || left.key === 'documentCode')) {
      edge = Math.min(edge, Math.max(left.x + left.w, left.center + 30));
    }
    if (left.key === 'description' && i + 1 < cols.length) {
      if (right.key === 'unit' && i + 2 < cols.length) {
        // unit column is narrow, place boundary just to the left of unit tokens
        let qtyCenter = cols[i + 1].center;
        edge = Math.min(edge, right.center - (qtyCenter - right.center));
      } else if (right.x > 0 && right.x < edge) {
        edge = right.x;
      } else {
        edge = right.center - (cols[i + 1].center - right.center) / 2;
      }
    }
    edges.push(edge);
  }
  edges.push(width);
  return cols.map((c, i) => ({ ...c, left: edges[i], right: edges[i + 1] }));
};

geometryRows = function(pages) {
  let result = [], reports = [], previousColumns = null, previousWidth = null;
  for (let [pageIndex, page] of pages.entries()) {
    let lines = positionedLines(page.words), detectedHeader = detectTableHeader(lines), headerIndex = detectedHeader?.index ?? -1;
    if (headerIndex < 0 && !previousColumns) {
      reports.push(\`Página \${pageIndex + 1}: cabeçalho de itens não reconhecido.\`);
      continue;
    }
    let header = headerIndex >= 0 ? detectedHeader.columns : previousColumns.map(c => ({ ...c, x: c.x * page.width / previousWidth, w: c.w * page.width / previousWidth, center: c.center * page.width / previousWidth }));
    if (headerIndex >= 0) { previousColumns = header; previousWidth = page.width; }
    let cols = makeRanges(header, page.width);
    let cell = (line, key) => {
      let c = cols.find(c => c.key === key);
      return c ? line.words.filter(w => { let x = w.x + w.w / 2; return x >= c.left && x < c.right; }).map(w => w.text).join(' ').trim() : '';
    };
    let body = lines.slice(headerIndex + 1);
    let stop = body.findIndex(l => /^(?:TOTAL GERAL|TOTALGERAL|DESCONTO GERAL|VALOR GLOBAL|SUBTOTAL|TOTAL DOS|TOTAL PRODUTOS|TOTAL DA NOTA|TOTAL\\s*:|N[.º°]?\\s*ITENS?\\s*:|OBSERVA|IMPORTA A)/.test(normalizeLabel(l.text)));
    if (stop >= 0) body = body.slice(0, stop);

    // Identify row boundaries either by explicit item/document code starts or numeric anchors
    let codeStarts = body.map((l, i) => ({ index: i, code: cell(l, 'documentCode') || cell(l, 'item'), desc: cell(l, 'description') }))
      .filter(l => /^\\d+$/.test(l.code.trim()) || /^\\d{2,}\\s*[-–—]\\s*\\S/.test(l.desc));

    let anchors = body.map((l, i) => ({ line: l, index: i })).filter(a => (
      /^\\d+$/.test(cell(a.line, 'item')) ||
      (numericToken(cell(a.line, 'qty')) !== null && (numericToken(cell(a.line, 'price')) !== null || numericToken(cell(a.line, 'total')) !== null)) ||
      (unitToken(cell(a.line, 'unit')) && (numericToken(cell(a.line, 'qty')) !== null || ['price', 'total'].every(k => numericToken(cell(a.line, k)) !== null)))
    ));

    let useStarts = codeStarts.length > 0 && (codeStarts.length >= anchors.length || anchors.length === 0);
    let partitions = useStarts ? codeStarts.map(s => s.index) : anchors.map(a => a.index);
    if (!partitions.length) continue;

    for (let i = 0; i < partitions.length; i++) {
      let start = partitions[i];
      let end = i + 1 < partitions.length ? partitions[i + 1] : body.length;
      let block = body.slice(start, end);
      let anchorLine = anchors.find(a => a.index >= start && a.index < end)?.line || block[0];

      let description = block.map(l => cell(l, 'description')).filter(Boolean).join(' ');
      let brand = block.map(l => cell(l, 'brand')).filter(Boolean).join(' ');
      let get = key => {
        let exact = cell(anchorLine, key);
        if (exact) return exact;
        return block.map(l => cell(l, key)).find(Boolean) || '';
      };

      let fieldBoxes = {};
      for (let key of ['description', 'brand', 'unit', 'qty', 'price', 'total']) {
        let c = cols.find(c => c.key === key);
        if (!c) continue;
        let first = block[0], last = block[block.length - 1];
        fieldBoxes[key] = { x: c.left, y: Math.max(0, first.y - first.h * .75), w: c.right - c.left, h: last.y - first.y + (first.h + last.h) * .75 };
      }

      let uVal = unitToken(get('unit'));
      if (uVal === 'OX') uVal = 'CX';
      if (!uVal) {
        for (let u of units) if (new RegExp('\\\\b' + u + '\\\\b', 'i').test(description)) { uVal = u.toUpperCase(); break; }
      }
      uVal = uVal || 'UN';

      let docCode = get('documentCode') || get('item') || '';
      let mCode = docCode.match(/^\\d+/);
      if (mCode) docCode = mCode[0];

      let row = {
        fieldBoxes,
        description,
        brand,
        unit: uVal,
        qty: numericToken(get('qty')),
        price: numericToken(get('price')),
        total: numericToken(get('total')),
        lot: get('lot'),
        fab: dateValue(get('fab')),
        val: dateValue(get('val')),
        code: '',
        documentCode: docCode,
        source: block.map(l => l.text).join('\\n'),
        generated: [],
        warnings: [],
        page: pageIndex + 1
      };

      result.push(row);
    }
    reports.push(\`Página \${pageIndex + 1}: \${partitions.length} item(ns) por colunas.\`);
  }
  return { rows: result, reports };
};
`, ctx);

ctx.pages = JSON.parse(fs.readFileSync('gurupi-2x.json'));
let geom = vm.runInContext('geometryRows(pages)', ctx);
console.log('Geometry rows count:', geom.rows.length, 'Reports:', geom.reports);
geom.rows.forEach((r, i) => {
  console.log(`Item ${i+1}:`, {
    docCode: r.documentCode,
    unit: r.unit,
    qty: r.qty,
    price: r.price,
    total: r.total,
    desc: r.description.slice(0, 45) + '...'
  });
});
