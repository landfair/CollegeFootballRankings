const {ingest,engine,weighted,applyGate,pollAt,schedule}=
  await import('../docs/engine.js');
import {readFileSync} from 'fs';
export const YEARS=[2014,2015,2016,2017,2018,2019,2020,2021,2022,2023,2024,2025,2026];
export function load(y){
  const raw=JSON.parse(readFileSync(`docs/season-${y}.json`,'utf8'));
  const S=ingest(raw), E=engine(S,{});
  let h=0;
  for(const p of S.polls)
    if(p.poll==='CFP Rankings'&&p.throughWeek>h&&p.throughWeek<=S.maxWeek) h=p.throughWeek;
  if(!h) for(const p of S.polls) if(p.throughWeek>h&&p.throughWeek<=S.maxWeek) h=p.throughWeek;
  const rows=weighted(E,S,h,{mode:'full'}).rows;
  /* THE REAL SOS the page shows: engine's schedule(), ranked by mean opponent
     rating, which is how the SOS column is built. */
  const sch=schedule(E,h,rows);
  const ord=[...sch.entries()].sort((a,b)=>b[1].sos-a[1].sos);
  const sos=new Map(); ord.forEach(([t],i)=>sos.set(t,i+1));
  const truth=new Set();
  for(const nm of ['AP Top 25','Coaches Poll','CFP Rankings']){
    const p=pollAt(S,nm,h);
    if(p) for(const r of p.ranks) if(r.rank<=25) truth.add(r.team);
  }
  return {y,S,E,h,rows,sos,truth};
}
