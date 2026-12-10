const http=require('http'),fs=require('fs'),cr=require('crypto'),path=require('path');
const FL=path.join(__dirname,'data.json'),ho=(o,k)=>Object.prototype.hasOwnProperty.call(o,k);
let db={users:{},tk:{}};try{db=JSON.parse(fs.readFileSync(FL))}catch(e){}db.tk=db.tk||{};
const save=()=>fs.writeFile(FL,JSON.stringify(db),()=>{});
const tok=db.tk,cl={},rooms={},ur={},K=['mafia','doctor','detective','citizen','joker'],MN=[1,1,1,2,0];
const TI=['Bronze','Silver','Gold','Platinum','Diamond'],RM=['I','II','III','IV','V'];
const rank=u=>{if(u.g<3)return'Unranked';const p=u.rp;if(p<2500){const d=p/100|0;return TI[d/5|0]+' '+RM[d%5]}return p<2800?'Champion':'Grand Champion '+(p<3100?'I':'II')};
const me=n=>{const u=db.users[n];return{n,rp:u.rp,rk:rank(u),w:u.w,g:u.g}};
const tot=c=>K.reduce((s,k)=>s+c[k],0);
const sh=a=>{for(let i=a.length-1;i>0;i--){const j=Math.random()*(i+1)|0;[a[i],a[j]]=[a[j],a[i]]}return a};
function view(r,n){const p0=r.pl.find(p=>p.n===n),mf=p0&&p0.role==='mafia',ing=!['lobby','end'].includes(r.phase),tl={};
 if(r.phase==='vote')Object.values(r.votes).forEach(v=>tl[v]=(tl[v]||0)+1);
 const mp={};if(mf&&r.phase==='night')r.pl.forEach(p=>{if(p.role==='mafia'&&r.na[p.n])mp[p.n]=r.na[p.n]});
 return{code:r.code,host:r.host,cfg:r.cfg,phase:r.phase,rem:Math.max(0,r.until-Date.now()),day:r.day,ann:r.ann,rev:r.rev,win:r.win,res:r.res,tl,mp,
 my:r.phase==='night'?(r.na[n]||null):r.phase==='vote'?(r.votes[n]||null):null,inv:r.inv[n]||[],mc:mf&&ing&&r.cfg.mafia>1?r.mc:null,
 pl:r.pl.map(p=>({n:p.n,alive:p.alive,on:!!cl[p.n],rk:p.rk,role:(p.n===n||r.phase==='end'||(!p.alive&&ing)||(mf&&p.role==='mafia'))?p.role:null}))}}
function emit(n){const c=cl[n];if(!c)return;const r=rooms[ur[n]];c.write('data:'+JSON.stringify({me:me(n),room:r?view(r,n):null})+'\n\n')}
const push=r=>r.pl.forEach(p=>emit(p.n));
function ph(r,name,s,fn){clearTimeout(r.tm);r.phase=name;r.until=Date.now()+s*1000;r.tm=setTimeout(()=>fn(r),s*1000);push(r)}
function del(r){clearTimeout(r.tm);r.pl.forEach(p=>{if(ur[p.n]===r.code){delete ur[p.n];emit(p.n)}});delete rooms[r.code]}
function win(r){const a=r.pl.filter(p=>p.alive),m=a.filter(p=>p.role==='mafia').length;return!m?'town':m>=a.length-m?'mafia':null}
function begin(r){const rl=[];K.forEach(k=>{for(let i=0;i<r.cfg[k];i++)rl.push(k)});sh(rl);r.pl.forEach((p,i)=>{p.role=rl[i];p.alive=true});ph(r,'role',8,night)}
function night(r){r.day++;r.na={};r.ann=null;r.rev=null;ph(r,'night',r.cfg.night,dawn)}
function dawn(r){const al=r.pl.filter(p=>p.alive),mt={};
 al.filter(p=>p.role==='mafia'&&r.na[p.n]).forEach(p=>mt[r.na[p.n]]=(mt[r.na[p.n]]||0)+1);
 const mx=Math.max(0,...Object.values(mt)),t=sh(Object.keys(mt).filter(k=>mt[k]===mx))[0];
 const d=al.find(p=>p.role==='doctor'),sv=d&&r.na[d.n],dt=al.find(p=>p.role==='detective');
 if(dt&&r.na[dt.n]){const x=r.pl.find(p=>p.n===r.na[dt.n]);(r.inv[dt.n]=r.inv[dt.n]||[]).push({n:x.n,m:x.role==='mafia'})}
 r.ann={k:null,s:false};
 if(t){if(t===sv)r.ann.s=true;else{const v=r.pl.find(p=>p.n===t);v.alive=false;r.ann.k=t;r.rev={n:t,role:v.role,by:'night'}}}
 const w=win(r);if(w)return fin(r,w);
 ph(r,'day',8,()=>{r.rev=null;r.ann=null;r.votes={};ph(r,'disc',r.cfg.disc,x=>ph(x,'vote',x.cfg.vote,tally))})}
