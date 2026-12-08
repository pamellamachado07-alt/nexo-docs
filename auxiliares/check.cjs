const fs=require('fs'),vm=require('vm'),assert=require('assert');
const elements=new Map();
function element(id){if(!elements.has(id))elements.set(id,{value:id==='category'?'auto':'',style:{},dataset:{},classList:{toggle(){},add(){},remove(){}},addEventListener(){}});return elements.get(id)}
const context=vm.createContext({document:{getElementById:element},crypto:require('crypto').webcrypto,console,Date,window:{}});
const scripts=[...fs.readFileSync('dist/index.html','utf8').matchAll(/<script>([\s\S]*?)<\/script>/g)].map(m=>m[1]);
for(const script of scripts)if(!script.includes('const tableViewport='))vm.runInContext(script,context);
function run(text){context.fixture=text;vm.runInContext('parse(fixture)',context);return vm.runInContext('JSON.parse(JSON.stringify(items))',context)}
let r=run('1 PARACETAMOL 500MG COMP 1.200 0,25 300,00\n2 SERINGA DESCARTAVEL UN 20 1,50 30,00');
assert.equal(r.length,2);assert.equal(r[0].qty,1200);assert.equal(r[0].price,.25);assert.equal(r[0].total,300);assert.notEqual(r[0].code,r[1].code);
r=run('1 COMP 10 PARACETAMOL 500MG 2,00 20,00');assert.equal(r.length,1);assert.equal(r[0].description,'PARACETAMOL 500MG');
r=run('1 PARACETAMOL\n500 MG COMP 10 2,00 20,00');assert.equal(r.length,1);assert.match(r[0].description,/PARACETAMOL/);
r=run(Array.from({length:50},(_,i)=>`${i+1} PRODUTO UN 10 2,00 20,00`).join('\n'));assert.equal(r.length,50);assert.equal(new Set(r.map(x=>x.code)).size,50);
assert.equal(run('Documento sem itens reconhecíveis').length,0);
console.log('Extração: quantidade brasileira, preços, ordem alternativa, multiline, 50 itens, códigos exclusivos e entrada vazia OK.');
run('1 PRODUTO UN 3 0,10 99,00');
assert.equal(vm.runInContext('items[0].total',context),99);
assert.equal(element('export').disabled,false);
assert(!/<(?:input|textarea|select)\b/.test(element('rows').innerHTML));
assert(!/data-(?:edit|delete)/.test(element('rows').innerHTML));
assert(/data-copy-row/.test(element('rows').innerHTML));
assert(!fs.readFileSync('dist/index.html','utf8').includes('financialCheck'));
assert(!fs.readFileSync('dist/index.html','utf8').includes('items.reduce'));
assert.equal(vm.runInContext("productText({description:'Produto',brand:'Marca',lot:'L01',fab:'2026-10-23',val:'2028-10-23'})",context),'Produto\tMarca\tL01\t23/10/2026\t23/10/2028');
assert.equal(vm.runInContext("items=[];codeFor('FR').includes('MD')",context),false);
assert.equal(vm.runInContext("items=orderedUnitCodes('FR').filter(c=>!c.includes('MD')).map(code=>({code}));codeFor('FR').includes('MD')",context),true);
assert.equal(vm.runInContext("items=orderedUnitCodes('FR').map(code=>({code}));codeFor('FR')",context),'');
assert.equal(vm.runInContext("Object.values(jdDatabase).flat().some(c=>['5725','5687','5732'].includes(c))",context),false);
console.log('Extração sem recálculo ou bloqueio, cópia em 5 colunas, catálogo real, prioridade MD e esgotamento OK.');

assert.equal(vm.runInContext("productText({description:'2189 - ALCOOL',brand:'PROLINK',lot:'L1',fab:'2026-08-03',val:'2029-08-03'})",context),'ALCOOL\tPROLINK\tL1\t03/08/2026\t03/08/2029');
assert.equal(vm.runInContext("items=[{code:jdDatabase.CX[0],unit:'CX'}];let r=items[0];let c=codeFor(r.unit,r);c!==r.code&&orderedUnitCodes('CX').includes(c)",context),true);

context.longDescription='AMACIANTE AMACIANTE DE TECIDOS ALTAMENTE PERFUMADO, P/ CENTRIFUGACAO E CALANDRAGEM, DE USO HOSPITALAR. O PRODUTO DEVERÁ ESTAR NOTIFICADO NA ANVISA. BB 50 LT. A EMPRESA VENCEDORA DEVERÁ APRESENTAR DOCUMENTOS.';
let summary=vm.runInContext('summarizeDescription(longDescription)',context);
assert(summary.length<=180);assert(summary.includes('50 LT'));assert(!summary.includes('APRESENTAR DOCUMENTOS'));assert(!summary.includes('AMACIANTE AMACIANTE'));
assert.equal(vm.runInContext("summarizeDescription('2189 - ALCOOL 96% FRASCO COM 500 MILILITROS')",context),'ALCOOL 96% FR C/500 ML');
vm.runInContext('items=[{description:longDescription,brand:"Marca",lot:"L1",fab:"2026-08-03",val:"2029-08-03",unit:"UN",code:"0141",qty:1,price:2,total:2,generated:[]}];render()',context);
assert(element('rows').innerHTML.includes(context.longDescription));
assert.equal(vm.runInContext("productText(items[0]).split('\t').length",context),5);
assert(vm.runInContext("productText(items[0]).split('\t')[0].length",context)<=180);
assert.equal(vm.runInContext("dataRows()[0][2]",context),context.longDescription);
console.log('Resumo: limite 180, redução de repetições, especificações, original na tela/exportação e 5 campos copiados OK.');

