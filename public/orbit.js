/* sim-suyeon 지식 항성계 – 브라우저 쪽 코드. 데이터는 window.SITE_TREE 로 들어옴 */
{
/* ---------- 구조 (예시) ---------- */
const T=window.SITE_TREE||{n:'',k:'sim-suyeon',c:[
 {n:'infra',k:'인프라',c:[
  {n:'kubernetes',k:'쿠버네티스',c:[
   {n:'scheduling',k:'스케줄링',c:[{n:'basics.md',k:'기본 개념',d:'2026-12-12'},{n:'mixed-criticality.md',k:'혼합 중요도',d:'2026-12-15'}]},
   {n:'controllers',k:'컨트롤러',c:[{n:'operator.md',k:'오퍼레이터 패턴',d:'2026-11-20'}]},
   {n:'networking',k:'네트워킹',c:[{n:'cni',k:'CNI',c:[{n:'overview.md',k:'개요',d:'2026-11-02'}]},{n:'service.md',k:'서비스',d:'2026-11-03'}]},
   {n:'notes.md',k:'정리 노트',d:'2026-12-16'}]}]},
 {n:'research',k:'연구',c:[
  {n:'sdi',k:'모빌리티 SDI',c:[{n:'overview.md',k:'개요',d:'2026-10-20'}]},
  {n:'edge-ai',k:'엣지 AI',c:[{n:'phone-edge.md',k:'폰 엣지 로봇',d:'2026-11-16'}]},
  {n:'papers',k:'논문',c:[{n:'2026-kcai.md',k:'한국인공지능학술대회',d:'2026-09-30'},{n:'2026-ieie.md',k:'대한전자공학회 추계',d:'2026-11-27'}]}]},
 {n:'network',k:'네트워크',c:[{n:'basics.md',k:'기초',d:'2026-06-10'}]},
 {n:'linux',k:'리눅스',c:[{n:'preempt-rt',k:'RT 커널',c:[{n:'setup.md',k:'설치',d:'2026-10-05'},{n:'latency.md',k:'지연 측정',d:'2026-11-24'}]},{n:'notes.md',k:'정리 노트',d:'2026-08-14'}]},
 {n:'embedded',k:'임베디드',c:[{n:'raspberry-pi',k:'라즈베리파이',c:[{n:'pi5.md',k:'Pi 5',d:'2026-12-14'}]},{n:'npu',k:'NPU',c:[{n:'deepx.md',k:'DEEPX',d:'2026-12-10'}]}]},
 {n:'projects',k:'프로젝트',c:[{n:'datacat',k:'DataCat',c:[{n:'device.md',k:'디바이스',d:'2026-12-06'}]}]},
 {n:'theology',k:'신학',c:[{n:'ai-ethics',k:'AI 윤리신학',c:[{n:'thesis.md',k:'졸업논문',d:'2026-10-30'}]},{n:'eschatology.md',k:'종말론',d:'2026-12-17'},{n:'moral.md',k:'특수윤리신학',d:'2026-12-17'}]}
]};
const prep=(x,p)=>{x.p=p;x.path=!p?'/':(p.path==='/'?'/'+x.n:p.path+'/'+x.n);(x.c||[]).forEach(y=>prep(y,x))};
prep(T,null);
/* 행성의 의미: 글 수(크기)와 마지막 글 날짜(밝기) */
const docsOf=x=>x.c?x.c.reduce((a,c)=>a.concat(docsOf(c)),[]):[x];
const NOW=new Date(),dayMs=864e5;
T.c.forEach(t=>{const ds=docsOf(t).filter(d=>!d.c);t._count=ds.length;const last=ds.reduce((m,d)=>d.d&&d.d>m?d.d:m,'');t._last=last;t._fresh=last?Math.max(0,1-(NOW-new Date(last))/dayMs/120):0});
const MAXC=Math.max(1,...T.c.map(t=>t._count));
const SURF={infra:'bands',research:'spots',network:'meridian',linux:'stripes',embedded:'grid',projects:'craters',theology:'ring'};
const anc=x=>{const a=[];while(x.p){x=x.p;a.unshift(x)}return a};
const topOf=x=>x===T?T:(anc(x)[1]||x);
const $=id=>document.getElementById(id);
const mk=(tag,cls,text)=>{const e=document.createElement(tag);if(cls)e.className=cls;if(text!=null)e.textContent=text;return e};
const reduce=matchMedia('(prefers-reduced-motion: reduce)').matches;
let cur=T;

/* ---------- 아스키 항성계: 매 프레임 구면의 법선·빛·자전을 계산해 글자로 ---------- */
const vc=$('vc'),vx2=vc.getContext('2d',{alpha:true}),stage=$('stage'),satBox=$('sats');let FONT='',FONT2='',stOpG=1,stageOn=true;
new IntersectionObserver(es=>{stageOn=es[0].isIntersecting}).observe(document.getElementById('stage'));
const RAMP=' .,-~:;=!*#$@',NR=RAMP.length;
let sZ=null,stTick=0,stHad=false;
let C=0,R=0,cw=4.2,chh=7,W=0,H=0,S=1,buf,hbuf,dbuf,zb,C2=0,R2=0,cw2=2.5,chh2=4,fb,fhb,fdb,fzb;

const tops=T.c;
const sats=tops.map((n,i)=>({n,i,th:i*2.4+.9,el:null}));
const starBtn=mk('button','sr','처음으로');starBtn.type='button';starBtn.addEventListener('click',()=>run('cd ~'));satBox.append(starBtn);
sats.forEach(s=>{s.el=mk('button','sat',s.n.n);s.el.type='button';s.el.setAttribute('aria-label',s.n.k+' 행성으로');s.el.addEventListener('click',()=>run('cd ~'+s.n.path));satBox.append(s.el)});
const moonEls=[];
const moonEl=j=>{if(!moonEls[j]){const b=mk('button','sat moon');b.type='button';b.addEventListener('click',()=>{if(b._t)run('cd ~'+b._t.path)});satBox.append(b);moonEls[j]=b}return moonEls[j]};
const fit=()=>{
 const r=stage.getBoundingClientRect();W=r.width;H=r.height;
 const fs=W<520?5:6;chh=fs;FONT=`${fs}px 'JetBrains Mono',ui-monospace,monospace`;
 vx2.font=FONT;cw=vx2.measureText('M'.repeat(50)).width/50;
 {const f2=fs*.78;chh2=f2;FONT2=`${f2}px 'JetBrains Mono',ui-monospace,monospace`;vx2.font=FONT2;cw2=vx2.measureText('M'.repeat(50)).width/50;C2=Math.ceil(W/cw2);R2=Math.ceil(H/chh2);fb=new Uint8Array(C2*R2);fhb=new Uint8Array(C2*R2);fdb=new Uint8Array(C2*R2);fzb=new Float32Array(C2*R2);stHad=false}
 C=Math.ceil(W/cw);R=Math.ceil(H/chh);sZ=new Float32Array(C*R);S=Math.min((W/2-20)/.97,H*.8);geo();
 buf=new Uint8Array(C*R);hbuf=new Uint8Array(C*R);dbuf=new Uint8Array(C*R);zb=new Float32Array(C*R);
};
const TILT=.3;let st=Math.sin(TILT),ct=Math.cos(TILT),camYaw=0;
/* 궤도마다 다른 기울기(INC)와 방향(노드): 한 평면이 아니라 서로 엇갈린 입체 궤도 */
const INC=[0,0,0,0,0,0,0],par={x:0,y:0,tx:0,ty:0};
const orbitPt=(i,th)=>{const a=orbitA(i),inc=INC[i%INC.length],nd=camYaw,x0=a*Math.cos(th),z0=a*Math.sin(th),y1=-z0*Math.sin(inc),z1=z0*Math.cos(inc),cn=Math.cos(nd),sn=Math.sin(nd),x2=x0*cn+z1*sn,z2=-x0*sn+z1*cn,sy=-y1*ct+z2*st,dz=y1*st+z2*ct,p=1+dz/(S*3.6);return[x2*p,sy*p,dz,p]};
let RO=60,RI=40,RA=80;
let VF=11,vcd=1;
const geo=()=>{VF=W<520?9:12.5;RA=Math.min(W,H)*.165;RO=RA;RI=RA;vcd=Math.min(2,devicePixelRatio||1);vc.width=Math.round(W*vcd);vc.height=Math.round(H*vcd);vx2.setTransform(vcd,0,0,vcd,0,0);buildAtlases()};
/* 글자 도장: 글자마다 한 번만 그려 두고 매 프레임 복사만 한다 (fillText는 매 프레임 글꼴 조판이라 느림) */
/* 글자 도장: 글자 모양을 처음에 한 번 픽셀로 떠 두고, 매 프레임은 픽셀 버퍼에 직접 찍은 뒤 한 번에 올린다.
   (fillText는 매 프레임 글꼴 조판, 칸마다 drawImage는 호출이 수천 번이라 둘 다 느림) */
let ATL={},IMG=null,PX=null,BW=0,BH=0,DW=0,DH=0,PAD=0;
const atlas=(font,px,color,cwv,chv)=>{
 const cwD=cwv*vcd,cellW=Math.ceil(cwD)+1,cellH=Math.ceil(chv*vcd)+2,stride=cellW+2;
 const cv=document.createElement('canvas');cv.width=stride*95;cv.height=cellH;const g=cv.getContext('2d',{willReadFrequently:true});
 g.font=font.replace(/^[\d.]+px/,(px*vcd)+'px');g.textBaseline='top';g.fillStyle='#fff';
 for(let c=33;c<127;c++)g.fillText(String.fromCharCode(c),(c-32)*stride,0);
 const d=g.getImageData(0,0,cv.width,cv.height).data,rgb=parseInt(color.slice(1),16),r=rgb>>16,gg=(rgb>>8)&255,b=rgb&255;
 const off=[],alp=[],start=new Int32Array(96);   // 글자마다 (버퍼 안 상대 위치, 진하기)
 for(let c=33;c<127;c++){start[c-33]=off.length;for(let y=0;y<cellH;y++)for(let x=0;x<cellW;x++){const a=d[(y*cv.width+(c-32)*stride+x)*4+3];if(a>12){off.push(y*BW+x);alp.push(a)}}}
 start[94]=off.length;
 return{off:Int32Array.from(off),alp:Uint8Array.from(alp),start,col:(b<<16)|(gg<<8)|r,cwD,chD:chv*vcd};
};
const buildAtlases=()=>{
 DW=vc.width;DH=vc.height;PAD=Math.ceil(8*vcd)+4;BW=DW+PAD;BH=DH+PAD;
 IMG=new ImageData(BW,BH);PX=new Uint32Array(IMG.data.buffer);
 const fs=W<520?5:6;ATL={d:atlas(FONT,fs,'#4a4a4a',cw,chh),b:atlas(FONT,fs,'#cfcfcf',cw,chh),h:atlas(FONT,fs,'#9fe6df',cw,chh),fb:atlas(FONT2,fs*.78,'#cfcfcf',cw2,chh2),fh:atlas(FONT2,fs*.78,'#9fe6df',cw2,chh2)}};
const orbitA=i=>{const a0=RA*1.45,a6=Math.max(a0+60,Math.min((W/2-22)/1.08,(H*.47-26)/Math.sin(TILT)/1.3));return a0+i*(a6-a0)/6};
const satR=i=>{const t=T.c[i],f=.7+.6*Math.sqrt((t&&t._count||1)/MAXC);return Math.min(S*.034*f,(orbitA(1)-orbitA(0))*.42)};
/* 행성마다 다른 표면: 띠, 반점, 경선, 줄무늬, 회로 격자, 구덩이, 매끈함(+고리) */
const tex=(x,y,z,k)=>{
 const sf=k>=1&&k<=T.c.length?SURF[T.c[k-1].n]:null;
 if(sf==='bands')return .5+.5*Math.sin(y*11+Math.sin(x*3+z*2)*.8);
 if(sf==='meridian'){const lo=Math.atan2(z,x);return Math.abs(Math.sin(lo*5))<.18||Math.abs(Math.sin(y*6))<.14?1:.35}
 if(sf==='stripes')return Math.sin((x+y*.6)*12)>0?.9:.3;
 if(sf==='grid'){const gx=Math.abs(Math.sin(x*7)),gy=Math.abs(Math.sin(y*7)),gz=Math.abs(Math.sin(z*7));return (gx<.2||gy<.2||gz<.2)?1:.25}
 if(sf==='craters'){const c=Math.sin(x*9+1)*Math.sin(y*8+2)*Math.sin(z*9+3);return c>.35?.2:c<-.5?1:.6}
 if(sf==='ring')return .62+.18*Math.sin(y*4+x);
 const a=Math.sin(3.1*x+1.7+k)*Math.sin(2.7*y+.4)*Math.sin(3.3*z+2.2+k);
 const b=Math.sin(6.3*x+5.1*z+k*2)*.5+Math.sin(9*y+1.3)*.35;
 return .5+.5*Math.max(-1,Math.min(1,a*1.4+b*.4));
};
/* 공 하나 그리기 (화면 좌표). L: 빛 방향(y 위), spin: 자전 각, kind 0 항성 1 위성 */
const sphere=(bx,by,bz,r,spin,L,kind,hl,k)=>{
 if(r<.5||bx+r<0||by+r<0||bx-r>W||by-r>H)return;
 const c0=Math.max(0,Math.floor((bx-r)/cw)),c1=Math.min(C-1,Math.ceil((bx+r)/cw)),r0=Math.max(0,Math.floor((by-r)/chh)),r1=Math.min(R-1,Math.ceil((by+r)/chh));
 const cs=Math.cos(spin),sn=Math.sin(spin);
 for(let row=r0;row<=r1;row++){
  const dy=((row+.5)*chh-by)/r;if(dy*dy>=1)continue;
  for(let col=c0;col<=c1;col++){
   const dx=((col+.5)*cw-bx)/r,d2=dx*dx+dy*dy;if(d2>=1)continue;
   const nz=Math.sqrt(1-d2),ny=-dy,nx=dx,idx=row*C+col,z=bz+nz*r;
   if(z<=zb[idx])continue;
   const ux=nx*cs+nz*sn,uz=-nx*sn+nz*cs,uy=ny*ct+uz*.18;
   const t=tex(ux,uy,uz,k);
   const lam=Math.max(0,nx*L[0]+ny*L[1]+nz*L[2]);
   const br=k>=1&&k<=T.c.length?.55+.45*T.c[k-1]._fresh:1;
   const I=(kind===0?(.12+.62*lam+.26*Math.pow(nz,.6))*(.62+.38*t):(hl?.2+.8*lam:.04+.96*lam)*(.55+.45*t))*(hl?Math.max(br,.85):br);
   const ci=Math.min(NR-1,Math.max(1,Math.floor(I*NR)));
   zb[idx]=z;
   if(hl===2){dbuf[idx]=RAMP.charCodeAt(ci);buf[idx]=32;hbuf[idx]=32}else{dbuf[idx]=32;if(hl){hbuf[idx]=RAMP.charCodeAt(ci);buf[idx]=32}else{buf[idx]=RAMP.charCodeAt(ci);hbuf[idx]=32}}
  }
 }
};
const LST=(()=>{const v=[-.55,.5,.67],l=Math.hypot(...v);return v.map(a=>a/l)})();
let t0=performance.now(),last=0,reveal=reduce?1:0,sim=0,simLast=performance.now();

/* 세계 좌표: 항성이 원점. 위성 i의 위치 (yaw: 휘감기는 동안 더해지는 회전) */
const satWorld=(i,tt,yaw)=>{
 const a=orbitA(i),w=.42/Math.pow(a/S/.5,1.5),th=sats[i].th+tt*w*.55+yaw;
 const[x,y,z,p]=orbitPt(i,th);
 return{x,y,z,r:satR(i)*p};
};
/* 카메라: 처음엔 항성계 전체, 행성을 고르면 그 행성을 따라가며 크게 */
const view={x:0,y:0,Z:1,roll:0,yaw:0,warp:0};
let flight=null,camTop=T;
const zoomFor=i=>Math.min(W,H)*.13/satR(i);
const target=tt=>{
 const top=camTop;if(top===T)return{x:0,y:0,Z:1};
 const i=sats.findIndex(s=>s.n===top),P=satWorld(i,tt,view.yaw),zf=zoomFor(i),sh=topOf(cur)===camTop&&anc(cur).length>=2?W*.24/zf:0;return{x:P.x+sh,y:P.y,Z:zf};
};
/* 부드러운 이동: 줌은 로그로 보간하고, 행성에서 행성으로 갈 때는 가운데서 살짝 물러났다가 다가감 */
const fly=()=>{
 camTop=topOf(cur);
 if(reduce||!W)return;
 const B=target(sim),r=Math.abs(Math.log(Math.max(B.Z,1e-3)/view.Z))+Math.hypot(B.x-view.x,B.y-view.y)/S;
 flight={t0:performance.now(),dur:Math.min(1600,Math.max(900,700+420*r)),from:{x:view.x,y:view.y,Z:view.Z}};
};
const ease=u=>-(Math.cos(Math.PI*u)-1)/2;
let shot={sats:[],moons:[],ring:[]},linkT0=0;const SR0=0;
/* 위성을 고르면 손그림처럼 상자와 선으로 이어진 하위 구조가 그 위성에 매달림 */
const links=document.getElementById('links');let LK=null;
const SVGNS='http://www.w3.org/2000/svg',se=(t,a,p)=>{const e=document.createElementNS(SVGNS,t);for(const k in a)e.setAttribute(k,a[k]);if(p)p.appendChild(e);return e};
const buildLinks=()=>{
 links.textContent='';LK=null;
 const a=anc(cur);if(a.length<2)return;
 const moon=a[2]||cur;if(!moon.c)return;
 const path=new Set([...a,cur]);
 const bw=n=>Math.max((n.n.length+(n.c?1:0))*7+18,n.k.length*10+18,54),BH=34,VG=8,HG=46;
 /* 옆으로 뻗는 트리: 위성 → 폴더 상자 → 오른쪽으로 하위 항목들 (경로 위 가지만 한 단계 더) */
 const kidsOf=(n,d)=>d===0||(d===1&&path.has(n))?(n.c||[]):[];
 const colW=[];
 const meas=(n,d)=>{colW[d]=Math.max(colW[d]||0,bw(n));const ks=kidsOf(n,d);n._kids=ks;const kh=ks.reduce((s,k)=>s+meas(k,d+1),0)+Math.max(0,ks.length-1)*VG;n._h=Math.max(BH,kh);return n._h};
 meas(moon,0);
 const colX=[0];for(let d=1;d<colW.length;d++)colX[d]=colX[d-1]+colW[d-1]+HG;
 const g=se('g',{},links),lines=se('g',{},g);
 const place=(n,top,d)=>{
  const w=bw(n),x=colX[d],cy3=top+n._h/2,on=path.has(n),here=n===cur;
  const b=se('g',{class:'bx'+(n.c?'':' f')+(on?' on':'')+(here?' here':''),tabindex:0,role:'button','aria-label':n.k+(n.c?' 폴더로':' 글 열기')},g);
  se('rect',{x,y:cy3-BH/2,width:w,height:BH,rx:2},b);
  const t1=se('text',{x:x+w/2,y:cy3-2,'text-anchor':'middle'},b);t1.textContent=n.n+(n.c?'/':'');
  const t2=se('text',{x:x+w/2,y:cy3+12,'text-anchor':'middle',class:'k'},b);t2.textContent=n.k;
  const go=()=>run(n.c?'cd ~'+n.path:'cat ~'+n.path);b.addEventListener('click',go);b.addEventListener('keydown',e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();go()}});
  if(n._kids.length){
   const kh=n._kids.reduce((s,k)=>s+k._h,0)+(n._kids.length-1)*VG;let t=cy3-kh/2;const cs=[];
   n._kids.forEach(k=>{cs.push(place(k,t,d+1));t+=k._h+VG});
   const bx=x+w+HG/2,onK=on&&n._kids.some(k=>path.has(k));
   se('line',{x1:x+w,y1:cy3,x2:bx,y2:cy3,class:onK?'ln-on':''},lines);
   se('line',{x1:bx,y1:Math.min(...cs),x2:bx,y2:Math.max(...cs)},lines);
   cs.forEach((c2,i)=>se('line',{x1:bx,y1:c2,x2:colX[d+1],y2:c2,class:path.has(n._kids[i])&&on?'ln-on':''},lines));
  }
  return cy3;
 };
 place(moon,-moon._h/2,0);
 const stem=se('path',{class:'ln-on'},lines);
 const tw=colX[colX.length-1]+colW[colW.length-1];
 LK={g,moon,w:tw,h:moon._h,stem};
};
const arm={m1:Math.PI/2};
const LAT={infra:'INFRASTRUCTURA',research:'INVESTIGATIO',network:'RETE',linux:'LINUX',embedded:'INCORPORATA',projects:'OPERA',theology:'THEOLOGIA'};
const VOLV=(()=>{let text='',owner=[],mid={};T.c.forEach(n=>{const w=' '+(LAT[n.n]||n.n.toUpperCase())+' ';const st0=text.length;for(const ch of w){owner.push(n);text+=ch}mid[n.n]=st0+w.length/2;owner.push(null);text+='\u00b7'});return{text,owner,mid}})();
const volv={phi:0,target:0,psi:0,hist:' ls \u00b7 cd \u00b7 cat \u00b7 tree \u00b7 help \u00b7'};
/* 원판을 종이 바퀴처럼 톡톡 돌림. 행성을 고르면 그 이름이 앞으로 오게 맞춤 */
const volvAlign=()=>{
 const step=Math.PI*2/VOLV.text.length,top=topOf(cur);
 if(top===T)return;
 let tg=Math.PI/2+VOLV.mid[top.n]*step,d=tg-volv.phi;d=Math.atan2(Math.sin(d),Math.cos(d));volv.target=volv.phi+d;
};
setInterval(()=>{if(topOf(cur)===T&&!reduce)volv.target-=Math.PI*2/7},3600);

