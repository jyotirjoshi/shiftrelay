// Exact assignment for small events. Bit i represents a covered shift.
function solve(people,n,base=[],out=new Set()){
  let states=new Map([[0,{plan:Array(n).fill(null),score:0}]])
  for(const p of people){
    if(out.has(p.name))continue
    let next=new Map(states)
    for(const [mask,s] of states){
      for(const i of p.can){
        if(mask & (1<<i))continue
        const key=mask|(1<<i), score=s.score+n+1+Number(base[i]===p.name)
        if((next.get(key)?.score??-1)>=score)continue
        const plan=s.plan.slice()
        plan[i]=p.name
        next.set(key,{plan,score})
      }
    }
    states=next
  }
  let best=states.get(0)
  for(const s of states.values())if(s.score>best.score)best=s
  return best.plan
}
if(typeof module!=='undefined')module.exports=solve
