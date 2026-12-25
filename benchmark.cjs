// Run with node benchmark.cjs. Read the exact fictional roster shown by the demo.
const solve=require('./solver.js')
const fs=require('node:fs')
const vm=require('node:vm')
const source=fs.readFileSync(__dirname+'/app.js','utf8')
const {people,roles}=vm.runInNewContext(source.slice(source.indexOf('const demo='),source.indexOf('let data='))+';demo')
const n=roles.length,base=solve(people,n)
const filled=plan=>plan.filter(Boolean).length
for(const k of [1,2]){
 let cases=0,directFull=0,relayFull=0,extra=0,better=0
 for(let mask=1;mask<2**people.length;mask++){
  const out=new Set(people.filter((p,i)=>mask&(1<<i)).map(p=>p.name))
  if(out.size!==k)continue
  // Direct replacement gets an optimal choice of reserves but cannot move anyone still on duty.
  const open=base.map(p=>out.has(p))
  const reserves=people.filter(p=>!base.includes(p.name)&&!out.has(p.name))
  const direct=n-open.filter(Boolean).length+filled(solve(reserves.map(p=>({...p,can:p.can.filter(i=>open[i])})),n))
  const relay=filled(solve(people,n,base,out))
  if(relay<direct)throw Error('Lost a feasible assignment')
  cases++
  directFull+=Number(direct===n)
  relayFull+=Number(relay===n)
  extra+=relay-direct
  better+=Number(relay>direct)
 }
 console.log({absences:k,cases,directFull,relayFull,better,extra})
}
