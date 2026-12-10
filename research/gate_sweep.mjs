/* Gate sweep: scores candidate victors/SOS gates over 2014-2026 at selection
   week against the final AP, Coaches and committee top 25s.
   Run from the repo root:  node research/gate_sweep.mjs            */
const {applyGate}=await import('/Users/alexanderlandfair/Desktop/Projects/College Football/docs/engine.js');
const {load,YEARS}=await import('./gate_sweep_lib.mjs');
const D=YEARS.map(load);
const V=(m,n)=>d=>new Set(applyGate(d.E,d.rows,m,n,d.h).kept.map(r=>r.team));
const Sg=k=>d=>new Set(d.rows.filter(r=>(d.sos.get(r.team)??1e9)<=k).map(r=>r.team));
const OR=(x,y)=>d=>{const p=x(d),q=y(d);return new Set([...p,...q]);};
function sc(mk){
  let tp=0,fn=0,fp=0,struckRanked=0,struckUnranked=0;
  for(const d of D){
    const keep=mk(d), top=d.rows.filter(r=>keep.has(r.team)).slice(0,25);
    const ts=new Set(top.map(r=>r.team));
    for(const t of d.truth)(ts.has(t)?tp++:fn++);
    for(const r of top) if(!d.truth.has(r.team)) fp++;
    for(const r of d.rows.slice(0,25)) if(!keep.has(r.team))
      (d.truth.has(r.team)?struckRanked++:struckUnranked++);
  }
  const rec=tp/(tp+fn),prec=tp/(tp+fp);
  return {f1:(2*rec*prec/(rec+prec)*100).toFixed(1),fn,fp,struckRanked,struckUnranked};
}
console.log('victors 40 OR sos k   |  F1   miss false | strikes: pretenders / REAL teams');
for(const k of [60,80,90,100,110,120,125,130,140]){
  const s=sc(OR(V('one',40),Sg(k)));
  console.log('  k='+String(k).padStart(4)+'              | ',s.f1.padStart(4),
    String(s.fn).padStart(4),String(s.fp).padStart(5),'|   ',
    String(s.struckUnranked).padStart(3),' good  /  ',String(s.struckRanked).padStart(3),' BAD');
}
const n=sc(d=>new Set(d.rows.map(r=>r.team)));
console.log('  no gate              | ',n.f1.padStart(4),String(n.fn).padStart(4),String(n.fp).padStart(5),'|     0  good  /    0  BAD');
const c=sc(V('one',25));
console.log('  CURRENT one/25       | ',c.f1.padStart(4),String(c.fn).padStart(4),String(c.fp).padStart(5),'|   ',
  String(c.struckUnranked).padStart(3),' good  /  ',String(c.struckRanked).padStart(3),' BAD');
