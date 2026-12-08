from pathlib import Path
p=Path('dist/index.html');s=p.read_text(encoding='utf-8')
cards='''<section class="grid grid-cols-1 md:grid-cols-[1.5fr_1fr_1fr] gap-4 mt-5" aria-label="Dados gerais do documento"><div class="panel px-5 py-4"><p class="text-[10px] uppercase tracking-wider text-slate-400">Nome do cliente / órgão</p><p id="documentClient" class="text-base font-semibold mt-2">Não identificado</p></div><div class="panel px-5 py-4"><p class="text-[10px] uppercase tracking-wider text-slate-400">Número do documento</p><p id="documentNumber" class="text-xl font-semibold mt-2">Não identificado</p></div><div class="panel px-5 py-4"><p class="text-[10px] uppercase tracking-wider text-slate-400">Valor do documento</p><p id="documentTotal" class="text-2xl font-semibold text-indigo-700 mt-2">Não identificado</p><p class="text-[10px] text-slate-400 mt-1">Total informado no arquivo, sem somatório</p></div></section>'''
s=s.replace('<div class="my-5 text-sm text-slate-500">',cards+'<div class="my-5 text-sm text-slate-500">',1)
s=s.replace("<script>\n'use strict';",'<script>'+Path('document-info.js').read_text(encoding='utf-8')+"</script><script>\n'use strict';",1)
s=s.replace("$('raw').value=text;let result=geometryRows", "$('raw').value=text;showDocumentInfo(extractDocumentInfo(text));let result=geometryRows")
s=s.replace('lock(true);items=[];extractedPages=[];render();','lock(true);items=[];extractedPages=[];showDocumentInfo({});render();')
s=s.replace("$('clear').onclick=()=>{items=[];","$('clear').onclick=()=>{showDocumentInfo({});items=[];")
# An absent amount is unknown, never a calculated zero.
s=s.replace("info.total===null?'Não identificado'","info.total==null?'Não identificado'")
s=s.replace('max-w-[1440px]','max-w-[1680px]').replace('min-width:1500px','min-width:1160px')
# Wrap headings only. Keep descriptions untouched and short values on one line.
s=s.replace('<th>Marca / Fabricante</th>','<th>Marca /<br>Fabricante</th>').replace('<th>Valor unitário</th>','<th>Valor<br>unitário</th>').replace('<th>Valor total</th>','<th>Valor<br>total</th>').replace('<th>Copiar 5 colunas, sem código</th>','<th>Copiar<br>linha</th>').replace('<th>Código JD</th>','<th>Código<br>JD</th>')
css='''th{white-space:normal;line-height:1.5}td:nth-child(6) .data-cell,td:nth-child(7) .data-cell,td:nth-child(n+8):nth-child(-n+11) .data-cell{white-space:nowrap;overflow-wrap:normal}td:nth-child(3) .data-cell{overflow-wrap:normal;word-break:normal}
@media(min-width:1280px){#tableViewport table{table-layout:fixed;min-width:0!important;width:100%}#tableViewport th{font-size:9px;padding:12px 4px;letter-spacing:.03em}#tableViewport td{padding:10px 4px;font-size:11px}#tableViewport .data-cell{min-width:0;padding:4px 2px}#tableViewport td:nth-child(3){min-width:0!important;max-width:none!important}#tableViewport th:nth-child(1){width:3%}#tableViewport th:nth-child(2){width:7%}#tableViewport th:nth-child(3){width:32%}#tableViewport th:nth-child(4){width:9%}#tableViewport th:nth-child(5){width:7%}#tableViewport th:nth-child(6),#tableViewport th:nth-child(7){width:7%}#tableViewport th:nth-child(8){width:4%}#tableViewport th:nth-child(9){width:5%}#tableViewport th:nth-child(10),#tableViewport th:nth-child(11){width:6%}#tableViewport th:nth-child(12){width:7%}#tableViewport td:last-child button{font-size:10px;white-space:normal;padding:8px 4px;gap:4px;width:100%}#tableViewport td:nth-child(5),#tableViewport td:nth-child(6),#tableViewport td:nth-child(7){font-size:10px}}
'''
s=s.replace('</style>',css+'</style>')
p.write_text(s,encoding='utf-8')
t=Path('check.cjs');v=t.read_text(encoding='utf-8');v+='''
context.headerFixture='FUNDO MUNICIPAL DE SAUDE\\nAUTORIZAÇÃO DE COMPRA - N. 8728\\nEMPRESA: FORNECEDOR TESTE\\nTOTAL GERAL: 8.013,46';
let metadata=vm.runInContext('extractDocumentInfo(headerFixture)',context);
assert.equal(metadata.client,'FUNDO MUNICIPAL DE SAUDE');assert.equal(metadata.number,'8728');assert.equal(metadata.total,8013.46);
metadata=vm.runInContext("extractDocumentInfo('Cliente: CLINICA TESTE\\\\nPedido nº 2026-43\\\\nVALOR TOTAL DO PEDIDO: R$ 1.234,50')",context);
assert.equal(metadata.client,'CLINICA TESTE');assert.equal(metadata.number,'2026-43');assert.equal(metadata.total,1234.5);
assert.equal(vm.runInContext("extractDocumentInfo('ITEM QUANTIDADE VALOR TOTAL\\\\n1 10 30,00').total",context),null);
console.log('Metadados: cliente, número e total lidos de rótulos; nenhuma soma ou identificação do fornecedor como cliente.');
''';t.write_text(v,encoding='utf-8')
print('Dados gerais do arquivo e cabeçalhos responsivos instalados; descritivo preservado.')
