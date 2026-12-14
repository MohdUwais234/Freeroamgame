const cv=document.getElementById('c'),g=cv.getContext('2d');let VW,VH,Z=1;
function rs(){cv.width=VW=innerWidth;cv.height=VH=innerHeight;Z=Math.min(1,Math.max(.6,VH/600))}rs();addEventListener('resize',rs);
const B=300,R=100,N=14,W=B*N,PI=Math.PI,TAU=PI*2,rnd=(a,b)=>a+Math.random()*(b-a),pick=a=>a[Math.random()*a.length|0],cl=(v,a,b)=>Math.max(a,Math.min(b,v));
const ad=(a,b)=>{let d=(b-a)%TAU;if(d>PI)d-=TAU;if(d<-PI)d+=TAU;return d};
const hash=(i,j)=>{let h=(i*73856093^j*19349663)>>>0;h=((h^h>>>13)*1274126177)>>>0;return h};
const road=(x,y)=>x>=0&&y>=0&&x<W&&y<W&&(x%B<R||y%B<R),park=(i,j)=>hash(i,j)%6==0;
const solid=(x,y)=>{if(x<0||y<0||x>=W||y>=W)return true;const a=x%B,b=y%B;if(a<R+20||b<R+20||a>=B-20||b>=B-20)return false;return !park(x/B|0,y/B|0)};
// input
const K={};let jx=0,jy=0,act=0,pun=0,tb=0;
addEventListener('keydown',e=>{K[e.code]=1;if(e.code=='KeyE')act=1;if(e.code=='Space')pun=1});addEventListener('keyup',e=>K[e.code]=0);
const J=document.getElementById('j'),KN=document.getElementById('k');let jid=null;
function jm(e){const r=J.getBoundingClientRect(),dx=e.clientX-r.left-70,dy=e.clientY-r.top-70,m=Math.hypot(dx,dy)||1,s=Math.min(1,m/60);jx=dx/m*s;jy=dy/m*s;KN.style.transform=`translate(${jx*40}px,${jy*40}px)`}
J.onpointerdown=e=>{jid=e.pointerId;J.setPointerCapture(jid);jm(e)};J.onpointermove=e=>{if(e.pointerId==jid)jm(e)};
J.onpointerup=J.onpointercancel=()=>{jid=null;jx=jy=0;KN.style.transform=''};
const BA=document.getElementById('a'),BP=document.getElementById('p');
BA.onpointerdown=()=>act=1;BP.onpointerdown=()=>{pun=1;tb=1};BP.onpointerup=BP.onpointercancel=()=>tb=0;
// state
let P,cars=[],peds=[],fx=[],msg='',mt=0,wanted=0,money=0,wt=0,hitCd=0,over=0,frame=0,pcd=0,bu=0,otxt='';
const mkCar=(x,y,a,type)=>({x,y,a,v:0,type,hp:100,col:pick(['#c0392b','#2980b9','#27ae60','#f1c40f','#8e44ad','#ecf0f1','#e67e22']),dec:0,d:Math.round(a/(PI/2))&3,rev:0,stuck:0,stun:0,wait:0,hit:0});
const say=t=>{msg=t;mt=150};
function drive(c,st,gas,hb){
 const mx=c.type=='cop'?6.2:c.type=='me'?7.2:3;
 if(gas>0&&c.v<mx)c.v+=.13*gas;else if(gas<0&&c.v>-2.5)c.v+=(c.v>0?.22:.09)*gas;else if(!gas)c.v*=.985;
 if(hb)c.v*=.94;
 const sg=Math.sign(c.v);c.a+=st*.05*Math.min(1,Math.abs(c.v)/2.2)*sg*(hb?1.6:1);
 const co=Math.cos(c.a),si=Math.sin(c.a),nx=c.x+co*c.v,ny=c.y+si*c.v,fx_=nx+co*24*sg,fy_=ny+si*24*sg;c.hit=0;
 if(road(nx,ny)&&road(fx_,fy_)&&road(fx_-si*10,fy_+co*10)&&road(fx_+si*10,fy_-co*10)){c.x=nx;c.y=ny}
 else{if(Math.abs(c.v)>2&&c.type=='me')c.hp-=Math.abs(c.v)*2;c.v*=-.35;c.hit=1}
}
function aiCiv(c){
 if(c.stun>0){c.stun--;drive(c,0,0,1);return}
 const I=c.x%B<R&&c.y%B<R;
 if(I&&!c.dec){c.dec=1;for(let t=0;t<9;t++){const d=(c.d+pick([0,0,1,3]))&3;if(road(c.x+Math.cos(d*PI/2)*160,c.y+Math.sin(d*PI/2)*160)){c.d=d;break}}}
 if(!I)c.dec=0;
 const co=Math.cos(c.d*PI/2),si=Math.sin(c.d*PI/2);
 if(c.d%2==0)c.y+=((c.y/B|0)*B+(c.d?38:62)-c.y)*.06;else c.x+=((c.x/B|0)*B+(c.d==1?38:62)-c.x)*.06;
 c.a+=ad(c.a,c.d*PI/2)*.12;let tv=2.4;
 for(const o of cars.concat(P.car?[]:[P])){if(o===c)continue;const dx=o.x-c.x,dy=o.y-c.y,f=dx*co+dy*si,l=Math.abs(-dx*si+dy*co);if(f>0&&f<75&&l<24)tv=0}
 if(tv==0){if(++c.wait>200)tv=1}else c.wait=0;
 c.v+=(tv-c.v)*.1;c.x+=co*c.v;c.y+=si*c.v;
}
function aiCop(c){
 if(c.rev>0){c.rev--;drive(c,c.rs,-1,0);return}
 const ta=Math.atan2(P.y-c.y,P.x-c.x),df=ad(c.a,ta),dist=Math.hypot(P.x-c.x,P.y-c.y);
 drive(c,cl(df*2,-1,1),Math.abs(df)>2&&dist<250?.3:1,0);
 if(c.hit)c.stuck+=3;else c.stuck=Math.max(0,c.stuck-1);
 if(c.stuck>60){c.stuck=0;c.rev=40;c.rs=Math.random()<.5?1:-1}
}
function spawnCar(type,mn,mx){const cx=P.x,cy=P.y;
 for(let t=0;t<25;t++){const h=Math.random()<.5,d=h?pick([0,2]):pick([1,3]),k=(Math.random()*N|0)*B;let x,y;
  if(h){y=k+(d?38:62);x=rnd(0,W)}else{x=k+(d==1?38:62);y=rnd(0,W)}
  const dd=Math.hypot(x-cx,y-cy);if(dd<mn||dd>mx||cars.some(o=>Math.hypot(o.x-x,o.y-y)<60))continue;
  const c=mkCar(x,y,d*PI/2,type);if(type=='civ')c.v=2.4;cars.push(c);return}}