function tally(r){const c={};Object.values(r.votes).forEach(v=>{if(v!=='skip')c[v]=(c[v]||0)+1});
 const mx=Math.max(0,...Object.values(c)),top=Object.keys(c).filter(k=>c[k]===mx);r.ann={tie:true};r.rev=null;
 if(mx&&top.length===1){r.ann=null;const v=r.pl.find(p=>p.n===top[0]);v.alive=false;r.rev={n:v.n,role:v.role,by:'vote'};if(v.role==='joker'){r.jw=v.n;return fin(r,'joker')}}
 const w=win(r);if(w)return fin(r,w);ph(r,'out',8,night)}
function fin(r,w){clearTimeout(r.tm);r.phase='end';r.until=0;r.win=w;r.res={};
 r.pl.forEach(p=>{const u=db.users[p.n];if(!u)return;const won=!p.left&&(w==='joker'?p.n===r.jw:w==='town'?!['mafia','joker'].includes(p.role):p.role==='mafia');
 let d=0;if(r.cfg.ranked){d=won?(p.role==='joker'?30:25):-15;u.rp=Math.max(0,u.rp+d)}u.g++;if(won)u.w++;r.res[p.n]={w:won,d}});
 save();push(r);r.tm=setTimeout(()=>del(r),6e5)}
function chk(r){if(r.phase==='vote'&&r.pl.filter(p=>p.alive).every(p=>r.votes[p.n]))return tally(r);push(r)}
const A={
create(n,b){if(ur[n])return'أنت داخل غرفة';const c=b.cfg||{},cfg={};
 for(let i=0;i<5;i++){const v=Math.floor(+c[K[i]]);if(!(v>=MN[i]&&v<=10))return'عدد غير صالح: '+K[i];cfg[K[i]]=v}
 const t=tot(cfg);if(t<5||t>20)return'المجموع لازم بين 5 و 20';if(cfg.mafia*2>=t)return'المافيا لازم أقل من نص اللاعبين';
 const cp=(x,a,z,d)=>Math.min(z,Math.max(a,Math.floor(+x)||d));
 cfg.disc=cp(c.disc,30,180,90);cfg.vote=cp(c.vote,15,60,30);cfg.night=cp(c.night,20,60,30);cfg.ranked=!!c.ranked;
 let code;do code=cr.randomBytes(3).toString('hex').slice(0,5).toUpperCase();while(rooms[code]);
 rooms[code]={code,host:n,cfg,phase:'lobby',pl:[{n,alive:true,rk:me(n).rk}],na:{},votes:{},inv:{},mc:[],day:0,until:0};ur[n]=code;push(rooms[code])},
join(n,b){if(ur[n])return'أنت داخل غرفة';const r=rooms[String(b.code).toUpperCase()];if(!r)return'الكود غلط';if(r.phase!=='lobby')return'اللعبة بدت';
 if(r.pl.length>=tot(r.cfg))return'الغرفة ممتلئة';r.pl.push({n,alive:true,rk:me(n).rk});ur[n]=r.code;push(r)},
leave(n){const r=rooms[ur[n]];if(!r)return;const p=r.pl.find(x=>x.n===n);
 if(r.phase==='lobby'||r.phase==='end'){r.pl=r.pl.filter(x=>x.n!==n);delete ur[n];emit(n);if(!r.pl.length)return del(r);if(r.host===n)r.host=r.pl[0].n;push(r)}
 else{p.alive=false;p.left=true;delete ur[n];emit(n);const w=win(r);w?fin(r,w):chk(r)}},
start(n){const r=rooms[ur[n]];if(!r||r.host!==n||r.phase!=='lobby')return'ما تكدر';if(r.pl.length!==tot(r.cfg))return'العدد ما اكتمل';begin(r)},
na(n,b){const r=rooms[ur[n]];if(!r||r.phase!=='night')return'مو وقته';const p=r.pl.find(x=>x.n===n),t=r.pl.find(x=>x.n===b.t);
 if(!p.alive||!['mafia','doctor','detective'].includes(p.role)||!t||!t.alive)return'غير مسموح';
 if((p.role==='mafia'&&t.role==='mafia')||(p.role==='detective'&&t===p))return'ما تكدر تختار هذا';r.na[n]=t.n;push(r)},
vt(n,b){const r=rooms[ur[n]];if(!r||r.phase!=='vote')return'مو وقته';const p=r.pl.find(x=>x.n===n),t=r.pl.find(x=>x.n===b.t);
 if(!p.alive||(b.t!=='skip'&&(!t||!t.alive||t===p)))return'غير مسموح';r.votes[n]=b.t;chk(r)},
mc(n,b){const r=rooms[ur[n]];if(!r||!['night','day','disc','vote','out'].includes(r.phase)||r.cfg.mafia<2)return;const p=r.pl.find(x=>x.n===n);
 if(!p.alive||p.role!=='mafia')return;const t=String(b.t||'').slice(0,200).trim();if(!t)return;r.mc.push({n,t});if(r.mc.length>200)r.mc.shift();push(r)}};
