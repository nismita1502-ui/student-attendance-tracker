const $=s=>document.querySelector(s),E=s=>String(s??"").replace(/[&<>"]/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"}[c]));
const K="sat_db_v1",A=$("#app");let db,me=null,T={tab:"",cls:null,date:"",from:"",to:""},busy=false,csvOut="";
const dstr=o=>{const d=new Date();d.setDate(d.getDate()-o);return d.toLocaleDateString("en-CA")},today=()=>dstr(0);
const rnd=()=>Math.random().toString(36).slice(2)+Date.now().toString(36);
async function hash(p,s){const b=await crypto.subtle.digest("SHA-256",new TextEncoder().encode(s+p));return[...new Uint8Array(b)].map(x=>x.toString(16).padStart(2,"0")).join("")}
function save(){try{localStorage.setItem(K,JSON.stringify(db))}catch(e){}}
async function mk(id,name,role,user,pw,email){const salt=rnd();return{id,name,role,username:user,email,salt,hash:await hash(pw,salt),active:true}}
async function init(){
 try{db=JSON.parse(localStorage.getItem(K))}catch(e){db=null}
 if(!db){
  const st=[["s1","Alice Rao","alice"],["s2","Bilal Khan","bob"],["s3","Carla Mehta","carol"],["s4","Dev Patel","dan"]];
  const users=[await mk("a1","Admin","admin","admin","admin123","admin@school.edu"),await mk("t1","Mr. Sharma","teacher","teacher","teacher123","teacher@school.edu")];
  for(const[i,n,u]of st)users.push(await mk(i,n,"student",u,"student123",u+"@school.edu"));
  const ids=st.map(s=>s[0]);
  db={users,th:75,holidays:[dstr(4)],classes:[{id:"c1",name:"Class 10A",subject:"Mathematics",students:ids},{id:"c2",name:"Class 10A",subject:"Science",students:ids}],att:[]};
  for(let i=1;i<=8;i++)db.classes.forEach((c,ci)=>{const rec={};ids.forEach((s,k)=>rec[s]=(i*7+k*3+ci)%4===0?"A":"P");db.att.push({classId:c.id,date:dstr(i),rec})});
  save()}
 const sid=sessionStorage.getItem("sat_me");me=db.users.find(u=>u.id===sid&&u.active)||null;
 T.date=today();view()}
function calc(sid,cid,f="",t=""){let p=0,n=0;db.att.forEach(a=>{if(a.classId!==cid||db.holidays.includes(a.date)||(f&&a.date<f)||(t&&a.date>t)||!(sid in a.rec))return;n++;if(a.rec[sid]==="P")p++});
 return{p,n,pct:n?Math.min(100,Math.round(p/n*1000)/10):null}}
function toast(m){const t=$("#toast");t.textContent=m;t.style.display="block";setTimeout(()=>t.style.display="none",2200)}
const F=[["SAT-4","Secure teacher login","Done"],["SAT-5","Student login to view attendance","Done"],["SAT-9","Admin adds classes and student lists","IP"],["SAT-10","Teacher marks attendance for a class","Todo"],["SAT-11","Teacher edits attendance on the same day","Done"],["SAT-6","Reset password","Todo"],["SAT-23","Fix: attendance saved twice on double-click","Done"],["SAT-13","Class-wise attendance report","Done"],["SAT-12","Student subject-wise attendance percentage","Done"],["SAT-15","Admin exports attendance as CSV","IP"],["SAT-16","Teacher filters reports by date range","Todo"],["SAT-14","Student warning when attendance is low","Todo"],["SAT-8","Admin deactivates a student account","IP"],["SAT-24","Fix: percentage above 100% with holidays","IP"]];
const CL={Done:"Done",IP:"In progress",Todo:"To do"};
function shell(b){return`<header><b>Student Attendance Tracker</b><span>${me?E(me.name)+" ("+me.role+") <button class=g onclick=out()>Log out</button>":'<a class="btn g" style="border:1px solid" href="#">Home</a>'}</span></header><main>${b}</main>`}
function home(){A.innerHTML=shell(`<h1>Who is signing in?</h1><div class=grid>
${[["student","Student","See your subject-wise attendance."],["teacher","Teacher","Mark attendance and run reports."],["admin","Admin","Manage classes, students and exports."]].map(r=>`<div class=card><h2>${r[1]}</h2><p class=mu>${r[2]}</p><a class=btn href="#${r[0]}">${r[1]} login</a></div>`).join("")}</div>
<div class=card><p class=mu>Demo logins: student <b>alice</b> / student123, teacher <b>teacher</b> / teacher123, admin <b>admin</b> / admin123.</p></div>`)}
function loginPg(r){const N=r[0].toUpperCase()+r.slice(1);A.innerHTML=shell(`<div class=card style="max-width:420px;margin:30px auto"><h1>${N} login</h1>
<form onsubmit="doLogin(event,'${r}')"><label class=f for=u>Username</label><input id=u autocomplete=username required><label class=f for=p>Password</label><input id=p type=password autocomplete=current-password required><div id=msg role=alert></div><button style="margin-top:6px">Log in</button></form>
<details style="margin-top:18px"><summary>Forgot password?</summary><form onsubmit="doReset(event,'${r}')"><label class=f for=ru>Username</label><input id=ru required><label class=f for=re>Registered email</label><input id=re type=email required><label class=f for=rp>New password (6+ characters)</label><input id=rp type=password required><div class=msg id=rm></div><button>Reset password</button></form></details>
<p class=mu>Other logins: ${["student","teacher","admin"].filter(x=>x!==r).map(x=>`<a href="#${x}">${x}</a>`).join(" · ")}</p></div>`)}
async function doLogin(e,r){e.preventDefault();const m=$("#msg"),u=db.users.find(x=>x.username===$("#u").value.trim().toLowerCase()&&x.role===r);
 if(!u||u.hash!==await hash($("#p").value,u.salt)){m.textContent="Invalid username or password.";return}
 if(!u.active){m.textContent="This account is deactivated. Ask the admin to reactivate it.";return}
 me=u;sessionStorage.setItem("sat_me",u.id);T.tab="";location.hash="app";view()}