function spawnPed(mn,mx){
 for(let t=0;t<25;t++){const h=Math.random()<.5,k=(Math.random()*N|0)*B,s=Math.random()<.5,o=s?R+rnd(3,17):-rnd(3,17);let x,y,dx=0,dy=0;
  if(h){y=k+o;x=rnd(0,W);dx=pick([-1,1])}else{x=k+o;y=rnd(0,W);dy=pick([-1,1])}
  const dd=Math.hypot(x-P.x,y-P.y);if(solid(x,y)||dd<mn||dd>mx)continue;
  peds.push({x,y,dx,dy,col:pick(['#e67e22','#3498db','#9b59b6','#1abc9c','#ecf0f1','#f1c40f']),dead:0,flee:0});return}}
function reset(full){P={x:5*B+150,y:5*B+110,a:0,hp:100,car:null};wanted=0;bu=0;cars=cars.filter(c=>c.type!='cop'&&c.type!='me');
 if(full){cars=[];peds=[];const c=mkCar(5*B+200,5*B+62,0,'park');c.col='#e74c3c';cars.push(c);for(let i=0;i<16;i++)spawnCar('civ',150,1200);for(let i=0;i<40;i++)spawnPed(60,900)}}
reset(1);
function toggleCar(){
 if(P.car){const c=P.car;c.type='park';P.car=null;for(const a of [1.57,-1.57,3.14,0]){const x=c.x+Math.cos(c.a+a)*36,y=c.y+Math.sin(c.a+a)*36;if(!solid(x,y)){P.x=x;P.y=y;return}}P.x=c.x;P.y=c.y;return}
 let b=null,bd=60;for(const c of cars){const d=Math.hypot(c.x-P.x,c.y-P.y);if(d<bd){bd=d;b=c}}
 if(b){if(b.type=='cop'){wanted=Math.max(wanted,2);say('Cop car stolen!')}else if(b.type=='civ'){peds.push({x:b.x+30,y:b.y+30,dx:0,dy:0,col:'#fff',dead:0,flee:200});if(wanted<1&&Math.random()<.4){wanted=1;say('Carjacking!')}}
  b.type='me';b.stun=0;P.car=b}}