const frame=now=>{
 requestAnimationFrame(frame);
 if(document.hidden||!stageOn)return;
 if(now-last<15)return;last=now;
 if(!reduce){const d=Math.min(.1,(now-simLast)/1000);sim+=d*(flight?.12:1);reveal=Math.min(1,(now-t0)/1600)}simLast=now;
 const tt=reduce?8:sim;
 par.x+=(par.tx-par.x)*.05;par.y+=(par.ty-par.y)*.05;
 camYaw=0;{const tl=TILT+par.y*.12;st=Math.sin(tl);ct=Math.cos(tl)}
 /* 카메라 갱신 */
 if(flight){
  const u=Math.min(1,(now-flight.t0)/flight.dur),e=ease(u),A=flight.from;
  const B=target(tt),la=Math.log(A.Z),lb=Math.log(B.Z);
  const dip=Math.max(0,Math.log(Math.min(A.Z,B.Z)/1.8));
  view.Z=Math.exp(la+(lb-la)*e-dip*Math.sin(Math.PI*e));
  const w=dip>0||Math.abs(B.Z-A.Z)<1e-6?e:(1/A.Z-1/view.Z)/(1/A.Z-1/B.Z);
  view.x=A.x+(B.x-A.x)*w;view.y=A.y+(B.y-A.y)*w;
  view.yaw=0;view.roll=0;view.warp=0;
  if(u>=1)flight=null;
 }else{const B=target(tt);view.x+=(B.x-view.x)*.14;view.y+=(B.y-view.y)*.14;view.Z+=(B.Z-view.Z)*.14;view.roll=0;view.warp=0;view.yaw=0}
 const ox=W/2,oy=H*(.5+.0*Math.min(1,(view.Z-1)/2)),cr=Math.cos(view.roll),sr=Math.sin(view.roll);
 const proj=(x,y)=>{const dx=(x-view.x)*view.Z,dy=(y-view.y)*view.Z;return[ox+dx*cr-dy*sr,oy+dx*sr+dy*cr]};
 buf.fill(32);hbuf.fill(32);dbuf.fill(32);zb.fill(-1e9);
 const selTop=topOf(cur),Z=view.Z;
 /* 항성 */
 const SR=0,[sx,sy]=proj(0,0);
 /* 위성 */
 shot={sats:[],moons:[],ring:[]};
 sats.forEach((s,i)=>{
  const P=satWorld(i,tt,view.yaw),[x,y]=proj(P.x,P.y),on=s.n===selTop;
  const toS=[-P.x,P.y,-P.z],l=Math.hypot(...toS)||1;
  sphere(x,y,P.z*Z,P.r*Z,tt*(1.1+.17*i),toS.map(a=>a/l),1,on?true:(Z<1.4&&P.z<-orbitA(i)*ct*.35?2:false),i+1);
  if(SURF[s.n.n]==='ring'){const rr=P.r*Z,N=Math.max(60,Math.floor(2*Math.PI*rr*2.1/(cw*.8)));for(const rf of[1.55,1.85,2.1])for(let q=0;q<N;q++){const a3=q/N*Math.PI*2,rx=Math.cos(a3)*rr*rf,rz=Math.sin(a3)*rr*rf,ry=rz*.42,dz2=rz*.9,col=Math.floor((x+rx)/cw),row=Math.floor((y+ry*.55)/chh);if(col<0||row<0||col>=C||row>=R)continue;const idx=row*C+col,d=P.z*Z+dz2;if(d<=zb[idx])continue;zb[idx]=d;const c3=rf===1.85?61:45;if(on){hbuf[idx]=c3;buf[idx]=32}else{buf[idx]=c3;hbuf[idx]=32}dbuf[idx]=32}}
  shot.sats[i]={x,y,z:P.z,r:P.r*Z};
  /* 고른 행성 둘레의 달: 지금 폴더의 하위 폴더 */
  if(on){
   const moons=(selTop.c||[]).filter(c=>c.c),selMoon=anc(cur).length>=2?(anc(cur)[2]||cur):null;
   moons.forEach((m,j)=>{
    const ma=P.r*(2.6+j*1.0),mt=tt*(.1-j*.012)+j*2.3,mx=ma*Math.cos(mt),mz=ma*Math.sin(mt),mon=m===selMoon;
    const q={x:P.x+mx,y:P.y+mz*st,z:P.z+mz*ct},[qx,qy]=proj(q.x,q.y);
    const v=[-q.x,q.y,-q.z],vl=Math.hypot(...v)||1;
    const mr=Math.max(cw*1.2,P.r*.26*Z);
    sphere(qx,qy,q.z*Z,mr,tt*.6,v.map(a=>a/vl),1,mon,9+j);
    shot.moons[j]={x:qx,y:qy,z:q.z,r:mr,t:m};
    /* 달의 궤도 */
    const N=Math.min(500,Math.max(60,Math.floor(2*Math.PI*ma*Z/(cw*2.4))));
    for(let k=0;k<N;k++){const th=k/N*Math.PI*2,ex=ma*Math.cos(th),ez=ma*Math.sin(th),[px,py]=proj(P.x+ex,P.y+ez*st),col=Math.floor(px/cw),row=Math.floor(py/chh);
     if(col<0||row<0||col>=C||row>=R)continue;const idx=row*C+col;if(buf[idx]!==32||hbuf[idx]!==32||(P.z+ez*ct)*Z<zb[idx])continue;if(k%2===0)(mon?hbuf:dbuf)[idx]=46}
   });
  }
 });
 /* ---------- 가운데: 받침대 위의 혼천의. 모든 면을 donut.c처럼 매 칸 빛 계산 ---------- */
 const cell=(x,y)=>{const col=Math.floor(x/cw),row=Math.floor(y/chh);return col<0||row<0||col>=C||row>=R?-1:row*C+col};
 const free=i=>buf[i]===32&&hbuf[i]===32&&dbuf[i]===32;
 shot.ring=[];
 const stOp=Math.max(0,Math.min(1,(1.7-Z)/.5));stOpG=stOp;
 stTick++;const stDraw=stOp>0;
 if(stOp>0&&!stDraw){for(let i=0;i<sZ.length;i++){if(sZ[i]>zb[i]){zb[i]=sZ[i];buf[i]=32;hbuf[i]=32}}}
 if(stDraw){stHad=true;sZ.fill(-1e9);
 fb.fill(32);fhb.fill(32);fdb.fill(32);fzb.fill(-1e9);
 const cB=buf,cH=hbuf,cD=dbuf,cZ=zb,cC=C,cR=R,cCw=cw,cCh=chh;
 buf=fb;hbuf=fhb;dbuf=fdb;zb=fzb;C=C2;R=R2;cw=cw2;chh=chh2;
 {
 const[gx,gyy]=proj(0,0),ext=RA*1.6*Z;
 if(!(gx+ext<0||gx-ext>W||gyy+ext<0||gyy-ext>H)){
 /* 구조물은 행성 궤도면보다 옆에서 본 각도로 그림 */
 const stl=TILT,cs2=Math.cos(stl),ss2=Math.sin(stl);
 const MS=(X,Y,Zm)=>{const sy=-Y*cs2+Zm*ss2,dz=Y*ss2+Zm*cs2,p=1+dz/(S*5),q=proj(X*p,sy*p);return[q[0],q[1],dz]};
 const LV=[-.5,.62,.6],ln0=Math.hypot(...LV);LV[0]/=ln0;LV[1]/=ln0;LV[2]/=ln0;
 const surf=(px,py,pz,n0,n1,n2,hl,amb)=>{
  const[x,y,dz]=MS(px,py,pz),idx=cell(x,y);if(idx<0)return;const d=dz*Z;if(d<=zb[idx])return;
  const ci2=Math.floor(y/cCh)*cC+Math.floor(x/cCw);if(ci2>=0&&ci2<cZ.length){if(cZ[ci2]>d+1)return;if(sZ[ci2]<d)sZ[ci2]=d;if(cZ[ci2]<d){cZ[ci2]=d;cB[ci2]=32;cH[ci2]=32}}
  const vx=n0,vy=n1*cs2-n2*ss2,vz=n1*ss2+n2*cs2;
  const lam=Math.max(0,vx*LV[0]+vy*LV[1]+vz*LV[2]),I=(amb||.05)+.82*lam+.12*Math.max(0,vz);
  const ci=Math.min(NR-1,Math.max(1,Math.floor(I*NR)));zb[idx]=d;
  if(hl){hbuf[idx]=RAMP.charCodeAt(ci);buf[idx]=32}else{buf[idx]=RAMP.charCodeAt(ci);hbuf[idx]=32}dbuf[idx]=32;
 };
 const dens=(len,step)=>Math.min(1000,Math.max(8,Math.ceil(len*Z/step)));
 const torus=(u,v,w,Rr,rr,hl)=>{
  const nT=dens(2*Math.PI*Rr,cw*.6),nP=Math.max(8,Math.min(16,dens(2*Math.PI*rr,chh*.5)));
  for(let a=0;a<nT;a++){const th=a/nT*Math.PI*2,c1=Math.cos(th),s1=Math.sin(th),d0=u[0]*c1+v[0]*s1,d1=u[1]*c1+v[1]*s1,d2=u[2]*c1+v[2]*s1;
   for(let b=0;b<nP;b++){const ph=b/nP*Math.PI*2,c2=Math.cos(ph),s3=Math.sin(ph),n0=d0*c2+w[0]*s3,n1=d1*c2+w[1]*s3,n2=d2*c2+w[2]*s3;
    surf(d0*Rr+n0*rr,d1*Rr+n1*rr,d2*Rr+n2*rr,n0,n1,n2,hl)}}
 };
 /* 넓은 띠(황도대처럼): 반지름 Rr, 폭 bw, 바깥 법선 */
 const band=(u,v,w,Rr,bw,off,hl)=>{
  const nT=dens(2*Math.PI*Rr,cw*.6),nW=Math.max(4,Math.min(14,dens(bw,chh*.5)));
  for(let a=0;a<nT;a++){const th=a/nT*Math.PI*2,c1=Math.cos(th),s1=Math.sin(th),d0=u[0]*c1+v[0]*s1,d1=u[1]*c1+v[1]*s1,d2=u[2]*c1+v[2]*s1;
   for(let b=0;b<=nW;b++){const t=off-bw/2+bw*b/nW;surf(d0*Rr+w[0]*t,d1*Rr+w[1]*t,d2*Rr+w[2]*t,d0,d1,d2,hl)}}
 };
 /* 평평한 고리판(지평판): 위아래 면 + 바깥 테두리 */
 const disc=(y,r0,r1,hl)=>{
  const nT=dens(2*Math.PI*r1,cw*.95),nR=Math.max(3,Math.min(12,dens(r1-r0,cw*.8)));
  for(let a=0;a<nT;a++){const th=a/nT*Math.PI*2,c1=Math.cos(th+gyw),s1=Math.sin(th+gyw);
   for(let b=0;b<=nR;b++){const r=r0+(r1-r0)*b/nR;surf(c1*r,y,s1*r,0,1,0,hl,.12);surf(c1*r,y-RA*.05,s1*r,0,-1,0,hl)}
   for(let b=0;b<=2;b++)surf(c1*r1,y-RA*.05*b/2,s1*r1,c1,0,s1,hl)}
 };
 /* 회전체(받침 기둥): 높이 y0→y1, 반지름 함수 rf(t) */
 const lathe=(y0,y1,rf)=>{
  const nY=dens(Math.abs(y1-y0),chh*.4);
  for(let a=0;a<=nY;a++){const t=a/nY,y=y0+(y1-y0)*t,r=rf(t),dr=(rf(Math.min(1,t+.01))-rf(Math.max(0,t-.01)))/(.02*(y1-y0)),nT=Math.max(10,dens(2*Math.PI*r,cw*.6));
   for(let b=0;b<nT;b++){const th=b/nT*Math.PI*2+gyw,c1=Math.cos(th),s1=Math.sin(th),l=Math.hypot(1,dr);surf(c1*r,y,s1*r,c1/l,-dr/l,s1/l,false)}}
 };
 const tube=(pts,rr)=>{
  for(let a=0;a<pts.length-1;a++){const p0=pts[a],p1=pts[a+1],tx=p1[0]-p0[0],ty=p1[1]-p0[1],tz=p1[2]-p0[2],tl=Math.hypot(tx,ty,tz)||1;
   let ax=[-ty/tl,tx/tl,0];if(Math.hypot(...ax)<.1)ax=[0,-tz/tl,ty/tl];const al=Math.hypot(...ax);ax=ax.map(q=>q/al);
   const bx=[ty/tl*ax[2]-tz/tl*ax[1],tz/tl*ax[0]-tx/tl*ax[2],tx/tl*ax[1]-ty/tl*ax[0]];
   const nS=Math.max(2,dens(tl,chh*.4)),nP=Math.max(6,dens(2*Math.PI*rr,cw*.5));
   for(let k=0;k<=nS;k++){const f=k/nS,cx3=p0[0]+tx*f,cy3=p0[1]+ty*f,cz3=p0[2]+tz*f;for(let b=0;b<nP;b++){const ph=b/nP*Math.PI*2,n0=ax[0]*Math.cos(ph)+bx[0]*Math.sin(ph),n1=ax[1]*Math.cos(ph)+bx[1]*Math.sin(ph),n2=ax[2]*Math.cos(ph)+bx[2]*Math.sin(ph);surf(cx3+n0*rr,cy3+n1*rr,cz3+n2*rr,n0,n1,n2,false)}}}
 };
 const gyw=tt*.06,cg=Math.cos(gyw),sgy=Math.sin(gyw),ps=.62,cps=Math.cos(ps),sps=Math.sin(ps),sg=tt*.28;
 const Ry=v=>[v[0]*cg+v[2]*sgy,v[1],-v[0]*sgy+v[2]*cg];
 const up=[0,1,0],h=Ry([1,0,0]),nm=Ry([0,0,1]);
 const Y1=Ry([-sps,cps,0]),X1=Ry([cps,sps,0]),Z1=nm;
 const cs=Math.cos(sg),ss=Math.sin(sg);
 const eu=[X1[0]*cs+Z1[0]*ss,X1[1]*cs+Z1[1]*ss,X1[2]*cs+Z1[2]*ss],ev=[-X1[0]*ss+Z1[0]*cs,-X1[1]*ss+Z1[1]*cs,-X1[2]*ss+Z1[2]*cs];
 const ep=.41,ce=Math.cos(ep),se2=Math.sin(ep);
 const kv=[ev[0]*ce+Y1[0]*se2,ev[1]*ce+Y1[1]*se2,ev[2]*ce+Y1[2]*se2],kw=[Y1[0]*ce-ev[0]*se2,Y1[1]*ce-ev[1]*se2,Y1[2]*ce-ev[2]*se2];
 const on=selTop!==T,th0=Math.max(cw*1.1/Math.max(1,Z),RA*.04),RS=RA*.84;
 /* 안쪽 천구: 적도, 황도 띠, 회귀선 둘, 극권 둘, 분지경선 둘 */
 torus(eu,ev,Y1,RS,th0,false);
 band(eu,kv,kw,RS*1.01,RA*.13,0,on);
 /* 극축과 양 끝 손잡이, 가운데 작은 지구 */
 tube([[-Y1[0]*RA*1.2,-Y1[1]*RA*1.2,-Y1[2]*RA*1.2],[Y1[0]*RA*1.2,Y1[1]*RA*1.2,Y1[2]*RA*1.2]],th0*.55);
 for(const sg3 of[1,-1]){const[x,y,dz]=MS(Y1[0]*RA*1.24*sg3,Y1[1]*RA*1.24*sg3,Y1[2]*RA*1.24*sg3);sphere(x,y,dz*Z,RA*.065*Z,0,LV,1,false,3)}
 {const[x,y]=MS(0,0,0);sphere(x,y,0,RA*.19*Z,sg,LV,0,false,0)}
 /* 바깥: 자오 고리(굵게), 넓은 지평판 */
 torus(h,up,nm,RA,th0*1.25,false);
 /* 지평판: 점을 뿌리지 않고 칸마다 역으로 계산해 빈틈 없이 칠함. 10°마다 눈금, 가운데 한 줄 */
 {const r0=RA*1.03,r1=RA*1.24,pts=[[r1,0],[-r1,0],[0,r1],[0,-r1]].map(([x,z])=>MS(x,0,z));
  const xs=pts.map(q=>q[0]),ys=pts.map(q=>q[1]);
  const c0=Math.max(0,Math.floor(Math.min(...xs)/cw)-1),c1=Math.min(C-1,Math.ceil(Math.max(...xs)/cw)+1),q0=Math.max(0,Math.floor(Math.min(...ys)/chh)-1),q1=Math.min(R-1,Math.ceil(Math.max(...ys)/chh)+1);
  const lam=Math.max(0,LV[1]*cs2+LV[2]*ss2),base=Math.min(NR-2,Math.max(2,Math.floor((.12+.7*lam)*NR)));
  const tk=Math.PI*2/36;
  for(let row=q0;row<=q1;row++){const wy=((row+.5)*chh-oy)/Z+view.y;
   for(let col=c0;col<=c1;col++){const wx=((col+.5)*cw-ox)/Z+view.x;
    let Zm=wy/ss2,dz=Zm*cs2,p=1+dz/(S*5);Zm=wy/p/ss2;const X=wx/p;dz=Zm*cs2;
    const r=Math.hypot(X,Zm);if(r<r0||r>r1)continue;
    const idx=row*C+col,d=dz*Z;if(d<=zb[idx])continue;
    const ci2=Math.floor(((row+.5)*chh)/cCh)*cC+Math.floor(((col+.5)*cw)/cCw);if(ci2>=0&&ci2<cZ.length){if(cZ[ci2]>d+1)continue;if(sZ[ci2]<d)sZ[ci2]=d;if(cZ[ci2]<d){cZ[ci2]=d;cB[ci2]=32;cH[ci2]=32}}
    let a=Math.atan2(Zm,X)-gyw;a=((a%tk)+tk)%tk;const tick=Math.min(a,tk-a)*r<cw*.9/Z*1.2;
    const mid=Math.abs(r-(r0+r1)/2)<chh*.5/Z,edge=r>r1-chh*.6/Z||r<r0+chh*.6/Z;
    const ci=tick?NR-1:edge?base+1:mid?Math.max(1,base-3):base;
    zb[idx]=d;buf[idx]=RAMP.charCodeAt(ci);hbuf[idx]=32;dbuf[idx]=32}}
  /* 바깥 테두리 두께 */
  const nT=dens(2*Math.PI*r1,cw*.6);for(let k=0;k<nT;k++){const th=k/nT*Math.PI*2,c1=Math.cos(th),s1=Math.sin(th);for(let b=1;b<=3;b++)surf(c1*r1,-RA*.05*b/3,s1*r1,c1,0,s1,false)}
 }
 }}
 buf=cB;hbuf=cH;dbuf=cD;zb=cZ;C=cC;R=cR;cw=cCw;chh=cCh;
 }
 /* 혼천의 → 고른 행성으로 이어지는 링크: 처음엔 뻗어 나가고, 그 뒤엔 빛 알갱이가 따라 흐름 */
 if(selTop!==T){
  const pi=sats.findIndex(x=>x.n===selTop),P=shot.sats[pi];
  if(P){
   const[c0x,c0y]=proj(0,0),g2=reduce?1:Math.min(1,(now-linkT0)/650),ex=c0x+(P.x-c0x)*g2,ey=c0y+(P.y-c0y)*g2;
   const L=Math.hypot(ex-c0x,ey-c0y),n=Math.max(2,Math.floor(L/(cw*.9)));
   const ang=Math.atan2((ey-c0y)/chh,(ex-c0x)/cw),aa=Math.abs(ang),ch2=aa<.35||aa>2.79?45:aa>1.22&&aa<1.92?124:(ang>0)===(aa<1.57)?92:47;
   const pu=((now-linkT0)/1500)%1,start=Math.min(n,Math.floor((RA*.22*Z)/(cw*.9)));
   for(let k=start;k<n;k++){
    const x=c0x+(ex-c0x)*k/n,y=c0y+(ey-c0y)*k/n,col=Math.floor(x/cw),row=Math.floor(y/chh);
    if(col<0||row<0||col>=C||row>=R)continue;const idx=row*C+col;
    if(Math.hypot(x-P.x,y-P.y)<P.r*1.1)continue;
    const near=g2>=1&&Math.abs(k/n-pu)<.025,head=g2<1&&k>n-4;
    {const f0=Math.floor(col*cw/cw2),f1=Math.ceil((col+1)*cw/cw2),g0=Math.floor(row*chh/chh2),g1=Math.ceil((row+1)*chh/chh2);for(let rr=g0;rr<g1&&rr<R2;rr++)for(let cc=f0;cc<f1&&cc<C2;cc++){fb[rr*C2+cc]=32;fhb[rr*C2+cc]=32}}
    if(near||head){hbuf[idx]=near?42:64;buf[idx]=32;dbuf[idx]=32;continue}
    hbuf[idx]=ch2;buf[idx]=32;dbuf[idx]=32;
   }
  }
 }
 /* 공전 궤도 */
 sats.forEach((s,i)=>{
  const a=orbitA(i),on=s.n===selTop,N=Math.min(1400,Math.max(160,Math.floor(2*Math.PI*a*Z/(cw*2.2))));
  for(let k=0;k<N;k++){
   const th=k/N*Math.PI*2,[ox2,oy2,z]=orbitPt(i,th),[px,py]=proj(ox2,oy2);
   const col=Math.floor(px/cw),row=Math.floor(py/chh);
   if(col<0||row<0||col>=C||row>=R)continue;
   const idx=row*C+col;
   if(buf[idx]!==32||hbuf[idx]!==32||dbuf[idx]!==32||z*Z<zb[idx])continue;
   const f=(z/(a*ct)+1)/2;if(on){hbuf[idx]=46}else if(f>.68)buf[idx]=46;else if(f>.32){if(k%2===0)buf[idx]=46}else if(k%3===0)dbuf[idx]=46;
  }
 });
 /* 처음 켜질 때 글자가 하나씩 드러나게 */
 if(reveal<1){for(let i=0;i<buf.length;i++){const h=(i*2654435761>>>0)%1000/1000;if(h>reveal){buf[i]=32;hbuf[i]=32;dbuf[i]=32}}for(let i=0;i<fb.length;i++){const h=(i*2654435761>>>0)%1000/1000;if(h>reveal){fb[i]=32;fhb[i]=32}}}
 /* 캔버스에 한 줄씩 찍기: 글자 덩어리를 DOM에 갈아 끼우지 않아 브라우저 배치 계산이 없음 */
 
 if(!PX)return;PX.fill(0);
 const rows=(arr,Cn,Rn,A,al)=>{if(al<=0)return;const off=A.off,alp=A.alp,st=A.start,col=A.col,cwD=A.cwD,chD=A.chD,k=Math.min(1,al);
  for(let row=0,i=0;row<Rn;row++){const yb=Math.round(row*chD);if(yb>=DH)break;const rb=yb*BW;
   for(let c=0;c<Cn;c++,i++){const ch=arr[i];if(ch<33||ch>126)continue;const xb=Math.round(c*cwD);if(xb>=DW)continue;const base=rb+xb,g=ch-33;
    for(let q=st[g],e=st[g+1];q<e;q++){const a=(alp[q]*k)|0,j=base+off[q];if(a>=(PX[j]>>>24))PX[j]=(a<<24)|col}}}};
 rows(dbuf,C,R,ATL.d,1);
 if(stOpG>0){rows(fb,C2,R2,ATL.fb,stOpG);rows(fhb,C2,R2,ATL.fh,stOpG)}
 rows(buf,C,R,ATL.b,1);rows(hbuf,C,R,ATL.h,1);vx2.putImageData(IMG,0,0,0,0,DW,DH);
 /* 이름표 */
 const zoomed=Z>1.4&&!flight;
 const placed=[],[gx0,gy0]=proj(0,0),core=RA*1.3*Z;
 const order=sats.map((s,i)=>i).sort((a,b)=>(sats[b].n===selTop)-(sats[a].n===selTop)||shot.sats[b].z-shot.sats[a].z);
 const vis={};
 for(const i of order){const p=shot.sats[i],w=sats[i].n.n.length*7.4+10,x0=p.x-w/2,y0=p.y-p.r-20,box=[x0,y0,x0+w,y0+16];
  const behind=p.z<0&&Math.abs(p.x-gx0)<core&&Math.abs(p.y-gy0)<core*.7;
  const hit=placed.some(q=>box[0]<q[2]&&box[2]>q[0]&&box[1]<q[3]&&box[3]>q[1]);
  vis[i]=sats[i].n===selTop||(!hit&&!behind);if(vis[i])placed.push(box)}
 sats.forEach((s,i)=>{
  const p=shot.sats[i],el=s.el,on=s.n===selTop,big=on&&zoomed;
  const hidden=false;
  if(el._big!==big){el._big=big;el._w=0}el.classList.toggle('on',on);el.classList.toggle('big',big);
  el.style.transform=`translate(${(p.x-(el._w||(el._w=el.offsetWidth))/2).toFixed(0)}px,${(p.y-p.r-(big?34:20)).toFixed(0)}px)`;
  const off=p.x<-60||p.y<-30||p.x>W+60||p.y>H+30;
  el.style.visibility=off?'hidden':'visible';
  el.style.opacity=!vis[i]?0:reveal<1?reveal:flight?.4:(Z>1.4&&!on)?.35:p.z<0?.6:1;el.style.pointerEvents=vis[i]?'auto':'none';
 });
 if(LK){const m=shot.moons.find(q=>q&&q.t===LK.moon),pi=sats.findIndex(x=>x.n===selTop),pp=shot.sats[pi];
  if(m&&pp&&Z>1.4&&!flight){
   let x=Math.max(m.x+m.r+30,pp.x+pp.r+30);x=Math.min(x,W-LK.w-10);x=Math.max(8,x);
   let y=Math.max(LK.h/2+10,Math.min(H-LK.h/2-40,m.y));
   LK.g.style.display='';LK.g.setAttribute('transform',`translate(${x.toFixed(1)} ${y.toFixed(1)})`);
   const mx=m.x-x+m.r*.9,my=m.y-y;LK.stem.setAttribute('d',`M${mx.toFixed(1)} ${my.toFixed(1)}H${(mx/2).toFixed(1)}V0H0`);
  }else LK.g.style.display='none'}
 const ms=shot.moons;
 for(let j=0;j<Math.max(ms.length,moonEls.length);j++){
  const m=ms[j];
  if(!m){if(moonEls[j])moonEls[j].style.visibility='hidden';continue}
  const el=moonEl(j);el._t=m.t;if(el.textContent!==m.t.n){el.textContent=m.t.n;el._w=0}el.setAttribute('aria-label',m.t.k+' 폴더로');
  el.style.visibility=zoomed&&!(LK&&LK.moon===m.t)?'visible':'hidden';
  el.style.transform=`translate(${(m.x-(el._w||(el._w=el.offsetWidth))/2).toFixed(0)}px,${(m.y-m.r-18).toFixed(0)}px)`;
 }
 $('hint').textContent=cur===T?'행성을 누르면 그 폴더로 들어가요':'작은 달은 하위 폴더예요. 처음으로 가면 다시 멀어져요';
 drawFx(now);
};