async function doReset(e,r){e.preventDefault();const m=$("#rm"),u=db.users.find(x=>x.username===$("#ru").value.trim().toLowerCase()&&x.role===r&&x.email===$("#re").value.trim().toLowerCase()),p=$("#rp").value;
 if(!u||p.length<6){m.className="msg";m.textContent="No account matches those details, or the new password is shorter than 6 characters.";return}
 u.salt=rnd();u.hash=await hash(p,u.salt);save();m.className="msg ok";m.textContent="Password updated. You can log in now."}
function out(){me=null;sessionStorage.removeItem("sat_me");location.hash="";view()}
function view(){const r=location.hash.slice(1);
 if(!me){return["student","teacher","admin"].includes(r)?loginPg(r):home()}
 if(r!=="app"){location.hash="app";return}render()}
addEventListener("hashchange",view);
function tabs(list){if(!T.tab||!list.some(x=>x[0]===T.tab))T.tab=list[0][0];return`<div class=tabs>${list.map(x=>`<button class="${T.tab===x[0]?"on":""}" onclick="T.tab='${x[0]}';render()">${x[1]}</button>`).join("")}</div>`}
function render(){
 const L=me.role==="teacher"?[["mark","Mark attendance"],["rep","Reports"]]:me.role==="admin"?[["cls","Classes"],["stu","Students"],["rep","Reports and export"],["set","Settings"]]:[];
 let b="";
 if(me.role==="student")b=stuView();
 else{b=tabs(L)+({mark:markView,rep:repView,cls:clsView,stu:stuAdm,set:setView}[T.tab])()}
 A.innerHTML=shell(b)}
function stuView(){const th=db.th;let low=[],tot=0,pr=0;
 const cs=db.classes.filter(c=>c.students.includes(me.id)),cards=cs.map(c=>{const s=calc(me.id,c.id);tot+=s.n;pr+=s.p;const isLow=s.pct!==null&&s.pct<th;if(isLow)low.push(c.subject);
  return`<div class=card><h3>${E(c.subject)}</h3><div class="pct ${isLow?"low":"okc"}">${s.pct===null?"–":s.pct+"%"}</div><div class=bar><i class="${isLow?"low":""}" style="width:${s.pct||0}%"></i></div><p class=mu>${s.p} present of ${s.n} school days</p></div>`}).join("");
 const hist=[];db.att.filter(a=>!db.holidays.includes(a.date)).forEach(a=>{const c=db.classes.find(x=>x.id===a.classId);if(c&&a.rec[me.id])hist.push([a.date,c.subject,a.rec[me.id]])});hist.sort((x,y)=>y[0].localeCompare(x[0]));
 return`<h1>My attendance</h1>${low.length?`<div class=alert role=alert><b>Low attendance warning.</b> You are below ${th}% in ${E(low.join(", "))}. Attend upcoming classes to recover.</div>`:""}
 <div class=grid>${cards||"<p>You are not enrolled in any class yet.</p>"}</div>
 <p class=mu>Holidays are not counted, and the percentage never exceeds 100%.</p>
 <div class=card><h3>Recent days</h3><div class=sc><table><tr><th>Date</th><th>Subject</th><th>Status</th></tr>${hist.slice(0,12).map(h=>`<tr><td>${h[0]}</td><td>${E(h[1])}</td><td class="${h[2]==="P"?"okc":"low"}">${h[2]==="P"?"Present":"Absent"}</td></tr>`).join("")}</table></div></div>`}