function kill(p,byMe){p.dead=1;const m=rnd(10,60)|0;money+=m;say('+$'+m);if(byMe&&hitCd<=0){wanted=Math.min(5,wanted+1);hitCd=90}}
function wasted(t){money-=Math.min(money,t=='WASTED'?100:money*.3|0);money=Math.round(money);over=150;otxt=t;
 if(P.car){fx.push({x:P.car.x,y:P.car.y,t:0});cars=cars.filter(c=>c!==P.car)}reset(0)}
function colls(){
 for(let i=0;i<cars.length;i++)for(let j=i+1;j<cars.length;j++){const a=cars[i],b=cars[j],dx=b.x-a.x,dy=b.y-a.y,d=Math.hypot(dx,dy);if(d>=32||!d)continue;
  const rx=Math.cos(b.a)*b.v-Math.cos(a.a)*a.v,ry=Math.sin(b.a)*b.v-Math.sin(a.a)*a.v,rel=Math.hypot(rx,ry),o=(32-d)/2,nx=dx/d,ny=dy/d;
  for(const [c,s] of [[a,-1],[b,1]]){const nx_=c.x+nx*o*s,ny_=c.y+ny*o*s;if(road(nx_,ny_)){c.x=nx_;c.y=ny_}}
  if(rel>1.5){a.v*=.6;b.v*=.6;if(a.type!='park'&&a.type!='civ')a.hp-=rel*3;if(b.type!='park'&&b.type!='civ')b.hp-=rel*3;
   for(const c of [a,b])if(c.type=='civ'){c.stun=120;c.hp-=rel}
   const m=a.type=='me'?b:b.type=='me'?a:null;if(m&&rel>3&&wanted<(m.type=='cop'?2:1)){wanted=m.type=='cop'?2:1;say('Wanted!')}}}
}
function upd(){
 frame++;if(mt>0)mt--;if(hitCd>0)hitCd--;if(pcd>0)pcd--;
 if(over>0){over--;return}
 const ix=cl((K.KeyD||K.ArrowRight?1:0)-(K.KeyA||K.ArrowLeft?1:0)+jx,-1,1),iy=cl((K.KeyS||K.ArrowDown?1:0)-(K.KeyW||K.ArrowUp?1:0)+jy,-1,1),hb=K.Space||tb,c=P.car;
 if(act){act=0;toggleCar()}
 if(P.car){drive(P.car,ix,-iy,hb);P.x=P.car.x;P.y=P.car.y}
 else{const nx=P.x+ix*2.2,ny=P.y+iy*2.2;if(!solid(nx,P.y))P.x=nx;if(!solid(P.x,ny))P.y=ny;if(ix||iy)P.a=Math.atan2(iy,ix);
  if(pun&&!pcd){pcd=20;for(const p of peds)if(!p.dead&&Math.hypot(p.x-P.x,p.y-P.y)<34){kill(p,1)}}}
 pun=0;
 for(const c of cars){if(c.type=='civ')aiCiv(c);else if(c.type=='cop'){if(wanted)aiCop(c);else drive(c,0,0,1)}else if(c.type=='park')drive(c,0,0,1);
  if(!P.car&&Math.abs(c.v)>1.5&&Math.hypot(c.x-P.x,c.y-P.y)<24){P.hp-=Math.abs(c.v)*6;c.v*=.7}}
 colls();
 for(const c of cars)if(c.hp<=0){fx.push({x:c.x,y:c.y,t:0});if(c===P.car){wasted('WASTED');return}}
 cars=cars.filter(c=>c.hp>0);
 // peds
 for(const p of peds){if(p.dead){p.dead++;continue}
  for(const c of cars){if((c.type=='me'||c.type=='cop')&&Math.abs(c.v)>1.6&&Math.hypot(c.x-p.x,c.y-p.y)<22){kill(p,c.type=='me');break}
   if(c.type=='me'&&Math.abs(c.v)>2.5&&Math.hypot(c.x-p.x,c.y-p.y)<120&&!p.flee)p.flee=90}
  let sp=.5,dx=p.dx,dy=p.dy;
  if(p.flee>0){p.flee--;sp=1.8;const m=Math.hypot(p.x-P.x,p.y-P.y)||1;dx=(p.x-P.x)/m;dy=(p.y-P.y)/m;
   if(!p.flee){const o=[[1,0],[-1,0],[0,1],[0,-1]].find(d=>!solid(p.x+d[0]*12,p.y+d[1]*12))||[0,0];p.dx=o[0];p.dy=o[1]}}
  const nx=p.x+dx*sp,ny=p.y+dy*sp;let mv=0;if(!solid(nx,p.y)){p.x=nx;mv=1}if(!solid(p.x,ny)){p.y=ny;mv=1}
  if(!mv||(!p.flee&&Math.random()<.002)){p.dx=-p.dx;p.dy=-p.dy}}
 peds=peds.filter(p=>p.dead<600&&Math.hypot(p.x-P.x,p.y-P.y)<1300);
 if(P.hp<=0){wasted('WASTED');return}
 // wanted logic
 const cops=cars.filter(c=>c.type=='cop'),near=cops.filter(c=>Math.hypot(c.x-P.x,c.y-P.y)<45);
 if(wanted){if(cops.some(c=>Math.hypot(c.x-P.x,c.y-P.y)<400))wt=0;else if(++wt>600){wanted--;wt=0;if(!wanted)say('Wanted level lost')}}
 if(wanted&&near.length&&(!P.car||Math.abs(P.car.v)<.6))bu++;else bu=Math.max(0,bu-2);
 if(bu>(P.car?150:40)){bu=0;wasted('BUSTED');return}
 if(frame%30==0){
  if(cars.filter(c=>c.type=='civ').length<16)spawnCar('civ',650,1200);
  if(peds.filter(p=>!p.dead).length<40)spawnPed(120,900);
  if(wanted&&cops.length<Math.min(8,wanted*2))spawnCar('cop',500,1000);
  cars=cars.filter(c=>{const d=Math.hypot(c.x-P.x,c.y-P.y);return c.type=='me'||d<(c.type=='park'?2500:1800)&&!(c.type=='cop'&&!wanted&&d>500)})}
 fx=fx.filter(f=>++f.t<40);BA.textContent=P.car?'EXIT':'ENTER';
}
// draw
function dcar(c){g.save();g.translate(c.x,c.y);g.rotate(c.a);g.fillStyle='rgba(0,0,0,.3)';g.fillRect(-20,-8,44,22);
 g.fillStyle=c.type=='cop'?'#f2f2f2':c.col;g.fillRect(-22,-11,44,22);g.fillStyle='#1b2a3a';g.fillRect(4,-8,8,16);g.fillRect(-16,-8,5,16);
 g.fillStyle='rgba(0,0,0,.18)';g.fillRect(-10,-9,14,18);g.fillStyle='#ffd';g.fillRect(20,-9,2,4);g.fillRect(20,5,2,4);
 if(c.type=='cop'){const f=frame%20<10;g.fillStyle=f?'#f00':'#600';g.fillRect(-4,-9,6,8);g.fillStyle=f?'#006':'#33f';g.fillRect(-4,1,6,8)}
 if(c.hp<35){g.fillStyle='rgba(60,60,60,.6)';g.beginPath();g.arc(8,0,7,0,TAU);g.fill()}g.restore()}
