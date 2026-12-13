(function(){
var rnd=function(n){return Math.floor(Math.random()*n)};
var R={g:[],nx:null,sc:0,hi:0,lv:1,lv0:1,lives:0,mode:"menu",gi:0,games:[],t:{},snd:true,dc:0,now:0};
var G=null,ctx=null,type="",hintGi=-1;
window.R=R;
/* ---------- sound (square-wave beeps like the old LCD consoles) ---------- */
var AC=null;
function ac(){if(!AC){try{AC=new (window.AudioContext||window.webkitAudioContext)()}catch(e){}}if(AC&&AC.state==="suspended")AC.resume();return AC}
function bp(f,d,t,v,f2){var a=ac();if(!a||!R.snd)return;var o=a.createOscillator(),g=a.createGain(),s=a.currentTime+(t||0);o.type="square";o.frequency.setValueAtTime(f,s);if(f2)o.frequency.exponentialRampToValueAtTime(f2,s+d);g.gain.setValueAtTime(v||.08,s);g.gain.setValueAtTime(v||.08,s+d*.8);g.gain.exponentialRampToValueAtTime(.0001,s+d);o.connect(g);g.connect(a.destination);o.start(s);o.stop(s+d+.02)}
function nz(d,v){var a=ac();if(!a||!R.snd)return;var n=Math.floor(a.sampleRate*d),bf=a.createBuffer(1,n,a.sampleRate),x=bf.getChannelData(0);for(var i=0;i<n;i++)x[i]=(Math.random()*2-1)*(1-i/n);var s=a.createBufferSource(),g=a.createGain();g.gain.value=v||.15;s.buffer=bf;s.connect(g);g.connect(a.destination);s.start()}
function sq(a,g,d){a.forEach(function(f,i){bp(f,d||.09,i*g)})}
var S={move:function(){bp(220,.025)},rot:function(){bp(440,.04)},drop:function(){bp(110,.07,0,.1,70)},clear:function(){sq([523,659,784,1047],.07)},shoot:function(){bp(1200,.06,0,.06,500)},eat:function(){bp(660,.05);bp(880,.06,.05)},hit:function(){bp(330,.05)},boom:function(){nz(.3,.2);bp(150,.25,0,.08,40)},up:function(){sq([392,523,659],.08)},start:function(){sq([262,330,392,523,392,523],.09,.1)},over:function(){sq([392,349,330,294,262,196],.16,.2)}};
R.s=function(n){if(S[n])S[n]()};
/* ---------- engine helpers ---------- */
R.clr=function(){for(var i=0;i<200;i++)R.g[i]=0};
R.put=function(x,y,v){if(x>=0&&x<10&&y>=0&&y<20)R.g[y*10+x]=v===undefined?1:v};
R.tm=function(k,dt,ms){R.t[k]=(R.t[k]||0)+dt;if(R.t[k]>=ms){R.t[k]-=ms;return true}return false};
R.iv=function(b){return Math.max(55,Math.round(b*Math.pow(.88,R.lv-1)))};
R.add=function(n){R.sc+=n;if(R.sc>R.hi)R.hi=R.sc};
R.up=function(){if(R.lv<10){R.lv++;R.s("up")}};
R.clr();
function hiKey(){return"bg_hi_"+type+(G?G.id:"")}
function hiGet(){try{return+localStorage.getItem(hiKey())||0}catch(e){return 0}}
function hiSet(){try{localStorage.setItem(hiKey(),R.hi)}catch(e){}}
var DG=[[7,5,5,5,7],[2,6,2,2,7],[7,1,7,4,7],[7,1,7,1,7],[5,5,7,1,1],[7,4,7,1,7],[7,4,7,5,7],[7,1,1,1,1],[7,5,7,5,7],[7,5,7,1,7]];
function dig(n,x,y){for(var r=0;r<5;r++)for(var c=0;c<3;c++)if(DG[n][r]&(4>>c))R.put(x+c,y+r)}
function num2(n,x,y){dig(Math.floor(n/10),x,y);dig(n%10,x+4,y)}
/* ---------- games (10 x 20 dot matrix) ---------- */
var SHP=[[[0,0,0,0],[1,1,1,1],[0,0,0,0],[0,0,0,0]],[[1,1],[1,1]],[[0,1,0],[1,1,1],[0,0,0]],[[0,1,1],[1,1,0],[0,0,0]],[[1,1,0],[0,1,1],[0,0,0]],[[1,0,0],[1,1,1],[0,0,0]],[[0,0,1],[1,1,1],[0,0,0]]];
function rot(m){var n=m.length,r=[],i,j;for(i=0;i<n;i++){r[i]=[];for(j=0;j<n;j++)r[i][j]=m[n-1-j][i]}return r}
function pv(m){var a=[],n=m.length,o=n==2?1:0,i,j;for(i=0;i<16;i++)a[i]=0;for(j=0;j<n;j++)for(i=0;i<n;i++)if(m[j][i])a[(j+o)*4+i+o]=1;return a}
var TETRIS={n:"TETRIS",id:"tet",h:"▲ yoki A: aylantirish · ▼: tushirish · B: darrov tashlash",
start:function(){this.B=[];for(var i=0;i<200;i++)this.B[i]=0;this.lines=0;this.nl=10;this.nxt=rnd(7);this.spawn()},
col:function(m,x,y){for(var j=0;j<m.length;j++)for(var i=0;i<m.length;i++)if(m[j][i]){var X=x+i,Y=y+j;if(X<0||X>9||Y>19||(Y>=0&&this.B[Y*10+X]))return true}return false},
spawn:function(){this.m=SHP[this.nxt].map(function(r){return r.slice()});this.nxt=rnd(7);this.x=Math.floor((10-this.m.length)/2);this.y=0;R.nx=pv(SHP[this.nxt]);if(this.col(this.m,this.x,this.y))R.over()},
lock:function(){var m=this.m,i,j,x,y;for(j=0;j<m.length;j++)for(i=0;i<m.length;i++)if(m[j][i]){var Y=this.y+j;if(Y<0){R.over();return}this.B[Y*10+this.x+i]=1}
var n=0;for(y=19;y>=0;y--){var f=1;for(x=0;x<10;x++)if(!this.B[y*10+x]){f=0;break}if(f){n++;this.B.splice(y*10,10);this.B=[0,0,0,0,0,0,0,0,0,0].concat(this.B);y++}}
if(n){R.add([0,100,300,700,1500][n]);this.lines+=n;while(this.lines>=this.nl){this.nl+=10;R.up()}R.s("clear")}else R.s("drop");
this.spawn()},
down:function(soft){if(!this.col(this.m,this.x,this.y+1)){this.y++;if(soft)R.add(1)}else this.lock()},
key:function(k){var m=this.m;
if(k=="L"&&!this.col(m,this.x-1,this.y)){this.x--;R.s("move")}
else if(k=="R"&&!this.col(m,this.x+1,this.y)){this.x++;R.s("move")}
else if(k=="D")this.down(true);
else if(k=="U"||k=="A"){var r=rot(m),d=[0,-1,1,-2,2];for(var i=0;i<5;i++){if(!this.col(r,this.x+d[i],this.y)){this.m=r;this.x+=d[i];R.s("rot");break}}}
else if(k=="B"){while(!this.col(m,this.x,this.y+1))this.y++;R.add(2);this.lock()}},
update:function(dt){if(R.tm("g",dt,R.iv(700)))this.down(false)},
draw:function(){R.clr();var i,j,m=this.m;for(i=0;i<200;i++)if(this.B[i])R.g[i]=1;for(j=0;j<m.length;j++)for(i=0;i<m.length;i++)if(m[j][i])R.put(this.x+i,this.y+j)}};
var SNAKE={n:"SNAKE",id:"snk",h:"Yo'nalish tugmalari bilan ilonni boshqaring, ovqatni yeng",
start:function(){this.s=[[4,12],[4,13],[4,14]];this.d=[0,-1];this.nd=this.d;this.len=0;this.food()},
food:function(){var x,y,me=this;do{x=rnd(10);y=rnd(20)}while(this.s.some(function(p){return p[0]==x&&p[1]==y}));this.f=[x,y]},
key:function(k){var D={L:[-1,0],R:[1,0],U:[0,-1],D:[0,1]}[k];if(D&&!(D[0]==-this.d[0]&&D[1]==-this.d[1]))this.nd=D},
update:function(dt){if(!R.tm("s",dt,R.iv(380)))return;this.d=this.nd;var h=this.s[0],n=[h[0]+this.d[0],h[1]+this.d[1]];
if(n[0]<0||n[0]>9||n[1]<0||n[1]>19||this.s.slice(0,-1).some(function(p){return p[0]==n[0]&&p[1]==n[1]})){R.s("boom");R.over();return}
this.s.unshift(n);if(n[0]==this.f[0]&&n[1]==this.f[1]){R.add(10);R.s("eat");this.len++;if(this.len%6==0)R.up();this.food()}else this.s.pop()},
draw:function(){R.clr();this.s.forEach(function(p){R.put(p[0],p[1])});if(Math.floor(R.now/180)%2)R.put(this.f[0],this.f[1])}};
var CAR=[[1,0],[0,1],[1,1],[2,1],[1,2],[0,3],[2,3]];
function car(x,y){CAR.forEach(function(p){R.put(x+p[0],y+p[1])})}
var RACE={n:"RACE",id:"race",h:"◀ ▶: yo'lakni almashtiring, qarshi mashinalardan qoching",cx:[2,5],
start:function(){this.l=0;this.e=[];this.gap=0;this.sp=9;this.off=0;this.pass=0},
key:function(k){if(k=="L")this.l=0;else if(k=="R")this.l=1},
update:function(dt){if(!R.tm("r",dt,R.iv(250)))return;var me=this;this.off++;this.gap++;
if(this.gap>=this.sp){this.e.push({l:rnd(2),y:-4});this.gap=0;this.sp=9+rnd(4)}
this.e.forEach(function(c){c.y++});
this.e=this.e.filter(function(c){if(c.y>19){me.pass++;R.add(5);if(me.pass%10==0)R.up();return false}return true});
for(var i=0;i<this.e.length;i++){var c=this.e[i];if(c.l==this.l&&c.y>=13&&c.y<=19){R.s("boom");R.over();return}}},
draw:function(){R.clr();for(var y=0;y<20;y++)if((y+this.off)%4!=3){R.put(0,y);R.put(9,y)}var me=this;this.e.forEach(function(c){car(me.cx[c.l],c.y)});car(this.cx[this.l],16)}};
var TS={up:[[1,0],[0,1],[1,1],[2,1],[0,2],[2,2]],down:[[0,0],[2,0],[0,1],[1,1],[2,1],[1,2]],left:[[1,0],[2,0],[0,1],[1,1],[1,2],[2,2]],right:[[0,0],[1,0],[1,1],[2,1],[0,2],[1,2]]};
var DV={up:[0,-1],down:[0,1],left:[-1,0],right:[1,0]},TIP={up:[1,0],down:[1,2],left:[0,1],right:[2,1]},DN=["up","down","left","right"];
var TANK={n:"TANK",id:"tank",h:"Yo'nalish tugmalari: yurish · A yoki B: o'q otish",
start:function(){this.p={x:3,y:17,d:"up"};this.en=[];this.b=[];this.kills=0;R.lives=3},
ok:function(t,x,y){if(x<0||x>7||y<0||y>17)return false;var all=this.en.concat([this.p]);for(var i=0;i<all.length;i++){var o=all[i];if(o!==t&&Math.abs(o.x-x)<3&&Math.abs(o.y-y)<3)return false}return true},
mv:function(t,d){t.d=d;var v=DV[d],nx=t.x+v[0],ny=t.y+v[1];if(this.ok(t,nx,ny)){t.x=nx;t.y=ny;return true}return false},
shoot:function(t,own){var v=DV[t.d],tp=TIP[t.d];this.b.push({x:t.x+tp[0]+v[0],y:t.y+tp[1]+v[1],dx:v[0],dy:v[1],own:own})},
inb:function(t,x,y){return x>=t.x&&x<t.x+3&&y>=t.y&&y<t.y+3},
key:function(k){var m={L:"left",R:"right",U:"up",D:"down"}[k];if(m){this.mv(this.p,m);R.s("move")}else if(k=="A"||k=="B"){if(this.b.filter(function(b){return b.own}).length<2){this.shoot(this.p,true);R.s("shoot")}}},
hit:function(b){var i,t;
if(b.own){for(i=0;i<this.en.length;i++){t=this.en[i];if(this.inb(t,b.x,b.y)){this.en.splice(i,1);R.add(100);R.s("boom");this.kills++;if(this.kills%5==0)R.up();return false}}}
else if(this.inb(this.p,b.x,b.y)){R.lives--;R.s("boom");if(R.lives<=0)R.over();else this.rs=true;return false}
for(i=0;i<this.b.length;i++){var o=this.b[i];if(o!==b&&o.own!==b.own&&o.x==b.x&&o.y==b.y){o.x=-9;return false}}
return true},
update:function(dt){var me=this;
if(R.tm("b",dt,70)){this.b=this.b.filter(function(b){b.x+=b.dx;b.y+=b.dy;if(b.x<0||b.x>9||b.y<0||b.y>19)return false;return me.hit(b)});if(this.rs){this.rs=false;this.b=[];this.p={x:3,y:17,d:"up"}}}
if(R.tm("e",dt,R.iv(650))){this.en.forEach(function(t){var r=Math.random(),p=me.p;if(r<.55){var dx=p.x-t.x,dy=p.y-t.y,d=Math.abs(dx)>Math.abs(dy)?(dx<0?"left":"right"):(dy<0?"up":"down");if(Math.random()<.35)d=DN[rnd(4)];me.mv(t,d)}else if(r<.8)me.shoot(t,false);else me.mv(t,DN[rnd(4)])})}
if(R.tm("s",dt,2200)&&this.en.length<2+Math.min(2,R.lv>>2)){var x=[0,3,7][rnd(3)];if(this.ok(null,x,0))this.en.push({x:x,y:0,d:"down"})}},
draw:function(){R.clr();var all=this.en.concat([this.p]);all.forEach(function(t){TS[t.d].forEach(function(p){R.put(t.x+p[0],t.y+p[1])})});this.b.forEach(function(b){R.put(b.x,b.y)})}};
var BREAK={n:"BREAKOUT",id:"brk",h:"◀ ▶: taxta · A: to'pni uloqtirish",
start:function(){R.lives=3;this.px=3;this.rows();this.rs()},
rows:function(){this.br=[];for(var i=0;i<200;i++)this.br[i]=0;var n=Math.min(6,3+(R.lv>>1));for(var y=1;y<=n;y++)for(var x=0;x<10;x++)this.br[y*10+x]=1;this.cnt=n*10},
rs:function(){this.l=false;this.bx=this.px+1;this.by=18;this.dx=Math.random()<.5?-1:1;this.dy=-1},
key:function(k){if(k=="L"&&this.px>0){this.px--;if(!this.l)this.bx--}else if(k=="R"&&this.px<7){this.px++;if(!this.l)this.bx++}else if(k=="A"||k=="U"||k=="B")this.l=true},
update:function(dt){if(!this.l||!R.tm("b",dt,R.iv(190)))return;var nx=this.bx+this.dx,ny=this.by+this.dy;
if(nx<0||nx>9){this.dx=-this.dx;nx=this.bx+this.dx}
if(ny<0){this.dy=1;ny=this.by+1}
if(this.br[ny*10+nx]){this.br[ny*10+nx]=0;this.cnt--;R.add(10);R.s("hit");this.dy=-this.dy;ny=this.by+this.dy;if(this.cnt<=0){R.up();this.rows();this.rs();return}}
else if(ny>=19){if(nx>=this.px&&nx<=this.px+2){this.dy=-1;if(nx==this.px)this.dx=-1;else if(nx==this.px+2)this.dx=1;ny=18;R.s("move")}else{R.lives--;R.s("boom");if(R.lives<=0)R.over();else this.rs();return}}
this.bx=nx;this.by=ny},
draw:function(){R.clr();for(var i=0;i<200;i++)if(this.br[i])R.g[i]=1;for(var x=0;x<3;x++)R.put(this.px+x,19);if(this.l||Math.floor(R.now/200)%2)R.put(this.bx,this.by)}};
var SHOOT={n:"SHOOTER",id:"shoot",h:"◀ ▶: kema · A yoki B: o'q otish. Meteoritlarni urib tushiring",
start:function(){this.x=4;this.e=[];this.b=[];this.k=0;R.lives=3},
key:function(k){if(k=="L"&&this.x>1)this.x--;else if(k=="R"&&this.x<8)this.x++;else if(k=="A"||k=="U"||k=="B"){if(this.b.length<3){this.b.push([this.x,17]);R.s("shoot")}}},
kill:function(x,y){for(var i=0;i<this.e.length;i++)if(this.e[i][0]==x&&this.e[i][1]==y){this.e.splice(i,1);R.add(10);R.s("boom");this.k++;if(this.k%10==0)R.up();return true}return false},
update:function(dt){var me=this;
if(R.tm("b",dt,60))this.b=this.b.filter(function(b){b[1]--;if(b[1]<0)return false;return!me.kill(b[0],b[1])});
if(R.tm("e",dt,R.iv(520))){this.e.forEach(function(e){e[1]++});
this.b=this.b.filter(function(b){return!me.kill(b[0],b[1])});
for(var i=this.e.length-1;i>=0;i--){var e=this.e[i];if((e[1]==19&&Math.abs(e[0]-this.x)<=1)||(e[1]==18&&e[0]==this.x)){this.e.splice(i,1);R.lives--;R.s("boom");if(R.lives<=0){R.over();return}}else if(e[1]>19)this.e.splice(i,1)}}
if(R.tm("s",dt,R.iv(900))&&this.e.length<8)this.e.push([rnd(10),0])},
draw:function(){R.clr();this.e.forEach(function(e){R.put(e[0],e[1])});this.b.forEach(function(b){R.put(b[0],b[1])});R.put(this.x,18);R.put(this.x-1,19);R.put(this.x,19);R.put(this.x+1,19)}};
R.all=[SNAKE,RACE,TANK,BREAK,SHOOT,TETRIS];
/* ---------- states ---------- */
R.begin=function(){R.lv0=R.lv;R.sc=0;R.lives=0;R.nx=null;R.t={};G=R.games[R.gi];R.hi=hiGet();R.clr();G.start();R.mode="play";R.s("start")};
R.over=function(){if(R.mode!=="play")return;R.mode="dead";R.dc=0;R.t.d=0;hiSet();R.s("over")};
R.toMenu=function(){R.mode="menu";R.lv=R.lv0||1;R.sc=0;R.lives=0;R.nx=null;G=R.games[R.gi];R.hi=hiGet();R.clr()};
R.start=function(){ac();if(R.mode==="menu")R.begin();else if(R.mode==="play")R.mode="pause";else if(R.mode==="pause")R.mode="play";else if(R.mode==="over")R.toMenu()};
R.key=function(k){ac();var n=R.games.length;
if(R.mode==="menu"){if(k==="L"){R.gi=(R.gi+n-1)%n;R.s("move")}else if(k==="R"){R.gi=(R.gi+1)%n;R.s("move")}else if(k==="U"){R.lv=R.lv==10?1:R.lv+1;R.s("move")}else if(k==="D"){R.lv=R.lv==1?10:R.lv-1;R.s("move")}else R.begin()}
else if(R.mode==="play")G.key(k);
else if(R.mode==="over"&&(k==="A"||k==="B"))R.toMenu()};
/* ---------- drawing ---------- */
function pd(n){return("000000"+n).slice(-6)}
function T(s,x,y,sz){ctx.font="bold "+sz+"px 'Courier New',monospace";ctx.fillStyle="#10160a";ctx.fillText(s,x,y)}
function cell(x,y,w,on){ctx.strokeStyle=on?"#10160a":"rgba(16,22,10,.13)";ctx.fillStyle=ctx.strokeStyle;ctx.lineWidth=w/10;ctx.strokeRect(x+w*.1,y+w*.1,w*.8,w*.8);ctx.fillRect(x+w*.3,y+w*.3,w*.4,w*.4)}
function paint(){var c=ctx,i,x,y;c.fillStyle="#a8b698";c.fillRect(0,0,300,400);
for(i=0;i<200;i++)cell((i%10)*20,Math.floor(i/10)*20,20,R.g[i]);
c.strokeStyle="rgba(16,22,10,.35)";c.lineWidth=1;c.beginPath();c.moveTo(208,8);c.lineTo(208,392);c.stroke();
T("HI-SCORE",214,24,10);T(pd(R.hi),214,42,15);T("SCORE",214,72,10);T(pd(R.sc),214,90,15);
if(R.nx){T("NEXT",214,120,10);for(i=0;i<16;i++)cell(214+(i%4)*17,128+Math.floor(i/4)*17,17,R.nx[i])}
T("LEVEL",214,226,10);T(String(R.lv),214,244,15);
if(R.lives){T("LIVES",214,272,10);for(i=0;i<R.lives;i++)cell(214+i*17,278,17,1)}
var blink=Math.floor(R.now/450)%2;
if(R.mode==="menu"){T("GAME",214,330,10);T(R.games[R.gi].n,214,348,11);if(blink)T("PRESS A",214,386,10)}
else if(R.mode==="pause"){if(blink)T("PAUSE",214,350,14)}
else if(R.mode==="over"){T("GAME",214,340,14);T("OVER",214,358,14)}}
function menuDraw(){R.clr();num2(R.gi+1,1,3);for(var x=0;x<10;x+=2)R.put(x,10);num2(R.lv,1,13)}
var last=0;
function loop(ts){R.now=ts;var dt=Math.min(100,ts-last);last=ts;
if(R.mode==="play"){G.update(dt);if(R.mode==="play")G.draw()}
else if(R.mode==="dead"){R.t.d+=dt;while(R.t.d>=32&&R.dc<40){R.t.d-=32;var r=R.dc<20?19-R.dc:R.dc-20,v=R.dc<20?1:0;for(var x=0;x<10;x++)R.g[r*10+x]=v;R.dc++}if(R.dc>=40)R.mode="over"}
else if(R.mode==="menu"){menuDraw();if(hintGi!==R.gi){hintGi=R.gi;var h=document.getElementById("ht");if(h)h.textContent=R.games[R.gi].h}}
paint();requestAnimationFrame(loop)}
/* ---------- page ---------- */
var CSS=`*{box-sizing:border-box;-webkit-tap-highlight-color:transparent;-webkit-user-select:none;user-select:none}
html,body{margin:0;min-height:100%;overscroll-behavior:none;font-family:system-ui,sans-serif}
body.brick{background:#cdc9ba;color:#2a2a26}body.gb{background:#38409a;color:#fff}
#dev{max-width:440px;margin:0 auto;min-height:100vh;min-height:100dvh;padding:max(8px,env(safe-area-inset-top)) 12px max(10px,env(safe-area-inset-bottom));display:flex;flex-direction:column;align-items:center;touch-action:none}
.hd{width:100%;display:flex;justify-content:space-between;align-items:center;margin-bottom:8px}
.hd a{color:inherit;text-decoration:none;font-weight:700;font-size:15px;padding:6px 10px;border-radius:12px;background:rgba(0,0,0,.12);min-width:76px}
.br{font:900 20px/1 "Arial Black",Impact,sans-serif;letter-spacing:1px;font-style:italic}
.gb .br{color:#ffd23f;text-shadow:2px 2px 0 #c2185b}
.lcd{width:min(100%,calc((100vh - 350px)*.75));width:min(100%,calc((100dvh - 350px)*.75));min-width:220px;border:10px solid #3b3e37;border-radius:12px 12px 36px 12px;background:#3b3e37;box-shadow:inset 0 0 0 2px #1c1e1a}
.gb .lcd{border-color:#1b1b2f;background:#1b1b2f}
.lcd canvas{display:block;width:100%;height:auto;border-radius:3px}
.ctl{width:100%;display:flex;justify-content:space-between;align-items:center;margin-top:12px;padding:0 4px}
.pad{width:156px;height:156px;display:grid;grid-template:repeat(3,1fr)/repeat(3,1fr);gap:4px}
.pad button{border:0;border-radius:12px;background:#26262a;color:#e8e8e8;font-size:24px;box-shadow:0 4px 0 rgba(0,0,0,.35)}
.pad [data-k=U]{grid-area:1/2}.pad [data-k=L]{grid-area:2/1}.pad [data-k=R]{grid-area:2/3}.pad [data-k=D]{grid-area:3/2}
.ab{position:relative;width:156px;height:156px}
.ab button{position:absolute;border:0;border-radius:50%;font:900 22px Arial,sans-serif;color:#fff;box-shadow:0 5px 0 rgba(0,0,0,.35)}
.ab [data-k=A]{width:78px;height:78px;right:0;top:18px;background:#d6392f}
.ab [data-k=B]{width:68px;height:68px;left:0;top:68px;background:#2f6fd6}
.gb .ab [data-k=A]{background:#e91e63}.gb .ab [data-k=B]{background:#ffb300;color:#222}
button.on{filter:brightness(1.5);transform:translateY(3px)}
.sm{display:flex;gap:10px;margin-top:10px}
.sm button{border:0;border-radius:14px;background:rgba(0,0,0,.4);color:#fff;font:700 12px Arial,sans-serif;padding:9px 14px;letter-spacing:.5px}
.ht{font-size:12px;opacity:.9;text-align:center;margin:8px 4px 0;min-height:32px;line-height:1.3}`;
var KM={ArrowLeft:"L",ArrowRight:"R",ArrowUp:"U",ArrowDown:"D"," ":"A",z:"A",Z:"A",x:"B",X:"B"};
R.boot=function(t){type=t;R.games=t==="brick"?[TETRIS]:R.all.slice(0,5).concat([TETRIS]);R.gi=0;R.lv=1;R.lv0=1;
var st=document.createElement("style");st.textContent=CSS;document.head.appendChild(st);
document.body.className=t;
var brand=t==="brick"?"BRICK GAME":"999 IN 1";
document.getElementById("dev").innerHTML='<div class="hd"><a href="index.html">‹ Menyu</a><span class="br">'+brand+'</span><span style="min-width:76px"></span></div><div class="lcd"><canvas id="cv" width="600" height="800"></canvas></div><div class="ctl"><div class="pad"><button data-k="U">▲</button><button data-k="L">◀</button><button data-k="R">▶</button><button data-k="D">▼</button></div><div class="ab"><button data-k="B">B</button><button data-k="A">A</button></div></div><div class="sm"><button id="bs">START</button><button id="bm">SOUND: ON</button><button id="bx">RESET</button></div><p class="ht" id="ht"></p>';
ctx=document.getElementById("cv").getContext("2d");ctx.scale(2,2);
var hold={};
function press(k){R.key(k);try{navigator.vibrate&&navigator.vibrate(8)}catch(e){}if(k==="L"||k==="R"||k==="D"){hold[k]=setTimeout(function(){hold[k]=setInterval(function(){R.key(k)},k==="D"?60:110)},230)}}
function rel(k){clearTimeout(hold[k]);clearInterval(hold[k]);hold[k]=0}
document.querySelectorAll("[data-k]").forEach(function(b){var k=b.dataset.k;
b.addEventListener("pointerdown",function(e){e.preventDefault();b.classList.add("on");press(k)});
["pointerup","pointercancel","pointerleave"].forEach(function(ev){b.addEventListener(ev,function(){b.classList.remove("on");rel(k)})})});
document.getElementById("bs").addEventListener("click",R.start);
document.getElementById("bx").addEventListener("click",function(){ac();R.toMenu()});
document.getElementById("bm").addEventListener("click",function(){R.snd=!R.snd;this.textContent="SOUND: "+(R.snd?"ON":"OFF");if(R.snd)R.s("move")});
document.addEventListener("keydown",function(e){var k=KM[e.key];if(k){e.preventDefault();R.key(k)}else if(e.key==="Enter"||e.key==="p"){e.preventDefault();R.start()}});
document.addEventListener("contextmenu",function(e){e.preventDefault()});
document.addEventListener("visibilitychange",function(){if(document.hidden&&R.mode==="play")R.mode="pause"});
R.toMenu();requestAnimationFrame(loop)};
})();