function clsSel(){if(!db.classes.length)return"";if(!T.cls||!db.classes.some(c=>c.id===T.cls))T.cls=db.classes[0].id;return`<label class=f for=cs>Class</label><select id=cs onchange="T.cls=this.value;render()">${db.classes.map(c=>`<option value="${c.id}" ${c.id===T.cls?"selected":""}>${E(c.name)} – ${E(c.subject)}</option>`).join("")}</select>`}
function markView(){if(!db.classes.length)return"<p>No classes yet. Ask the admin to add one.</p>";
 const sel=clsSel(),c=db.classes.find(x=>x.id===T.cls),a=db.att.find(x=>x.classId===c.id&&x.date===T.date),hol=db.holidays.includes(T.date),lock=!!a&&T.date!==today();
 const st=db.users.filter(u=>c.students.includes(u.id));
 return`<div class=card><h2>Mark attendance</h2><div class=row><div>${sel}</div><div><label class=f for=dt>Date</label><input id=dt type=date max="${today()}" value="${T.date}" onchange="T.date=this.value&&this.value<=today()?this.value:today();render()"></div></div>
 ${hol?`<div class=note>This date is a holiday and is excluded from percentages. <button class=g style="color:var(--tx)" onclick="holiday(false)">Remove holiday</button></div>`:""}
 ${lock?`<div class=note>Attendance for past dates is locked. It can only be edited on the same day.</div>`:a?`<div class=note>Already saved for this date. You can edit it today.</div>`:""}
 <div class=sc><table><tr><th>Student</th><th>Status</th></tr>${st.map(s=>{const v=a?a.rec[s.id]||"P":"P",dis=lock||hol?"disabled":"";return`<tr><td>${E(s.name)}${s.active?"":' <span class=mu>(inactive)</span>'}</td><td><label><input type=radio style="width:auto" name="r_${s.id}" value=P ${v==="P"?"checked":""} ${dis}> Present</label> &nbsp; <label><input type=radio style="width:auto" name="r_${s.id}" value=A ${v==="A"?"checked":""} ${dis}> Absent</label></td></tr>`}).join("")}</table></div>
 <p><button id=sb onclick="submitAtt()" ${lock||hol?"disabled":""}>Save attendance</button> <button class=g style="color:var(--tx)" ${lock||hol?"disabled":""} onclick="document.querySelectorAll('input[value=P]').forEach(i=>i.checked=true)">Mark all present</button> ${hol?"":`<button class=g style="color:var(--tx)" onclick="holiday(true)">Mark date as holiday</button>`}</p></div>`}
function submitAtt(){if(busy)return;busy=true;$("#sb").disabled=true;
 const c=db.classes.find(x=>x.id===T.cls),rec={};c.students.forEach(s=>{const i=document.querySelector(`input[name="r_${s}"]:checked`);if(i)rec[s]=i.value});
 let a=db.att.find(x=>x.classId===c.id&&x.date===T.date);if(a)a.rec=rec;else db.att.push({classId:c.id,date:T.date,rec});
 save();toast("Attendance saved");setTimeout(()=>{busy=false;render()},500)}
function holiday(on){const i=db.holidays.indexOf(T.date);if(on&&i<0)db.holidays.push(T.date);if(!on&&i>=0)db.holidays.splice(i,1);save();render()}
function repRows(){const c=db.classes.find(x=>x.id===T.cls);if(!c)return[];return db.users.filter(u=>c.students.includes(u.id)).map(u=>({n:u.name,...calc(u.id,c.id,T.from,T.to)}))}
function repView(){if(!db.classes.length)return"<p>No classes yet.</p>";const sel=clsSel(),r=repRows(),v=r.filter(x=>x.pct!==null),avg=v.length?Math.round(v.reduce((s,x)=>s+x.pct,0)/v.length*10)/10:null;
 return`<div class=card><h2>Class-wise attendance report</h2><div class=row><div>${sel}</div><div><label class=f for=fr>From</label><input id=fr type=date value="${T.from}" onchange="T.from=this.value;render()"></div><div><label class=f for=to>To</label><input id=to type=date value="${T.to}" onchange="T.to=this.value;render()"></div></div>
 <p class=mu>Class average: <b>${avg===null?"–":avg+"%"}</b> · Low-attendance cut-off: ${db.th}% · Holidays are excluded.</p>
 <div class=sc><table><tr><th>Student</th><th>Present</th><th>Days</th><th>Percentage</th></tr>${r.map(x=>`<tr><td>${E(x.n)}</td><td>${x.p}</td><td>${x.n}</td><td class="${x.pct!==null&&x.pct<db.th?"low":"okc"}">${x.pct===null?"–":x.pct+"%"}</td></tr>`).join("")}</table></div>
 <p><button onclick="exportCsv()">Export CSV</button> <button class=g style="color:var(--tx)" onclick="T.from=T.to='';render()">Clear dates</button></p>
 ${csvOut?`<label class=f for=cv>CSV is below. Copy it if the download does not start.</label><textarea id=cv readonly onfocus="this.select()">${E(csvOut)}</textarea>`:""}</div>`}