const out=(s,o,c)=>{s.writeHead(c||200,{'Content-Type':'application/json'});s.end(JSON.stringify(o))};
http.createServer((q,s)=>{try{const u=new URL(q.url,'http://x'),P=u.pathname;
 if(P==='/api/ev'){const n=tok[u.searchParams.get('t')];if(typeof n!=='string'){s.writeHead(401);return s.end()}
  s.writeHead(200,{'Content-Type':'text/event-stream','Cache-Control':'no-cache','X-Accel-Buffering':'no'});
  const old=cl[n];cl[n]=s;if(old)try{old.end()}catch(e){}s.write('retry:2000\n\n');emit(n);const rm=rooms[ur[n]];rm&&push(rm);
  const hb=setInterval(()=>s.write(':\n\n'),15000);q.on('close',()=>{clearInterval(hb);if(cl[n]===s){delete cl[n];const r=rooms[ur[n]];r&&push(r)}});return}
 if(P==='/api/lb')return out(s,Object.entries(db.users).sort((a,b)=>b[1].rp-a[1].rp).slice(0,20).map(([n,x])=>({n,rp:x.rp,rk:rank(x)})));
 if(q.method==='POST'&&P.startsWith('/api/')){let b='';q.on('data',d=>{b+=d;if(b.length>1e5)q.destroy()});
  q.on('end',()=>{try{let j={};try{j=JSON.parse(b)}catch(e){}const R=P.slice(5);
   if(R==='reg'||R==='login'){const nm=String(j.u||'').trim(),pw=String(j.p||'');let U=ho(db.users,nm)?db.users[nm]:null;
    if(R==='reg'){if(!/^[\w\u0600-\u06FF]{3,14}$/.test(nm))return out(s,{e:'الاسم 3-14 حرف أو رقم'});if(pw.length<4)return out(s,{e:'كلمة السر 4+ أحرف'});
     if(Object.keys(db.users).some(k=>k.toLowerCase()===nm.toLowerCase()))return out(s,{e:'الاسم مستخدم'});
     const salt=cr.randomBytes(8).toString('hex');U=db.users[nm]={salt,h:cr.scryptSync(pw,salt,32).toString('hex'),rp:100,w:0,g:0}}
    else if(!U||cr.scryptSync(pw,U.salt,32).toString('hex')!==U.h)return out(s,{e:'اسم أو كلمة سر غلط'});
    const t=cr.randomBytes(16).toString('hex');tok[t]=nm;save();return out(s,{t})}
   const n=tok[j.k];if(typeof n!=='string')return out(s,{e:'سجل دخول'},401);
   if(R!=='act'||!ho(A,j.a))return out(s,{e:'؟'},400);const e=A[j.a](n,j);out(s,e?{e}:{ok:1})}catch(e){console.error(e);out(s,{e:'خطأ'},500)}});return}
 fs.readFile(path.join(__dirname,'public','index.html'),(e,d)=>{if(e){s.writeHead(404);return s.end()}s.writeHead(200,{'Content-Type':'text/html;charset=utf-8'});s.end(d)})
}catch(e){console.error(e);try{s.writeHead(500);s.end()}catch(x){}}}).listen(process.env.PORT||3000,()=>console.log('Mafia on',process.env.PORT||3000));