/* 행성이나 달 위를 누르면 그 폴더로 */
const hitAt=(x,y)=>{
 for(const m of shot.moons)if(m&&Math.hypot(m.x-x,m.y-y)<m.r+10)return m.t;
 for(const h of shot.ring)if(Math.hypot(h.x-x,h.y-y)<cw*1.6)return h.t;
 let best=null,bd=1e9;
 shot.sats.forEach((p,i)=>{const d=Math.hypot(p.x-x,p.y-y);if(d<p.r+12&&d<bd){bd=d;best=sats[i].n}});
 return best;
};
stage.addEventListener('click',e=>{
 if(e.target.closest('.sat'))return;
 const r=stage.getBoundingClientRect(),x=e.clientX-r.left,y=e.clientY-r.top,h=hitAt(x,y);
 if(h&&h!==cur)run('cd ~'+h.path);
});
stage.addEventListener('mouseleave',()=>{par.tx=0;par.ty=0});
stage.addEventListener('mousemove',e=>{
 
 const r=stage.getBoundingClientRect();stage.style.cursor=hitAt(e.clientX-r.left,e.clientY-r.top)?'pointer':'default';
});

/* ---------- 클릭할 때마다 아스키 점이 터져 흩어짐 ---------- */
const fx=$('fx'),g=fx.getContext('2d');let parts=[],dpr=1;
const fxFit=()=>{dpr=Math.min(2,devicePixelRatio||1);fx.width=innerWidth*dpr;fx.height=innerHeight*dpr};
const PCH=['@','*','+','·','.'];
addEventListener('pointerdown',e=>{
 if(reduce)return;
 const n=26+Math.floor(Math.random()*10);
 for(let i=0;i<n;i++){const a=Math.random()*Math.PI*2,v=50+Math.random()*190;parts.push({x:e.clientX,y:e.clientY,vx:Math.cos(a)*v,vy:Math.sin(a)*v,b:performance.now(),life:.55+Math.random()*.6,acc:Math.random()<.55})}
 parts.push({ring:1,x:e.clientX,y:e.clientY,b:performance.now(),life:.5});
},{passive:true});
let fxLast=performance.now();
const drawFx=now=>{
 const dt=Math.min(.05,(now-fxLast)/1000);fxLast=now;
 g.setTransform(dpr,0,0,dpr,0,0);g.clearRect(0,0,innerWidth,innerHeight);
 if(!parts.length)return;
 g.font="13px 'JetBrains Mono',monospace";g.textAlign='center';g.textBaseline='middle';
 parts=parts.filter(p=>(now-p.b)/1000<p.life);
 for(const p of parts){
  const u=(now-p.b)/1000/p.life;
  if(p.ring){const r=6+u*46,N=18;g.fillStyle=`rgba(159,230,223,${(1-u)*.7})`;for(let k=0;k<N;k++){const a=k/N*Math.PI*2;g.fillText('.',p.x+Math.cos(a)*r,p.y+Math.sin(a)*r*.9)}continue}
  p.vx*=1-dt*2.2;p.vy=p.vy*(1-dt*2.2)+dt*40;p.x+=p.vx*dt;p.y+=p.vy*dt;
  g.fillStyle=p.acc?`rgba(159,230,223,${1-u})`:`rgba(216,216,216,${1-u})`;
  g.fillText(PCH[Math.min(PCH.length-1,Math.floor(u*PCH.length))],p.x,p.y);
 }
};

