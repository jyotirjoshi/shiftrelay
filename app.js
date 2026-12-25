const el=id=>document.getElementById(id)
const esc=s=>String(s).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;')
const demo={name:'Campus food drive',roles:['Welcome desk · 9 AM','Donations · 9 AM','Sorting · 10 AM','Packing · 11 AM','Dispatch · Noon','Cleanup · 1 PM'],people:[
{name:'Asha',can:[0]},{name:'Dev',can:[1,0]},{name:'Mira',can:[2,1]},{name:'Kabir',can:[3]},{name:'Zoya',can:[4,3]},{name:'Ravi',can:[5]},{name:'Isha',can:[2]},{name:'Noor',can:[5]}]}
let data=demo,out=new Set(),message
try{const saved=JSON.parse(localStorage.shiftRelay);data=saved.data;out=new Set(saved.out)}catch{}
function loadDemo(){if(data!==demo&&!confirm('Replace this event with the demo?'))return;data=demo;reset()}
function reset(){out.clear();render()}
function toggle(i){const who=data.people[i].name;if(out.has(who))out.delete(who);else out.add(who);render()}
function calc(excluded){
 const {roles,people}=data,base=solve(people,roles.length)
 return {base,plan:solve(people,roles.length,base,excluded)}
}
const count=a=>a.filter(Boolean).length
function render(){
 try{localStorage.shiftRelay=JSON.stringify({data,out:[...out]})}catch{el('title').title='Storage unavailable';document.querySelector('footer').textContent='Storage unavailable. Export before closing.'}
 const {roles,people,name}=data,{base,plan}=calc(out)
 const changed=plan.map((p,i)=>p!==base[i]),covered=count(plan)
 el('title').textContent=name
 el('metrics').innerHTML=[[covered+'/'+roles.length,'Shifts filled'],[changed.filter(Boolean).length,'Shifts changed'],[people.length-out.size-covered,'On standby']].map(([n,t])=>'<div class="stat"><b>'+n+'</b>'+t+'</div>').join('')
 const idx=p=>people.findIndex(v=>v.name===p)
 const btn=(p,t,c='')=>'<button class="'+c+'" onclick="toggle('+idx(p)+')">'+esc(t)+'</button>'
 el('board').innerHTML=plan.map((p,i)=>'<div class="row '+(changed[i]||!p?'changed':'')+'"><span class="num">'+String(i+1).padStart(2,'0')+'</span><b>'+esc(roles[i])+'</b><div class="person"><span class="badge">'+esc(p?p.slice(0,2).toUpperCase():'!')+'</span><div><b>'+esc(p||'Open')+'</b><small>'+(!p?'Needs cover':changed[i]?'Was '+esc(base[i]||'open'):'Confirmed')+'</small></div></div>'+(p?btn(p,'Absent'):'')+'</div>').join('')
 const moves=[],seen=new Set()
 function trace(i){
   if(i<0||seen.has(i)||!changed[i])return
   seen.add(i)
   const p=plan[i],from=p?base.indexOf(p):-1
   moves.push(p?p+' moves from '+(roles[from]||'standby')+' → '+roles[i]:'Recruit for '+roles[i])
   trace(from)
 }
 base.forEach((p,i)=>{if(out.has(p))trace(i)})
 plan.forEach((p,i)=>trace(i))
 if(covered<roles.length)plan.forEach((p,i)=>{if(!p&&!seen.has(i))moves.push('Recruit for '+roles[i])})
 const standby=people.filter(p=>!out.has(p.name)&&!plan.includes(p.name)).map(p=>p.name)
 const heading=covered<roles.length?(roles.length-covered)+' open '+(roles.length-covered===1?'shift':'shifts'):out.size?'All shifts recovered':'All shifts covered'
 el('relay').innerHTML='<h2>'+heading+'</h2>'+[...out].map(p=>btn(p,p+' back ↶','absent')).join('')+(moves.length?moves.map((m,i)=>'<p>'+(i+1)+'. '+esc(m)+'</p>').join(''):'<p>'+(out.size?'No changes needed.':JSON.stringify(data)===JSON.stringify(demo)?'Try marking Asha absent. Nobody on standby can take her shift directly.':'Mark an absence to see the replacement plan.')+'</p>')+'<p>Standby · '+esc(standby.join(', ')||'None')+'</p>'
 message=[name,heading,...(out.size?['Absent: '+[...out].join(', ')]:[]),...moves,'Current roster',...roles.map((r,i)=>r+' — '+(plan[i]||'OPEN'))].join('\n')
 el('copy').textContent='Copy team update'
 el('risks').innerHTML=people.filter(p=>!out.has(p.name)).map(({name:p})=>[p,!plan.includes(p)?0:covered-count(solve(people,roles.length,base,new Set([...out,p]))) ]).sort((a,b)=>b[1]-a[1]).map(([p,n])=>btn(p,p+' · +'+n,n?'warn':'')).join('')||'Everyone is absent.'
}
async function copyPlan(){try{await navigator.clipboard.writeText(message);el('copy').textContent='Copied ✓'}catch{prompt('Copy team update',message)}}
function download(){
 const {plan,base}=calc(out)
 const quote=x=>'"'+(/^[=+@-]/.test(x)?"'":'')+x.replaceAll('"','""')+'"'
 const csv=[['Shift','Original','Current'],...data.roles.map((r,i)=>[r,base[i]||'OPEN',plan[i]||'OPEN'])].map(row=>row.map(quote).join(',')).join('\r\n')
 const a=document.createElement('a');a.href=URL.createObjectURL(new Blob(['\ufeff'+csv],{type:'text/csv'}));a.download='roster.csv';a.click();setTimeout(()=>URL.revokeObjectURL(a.href),2000)
}
function edit(){
 el('eventName').value=data.name;el('roles').value=data.roles.join('\n')
 el('team').value=data.people.map(p=>p.name+' | '+p.can.map(i=>i+1).join(' ')).join('\n')
 el('error').textContent='';el('editor').showModal()
}
el('form').onsubmit=e=>{
 e.preventDefault()
 const lines=id=>el(id).value.split('\n').map(x=>x.trim()).filter(Boolean)
 const roles=lines('roles'),name=el('eventName').value.trim(),rows=lines('team')
 const fail=t=>el('error').textContent=t
 if(!name||!roles.length||roles.length>12||new Set(roles).size!==roles.length)return fail('Use a title and 1–12 distinct shift labels.')
 if(!rows.length||rows.length>30)return fail('Enter 1–30 volunteers.')
 const people=[]
 for(const row of rows){
   const parts=row.split('|'),person=parts[0].trim(),can=parts[1]?.trim().split(/\s+/).map(x=>Number(x)-1)
   if(!person||parts.length!==2||people.some(p=>p.name===person)||can.some(i=>!Number.isInteger(i)||i<0||i>=roles.length))return fail('Check the name and shift numbers in '+row)
   people.push({name:person,can:[...new Set(can)]})
 }
 data={name,roles,people};el('editor').close();reset()
}
render()