function draw(){
 const t=P.car||P,cx=t.x,cy=t.y,x0=cx-VW/2/Z,y0=cy-VH/2/Z,x1=cx+VW/2/Z,y1=cy+VH/2/Z;
 g.setTransform(Z,0,0,Z,VW/2-cx*Z,VH/2-cy*Z);g.fillStyle='#8a8a84';g.fillRect(x0,y0,x1-x0,y1-y0);
 g.fillStyle='#34363a';for(let i=0;i<N;i++){g.fillRect(i*B,0,R,W);g.fillRect(0,i*B,W,R)}
 g.strokeStyle='#e8d44d';g.lineWidth=2;g.setLineDash([22,22]);g.beginPath();for(let i=0;i<N;i++){g.moveTo(i*B+50,0);g.lineTo(i*B+50,W);g.moveTo(0,i*B+50);g.lineTo(W,i*B+50)}g.stroke();g.setLineDash([]);
 for(let i=Math.max(0,(x0/B|0)-1);i<=Math.min(N-1,x1/B|0);i++)for(let j=Math.max(0,(y0/B|0)-1);j<=Math.min(N-1,y1/B|0);j++){
  const bx=i*B+R+20,by=j*B+R+20,s=B-R-40,h=hash(i,j);
  if(park(i,j)){g.fillStyle='#3f7d3c';g.fillRect(bx,by,s,s);g.fillStyle='#2f6a2d';for(let k=0;k<5;k++)g.beginPath(),g.arc(bx+20+(h>>k*3&7)*18,by+20+(h>>(k*3+2)&7)*18,12,0,TAU),g.fill()}
  else{g.fillStyle='rgba(0,0,0,.3)';g.fillRect(bx+8,by+8,s,s);g.fillStyle=`hsl(${h%360},18%,${35+h%25}%)`;g.fillRect(bx,by,s,s);g.fillStyle='rgba(255,255,255,.15)';g.fillRect(bx+10,by+10,s-20,s-20)}}
 for(const p of peds)if(p.dead){g.fillStyle='rgba(150,0,0,.7)';g.beginPath();g.ellipse(p.x,p.y,9,6,0,0,TAU);g.fill()}
 for(const p of peds)if(!p.dead){g.fillStyle=p.col;g.beginPath();g.arc(p.x,p.y,6,0,TAU);g.fill()}
 for(const c of cars)dcar(c);
 if(!P.car&&over<=0){g.fillStyle='#e74c3c';g.strokeStyle='#fff';g.lineWidth=2;g.beginPath();g.arc(P.x,P.y,7,0,TAU);g.fill();g.stroke();if(pcd>10){g.fillStyle='#fff';g.beginPath();g.arc(P.x+Math.cos(P.a)*14,P.y+Math.sin(P.a)*14,4,0,TAU);g.fill()}}
 for(const f of fx){g.fillStyle=`rgba(255,${160-f.t*4},0,${1-f.t/40})`;g.beginPath();g.arc(f.x,f.y,10+f.t,0,TAU);g.fill()}
 // HUD
 g.setTransform(1,0,0,1,0,0);g.font='bold 22px sans-serif';g.textBaseline='top';
 for(let i=0;i<5;i++){g.fillStyle=i<wanted?(frame%30<15?'#f5c542':'#fff'):'rgba(255,255,255,.3)';g.fillText('★',14+i*24,12)}
 g.fillStyle='#8f8';g.fillText('$'+money,14,42);g.fillStyle='rgba(0,0,0,.5)';g.fillRect(14,74,120,8);g.fillStyle='#e33';g.fillRect(14,74,120*cl(P.hp,0,100)/100,8);
 if(P.car){g.fillStyle='rgba(0,0,0,.5)';g.fillRect(14,86,120,8);g.fillStyle='#fc3';g.fillRect(14,86,120*cl(P.car.hp,0,100)/100,8)}
 if(mt>0){g.textAlign='center';g.fillStyle='#fff';g.fillText(msg,VW/2,16);g.textAlign='left'}
 const m=110,s=m/W,mx=VW-m-12,my=12;g.fillStyle='rgba(0,0,0,.55)';g.fillRect(mx,my,m,m);g.strokeStyle='#777';g.lineWidth=1.5;g.beginPath();
 for(let i=0;i<N;i++){g.moveTo(mx+(i*B+50)*s,my);g.lineTo(mx+(i*B+50)*s,my+m);g.moveTo(mx,my+(i*B+50)*s);g.lineTo(mx+m,my+(i*B+50)*s)}g.stroke();
 for(const c of cars)if(c.type=='cop'){g.fillStyle=frame%20<10?'#f33':'#39f';g.fillRect(mx+c.x*s-2,my+c.y*s-2,4,4)}
 g.fillStyle='#fff';g.fillRect(mx+P.x*s-3,my+P.y*s-3,6,6);
 if(over>0){g.fillStyle='rgba(0,0,0,.55)';g.fillRect(0,0,VW,VH);g.fillStyle=otxt=='BUSTED'?'#6af':'#e33';g.font='bold 64px sans-serif';g.textAlign='center';g.fillText(otxt,VW/2,VH/2-32);g.textAlign='left'}
}
(function loop(){upd();draw();requestAnimationFrame(loop)})();