/* ---------- 왼쪽: 박스 트리 / 오른쪽: 매달린 카드 ---------- */
const treeEl=$('tree'),cardsEl=document.createElement('div');
const box=(n,top)=>{const b=mk(top?'div':'button','nb'+(top?' top':''));if(!top){b.type='button';b.addEventListener('click',()=>run('cd ~'+n.path))}b.append(n===T?'~':n.n+'/',mk('small','',n===T?'루트':n.k+(n.c&&!top?'  ·  '+n.c.length:'')));return b};
/* 지금 위치를 알려주는 트리: sim 아래로 전체 폴더, 지나온 길만 펼치고 지금 위치는 청록색 + 작은 ▼ */
const renderTree=()=>{
 treeEl.textContent='';
 const onPath=new Set([...anc(cur),cur]);
 const wrap=mk('div','loc'),me=mk('button','me'+(cur===T?' here':''),'sim');me.type='button';me.setAttribute('aria-label','처음으로');me.addEventListener('click',()=>run('cd ~'));
 if(cur===T)wrap.append(mk('span','tri','\u25BC'));
 wrap.append(me);
 const build=n=>{
  const ul=mk('ul','lt');
  (n.c||[]).forEach(c=>{
   const li=mk('li'),here=c===cur,on=onPath.has(c);
   const b=mk('button','ln'+(here?' here':on?' on':'')+(c.c?'':' doc'));b.type='button';
   if(here)b.append(mk('span','tri','\u25BC'));
   b.append(mk('span','nm',c.c?c.n+'/':c.n),mk('small','',c.k));
   b.addEventListener('click',()=>run(c.c?'cd ~'+c.path:'cat ~'+c.path));
   if(here)b.setAttribute('aria-current','location');
   li.append(b);
   if(c.c&&on)li.append(build(c));
   ul.append(li);
  });
  return ul;
 };
 wrap.append(build(T));treeEl.append(wrap);
 $('crumb').textContent='~'+(cur===T?'':cur.path);$('lp').textContent='';$('sheetCrumb').textContent='~'+(cur===T?'':cur.path)+'   구조 보기';
 $('upB').disabled=cur===T;$('upB').style.visibility=cur===T?'hidden':'visible';
 const h=treeEl.querySelector('.here'),lp=document.getElementById('left');if(h&&lp){const hr=h.getBoundingClientRect(),lr=lp.getBoundingClientRect();if(hr.bottom>lr.bottom-20||hr.top<lr.top)lp.scrollTop+=hr.top-lr.top-lr.height/2}
};
const renderCards=()=>{};
/* 아래 시트: 손잡이를 누르거나 위아래로 끌어서 열고 닫음. 이동하면 자동으로 접힘 */
const leftEl=document.getElementById('left'),sheetH=document.getElementById('sheetH'),mob=matchMedia('(max-width:860px)');
const sheet=open=>{leftEl.classList.toggle('open',open);sheetH.setAttribute('aria-expanded',open)};
sheetH.addEventListener('click',()=>sheet(!leftEl.classList.contains('open')));
{let y0=null;sheetH.addEventListener('pointerdown',e=>{y0=e.clientY});addEventListener('pointerup',e=>{if(y0===null)return;const dy=e.clientY-y0;y0=null;if(Math.abs(dy)>24)sheet(dy<0)})}
const barRO=new ResizeObserver(()=>document.documentElement.style.setProperty('--barH',document.getElementById('bar').offsetHeight+'px'));barRO.observe(document.getElementById('bar'));
let openF=null;
const appEl=document.getElementById('app');
/* 주소: #infra--kubernetes--notes-md 처럼 폴더를 --로 잇고 .md는 -md로. 바뀔 때마다 기록에 남아 뒤로가기가 사이트 안에서 동작 */
const toHash=n=>n===T?'':n.path.slice(1).split('/').map(x=>x.replace(/\.md$/,'-md')).join('--');
const fromHash=h=>{let x=T;for(const seg of h.replace(/^#/,'').split('--').filter(Boolean)){const nx=(x.c||[]).find(y=>y.n===seg||y.n.replace(/\.md$/,'-md')===seg);if(!nx)return x;x=nx}return x};
/* Astro 사이트에서는 진짜 경로(/infra/kubernetes/), 단일 파일 시안에서는 #주소 */
const PATHMODE=window.SITE_ROUTING==='path';
const urlOf=n=>n===T?'/':'/'+n.path.slice(1).replace(/\.md$/,'')+'/';
const fromPath=pn=>{let x=T;for(const seg of decodeURIComponent(pn).split('/').filter(Boolean)){const nx=(x.c||[]).find(y=>y.n===seg||y.n===seg+'.md');if(!nx)return x;x=nx}return x};
const setHash=n=>{
 if(PATHMODE){const u=urlOf(n);if(location.pathname!==u)history.pushState(null,'',u);document.title=(n===T?'':n.k+' · ')+'sim-suyeon';return}
 const h=toHash(n);if(decodeURIComponent(location.hash.slice(1))!==h){if(h)location.hash=h;else history.pushState(null,'',location.pathname+location.search)}};
if(PATHMODE)addEventListener('popstate',()=>go(fromPath(location.pathname),true));
else{addEventListener('hashchange',()=>go(fromHash(decodeURIComponent(location.hash)),true));addEventListener('popstate',()=>{if(!location.hash)go(T,true)})}
const go=(t,fromNav)=>{if(t.c){if(openF&&openF.p===t){closeDoc(true)}else if(t!==cur)cd(t,true)}else{if(t.p!==cur)cd(t.p,true);if(openF!==t)openDoc(t,true)}};
const closeDoc=quiet=>{openF=null;appEl.classList.remove('reading');if(quiet!==true)setHash(cur)};
const openDoc=(f,quiet)=>{
 if(quiet!==true)setHash(f);
 openF=f;appEl.classList.add('reading');
 $('rCrumb').textContent='~'+f.p.path.replace(/^\/$/,'');$('dTitle').textContent=f.k;$('dMeta').textContent='~'+f.path+'   ·   '+(f.d||'날짜 자리');
 const b=$('dBody');b.textContent='';
 /* 진짜 글: Astro가 미리 그려 둔 본문을 쓰고, 없으면 그 글 페이지에서 가져옴 */
 if(f.html!==undefined){b.innerHTML=f.html}
 else if(PATHMODE){b.append(mk('p','ph','불러오는 중…'));fetch(urlOf(f)).then(r=>r.text()).then(t=>{const d=new DOMParser().parseFromString(t,'text/html'),tp=d.getElementById('docHTML');f.html=tp?tp.innerHTML:'';if(openF===f)b.innerHTML=f.html||'<p class="ph">본문이 비어 있어요.</p>'}).catch(()=>{if(openF===f)b.innerHTML='<p class="ph">글을 불러오지 못했어요. 새로고침해 보세요.</p>'})}
 if(f.html===undefined&&!PATHMODE){
 const ph=mk('p','ph','아직 본문이 없어요. 아래는 글이 들어갔을 때의 모양 예시예요.');
 const h1=mk('h2','','들어가며'),p1=mk('p','','여기에 글의 첫 문단이 들어가요. 무엇을 왜 했는지 두세 문장으로 적는 자리예요.');
 const h2=mk('h2','','과정'),p2=mk('p','','실제로 해 본 순서와 겪은 문제를 적어요. 명령어나 설정은 아래처럼 코드 블록으로 보여줘요.');
 const pre=mk('pre','','$ uname -r\n6.6.0-rt (예시)');
 const h3=mk('h2','','정리'),p3=mk('p','','배운 점과 다음에 해 볼 것을 짧게 남겨요.');
 b.append(ph,h1,p1,h2,p2,pre,h3,p3);}
 const sib=(f.p.c||[]).filter(x=>!x.c),i=sib.indexOf(f),nav=$('dNav');nav.textContent='';
 const nb=(x,lab)=>{const bt=mk('button','',lab+' '+x.k);bt.type='button';bt.addEventListener('click',()=>run('cat '+x.n));return bt};
 nav.append(i>0?nb(sib[i-1],'←'):mk('span'),i<sib.length-1?nb(sib[i+1],'→'):mk('span'));
 cardsEl.querySelectorAll('.card').forEach(c=>c.classList.toggle('cur',c._f===f));
 $('reader').scrollTop=0;document.getElementById('left').scrollTop=0;$('closeDoc').focus({preventScroll:true});

};
$('closeDoc').addEventListener('click',closeDoc);

/* ---------- 명령줄 ---------- */
const cin=$('cin'),out=$('out'),backB=$('backB'),homeB=$('homeB');
const say=s=>out.textContent=s;
const sync=()=>{const p=$('prompt');p.textContent='';p.append(mk('span','pu','sim@orbit'),':',mk('span','pp','~'+(cur===T?'':cur.path)),'$');backB.disabled=homeB.disabled=cur===T};
const cd=(t,quiet)=>{if(openF)closeDoc(true);if(mob.matches)sheet(false);if(quiet!==true)setHash(t);const was=topOf(cur);cur=t;sync();renderTree();renderCards();const ch3=topOf(t)!==was;if(ch3){linkT0=performance.now();if(topOf(t)===T||reduce)fly();else setTimeout(fly,620);volvAlign()}setTimeout(buildLinks,ch3?2750:0)};
const resolve=s=>{
 let x=s.startsWith('/')||s.startsWith('~')?T:cur;
 for(const part of s.replace(/^~/,'').split('/').filter(Boolean)){if(part==='.')continue;if(part==='..'){x=x.p||x;continue}const nx=(x.c||[]).find(y=>y.n===part||y.n===part+'.md');if(!nx)return null;x=nx}
 return x;
};
const run=v=>{
 const [c,...r]=v.trim().split(/\s+/),arg=r.join(' ');
 if(!c)return;
 volv.hist=(' '+v.trim()+' \u00b7'+volv.hist).slice(0,160);volv.psi+=.35;
 if(c==='help')return say('ls · cd 폴더 · cd .. · cd ~ · cat 파일 · find 검색어 · clear');
 if(c==='find'||c==='search'){
  if(!arg)return say('find: 찾을 말을 적어 주세요. 예) find 스케줄링');
  const q=arg.toLowerCase(),all=[];const walk=x=>(x.c||[]).forEach(y=>{all.push(y);walk(y)});walk(T);
  const sc=y=>{const a=y.n.toLowerCase().replace(/\.md$/,''),b=(y.k||'').toLowerCase();if(a===q||b===q)return 3;if(a.startsWith(q)||b.startsWith(q))return 2;if(a.includes(q)||b.includes(q))return 1;return 0};
  const hits=all.map(y=>[sc(y),y]).filter(h=>h[0]>0).sort((a,b)=>b[0]-a[0]||a[1].path.length-b[1].path.length).map(h=>h[1]);
  if(!hits.length)return say(`find: '${arg}' 와 맞는 폴더나 글이 없어요`);
  go(hits[0]);setHash(hits[0]);
  return say(`find: ${hits.length}개 · ${hits[0].k} 로 이동`+(hits.length>1?`  (그 밖에: ${hits.slice(1,5).map(h=>h.k).join(', ')})`:''));
 }
 if(c==='clear')return say('');
 if(c==='pwd')return say('~'+(cur===T?'':cur.path));
 if(c==='ls')return say((cur.c||[]).map(x=>x.c?x.n+'/':x.n).join('   ')||'(비어 있음)');
 if(c==='cd'){const t=!arg?T:resolve(arg);if(!t)return say(`cd: ${arg}: 그런 폴더가 없어요`);if(!t.c)return say(`cd: ${arg}: 폴더가 아니에요. cat ${arg}`);if(t!==cur)cd(t);return say('')}
 if(c==='cat'||c==='open'){const t=arg&&resolve(arg);if(!t)return say(`cat: ${arg||'파일 이름'}: 그런 파일이 없어요`);if(t.c)return say(`cat: ${arg}: 폴더예요. cd ${arg}`);if(t.p!==cur)cd(t.p);openDoc(t);return say('')}
 say(`${c}: 명령을 찾을 수 없어요. help`);
};
$('cmd').addEventListener('submit',e=>{e.preventDefault();run(cin.value);cin.value=''});
cin.addEventListener('keydown',e=>{
 if(!cin.value&&(e.key==='Backspace'||e.key==='ArrowLeft')&&cur.p){e.preventDefault();run('cd ..')}
 else if(e.key==='Tab'){e.preventDefault();const parts=cin.value.split(/\s+/),last=parts.pop()||'',m=(cur.c||[]).filter(x=>x.n.startsWith(last));if(m.length===1){parts.push(m[0].n+(m[0].c?'/':''));cin.value=parts.join(' ')}}
});
backB.addEventListener('click',()=>run('cd ..'));homeB.addEventListener('click',()=>run('cd ~'));$('upB').addEventListener('click',()=>run('cd ..'));
document.addEventListener('keydown',e=>{if(e.key==='Escape'&&openF)closeDoc();if(e.key==='/'&&document.activeElement!==cin&&!e.ctrlKey&&!e.metaKey){e.preventDefault();cin.value='find ';cin.focus()}});

let rt;addEventListener('resize',()=>{clearTimeout(rt);rt=setTimeout(()=>{fit();fxFit()},100)});
let rt2;new ResizeObserver(()=>{clearTimeout(rt2);rt2=setTimeout(()=>{if(W)fit()},80)}).observe(stage);
const start=()=>{fit();fxFit();sync();renderTree();renderCards();
 const h=PATHMODE?location.pathname:decodeURIComponent(location.hash);
 if(PATHMODE){const tp=document.getElementById('docHTML'),t0=fromPath(h);if(tp&&!t0.c)t0.html=tp.innerHTML}
 if(h&&h!=='#'&&h!=='/'){const t=PATHMODE?fromPath(h):fromHash(h),fold=t.c?t:t.p;cur=fold;camTop=topOf(fold);sync();renderTree();Object.assign(view,target(0));if(!t.c)openDoc(t,true);setTimeout(buildLinks,60)}
 requestAnimationFrame(frame)};
(document.fonts?document.fonts.ready:Promise.resolve()).then(start);
}