vm.runInContext("items=[];const cycleRow={unit:'CX',code:codeFor('CX')};items.push(cycleRow);const allCX=orderedUnitCodes('CX');const observedCX=[cycleRow.code];for(let i=1;i<allCX.length;i++){cycleRow.code=codeFor('CX',cycleRow);observedCX.push(cycleRow.code)}",context);
assert.equal(vm.runInContext('new Set(observedCX).size',context),vm.runInContext('allCX.length',context));
assert(vm.runInContext('/^\\d+$/.test(observedCX[0])',context));
assert(vm.runInContext("observedCX.every((c,i)=>!/^MD-/i.test(c)||observedCX.slice(i).every(x=>/^MD-/i.test(x)))",context));
assert(vm.runInContext("items.push({unit:'CX',code:allCX.find(c=>c!==cycleRow.code)});let occupied=items[1].code;let valid=true;for(let i=0;i<allCX.length*2;i++){cycleRow.code=codeFor('CX',cycleRow);if(cycleRow.code===occupied)valid=false}valid",context));
console.log('Reprocessamento CX: todas as opções percorridas sem alternância prematura, numéricos primeiro, MD- por último e sem duplicar itens.');

context.headerFixture='FUNDO MUNICIPAL DE SAUDE\nAUTORIZAÇÃO DE COMPRA - N. 8728\nEMPRESA: FORNECEDOR TESTE\nTOTAL GERAL: 8.013,46';
let metadata=vm.runInContext('extractDocumentInfo(headerFixture)',context);
assert.equal(metadata.client,'FUNDO MUNICIPAL DE SAUDE');assert.equal(metadata.number,'8728');assert.equal(metadata.total,8013.46);
metadata=vm.runInContext("extractDocumentInfo('Cliente: CLINICA TESTE\\nPedido nº 2026-43\\nVALOR TOTAL DO PEDIDO: R$ 1.234,50')",context);
assert.equal(metadata.client,'CLINICA TESTE');assert.equal(metadata.number,'2026-43');assert.equal(metadata.total,1234.5);
assert.equal(vm.runInContext("extractDocumentInfo('ITEM QUANTIDADE VALOR TOTAL\\n1 10 30,00').total",context),null);
console.log('Metadados: cliente, número e total lidos de rótulos; nenhuma soma ou identificação do fornecedor como cliente.');

vm.runInContext("items=[]",context);
for(let [source,target] of [['CP','COMP'],['AM','AMP'],['PO','UN']]){context.sourceUnit=source;context.targetUnit=target;assert(vm.runInContext('orderedUnitCodes(sourceUnit).some(c=>(jdDatabase[targetUnit]||[]).includes(c))',context));assert(vm.runInContext("codeFor(sourceUnit)!==''",context));}
assert(vm.runInContext("equivalentJDUnits('AM','AMP')",context));
assert.equal(vm.runInContext("orderedUnitCodes('UNIDADE_INEXISTENTE').length",context),0);
assert(!vm.runInContext("jdCodeCell({unit:'PO',code:'',generated:[]})",context).includes('Não identificado'));
vm.runInContext("items=[{unit:'CP',code:codeFor('CP')},{unit:'COMP',code:''}];items[1].code=codeFor('COMP')",context);
assert(vm.runInContext("items[0].code!==items[1].code",context));
console.log('Base fixa JD: CP/comprimido, AM/ampola, PO→UN autorizado e exclusividade entre unidades equivalentes OK.');

context.priceFixture={price:null,qty:350,total:1851.5};
let recovered=vm.runInContext('unitPriceInfo(priceFixture)',context);
assert.equal(recovered.value,5.29);assert.equal(recovered.inferred,true);assert.equal(context.priceFixture.price,null);
assert.equal(vm.runInContext("unitPriceInfo({price:9,qty:350,total:1851.5}).value",context),9);
assert.equal(vm.runInContext("unitPriceInfo({price:0,qty:350,total:1851.5}).inferred",context),false);
for(let qty of [0,null,-2]){context.testQty=qty;assert.equal(vm.runInContext('unitPriceInfo({price:null,qty:testQty,total:10}).value',context),null)}
assert(vm.runInContext("unitPriceCell(priceFixture).includes('Calculado')",context));
vm.runInContext("items=[{...priceFixture,description:'Produto',brand:'Marca',lot:'L1',fab:'2026-01-01',val:'2028-01-01',unit:'FR',code:'0149',generated:[]}];render()",context);
assert.equal(vm.runInContext('dataRows()[0][9]',context),5.29);assert.equal(vm.runInContext('dataRows()[0][8]',context),350);assert.equal(vm.runInContext('dataRows()[0][10]',context),1851.5);
console.log('Unitário ausente: 1851,50 ÷ 350 = 5,29 identificado; original preservado; quantidade zero e ausência de dados tratadas.');
