// Fixed catalog: only the document's unit is used as the lookup key.
const JD_UNIT_GROUPS=[['CP','COMP','CPR','COMPR'],['AM','AMP','AMPOL'],['UN','UND','UNID','UNIDADE','UNI','UN.'],['FR','FRASC','FRASCO'],['CX','CAIXA'],['BIS','BISN','BISNAGA'],['PCT','PACOTE']];
const JD_USER_LINKS={PO:'UN'}; // Explicit user instruction: PO may use UN.
function normalizeJDUnit(unit){return String(unit||'').normalize('NFD').replace(/[\u0300-\u036f]/g,'').trim().toUpperCase()}
function jdUnitSources(unit){let normalized=normalizeJDUnit(unit);normalized=JD_USER_LINKS[normalized]||normalized;return JD_UNIT_GROUPS.find(g=>g.includes(normalized))||[normalized]}
function equivalentJDUnits(a,b){return jdUnitSources(a).some(u=>jdUnitSources(b).includes(u))}
function jdCodeCell(row){if(row.code)return readCell(row.code);let label=!row.unit?'Unidade não identificada':orderedUnitCodes(row.unit).length?'Códigos da unidade já utilizados':`Unidade ${row.unit}: sem vínculo no catálogo JD`;return `<span class="data-cell text-[10px] ${row.unit?'text-slate-500 bg-slate-50':'missing'}">${esc(label)}</span>`}
