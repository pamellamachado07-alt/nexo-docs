function orderedUnitCodes(unit){
  const rank=c=>/^MD-/i.test(c)?2:/^\d+$/.test(c)?0:1;
  return [...new Set(jdDatabase[unit]||[])].sort((a,b)=>rank(a)-rank(b)||a.localeCompare(b,'pt-BR',{numeric:true}));
}
function codeFor(unit,row){
  const pool=orderedUnitCodes(unit),used=new Set(items.filter(item=>item!==row).map(item=>item.code));
  const available=pool.filter(code=>!used.has(code)&&code!==row?.code);
  if(!row)return available[0]||'';
  if(!available.length)return row.code||'';
  if(!row.jdCycle||row.jdCycle.unit!==unit)row.jdCycle={unit,seen:[]};
  const seen=new Set([...row.jdCycle.seen,row.code].filter(Boolean));
  // Traverse every available ordinary code before considering any MD code.
  let next=available.find(code=>!/^MD-/i.test(code)&&!seen.has(code));
  if(!next)next=available.find(code=>/^MD-/i.test(code)&&!seen.has(code));
  if(!next){seen.clear();if(row.code)seen.add(row.code);next=available.find(code=>!/^MD-/i.test(code))||available[0]}
  seen.add(next);row.jdCycle.seen=[...seen];
  return next;
}
