(function(){
'use strict';
var root=document.documentElement,live=root.classList.contains('live');
var A=window.__A||{},src=function(p){return A[p]||p};
var narrow=matchMedia('(max-aspect-ratio:1/1)');
var clamp=function(v,a,b){return v<a?a:v>b?b:v},ease=function(t){return t*t*(3-2*t)};
var $=function(s){return [].slice.call(document.querySelectorAll(s))};

/* the message people send, with the blanks the shop asks for */
var body=encodeURIComponent("Hi, I'd like a free quote.\nYear: \nMake: \nModel: \nService: ");
$('[data-sms]').forEach(function(a){a.href='sms:+17705263970?&body='+body});

/* set each line to the full width of its column at its own letter width */
var caps=$('.cap').map(function(el){var w=el.dataset.w.split(' ');return{a:+w[0],b:+w[1],f:[].slice.call(el.querySelectorAll('.fit')),last:-1}});
var lines=$('.work .fit');
function target(el){return +(narrow.matches&&el.dataset.wdthM||el.dataset.wdth)}
function fit(el,w){
  el.style.setProperty('--wd',target(el));el.style.fontSize='100px';
  el.style.fontSize=(100*w/el.getBoundingClientRect().width*.995).toFixed(2)+'px';
}
function fitAll(){
  $('.work .fit,.num .fit').forEach(function(el){fit(el,el.parentNode.clientWidth)});
  if(live)$('.cap').forEach(function(c){
    var f=[].slice.call(c.querySelectorAll('.fit')),w=c.clientWidth;
    if(!narrow.matches){f.forEach(function(el){fit(el,w);var m=innerHeight*.27;if(parseFloat(el.style.fontSize)>m)el.style.fontSize=m+'px'});return}
    /* phones: both words share one line and one size */
    f.forEach(function(el){el.style.setProperty('--wd',90);el.style.fontSize='100px'});
    var s=100*w/f.reduce(function(t,el){return t+el.getBoundingClientRect().width+22},-22);
    s=Math.min(s*.985,innerHeight*.125);f.forEach(function(el){el.style.fontSize=s+'px'});
  });
  caps.forEach(function(c){c.last=-1});
}
fitAll();
if(document.fonts&&document.fonts.ready)document.fonts.ready.then(fitAll);
addEventListener('resize',fitAll);

/* the floating button steps aside where the page already asks */
var qb=document.querySelector('.quote-btn');
if('IntersectionObserver' in window)new IntersectionObserver(function(e){qb.classList.toggle('is-away',e[0].isIntersecting)},{rootMargin:'0px 0px -45% 0px'}).observe(document.getElementById('quote'));
if(!live)return;
ScrollCraft.mount(document.body);

/* ---- the job: one canvas, five shots, the Mustang's stripes between them ---- */
var act=document.querySelector('.job'),cv=act.querySelector('canvas'),ctx=cv.getContext('2d');
/* first frame, count, natural size, focal point (x,y) desktop / phone, scroll window, frame direction */
var SH=[
 {n:0,c:39,w:720,h:1120,f:[.5,.34,.5,.3],a:0,b:.205,from:38,to:9,hold:.1},
 {n:39,c:29,w:720,h:1000,f:[.5,.5,.5,.5],a:.205,b:.345,from:0,to:28},
 {n:68,c:17,w:720,h:714,f:[.5,.5,.3,.5],a:.345,b:.485,from:0,to:16},
 {n:85,c:30,w:720,h:840,f:[.5,.42,.5,.4],a:.485,b:.645,from:0,to:29},
 {n:115,c:22,w:720,h:750,f:[.5,.5,.46,.5],a:.645,b:.81,from:0,to:21},
 {n:0,c:39,w:720,h:1120,f:[.5,.34,.5,.3],a:.81,b:1,from:0,to:38,end:.96}
];
var IM=[],W=0,H=0,D=1,cur=0,drawn=-1,dirty=true,INK='#15171b',BLUE='#0f63cb';
function load(i){if(IM[i])return;var m=IM[i]=new Image();m.decoding='async';m.onload=function(){m.ok=1;dirty=true};m.src=src('assets/job/'+('00'+i).slice(-3)+'.webp')}
var cut=new Image();cut.onload=function(){cut.ok=1;dirty=true};cut.src=src('assets/car-cutout.webp');
load(38);
var order=[];[6,3,1].forEach(function(s){for(var i=0;i<137;i+=s)if(order.indexOf(i)<0)order.push(i)});
function pump(){var k=6;while(k--&&order.length)load(order.shift());if(order.length)setTimeout(pump,60)}
setTimeout(pump,120);
function near(n,c,i){for(var d=0;d<c;d++){var a=IM[n+i-d],b=IM[n+i+d];if(i-d>=0&&a&&a.ok)return a;if(i+d<c&&b&&b.ok)return b}}
function size(){var r=cv.getBoundingClientRect();W=r.width;H=r.height;D=Math.min(devicePixelRatio||1,2);cv.width=W*D;cv.height=H*D;dirty=true}
size();addEventListener('resize',size);

function place(s,ph){                              /* cover the panel around the focal point */
  var x=ph?0:W*.42,w=ph?W:W*.58,h=ph?H*.75:H,k=Math.max(w/s.w,h/s.h),f=s.f;
  return{k:k,x:x-(s.w*k-w)*f[ph?2:0],y:-(s.h*k-h)*f[ph?3:1]};
}
function heroAt(ph){                               /* car box in the cutout: x50-707 y230-703 */
  var w=ph?Math.min(W*1.1,(H*.72-74-1.6*Math.min(W*.262,H*.2))*1.389):Math.min(W*.53,H*(W>H*1.9?.7:.83)),k=w/657;
  return{k:k,x:(ph?W*.53:W*(W>H*1.9?.74:.665))-w/2-50*k,y:(ph?H*.67:H*.965)-703*k};
}
function panel(ph,o){                              /* o: 0 closed .. 1 open */
  ctx.beginPath();
  if(ph){var y=H*(1-o);ctx.moveTo(0,-y);ctx.lineTo(W,-y);ctx.lineTo(W,H*.69-y);ctx.lineTo(0,H*.75-y)}
  else{var d=W*.6*(1-o);ctx.moveTo(W*.5+d,0);ctx.lineTo(W+d,0);ctx.lineTo(W+d,H);ctx.lineTo(W*.42+d,H)}
  ctx.closePath();
}
function shot(i,p,ph,t){
  var s=SH[i],a=s.hold||s.a,b=s.end||s.b,u=clamp((p-a)/(b-a),0,1),im=near(s.n,s.c,Math.round(s.from+(s.to-s.from)*u));
  t=t||place(s,ph);if(im)ctx.drawImage(im,t.x,t.y,s.w*t.k,s.h*t.k);
}
function slab(x0,x1,sl,c){ctx.fillStyle=c;ctx.beginPath();ctx.moveTo(x0+sl,0);ctx.lineTo(x1+sl,0);ctx.lineTo(x1,H);ctx.lineTo(x0,H);ctx.fill()}
function draw(p){
  var ph=narrow.matches,o=ease(clamp((p-.03)/.067,0,1)),mv=ease(clamp((p-.004)/.07,0,1)),i,k=0,WP=.021;
  ctx.setTransform(D,0,0,D,0,0);ctx.clearRect(0,0,W,H);ctx.imageSmoothingQuality='high';
  if(p<.12){
    var h=heroAt(ph),q=place(SH[0],ph),t={k:h.k+(q.k-h.k)*mv,x:h.x+(q.x-h.x)*mv,y:h.y+(q.y-h.y)*mv};
    ctx.save();ctx.globalAlpha=1-o;ctx.filter='blur('+(12*t.k)+'px)';ctx.fillStyle='rgba(20,24,30,.55)';ctx.beginPath();
    ctx.ellipse(t.x+390*t.k,t.y+660*t.k,300*t.k,34*t.k,.06,0,7);ctx.fill();ctx.restore();
    if(o>0){ctx.save();panel(ph,o);ctx.clip();shot(0,p,ph,t);ctx.restore()}
    if(cut.ok&&p<=.1)ctx.drawImage(cut,t.x,t.y,720*t.k,1120*t.k);
  }else{
    ctx.save();panel(ph,1);ctx.clip();
    for(i=0;i<SH.length;i++)if(p>=SH[i].a-WP)k=i;
    var v=k?clamp((p-SH[k].a+WP)/(2*WP),0,1):1;
    if(v>=1)shot(k,p,ph);
    else{
      shot(k-1,p,ph);
      var x0=ph?0:W*.42,pw=ph?W:W*.58,sl=(ph?.2:.138)*H*(ph?.6:1),b=pw*.17,g=pw*.07,full=pw+sl+b*2+g;
      var e=W+sl*.2-ease(v)*(full+sl);          /* trailing edge of the stripes */
      e=x0-sl-(b*2+g)+(1-ease(v))*(full+sl);
      ctx.save();ctx.beginPath();ctx.moveTo(e+b*2+g+sl,0);ctx.lineTo(W*2+sl,0);ctx.lineTo(W*2,H);ctx.lineTo(e+b*2+g,H);ctx.clip();shot(k,p,ph);ctx.restore();
      slab(e-g,e+b*2+g*2,sl,BLUE);slab(e,e+b,sl,INK);slab(e+b+g,e+b*2+g,sl,INK);
    }
    ctx.restore();
  }
  /* the edge of the frame is the oil level */
  if(o>0){
    var old=1-ease(clamp((p-.365)/.11,0,1)),nu=ease(clamp((p-.665)/.12,0,1)),th=ph?9:15;
    var of=ph?-H*(1-o):W*.6*(1-o),P=ph?[[0,H*.75+of],[W,H*.69+of]]:[[W*.42+of,H],[W*.5+of,0]];
    ctx.save();ctx.lineWidth=th;
    [['#b9bfc1',1],[INK,old],['#e8980c',nu]].forEach(function(l){if(l[1]<=0)return;ctx.strokeStyle=l[0];ctx.beginPath();
      var dx=P[1][0]-P[0][0],dy=P[1][1]-P[0][1];ctx.moveTo(P[0][0]-dx*.02,P[0][1]-dy*.02);ctx.lineTo(P[0][0]+dx*l[1]*1.02,P[0][1]+dy*l[1]*1.02);ctx.stroke()});
    ctx.restore();
  }
}
function widths(p){                                /* letters open up as each line lands */
  var m=narrow.matches;
  caps.forEach(function(c){
    var t=Math.round(ease(clamp((p-c.a)/(c.b-c.a),0,1))*40)/40;if(t===c.last)return;c.last=t;
    c.f.forEach(function(el){var w=m?90:target(el);el.style.setProperty('--wd',(50+(w-50)*t).toFixed(1))});
  });
}
var work=document.querySelector('.work'),wl=-1;
function tick(){
  var tp=parseFloat(act.style.getPropertyValue('--sc-p'))||0,y=scrollY;
  cur+=(tp-cur)*.17;if(Math.abs(tp-cur)<.00015)cur=tp;
  if(y<act.offsetHeight+H&&(dirty||cur!==drawn)){draw(cur);widths(cur);drawn=cur;dirty=false}
  var wp=parseFloat(work.style.getPropertyValue('--sc-p'))||0;
  if(Math.abs(wp-wl)>.002){wl=wp;lines.forEach(function(el){
    var a=parseFloat(el.style.getPropertyValue('--a'))-.09,t=ease(clamp((wp-a)/.12,0,1)),w=target(el);
    el.style.setProperty('--wd',(50+(w-50)*t).toFixed(1))})}
  requestAnimationFrame(tick);
}
requestAnimationFrame(tick);
})();
