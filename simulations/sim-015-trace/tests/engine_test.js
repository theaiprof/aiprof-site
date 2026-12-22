/* Trace (SIM-015) rule checks. Run: node tests/engine_test.js */
const C=require('../trace-engine.js');let n=0;const ok=(a,m)=>{n++;if(!a)throw Error(m)};const R=k=>Math.floor(Math.random()*k);
let thin=0,deals=0,cg={},rg={},bl=[0,0];
for(let i=0;i<6000;i++){const c={seed:1+R(1000),g:R(5),v:R(5),firms:R(3),n:R(4),ask:R(3),x:R(2),fifth:R(2),nat:R(2),rep:R(2),fb:R(3),hint:R(2),timer:R(4),vote:R(2),own:R(2)};
 const code=C.classCode(c);ok(JSON.stringify(C.readClass(code))===JSON.stringify(c),'class trip');ok(!code.includes('undefined'),'code');
 const D=C.deal(c),al=C.roots(c);ok(JSON.stringify(D)===JSON.stringify(C.deal(c)),'same deal');
 const ans=D.map(d=>{deals++;ok(new Set(d.sig).size===d.sig.length,'no repeats');ok(d.sig.length>=3,'three signals');ok(d.sig.every(s=>al.includes(s.r)),'allowed');if(!C.mixed(d.id,d.sig.map(s=>d.f.signals.indexOf(s))))thin++;
  ok(new Set(d.rep.map(q=>q.key).concat(d.left.key)).size===5,'five philosophies');ok(d.rep.every(q=>q.text),'text');
  return{s:d.sig.map(()=>({r:al[R(al.length)],c:C.CARR[R(7)],sp:R(2)?'none':['CP'],v:[al[0],al[R(al.length)],al[1]]})),l:[0,1,2,3].map(()=>C.PH[R(5)])}});
 const tm=R(31),tc=C.teamCode(c,tm,ans),t=C.readTeam(c,tc),s=C.score(c,ans);ok(!t.err&&t.team===tm&&t.root===s.root&&t.carr===s.carr&&t.spr===s.spr&&t.first===s.first&&t.lab===s.lab,'team trip');
 ok(JSON.stringify(t.r)===JSON.stringify(ans.map(a=>a.s.map(x=>x.r))),'roots back');
 const p=R(tc.length);if(tc[p]!=='-'){const w=tc.slice(0,p)+(tc[p]==='A'?'B':'A')+tc.slice(p+1);if(C.readTeam(c,w).err)bl[0]++;bl[1]++}
 const right=D.map(d=>({s:d.sig.map(s=>({r:s.r,c:s.c,sp:s.sp})),l:d.rep.map(q=>q.key)}));const z=C.score(c,right);ok(z.root===z.n&&z.carr===z.n&&z.spr===z.n&&z.lab===z.labn,'full marks');}
let tot=0,cp=0,best={};for(let s=1;s<=1000;s++)for(const d of C.deal({...C.DEF,seed:s,n:3}))for(const x of d.sig){tot++;if(C.spread(x.sp,['CP'])===1)cp++;best[x.r]=(best[x.r]||0)+1}
console.log(n,'checks passed. Thin deals',thin,'of',deals,'| typing slips caught',bl.join('/'),'| always Competitors',(cp/tot*100).toFixed(0)+'%','| always one cause at best',(Math.max(...Object.values(best))/tot*100).toFixed(0)+'%',JSON.stringify(best));
let col=0;for(let i=0;i<500;i++){const a={...C.DEF,seed:1+R(1000)},b={...a,seed:1+(a.seed%1000)};const an=C.deal(a).map(d=>({s:d.sig.map(()=>({r:'E'})),l:[]}));if(!C.readTeam(b,C.teamCode(a,1,an)).err)col++}console.log('wrong-class codes accepted',col,'of 500; lengths',C.classCode(C.DEF),C.teamCode({...C.DEF,n:3},3,C.deal({...C.DEF,n:3}).map(d=>({s:d.sig.map(()=>({r:'E'})),l:[]}))));
