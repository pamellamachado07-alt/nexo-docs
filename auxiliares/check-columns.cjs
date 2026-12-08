const fs=require('fs'),vm=require('vm'),assert=require('assert');
const elements=new Map();function element(id){if(!elements.has(id))elements.set(id,{value:id==='category'?'auto':'',style:{},dataset:{},classList:{toggle(){},add(){},remove(){}},addEventListener(){}});return elements.get(id)}
const ctx=vm.createContext({document:{getElementById:element},crypto:require('crypto').webcrypto,console,Date,window:{}});
for(const m of fs.readFileSync('dist/index.html','utf8').matchAll(/<script>([\s\S]*?)<\/script>/g))if(!m[1].includes('const tableViewport='))vm.runInContext(m[1],ctx);
if(fs.existsSync('geometry-fixture.json')){
ctx.pages=JSON.parse(fs.readFileSync('geometry-fixture.json','utf8'));
let rows=vm.runInContext('geometryRows(pages).rows',ctx);
console.log(rows.map(r=>[r.unit,r.qty,r.price,r.total,r.brand,r.description.slice(0,65)]));
assert.equal(rows.length,10);
const expected=[['CX',5,68.3,341.5,'PROLINK'],['CX',7,47,329,'PRO LINK'],['LT',6,115.47,692.82,'SPARTAN'],['UN',5,198.39,991.95,'LOJA QUIMICA'],['UN',8,13.58,108.64,'BUSCAPE UNIFORMES'],['CX',30,82.74,2482.2,'CRISTAL COPO'],['UN',12,6.15,73.8,'ABOVE'],['UN',10,17.53,175.3,'ENZZOBABY'],['CX',25,34.65,866.25,'ESTRELA'],['UN',80,24.4,1952,'ETANIZ']];
rows.forEach((r,i)=>assert.deepEqual([r.unit,r.qty,r.price,r.total,r.brand],expected[i]));
assert(rows[0].description.endsWith('COM 12 UND'));
assert(rows[2].description.includes('3780 -'));
assert(rows[3].description.includes('COM A PROPOSTA'));
console.log('PDF real: 10 itens; quantidades, unidades, marcas, unitários e totais verificados individualmente.');
}
// The same geometry engine must support another layout and OCR scaling.
function fixture(scale=1){let words=[];const word=(text,x,y,w=40)=>words.push({text,x:x*scale,y:y*scale,w:w*scale,h:10*scale});
for(let [t,x] of [['ITEM',10],['DESCRIÇÃO',80],['MARCA',260],['UND',340],['QTD',400],['UNITÁRIO',460],['TOTAL',550]])word(t,x,10);
for(let [t,x] of [['1',10],['Produto ABC',75],['MARCA X',255],['FR',340],['12',400],['3,45',460],['41,40',550]])word(t,x,40);
return [{width:650*scale,height:150*scale,words}]}
for(let scale of [1,3]){ctx.generic=fixture(scale);let rows=vm.runInContext('geometryRows(generic).rows',ctx);assert.equal(rows.length,1);assert.equal(rows[0].brand,'MARCA X');assert.equal(rows[0].qty,12);assert.equal(rows[0].price,3.45);assert.equal(rows[0].total,41.4)}
ctx.generic=fixture();ctx.generic[0].words=ctx.generic[0].words.filter(w=>w.text!=='3,45');assert.equal(vm.runInContext('geometryRows(generic).rows[0].price',ctx),null);
console.log('Outras colunas, escala de OCR e preço ausente: OK. Nenhum preço inventado.');
