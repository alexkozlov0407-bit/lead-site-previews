/* Max. The engine pins the acts; this file draws the cape, the chair and the clippers. */
(function(){
'use strict';
var root=document.documentElement;
if(!root.classList.contains('live')||!window.ScrollCraft){root.className='static';return}
var $=function(s){return document.querySelector(s)},$$=function(s){return [].slice.call(document.querySelectorAll(s))};
var asset=function(p){return(window.__ASSETS&&window.__ASSETS[p])||p};
var clamp=function(v){return v<0?0:v>1?1:v},ease=function(a,b,x){x=clamp((x-a)/(b-a));return x*x*(3-2*x)};
var prog=function(e){return parseFloat(e.style.getPropertyValue('--sc-p'))||0};
var narrow=matchMedia('(max-aspect-ratio:1/1)');
ScrollCraft.mount(document.body);
var dirty=true,DPR=1;

function load(paths){ /* every fourth frame first, so scrubbing works before the rest arrive */
  var a=paths.map(function(){return new Image()}),order=paths.map(function(_,i){return i}).sort(function(x,y){return(x%4?1:0)-(y%4?1:0)||x-y});
  order.forEach(function(i){a[i].onload=function(){a[i].ok=1;dirty=true};a[i].src=asset(paths[i])});return a}
function near(a,i){for(var d=0;d<a.length;d++){if(a[i-d]&&a[i-d].ok)return a[i-d];if(a[i+d]&&a[i+d].ok)return a[i+d]}}
var pad=function(n){return(n<10?'0':'')+n},seq=function(n,f){return Array.apply(0,Array(n)).map(function(_,i){return f(i)})};

/* ---------- 1. the cape ---------- */
var cape=$('.cape'),cv=cape.querySelector('canvas'),c=cv.getContext('2d'),W,H,cloth=document.createElement('canvas');
var hero=load(seq(40,function(i){return'assets/hero/'+pad(i)+'.webp'}));
function blob(x,cx,cy,r,rnd,col){
  var n=7,p=[],a0=rnd()*6.28,sq=.62+rnd()*.5,rot=rnd()*3.14;
  for(var i=0;i<n;i++){var a=a0+i/n*6.283,R=r*(.55+rnd()*.75),u=Math.cos(a)*R,v=Math.sin(a)*R*sq;p.push([cx+u*Math.cos(rot)-v*Math.sin(rot),cy+u*Math.sin(rot)+v*Math.cos(rot)])}
  x.beginPath();
  for(i=0;i<n;i++){var q=p[i],s=p[(i+1)%n],m=[(q[0]+s[0])/2,(q[1]+s[1])/2];if(!i){var l=p[n-1];x.moveTo((l[0]+q[0])/2,(l[1]+q[1])/2)}x.quadraticCurveTo(q[0],q[1],m[0],m[1])}
  x.closePath();x.fillStyle=col;x.fill();x.strokeStyle='#b67aea';x.lineWidth=r*.035;x.stroke()}
function weave(){
  var seed=11,rnd=function(){seed=(seed*16807)%2147483647;return seed/2147483647};
  cloth.width=W*DPR;cloth.height=H*DPR;var x=cloth.getContext('2d');x.scale(DPR,DPR);
  x.fillStyle='#9a55d8';x.fillRect(0,0,W,H);
  var u=Math.sqrt(W*H)/5.2,cols=['#7437b3','#2a35c0','#4b5a38','#7437b3','#2a35c0'],k=0;
  for(var gy=0;gy*u*.86<H+u;gy++)for(var gx=0;gx*u*1.02<W+u;gx++)blob(x,(gx+(gy%2?.5:0)+(rnd()-.5)*.5)*u*1.02,(gy+(rnd()-.5)*.5)*u*.86,u*(.42+rnd()*.32),rnd,cols[k++%5]);
  /* the name is printed on the cloth, so it folds with it */
  var L=narrow.matches?['Max','cuts','hair.','$10.']:['Max cuts','hair. $10.'],g=parseFloat(getComputedStyle(cape).getPropertyValue('--gp'))||W*.03;
  if(narrow.matches)g=20;
  var h=(H-g*2)/L.length;x.fillStyle='#fff';x.textBaseline='alphabetic';
  L.forEach(function(t,i){ /* each line is set as wide as the cape */
    x.font='900 200px Anybody';var m=x.measureText(t),w=m.actualBoundingBoxRight+m.actualBoundingBoxLeft,cap=146;
    var sx=(W-g*2)/w,sy=(h*(narrow.matches?.84:.86))/cap;sy=Math.min(sy,sx*1.75);sx=Math.min(sx,sy*1.5);
    x.save();x.translate(g+m.actualBoundingBoxLeft*sx,g+h*i+h*.5+cap*sy*.5);x.scale(sx,sy);x.fillText(t,0,0);x.restore()});
}
function drawCape(p){
  c.setTransform(DPR,0,0,DPR,0,0);
  var q=ease(.05,.56,p),f=near(hero,Math.round(clamp((p-.14)/.8)*39));
  if(f){var iw=1100,ih=1117,push=1.1-.1*ease(.2,1,p),s=Math.max(W/iw,H/ih)*push,cy=narrow.matches?.5:.69;
    var y=H*.5-ih*s*cy;y=Math.min(0,Math.max(H-ih*s,y));var hx=.42+.06*p,x=narrow.matches?Math.min(0,Math.max(W-iw*s,W*.5-iw*s*hx)):(W-iw*s)/2;c.drawImage(f,x,y,iw*s,ih*s)}
  else{c.fillStyle='#8f49cf';c.fillRect(0,0,W,H)}
  if(q>=1)return;
  var n=Math.min(360,Math.ceil(W/2.5)),sw=cloth.width/n,t=q*q*.4+q*.6,amp=Math.min(1,q*5);
  c.save();c.translate(W,0);c.rotate(-.34*t);c.translate(-W,0);
  var X=function(u){return W*(1.42*t+u*(1-.62*t))+Math.sin(u*23+q*7)*W*.017*amp+Math.sin(u*9-q*5)*W*.03*amp};
  /* shadow the cloth throws on the photo as it goes */
  if(q>.01){var x0=X(0),gr=c.createLinearGradient(x0-W*.12,0,x0,0);gr.addColorStop(0,'rgba(14,8,24,0)');gr.addColorStop(1,'rgba(14,8,24,.5)');c.fillStyle=gr;c.fillRect(x0-W*.12,-H,W*.12,H*3)}
  for(var i=0;i<n;i++){
    var u=i/n,a=X(u),b=X((i+1)/n),w=b-a,sl=Math.cos(u*23+q*7)*.55+Math.cos(u*9-q*5)*.45;
    if(a>W*1.5)break;
    var y=-H*.06*amp+Math.sin(u*14+q*9)*H*.022*amp,hh=H*(1+.42*t+.1*amp)+Math.sin(u*17+q*6)*H*.03*amp;
    c.drawImage(cloth,i*sw,0,sw,cloth.height,Math.min(a,b)-.6,y,Math.abs(w)+1.4,hh);
    var sh=sl*(.07+.36*amp);c.fillStyle=sh>0?'rgba(255,240,255,'+(sh*.45).toFixed(3)+')':'rgba(16,4,40,'+(-sh).toFixed(3)+')';
    c.fillRect(Math.min(a,b)-.6,y,Math.abs(w)+1.2,hh)}
  c.restore()}

/* ---------- 2. the chair ---------- */
var chair=$('.chair'),hv=chair.querySelector('canvas'),h=hv.getContext('2d'),hw,hh,price=$('#price');
var words=$$('.chair__words li');
var ids=['00','15','10','05','08','11','09','03'];
var heads=null;
function loadHeads(){heads=ids.map(function(id){return load(seq(9,function(i){return'assets/heads/'+id+'-'+i+'.webp'}))})}
var N=ids.length,POLE=['#c51c28','#ffffff','#2a35c0','#ffffff'];
function stripes(x,w,h2,off,band){ /* a full barber pole */
  var d=w+h2,per=band*4;x.save();
  for(var s=-per+(off%per);s<d+per;s+=band){var k=((Math.round((s-(off%per))/band)%4)+4)%4;x.fillStyle=POLE[k];x.beginPath();x.moveTo(s,0);x.lineTo(s+band+.7,0);x.lineTo(s+band+.7-h2,h2);x.lineTo(s-h2,h2);x.closePath();x.fill()}
  x.restore()}
function head(k,f){
  if(k>=N){stripes(h,hw,hh,f*hw*.9,hw/7);return}
  var im=heads&&near(heads[k],Math.round(clamp(f)*8));if(!im){h.fillStyle='#d9d3e2';h.fillRect(0,0,hw,hh);return}
  var s=Math.max(hw/800,hh/800);h.drawImage(im,(hw-800*s)/2,(hh-800*s)*.35,800*s,800*s)}
function drawChair(p){
  h.setTransform(DPR,0,0,DPR,0,0);
  var u=p*(N+.75),k=Math.min(N,Math.floor(u)),f=u-k,t=k<N?ease(.66,1,f):0;
  head(k,k<N?f/1.0:f);
  if(t>0){
    /* slanted bands open like a turning pole: colour leads, the next head follows */
    var L=(hw+hh)/3,b=L*.13,front=t*(L+b*3.05),skew=hh;
    var band=function(a,z,fill){for(var i=-1;i<4;i++){var x=i*L+(1-t)*L*.35;h.beginPath();h.moveTo(x+a,0);h.lineTo(x+z,0);h.lineTo(x+z-skew,hh);h.lineTo(x+a-skew,hh);h.closePath();fill()}};
    var A=Math.max(0,front-b*3),cut=function(v){return Math.max(0,Math.min(L+.8,v))};
    if(A>0){h.save();h.beginPath();for(var i=-1;i<4;i++){var x=i*L+(1-t)*L*.35;h.moveTo(x,0);h.lineTo(x+cut(A),0);h.lineTo(x+cut(A)-skew,hh);h.lineTo(x-skew,hh);h.closePath()}h.clip();head(k+1,0);h.restore()}
    ['#2a35c0','#ffffff','#c51c28'].forEach(function(col,j){var a=cut(front-b*(3-j)),z=cut(front-b*(2-j));if(z>a)band(a,z+.6,function(){h.fillStyle=col;h.fill()})})}
  words.forEach(function(w,i){var y=i<k?-1:i===k?-t:i===k+1?1-t:1;w.style.transform='translateY('+(y*102).toFixed(2)+'%)'})}

/* type set to the column: short words go wide, long ones narrow */
function fit(el,w,lo,hi,tall){el.style.fontStretch=hi+'%';if(el.offsetWidth>w){for(var i=0;i<8;i++){var m=(lo+hi)/2;el.style.fontStretch=m+'%';if(el.offsetWidth>w)hi=m;else lo=m}el.style.fontStretch=lo+'%'}
  var o=el.offsetWidth,sx=o>w?w/o:1,sy=tall?Math.max(1,Math.min(2,tall/parseFloat(getComputedStyle(el).fontSize))):1;el.style.transform='scale('+sx+','+sy+')'}

/* ---------- 3. clippers ---------- */
var ba=$('.ba'),bh=ba.querySelector('h2'),bb=$('.ba__b'),aa=$('.ba__a');
function clip(p){var t=ease(.16,.84,p);ba.style.setProperty('--c',t.toFixed(4));bb.style.fontStretch=(100-50*t).toFixed(1)+'%';aa.style.fontStretch=(50+50*t).toFixed(1)+'%'}

/* ---------- 4 and 5 ---------- */
var tracks=$$('.track'),pole=$('.pole__bands'),mx=$('.max img');
function through(el){var r=el.getBoundingClientRect();return(innerHeight-r.top)/(innerHeight+r.height)}

function size(){
  DPR=Math.min(devicePixelRatio||1,2);W=cv.clientWidth;H=cv.clientHeight;cv.width=W*DPR;cv.height=H*DPR;
  hw=hv.clientWidth;hh=hv.clientHeight;hv.width=hw*DPR;hv.height=hh*DPR;weave();
  var box=$('.chair__words'),cw=box.clientWidth,bhh=box.clientHeight;words.forEach(function(l){fit(l.querySelector('h3'),cw,50,150,bhh*.93)});
  price.style.fontSize='100px';price.style.fontStretch='100%';var room=innerHeight-bhh-(narrow.matches?hh+innerHeight*.075:innerHeight*.1);
  price.style.fontSize=Math.min(cw/price.offsetWidth*100,room/.74)+'px';fit(price,cw,50,150,room/.74);
  clip(0);bh.style.fontSize='100px';var st=getComputedStyle(bh),bw=bh.clientWidth-parseFloat(st.paddingLeft)*2,fs=Math.min(bw/bb.offsetWidth*100,innerHeight*.4);
  bh.style.fontSize=fs+'px';bh.style.setProperty('--sy',Math.max(1,Math.min(2.6,(bh.clientHeight-parseFloat(st.paddingTop)*2)*.5/fs/.94)).toFixed(3));
  dirty=true}
var lc=-1,lh=-1,lb=-1,cs=0,ch=0;
function tick(){
  var y=scrollY,vh=innerHeight,p=prog(cape),d;
  d=p-cs;cs=Math.abs(d)<.0003?p:cs+d*.22;d=prog(chair)-ch;ch=Math.abs(d)<.0002?prog(chair):ch+d*.25;
  if(!heads&&(y>vh*.3||hero.every(function(i){return i.ok})))loadHeads();
  if((dirty||cs!==lc)&&y<cape.offsetHeight+vh){drawCape(cs);lc=cs}
  var ct=chair.offsetTop;if((dirty||ch!==lh)&&y>ct-vh*1.2&&y<ct+chair.offsetHeight+vh){drawChair(ch);lh=ch}
  dirty=false;
  var b=prog(ba);if(b!==lb){clip(b);lb=b}
  var t=through(pole);if(t>-.2&&t<1.2)tracks.forEach(function(k,i){k.style.transform='translate3d('+(i%2?-46+t*44:-2-t*44)+'%,0,0)'});
  t=through(mx);if(t>-.2&&t<1.2)mx.style.setProperty('--r',(9-24*clamp(t*1.25)).toFixed(2)+'deg');
  requestAnimationFrame(tick)}
document.fonts.load('900 200px Anybody').then(function(){size();tick()},function(){size();tick()});
var lw=innerWidth;addEventListener('resize',function(){if(innerWidth!==lw||Math.abs(H-cv.clientHeight)>1){lw=innerWidth;size()}});
})();
