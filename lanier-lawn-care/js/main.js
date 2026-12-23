(function(){
'use strict';
var live=document.documentElement.classList.contains('live');
var narrow=matchMedia('(max-aspect-ratio:1/1)');
var clamp=function(v,a,b){return v<a?a:v>b?b:v},ease=function(t){return t*t*(3-2*t)};
var $=function(s){return document.querySelector(s)};
var prog=function(el){return parseFloat(el.style.getPropertyValue('--sc-p'))||0};

/* the floating button steps aside where the page already asks */
if('IntersectionObserver' in window)new IntersectionObserver(function(e){$('.dm').classList.toggle('is-away',e[0].isIntersecting)},{rootMargin:'0px 0px -35% 0px'}).observe($('#contact'));
if(!live)return;
ScrollCraft.mount(document.body);

/* ---- 1. the lawn. All numbers are pixels in stripes.webp (1080x810).
   The stripes in the photo meet at VX,VY; each pass is the wedge between two of them, measured on y=810. ---- */
var act=$('.lawn'),cv=act.querySelector('canvas'),ctx=cv.getContext('2d'),im=act.querySelector('.lawn__still');
var VX=640,VY=-40,NEAR=810,FAR=18;
var WIDE=[-6000,-1100,-480,-10,505,915,1400,2100,7000],TALL=[-6000,-900,-260,200,505,700,915,1400,7000];
var TIME=[.6,.8,1,1.3,1.3,1,.8,.6],SUM=TIME.reduce(function(a,b){return a+b});
/* where fence, tree and shed meet the grass: always in view, the passes start below it */
var EDGE=[[0,46],[40,43],[150,38],[250,22],[400,25],[500,32],[600,32],[700,25],[760,20],[790,22],[865,42],[925,65],[955,82],[1010,97],[1080,110]];
var W=0,H=0,D=1,cur=0,last=-1,dirty=true;
function size(){W=cv.clientWidth;H=cv.clientHeight;D=Math.min(devicePixelRatio||1,2);cv.width=W*D;cv.height=H*D;dirty=true}
size();addEventListener('resize',size);
im.loading='eager';if(!im.complete)im.addEventListener('load',function(){dirty=true});
function draw(p){
  var ph=narrow.matches,E=ph?TALL:WIDE,i;
  var end=ph?.255:.27,top=H*((ph?.44:.55)+(end-(ph?.44:.55))*ease(clamp((p-.02)/.25,0,1)));
  var k=Math.max(Math.min(W/1080,1.36),H*(1-end)/800),ox=(ph?W*.5:W*.585)-VX*k;
  if(W<=1080*k)ox=clamp(ox,W-1080*k,0);
  var X=function(x){return ox+x*k},Y=function(y){return top+y*k};
  var at=function(x,s){return[X(VX+(x-VX)*s),Y(VY+(NEAR-VY)*s)]};     /* s: 0 vanishing point, 1 near edge */
  var S0=(FAR-VY)/(NEAR-VY),S1=1.04;
  ctx.setTransform(D,0,0,D,0,0);ctx.clearRect(0,0,W,H);ctx.imageSmoothingQuality='high';
  ctx.fillStyle='#f4dd86';ctx.fillRect(0,Y(21),W,H);
  if(!im.complete||!im.naturalWidth)return;
  var u=1.4+(ph?.45:.55)+(SUM-1.4-(ph?.45:.55))*clamp(p/.84,0,1),bar=null;
  var quad=function(a,b,s0,s1){var q=[at(a,s0),at(b,s0),at(b,s1),at(a,s1)];ctx.moveTo(q[0][0],q[0][1]);for(var n=1;n<4;n++)ctx.lineTo(q[n][0],q[n][1]);ctx.closePath()};
  ctx.save();ctx.beginPath();
  for(i=0;i<8;i++){
    var f=clamp(u/TIME[i],0,1);u-=TIME[i];if(f<=0)break;
    if(f>=1){quad(E[i]-1,E[i+1]+1,S0,S1);continue}
    var s=i%2?S0*Math.pow(S1/S0,f):S1*Math.pow(S0/S1,f);          /* even passes go out, odd ones come back */
    if(i%2)quad(E[i],E[i+1],S0,s);else quad(E[i],E[i+1],s,S1);
    bar=[E[i],E[i+1],s];
  }
  ctx.clip();ctx.drawImage(im,ox,top,1080*k,810*k);ctx.restore();
  if(bar){ctx.fillStyle='#ff6b1a';ctx.beginPath();quad(bar[0],bar[1],bar[2]*.975,bar[2]*1.03);ctx.fill()}
  ctx.save();ctx.beginPath();ctx.moveTo(X(0),Y(0));EDGE.forEach(function(e){ctx.lineTo(X(e[0]),Y(e[1]))});ctx.lineTo(X(1080),Y(0));ctx.closePath();ctx.clip();
  ctx.drawImage(im,ox,top,1080*k,810*k);ctx.restore();
}

/* ---- 3. the yard: passes up and down the whole screen turn before into after ---- */
var yard=$('.yard'),after=$('.yard__l--after'),bar=$('.yard__bar'),yl=-1;
function mow(p){
  var n=narrow.matches?4:6,u=n*clamp((p-.1)/.74,0,1),i=Math.min(Math.floor(u),n-1),f=u-i,b=100/n,a=i*b,z=a+b,y;
  if(i%2){y=f*100;after.style.clipPath='polygon(0 0,'+z+'% 0,'+z+'% '+y+'%,'+a+'% '+y+'%,'+a+'% 100%,0 100%)'}
  else{y=100-f*100;after.style.clipPath='polygon(0 0,'+a+'% 0,'+a+'% '+y+'%,'+z+'% '+y+'%,'+z+'% 100%,0 100%)'}
  bar.style.width=b+.1+'%';
  bar.style.transform='translate('+i*100+'%,'+(y/100*innerHeight-bar.offsetHeight/2)+'px)';
  bar.style.visibility=u>0&&u<n?'visible':'hidden';
}
function tick(){
  var tp=prog(act);cur+=(tp-cur)*.18;if(Math.abs(tp-cur)<.0002)cur=tp;
  if(scrollY<act.offsetHeight+H&&(dirty||cur!==last)){draw(cur);last=cur;dirty=false}
  var y=prog(yard);if(y!==yl){yl=y;mow(y)}
  requestAnimationFrame(tick);
}
mow(0);addEventListener('resize',function(){mow(prog(yard))});
requestAnimationFrame(tick);
})();