function exportCsv(){const c=db.classes.find(x=>x.id===T.cls),q=v=>'"'+String(v).replace(/"/g,'""')+'"',rows=[["Class","Subject","Student","Present","Days","Percentage"],...repRows().map(x=>[c.name,c.subject,x.n,x.p,x.n,x.pct===null?"":x.pct])];
 csvOut=rows.map(r=>r.map(q).join(",")).join("\n");
 try{const a=document.createElement("a");a.href=URL.createObjectURL(new Blob([csvOut],{type:"text/csv"}));a.download="attendance-report.csv";a.click()}catch(e){}
 render();toast("CSV ready")}
function clsView(){return`<div class=card><h2>Add a class</h2><div class=row><div><label class=f for=cn>Class name</label><input id=cn placeholder="Class 10B"></div><div><label class=f for=sj>Subject</label><input id=sj placeholder="History"></div><div><button onclick="addCls()">Add class</button></div></div></div>
 ${db.classes.map(c=>`<div class=card><h3>${E(c.name)} – ${E(c.subject)}</h3><p class=mu>Tick the students who belong to this class.</p>${db.users.filter(u=>u.role==="student").map(s=>`<label style="display:inline-block;margin-right:16px"><input type=checkbox style="width:auto" ${c.students.includes(s.id)?"checked":""} onchange="enrol('${c.id}','${s.id}',this.checked)"> ${E(s.name)}</label>`).join("")||"<p>Add students first.</p>"}<p><button class=d onclick="delCls('${c.id}')">Delete class</button></p></div>`).join("")}`}
function addCls(){const n=$("#cn").value.trim(),s=$("#sj").value.trim();if(!n||!s){toast("Enter a class name and subject");return}db.classes.push({id:"c"+rnd(),name:n,subject:s,students:[]});save();render()}
function enrol(c,s,on){const k=db.classes.find(x=>x.id===c);k.students=k.students.filter(x=>x!==s);if(on)k.students.push(s);save();toast("Class list updated")}
function delCls(id){if(!confirm("Delete this class and its attendance records?"))return;db.classes=db.classes.filter(c=>c.id!==id);db.att=db.att.filter(a=>a.classId!==id);save();render()}
function stuAdm(){const S=db.users.filter(u=>u.role==="student");
 return`<div class=card><h2>Add a student</h2><form onsubmit="addStu(event)"><div class=row><div><label class=f for=sn>Name</label><input id=sn required></div><div><label class=f for=su>Username</label><input id=su required></div><div><label class=f for=se>Email</label><input id=se type=email required></div><div><label class=f for=sp>Password (6+)</label><input id=sp type=password minlength=6 required></div></div><div class=msg id=sm></div><button>Add student</button></form></div>
 <div class=card><h2>Student accounts</h2><div class=sc><table><tr><th>Name</th><th>Username</th><th>Status</th><th></th></tr>${S.map(s=>`<tr><td>${E(s.name)}</td><td>${E(s.username)}</td><td class="${s.active?"okc":"low"}">${s.active?"Active":"Deactivated"}</td><td><button class="${s.active?"d":""}" onclick="toggle('${s.id}')">${s.active?"Deactivate":"Reactivate"}</button></td></tr>`).join("")}</table></div><p class=mu>Deactivated students cannot log in, but their attendance history is kept.</p></div>`}
async function addStu(e){e.preventDefault();const u=$("#su").value.trim().toLowerCase();if(db.users.some(x=>x.username===u)){$("#sm").textContent="That username is taken.";return}
 db.users.push(await mk("s"+rnd(),$("#sn").value.trim(),"student",u,$("#sp").value,$("#se").value.trim().toLowerCase()));save();toast("Student added");render()}
function toggle(id){const u=db.users.find(x=>x.id===id);u.active=!u.active;save();render()}
function setView(){return`<div class=card style="max-width:420px"><h2>Low-attendance warning</h2><label class=f for=th>Warn students below this percentage</label><input id=th type=number min=1 max=100 value="${db.th}"><p><button onclick="db.th=Math.min(100,Math.max(1,+$('#th').value||75));save();toast('Saved')">Save threshold</button></p></div>`}
init();
