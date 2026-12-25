const solve=require('./solver.js'),assert=require('node:assert/strict')
let seed=7
const rand=()=> (seed=seed*16807%2147483647)/2147483647
for(let k=0;k<500;k++){
 const n=1+k%5
 const people=Array.from({length:6},(_,j)=>({name:'p'+j,can:Array.from({length:n},(_,i)=>i).filter(()=>rand()<.5)}))
 const base=solve(people,n),out=new Set(people.filter(()=>rand()<.35).map(p=>p.name))
 const plan=solve(people,n,base,out)
 const used=plan.filter(Boolean)
 assert.equal(used.length,new Set(used).size)
 plan.forEach((p,i)=>{if(p)assert(!out.has(p)&&people.find(q=>q.name===p).can.includes(i))})
 function brute(i,available){
   if(i===n)return 0
   return Math.max(brute(i+1,available),...available.filter(p=>p.can.includes(i)).map(p=>100+Number(base[i]===p.name)+brute(i+1,available.filter(q=>q!==p))))
 }
 assert.equal(100*used.length+plan.filter((p,i)=>p&&base[i]===p).length,brute(0,people.filter(p=>!out.has(p.name))))
}
console.log('500 exhaustive comparisons passed')
