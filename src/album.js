const $=s=>document.getElementById(s),original=Array.from(parent.weddingPhotos || []),cv=$('screen'),ctx=cv.getContext('2d'),pi=Math.PI,cl=v=>Math.min(1,Math.max(0,v)),ease=v=>cl(v)**2*(3-2*cl(v)),sin=Math.sin,cos=Math.cos;

const themes=[
['春日标本','Herbarium',0,12,9,2,11,3,1,8,4,10,14,7],
['初次告白','First Light',51,58,60,67,73,75,69,66],
['水彩来信','Aquarelle',67,60,65,73,59,75,54,51],
['浮光海岸','Seaside',64,65,66,67,69,71,73,75],
['橡木留影','Keepsakes',12,3,32,33,36,40,42,29],
['紫藤花语','Lilac',2,9,15,6,1,4,7,14],
['玫瑰序曲','Sonata',19,21,27,28,29,30,42,12],
['雏菊日记','Summer Diary',48,49,52,53,55,57,50,56,61,62,63,48],
['拱廊午后','Arcadia',10,11,14,0,8,9,2,16],
['鎏金剧院','Grand Palais',19,21,27,28,30,29,42,3],
['法式晨光','Matin',11,14,9,0,6,7,2,4,15,16,8,10],
['海岸信笺','Postcards',67,65,69,71,73,75,64,66],
['星河誓言','Stardust',45,47,46,44,18,22,24,17],
['晴日胶卷','Summer 35mm',51,54,58,60,67,69,73,75],
['窗边白纱','Linen',34,35,38,39,41,43,24,22],
['海风与誓言','Sea Breeze',79,77,70,78,68,76,72,74],
['暮色剪影','Afterglow',69,71,75,73,67,66,65,64],
['树下相墙','Gallery Walk',2,4,6,7,9,10,11,14,15,16,0,1],
['蓝调花瓷','Azure',12,3,32,33,40,42,51,60],
['月光唱片','Nocturne',47,45,46,44,76,77,78,79],
['冰湖星屑','Crystal Lake',44,47,46,45,70,72,74,68],
['柠檬花园','Limonaia',0,2,7,10,50,52,55,61],
['相机手记','Instant Memories',31,32,33,36,42,3,12,19],
['湖畔灯宴','Afterglow',27,29,30,28,21,19,12,3]];
const initial=id=>({id,x:0,y:0,z:1}),fresh=()=>({extra:[],fav:[],sets:themes.map(([n,en,...ids])=>({cap:["In Bloom","With You","Always","Golden Hour","Our Story","Love in Bloom","La Vie en Rose","Just Us","Amour","Forever","Bonjour, mon amour","Dear Love","To the Stars","Summer","Sunday Morning","By the Sea","Until Dusk","Side by Side","Something Blue","Our Song","Stardust","Dolce Vita","Remember Us","Under the Lights"][themes.findIndex(t=>t[1]===en)],slots:ids.map(id=>({...initial(id),y:[40,76,77,78,79,56,59,63].includes(id)?.18:-.85}))}))});
let data=fresh(),images=[],idx=0,t=0,sel=0,running=true,liked=false,playingList=false,last=0,dirty=false,working=false,stop=false;
data.sets[4].slots[5].y=-.47;data.sets[19].eight=false;
function canvas(w,h){let c=document.createElement('canvas');c.width=w;c.height=h;return c}
const rnd=i=>{let n=sin(i*134.61+51)*43758;return n-Math.floor(n)}
function layer(c,x,y,a,fn,s=1){c.save();c.translate(x,y);c.rotate(a);c.scale(s,s);fn();c.restore()}
function box(c,x,y,w,h,col){c.fillStyle=col;c.fillRect(x,y,w,h)}
function oval(c,x,y,w,h,col,a=0){c.fillStyle=col;c.beginPath();c.ellipse(x,y,w,h,a,0,2*pi);c.fill()}
function stroke(c,x,y,w,h,col,l=1){c.strokeStyle=col;c.lineWidth=l;c.strokeRect(x,y,w,h)}
function txt(c,s,x,y,size,col,font='italic '+size+'px Georgia,STSong',max=1000){c.fillStyle=col;c.font=font;c.textAlign='center';c.fillText(s,x,y,max)}
function glow(c,x,y,r,col){let g=c.createRadialGradient(x,y,0,x,y,r);g.addColorStop(0,col);g.addColorStop(1,'transparent');box(c,x-r,y-r,2*r,2*r,g)}
function grad(c,a,b){let g=c.createLinearGradient(0,0,1100,720);g.addColorStop(0,a);g.addColorStop(1,b);box(c,-200,-200,1680,1120,g)}
let grain=canvas(512,512),gc=grain.getContext('2d'),pixels=gc.createImageData(512,512);
for(let i=0;i<pixels.data.length;i+=4){pixels.data.fill(rnd(i)*255,i,i+3);pixels.data[i+3]=22}gc.putImageData(pixels,0,0);
function paper(c){box(c,-300,-300,1900,1450,c.createPattern(grain,'repeat'))}
let cache=new Map;
function art(key,w,h,fn){if(!cache.has(key)){let a=canvas(w,h);fn(a.getContext('2d'));cache.set(key,a);if(cache.size>32)cache.delete(cache.keys().next().value)}return cache.get(key)}
function shot(c,i,j,p,T,hide=false){
const set=data.sets[i],slots=set.slots,b=j,cap=set.cap,drift=sin(T*pi/6),u=ease(p),v=1-u,sign=j%2?1:-1,gold='#e7c587',ink='#344539',milk='#fffaf0';
function item(){return slots[j]}
function pic(k,x,y,w,h,rot=0,border=0,zoom=1,mono=false){if(hide)return;let s=slots[(j+k+slots.length)%slots.length],im=images[s.id];if(!im?.width)return;
layer(c,x,y,rot,()=>{if(border){c.shadowColor='#25170a55';c.shadowBlur=22;c.shadowOffsetY=10;box(c,-w/2-border,-h/2-border,w+border*2,h+border*2,milk);c.shadowColor='transparent'}
let scale=Math.max(w/im.width,h/im.height)*s.z*zoom*(i===19?1:1.009+.008*sin(.31*T)),W=w/scale,H=h/scale;
if(mono)c.filter='grayscale(1)';c.drawImage(im,(im.width-W)*(1+s.x)/2,(im.height-H)*(1+s.y)/2,W,H,-w/2,-h/2,w,h)})}
const tau=T*pi/30,pan=sin(tau*2),rise=cos(tau*3),cl=x=>Math.max(0,Math.min(1,x)),E=x=>ease(cl(x)),z=1.028+.021*pan
const seconds=Math.max(5.4,period(i)),left=seconds*p,right=seconds-left,span=i===2?1.4:i===11?.48:.81,hold=i===2?.13:.02,strength=E((Math.min(left,right)-hold)/(span-hold)),away=1-strength,side=p<.5?1:-1,flight=side*away
function single(x,y,w,h,m=z){fade(strength,()=>pic(0,x,y,w,h,0,0,m))}
function framePhoto(x,y,w,h,angle=0,border=12,scale=1){fade(strength,()=>layer(c,x,y,angle,()=>print(0,0,0,w,h,0,border,z),scale))}
function aperture(x,y,w,h,vertical=false){
let a=(vertical?w:h)*strength
if(a>0)rect(x-(vertical?a:w)/2,y-(vertical?h:a)/2,vertical?a:w,vertical?h:a,()=>pic(0,x,y,w,h,0,0,z))}
function size(pw,ph,lw,lh){let im=images[item().id];return im.width>im.height?[lw,lh]:[pw,ph]}
function fade(a,fn){if(a<=0)return;c.save();c.globalAlpha*=cl(a);fn();c.restore()}
function title(x,y,s,col=ink,m=780){if(cap)txt(c,cap,x,y,s,col,s+'px "French Script MT",Gabriola,STSong',m)}
function arch(x,y,w,h){c.beginPath();c.arc(x,y-h/2+w/2,w/2,pi,2*pi);c.lineTo(x+w/2,y+h/2);c.lineTo(x-w/2,y+h/2);c.closePath()}
function clip(fn){c.save();c.clip();fn();c.restore()}
function rect(x,y,w,h,fn){c.beginPath();c.rect(x,y,w,h);clip(fn)}
function line(x,y,X,Y,col,l=1){c.strokeStyle=col;c.lineWidth=l;c.beginPath();c.moveTo(x,y);c.lineTo(X,Y);c.stroke()}
function ring(x,y,r,col){c.strokeStyle=col;c.lineWidth=1;c.beginPath();c.arc(x,y,r,0,pi*2);c.stroke()}
function board(x,y,w,h,col,blur=25){c.save();c.shadowColor='#241c136b';c.shadowOffsetX=blur*(.18+.12*sin(.39*T));c.shadowOffsetY=blur*(.45+.11*cos(.51*T));c.shadowBlur=blur*(1.16+.12*sin(.51*T));box(c,x-w/2,y-h/2,w,h,col);c.restore()}
function shade(col='#362b21'){let g=c.createLinearGradient(0,490,0,720);g.addColorStop(0,col+'00');g.addColorStop(1,col+'91');box(c,0,490,1280,230,g)}
function light(a=.34){let A=art('sunlight',400,240,g=>{g.translate(200,120);g.rotate(.51);g.filter='blur(10px)';for(let x=-360;x<340;x+=118)box(g,x,-300,27,620,'#423c30aa');box(g,-360,-11,760,24,'#64503588')});fade(a,()=>c.drawImage(A,-200+77*pan,-90+37*rise,1680,940))}
function texture(a=.28){fade(a,()=>paper(c))}
function print(k,x,y,w,h,rot=0,bord=9,m=1){layer(c,x,y,rot,()=>{board(0,0,w+bord*2,h+bord*2,milk);pic(k,0,0,w,h,0,0,m)})}
function matte(k,x,y,w,h,r,kind=0,m=z){
if(!r)return;if(r>=1)return pic(k,x,y,w,h,0,0,m)
let A=art('surface'+work.width,work.width,work.height,()=>{}),g=A.getContext('2d'),old=c
g.save();g.clearRect(0,0,A.width,A.height);g.scale(A.width/1280,A.height/720);c=g;pic(k,x,y,w,h,0,0,m);c=old;g.globalCompositeOperation='destination-in'
if(kind===1){let a=art('field',640,360,()=>{}),o=a.getContext('2d')
if(!a.noise){let V=a.noise=new Float32Array(640*360);a.buf=o.createImageData(640,360)
for(let l=0;l<V.length;l++){let X=l%640,Y=l/640|0;let f=Math.hypot((X-320)/320,(Y-180)/180)*.53
for(let d=64;d>=1;d/=2){let xx=X/d,yy=Y/d,x=xx|0,y=yy|0,t=E(xx-x),u=E(yy-y),seed=x+y*757+d*13;f+=(Math.sqrt(d)*.018+.012)*((1-u)*((1-t)*rnd(seed)+t*rnd(seed+1))+u*((1-t)*rnd(seed+757)+t*rnd(seed+758))-.5)}
V[l]=.05+.84*cl(f/.90)}}
let D=a.buf.data,V=a.noise;for(let l=0;l<V.length;l++)D[l*4+3]=255*cl((r-V[l])/.085);o.putImageData(a.buf,0,0);g.drawImage(a,0,0,1280,720)}
else{let X=x-w/2-.14*w+r*w*1.28,F=g.createLinearGradient(X-.042*w,y-.008*w,X+.042*w,y+.008*w);F.addColorStop(0,'#000');F.addColorStop(1,'#0000');box(g,0,0,1280,720,F)}
g.restore();c.drawImage(A,0,0,1280,720)}
function inset(id){c.save();c.translate(-640,-360);scene(id,0,0,1.07);c.restore()}
function scene(id,dx=14*pan,dy=9*rise,m=1.055,angle=0){
if(Number.isInteger(set.back)&&set.back>=0&&set.back<16)id=set.back
if(Number.isInteger(set.custom)&&set.custom>=original.length&&images[set.custom]){
let im=images[set.custom],f=Math.max(1280/im.width,720/im.height);layer(c,640+dx,360+dy,angle,()=>c.drawImage(im,-im.width*f/2,-im.height*f/2,im.width*f,im.height*f),m);return}
let im=decor[id>>2],w=im.width/2,h=im.height/2;
layer(c,640+dx,360+dy,angle,()=>c.drawImage(im,(id%2)*w+5,((id>>1)%2)*h+5,w-10,h-10,-640,-360,1280,720),m)}
function detail(id,x,y,w,h,blur=1,scale=1.052,move=18){
let im=images[id],A=art('detail'+[id,x,y,w,h,blur],960,540,g=>{if(blur)g.filter='blur('+blur+'px)';g.drawImage(im,im.width*x,im.height*y,im.width*w,im.height*h,-12,-8,984,556)})
c.drawImage(A,640-640*scale+move*pan,360-360*scale+.5*move*rise,1280*scale,720*scale)}
function motes(num=24,margin=385,col='#ffe6a6'){for(let a=0;a<num;a++){let x=margin*rnd(a+10)+11*sin(tau*3+a),y=(rnd(a)*900+T*15)%900-90;if(a%2)x=1280-x;let r=2+6*rnd(a+40);fade(.21+.16*sin(tau*4+a),()=>glow(c,x,y,r*2,col))}}
function flare(x,y,r,col='#ffdda08a'){c.save();c.globalCompositeOperation='screen';glow(c,x,y,r,col);c.restore()}
function signature(x,y,size,col,w=525){c.save();c.shadowBlur=7;c.shadowColor=col===milk?'#25130199':'#fffdf3';title(x,y,size,col,w);c.restore()}
function gardenLight(){flare(134+53*pan,20,416,'#ffe09e50');flare(1200,720,304,'#eeb6972d')}
function mount(x,y,w,h,angle,fn,b=13){layer(c,x,y,angle,()=>{board(0,0,w+b*2,h+b*2,'#fffaf1',32);stroke(c,-w/2-b+3,-h/2-b+3,w+2*b-6,h+2*b-6,'#a084525e',1);rect(-w/2,-h/2,w,h,fn)})}


const enter=1-E(left/1.24),exit=1-E(right/1.07),travel=enter-exit,moving=enter+exit,number=(j+slots.length)%slots.length
function silk(x,y,w,h,a,b){let g=c.createLinearGradient(x,y,x+w,y);g.addColorStop(0,a);g.addColorStop(1,b);box(c,x,y,w,h,g)}
function poly(points,col){c.fillStyle=col;c.beginPath();for(let p of points)c.lineTo(...p);c.closePath();c.fill()}
function gild(x,y,w,h){stroke(c,x+5,y+5,w-10,h-10,'#a886597a');stroke(c,x+9,y+9,w-18,h-18,'#a8865942')}
function seal(x,y,r){layer(c,x,y,-.27,()=>{c.shadowColor='#31130575';c.shadowBlur=6;c.shadowOffsetY=4;let g=c.createLinearGradient(-r,-r,r,r);g.addColorStop(0,'#d49b75');g.addColorStop(.5,'#903f2f');g.addColorStop(1,'#59241e');oval(c,0,0,r,r,g);c.shadowColor='transparent';ring(0,0,r*.79,'#f9ce9877');txt(c,'&',0,r*.31,r*.91,'#f6d5a7')})}
function postal(x,y,r,shade='#72969a'){layer(c,x,y,-.18,()=>{ring(0,0,r,shade);ring(0,0,r-5,shade);txt(c,'LOVE',0,5,16,shade);for(let k=-1;k<=1;k++){c.beginPath();c.moveTo(r*.73,11*k);c.bezierCurveTo(r,11*k-11,1.7*r,11*k+14,2.2*r,11*k);c.strokeStyle=shade;c.stroke()}})}
function linen(x,y,w,h,col){box(c,x,y,w,h,col);fade(.42,()=>box(c,x,y,w,h,c.createPattern(grain,'repeat')))}
function cardFace(w,h,d=0,col='#fff9eb'){board(0,0,w,h,col,14+45*d);gild(-w/2,-h/2,w,h)}
function back(w,h,style=0){
linen(-w/2,-h/2,w,h,['#efe4ca','#f4edde','#e0eaec','#e4ded0'][style])
gild(-w/2,-h/2,w,h);line(-w*.24,14,w*.24,14,'#bda67b');txt(c,'Amour',0,0,Math.min(48,w*.14),'#997b53','italic 40px Georgia');seal(0,59,21)}
function flip(x,y,w,h,rot,amount,vertical=false){
layer(c,x,y,rot,()=>{let f=cos(pi*amount),m=Math.max(.002,Math.abs(f));c.transform(vertical?1:m,vertical?.052*sin(pi*amount):0,vertical?0:.058*sin(pi*amount),vertical?m:1,0,0)
cardFace(w+24,h+24,Math.abs(sin(amount*pi)))
if(f>0)pic(0,0,0,w,h,0,0,z);else back(w,h)
fade(Math.abs(sin(pi*amount))*.27,()=>silk(-w/2,-h/2,w,h,'#492c19aa','#fffae7'))})}
function ribbon(x,width,col){let g=c.createLinearGradient(x-width,0,x+width,0);g.addColorStop(0,'#ffffff00');g.addColorStop(.5,col);g.addColorStop(1,'#ffffff00');box(c,x-width,0,width*2,720,g)}
function stack(type){
let letter=type===12,wood=type===5,rose=type===7
let W=letter?926:wood?744:805,H=letter?481:wood?500:498
let drop=1-E(left/1.19),close=1-E(right/1.07)
for(let l=-4;l<=0;l++){
let index=(j+l+slots.length)%slots.length,d=index%2?1:-1,f=l?0:drop,r=l?1:close
let rot=.006*sin(.39*T)+d*(letter?.048:wood?.097:.07)+.074*sin(index*pi/2)+f*(letter?-.29:d*.32)
let X=640+4*sin(.4*T)+(letter?27:49)*d+18*cos(index*pi/2)+(letter?-1420:wood?d*350:640)*f
let Y=3*cos(.42*T)+(rose?330:357)+24*sin(index*pi/2)+(letter?354:wood?1020:968)*f
fade(l===-4?drop:1,()=>layer(c,X,Y,rot,()=>{
if(!letter){let k=Math.max(.002,Math.abs(cos(pi*r)));c.transform(rose?1:k,rose?0:sin(pi*r)*.08,rose?.096*sin(pi*r):0,rose?k:1,0,-sin(pi*r)*42)}cardFace(W,H,f+sin(pi*r)*.62,'#fffaf0')
if(letter){
let w=607,h=435,x=-137
line(187,-207,187,207,'#c8b893');postal(295,-136,43)
title(319,24,58,'#416774',229);for(let n=0;n<4;n++)line(215,79+n*33,426,79+n*33,'#c1b193')
if(!l&&r<1)pic(0,x,0,w,h)
if(r>0)layer(c,x,0,0,()=>{
let a=w/2,b=h/2,side=E(r/.58),bot=E((r-.15)/.52),top=E((r-.37)/.48),stamp=E((r-.82)/.18)
c.save();c.shadowColor='#46371e52';c.shadowBlur=9;c.shadowOffsetY=3
for(let d of [-1,1])poly([[d*(a+1),-b-1],[d*(a+1),b+1],[d*(a-(a+40)*side),0]],d<0?'#d6e3e1':'#c5d6d6')
poly([[-a-1,b+1],[a+1,b+1],[0,b-(b+41)*bot]],'#f1ebdf')
poly([[-a-1,-b-1],[a+1,-b-1],[0,-b+(b+58)*top]],'#fcf6eb')
c.restore();if(stamp>0)fade(stamp,()=>seal(0,43,31*(1+.32*(1-stamp))))
})
}else{
let w=W-33,h=H-40
if(r<.5)pic(0,0,-4,w,h,0,0,1)
else layer(c,0,-4,0,()=>back(w,h,rose?1:3))
fade(.24*sin(pi*r),()=>silk(-W/2,-H/2,W,H,'#ffefb7','#44241e'))
}
},1+f*.15))}
}
function salientFold(x,y,h){silk(x-17,y,17,h,'#fefaf100','#fffef4');silk(x,y,18,h,'#281f1844','#281f1800')}
function smoothStep5(x){x=cl(x);return x*x*x*(10+x*(6*x-15))}
const Q=smoothStep5,near=Math.min(left,right),going=right<left,uTurn=going?-1:1
function feather(x,y,r,clr){glow(c,x,y,r,clr)}
function paintLayer(key,paint){
let a=art(key+work.width,work.width,work.height,()=>{}),g=a.getContext('2d'),old=c
g.save();g.clearRect(0,0,a.width,a.height);g.scale(a.width/1280,a.height/720);c=g;paint();c=old;g.restore();c.drawImage(a,0,0,1280,720)}
function gildedPrint(w,h){board(0,0,w+28,h+28,milk,30);stroke(c,-w/2-7,-h/2-7,w+14,h+14,'#bc9b68');pic(0,0,0,w,h,0,0,z)}
function drop(y){return y<.78?(y/.78)**2:1+.036*Math.sin((y-.78)*pi/.22)*Math.exp(-6*(y-.78))}


function seed24(n){let x=sin(n*317.17+4.13)*14941;return x-Math.floor(x)}

switch(i){
case 0:{


scene(0,11*pan,7*rise,1.062+.021*drift,pan*.013)
let a=Q(.5+(going?-right:left)/2.24),phase=a*pi,dx=cos(phase),lift=sin(phase)
layer(c,640+14*pan,358,.017*rise-.013*lift,()=>{
board(0,0,859,580,'#967654',32)
for(let k=3;k>=0;k--)board(0,3*k,843+k*2,560,'#f8efd8',4)
function page(){linen(0,-280,420,560,'#fff7e6');gild(0,-280,420,560)}
function inscription(){title(-211,-10,71,ink,329);line(-314,22,-108,22,'#b19a74');seal(-211,87,29)}
layer(c,0,0,0,()=>{c.scale(-1,1);page()});fade(E(dx*5+.85),inscription)
page()
if(!going)fade(E(a*2-1),()=>pic(0,210,0,378,512,0,0,z))
if(lift>.001){silk(-196*lift,-280,196*lift,560,'#25180900','#281b0d4d');silk(0,-280,180*lift,560,'#40271049','#422b1700')}
if(Math.abs(dx)>.0001){
c.save();c.transform(dx,-.071*lift,0,1,0,0);c.shadowColor='#36241166';c.shadowBlur=24*lift;c.shadowOffsetX=-14*lift;page();c.shadowColor='transparent'
if(dx>0){fade(E(dx*2.5),()=>pic(0,210,0,378,512,0,0,z))}
else {c.scale(-1,1);fade(E(-dx*1.6),inscription);c.scale(-1,1)}
fade(lift,()=>silk(0,-280,420,560,'#6b461c55','#fff8de3b'));c.restore()}
silk(-29,-280,29,560,'#25190d00','#43271138');silk(0,-280,40,560,'#48260d38','#45270d00')
},1-.022*lift)
light(.12);gardenLight()



break}
case 1:{



scene(7,18*pan,10*rise,1.078);box(c,0,0,1280,720,'#2e1f1963')
for(let a=-2;a<=2;a++)for(let d of [-1,1]){let x=640+385*a+34*pan,y=358+d*277+13*rise;fade(.63,()=>layer(c,x,y,.142*sin(a*3+d+tau),()=>{board(0,0,343,228,milk);rect(-161,-104,322,208,()=>layer(c,0,0,0,()=>inset((a+2+(d+1)*2)%8),.29))}))}
box(c,0,0,1280,720,'#33222542');let [w,h]=size(410,575,898,535)
layer(c,640+31*pan+1370*travel,344+82*moving,.037*rise+.19*travel,()=>print(0,0,0,w,h,0,14,z),1-.18*moving);signature(640,693,52,milk)




break}
case 4:{


scene(2,9*pan,7*rise,1.06+.018*drift,.011*rise)
let gather=0
layer(c,640+1520*gather,359+95*gather,.017*pan+.23*gather,()=>{
for(let k=0;k<=j;k++){
let f=k===j?1-Q(left/1.21):0,d=k%2?1:-1,th=[-.093,.136,-.17,.052,-.028,.123,-.076,.028][k],sx=[-69,80,-9,66,-38,78,-46,21][k],sy=[-30,14,-8,-27,34,9,-19,6][k]
layer(c,sx+d*391*f,sy+953*f,th+.24*f*d,()=>{
board(0,0,735,488,milk,13+55*f);pic(k-j,0,-4,705,451);stroke(c,-352.5,-229.5,705,451,'#63421c41')},1+.19*f)
}},1+.01*drift)
light(.13);signature(118,662,48,milk,181)



break}
case 5:{



scene(1,27*pan,10*rise,1.075+.026*drift)
flip(640+17*pan,342+13*moving,457,586,.034*drift+.061*travel,moving*.5)
motes(28,333,'#fff7dc');signature(640,700,52,milk);flare(152,56,341,'#efd3ff45')




break}
case 6:{



scene(5,20*pan,9*rise,1.07+.021*drift);stack(7);gardenLight();signature(639,697,49,'#703b2a');motes(16,161)




break}
case 7:{



scene(4,8*pan,7*rise,1.05+.015*drift,.012*pan)
let [w,h]=size(428,536,697,457)
layer(c,640+15*pan+238*travel,334+9*rise-930*moving,.06*sign+.025*pan+.36*travel,()=>{print(0,0,0,w,h,0,17,z)
for(let a of [-1,1])for(let b of [-1,1])poly([[a*w/2,b*h/2],[a*(w/2-24),b*h/2],[a*w/2,b*(h/2-24)]],'#c7a975')},1+.09*moving)
light(.13);signature(640,688,64,'#454d27')




break}
case 8:{


detail(11,.0,.0,1,.21,5);box(c,0,0,1280,720,'#f8e5c8b5')
let tr=E(.5+(going?-right:left)/3.62),move=going?-tr:1-tr,period=513
for(let d=-3;d<=3;d++){
let pos=d+move,x=640+period*pos+9*drift;if(x< -288||x>1568)continue
let w=433,h=601,alpha=d===0?E(near/1.37):0
arch(x,365,w,h);clip(()=>{layer(c,x-44*Math.tanh(pos),365,0,()=>inset(9),.96);box(c,x-230,38,460,652,'#fdf3dc54')
fade(alpha,()=>pic(0,x,365,w,h,0,0,z))
silk(x-w/2,40,38,640,'#46280f4a','#36271800')})
for(let a of [0,8,19]){arch(x,365,w+17+a,h+17+a);c.strokeStyle=a===8?'#fff8df':'#997546';c.lineWidth=a===8?5:1.5;c.stroke()}}
gardenLight();fade(E(near/1.4),()=>signature(172,458,59,ink,274))



break}
case 9:{


detail(27,.01,0,.98,.21,2);box(c,0,0,1280,720,'#240f08aa')
let f=Q(near/1.16)
for(let a of [0,7,16])stroke(c,41+a,32+a,1198-a*2,656-a*2,a===7?'#f4db9b':'#d1a675b2',a===7?2:1)
for(let d of [-1,1])for(let u of [-1,1])layer(c,640+d*580,360+u*308,0,()=>{c.scale(-d,-u);for(let v of [0,7,14]){c.strokeStyle='#e7c88c';c.beginPath();c.arc(0,0,45+v,0,pi/2);c.stroke()}})
layer(c,640+4*sin(.45*T),327+4*cos(.38*T),.005*sin(.41*T),()=>{board(0,0,864,510,'#211512');stroke(c,-432,-255,864,510,gold,2)
rect(-426,-249,852,498,()=>{for(let r=80;r<560;r+=43)ring(0,0,r,'#eab97519')
function diamond(r){c.beginPath();c.moveTo(-r,0);c.lineTo(0,-r*.61);c.lineTo(r,0);c.lineTo(0,r*.61);c.closePath()}
diamond(856*f);clip(()=>pic(0,0,0,852,498,0,0,1+.052*(1-f)+.019*(pan+1)));for(let k of [0,7,20]){diamond(856*f+k);c.strokeStyle=gold;c.stroke()}})},.957+.043*f)
motes(35,170);title(640,657,60,gold);flare(640+404*pan,69,88,'#ffe4a370')



break}
case 11:{



scene(6,0,0,1.017);stack(12)




break}
case 12:{

scene(8,13*pan,10*rise,1.09,.018*drift)
glow(c,640,360,598,'#ab9bd132')
for(let a=0;a<3;a++)ring(640,360,310+a*13+4*pan,'#f0d5a535')
for(let d of [-1,1]){let t=tau*2+d*pi/2;glow(c,640+336*cos(t),360+336*sin(t),35,'#fff0b77b')}
let f=E(near/1.78),sg=going?-1:1
let ridge=x=>360+sg*(f-.5)*1180+.28*(640-x)+22*sin(x*.012+tau*2)+12*sin(x*.026-tau*3)
if(f>.001)paintLayer('starmist',()=>{
pic(0,640,360,454,651,0,0,1.055+.012*rise)
if(f<.999){
let mask=art('aurora',160,224,g=>{g.frame=g.createImageData(160,224)}),g=mask.getContext('2d'),D=g.frame.data
for(let x=0;x<160;x++){let h=ridge(400+3*x);for(let y=0;y<224;y++){let offset=(y*160+x)*4;D[offset+3]=255*E(.5+sg*(h-24-y*3)/289)}}
g.putImageData(g.frame,0,0);c.globalCompositeOperation='destination-in';c.drawImage(mask,400,24,480,672)}})
fade(.75*f,()=>stroke(c,409,31,462,658,'#efdcac8a'))
let phase=sin(pi*f)
fade(phase,()=>{for(let a=0;a<93;a++){let X=404+rnd(a)*470+15*sin(tau*5+a),Y=ridge(X)+(rnd(a+300)-.5)*235
let luminosity=.44+.44*sin(tau*12+a)
fade(luminosity,()=>{glow(c,X,Y,5+10*rnd(a+224),'#ffe9c76d');oval(c,X,Y,1.2,1.2,'#fff3d9')})}
glow(c,612,ridge(612),273,'#c6d2fa39')})
motes(43,383);signature(185,390,57,milk,300)


break}
case 13:{
grad(c,'#49392d','#221e1a')
let f=E(.5+(going?-right:left)/1.55),x=-1092*f
layer(c,640,350,-.039+.012*drift,()=>{
box(c,-1060,-292,2120,584,'#121111')
for(let a=-24;a<=52;a++)for(let d of [-1,1])box(c,a*39+x,265*d-9,24,18,'#d6c6a7')
rect(-542,-249,1084,498,()=>{for(let l of [0,1])pic((going?0:-1)+l,x+l*1092,0,1084,498,0,0,z)})
stroke(c,-542,-249,1084,498,'#d2be9255')
})
txt(c,'35 mm      /      '+cap,640,696,21,'#e7cfac');flare(65+55*rise,266,382,'#ff642652');flare(1220,470+84*pan,311,'#da372135')

break}
case 14:{


scene(9,9*pan,7*rise,1.046+.018*drift)
let q=E(near/1.16),slow=1-q
fade(q,()=>layer(c,640+11*pan,350+slow*41*uTurn,.012*rise+.028*slow*uTurn,()=>gildedPrint(421,585),1-.09*slow))
flare(466+80*pan,0,430,'#ffefc362')
fade(.44*slow,()=>ribbon(640+uTurn*q*910,504,'#fff1cfbc'))
motes(17,254,'#fff4d0');signature(1074,437,60,'#563927',304)



break}
case 15:{

scene(10,14*pan,8*rise,1.06+.012*drift)
let sweep=0
layer(c,848+865*sweep+8*pan,338+176*sweep,.012*rise+.22*sweep,()=>{
for(let k=0;k<=j;k++){
let a=k===j?1-Q(left/1.25):0
let turn=[-.092,.084,-.035,.125,-.12,.055,-.071,.025][k]
let dx=[-42,36,-15,46,-38,15,-25,12][k],dy=[9,-4,5,-7,-12,8,4,-2][k]
layer(c,dx+531*a,dy+809*a-70*sin(a*pi),turn-.32*a,()=>{
board(0,0,449,580,milk,17+a*52);pic(k-j,0,-6,423,542,0,0,1.008)
stroke(c,-214,-280,429,549,'#aa825c63');line(-64,278,64,278,'#94734f55')},1+.16*a)
}},1+.012*drift)
signature(850,700,58,milk,451);flare(28,40,446,'#ffefc849')


break}
case 17:{

scene(7,19*pan,6*rise,1.065)
for(let l of [-1,1])layer(c,640+l*584,-5,l*.067+.022*pan,()=>{line(0,0,0,211,'#69452b',2);layer(c,0,351,0,()=>{cardFace(241,339);back(219,318,1)})})
let time=left-.88,fall=cl((1.07-right)/.92),dt=Math.max(0,time)
let v=2*746/.88,omega=16.3,gamma=6.1
let tension=v/omega*Math.exp(-gamma*dt)*sin(omega*dt)
let approach=time<0?-746*(1-(left/.88)**2):tension
let recoil=E((1.07-right)/.48)
let angle=.024*sin(tau*5)+.025*Math.exp(-3.4*dt)*sin(10*dt)
layer(c,640+17*pan,-5,angle,()=>{
let y=369+approach+820*fall*fall
layer(c,fall*fall*56,y,.145*fall*fall,()=>print(0,0,0,402,506,0,13,z))
for(let d of [-1,1]){
let end=109+approach-178*recoil
if(end< -31)continue
let x=d*136
line(x,-44,x,end,'#654932',3.5);line(x-1,-44,x-1,end,'#ffdf9d',1.25)
layer(c,x,end,-d*(.18*sin(recoil*pi)+.031*tension/55),()=>{
box(c,-8,-19,16,40,'#86613e');box(c,-6,-19,11,39,'#ddb77a');box(c,-6,-18,3,36,'#f5d696');box(c,-8,1,16,3,'#9b784d');ring(0,1,3,'#6a4629')})}
})
flare(123,237,286,'#ffe6a166');motes(18,223);signature(640,696,58,milk)


break}
case 18:{


scene(3,10*pan,6*rise,1.048+.012*drift)
let f=E(near/1.18)
layer(c,640+9*pan,325,.015*drift,()=>{
board(0,0,802,496,milk,31);stroke(c,-395,-242,790,484,'#6387af',1.5);stroke(c,-391,-238,782,476,'#87a7c7')
rect(-380,-228,760,456,()=>{
layer(c,0,0,0,()=>inset(3),.67)
let radius=f*556
c.beginPath()
for(let k=0;k<=240;k++){let a=pi*k/120,r=radius*(1+.118*cos(8*a+.31*pan)+.035*cos(16*a+.62*pan));c.lineTo(r*cos(a),r*sin(a))}
c.closePath();clip(()=>pic(0,0,0,760,456,0,0,z));fade(sin(pi*f),()=>{c.lineWidth=3;c.strokeStyle='#ffecc0';c.stroke()})
})})
signature(640,656,67,'#264b75')



break}
case 19:{

const custom=(set.back!=null||set.custom!=null),X=355,Y=352
if(custom){scene(11,0,0,1.06);box(c,0,0,1280,720,'#0a201955')}
else c.drawImage(deck,0,0,1280,720)
let turnTime=[0,45,60,90].includes(set.spin)?set.spin:60
let ramp=1.27,play=Math.min(left,seconds-left)
let travelTime=play<ramp?play*play/(2*ramp):play-ramp*.5
let spin=turnTime?uTurn*(travelTime-(seconds-ramp)*.5)*2*pi/turnTime:0
let park=Q((1.79-near)/.64),lift=Q((1.12-near)/.66)
let sc=1+lift*.028
if(!custom){
c.save()
c.scale(1280/1672,720/941)
function rest(x,y,w,h,r,col){c.beginPath();c.roundRect(x,y,w,h,r);c.fillStyle=col;c.fill()}
let rim=c.createLinearGradient(860,0,1006,0)
for(let [x,v] of [[0,'#462b12'],[.16,'#ac7131'],[.34,'#fbe0a4'],[.61,'#8a5221'],[.92,'#f4d598'],[1,'#683e22']])rim.addColorStop(x,v)
c.shadowColor='#160901bb';c.shadowBlur=12;c.shadowOffsetX=-7;c.shadowOffsetY=7
rest(865,37,138,768,63,rim);c.shadowColor='transparent'
rest(869,41,130,760,61,'#241710')
rest(875,47,118,748,56,'#54351d')
rest(877,49,114,744,55,'#231610')
rest(879,636,112,138,22,'#231610')
for(let [r,col] of [[72,'#351b0d'],[68,rim],[59,'#5b3617'],[52,rim]])oval(c,927,173,r,r,col)
for(let y of [378,522]){rest(895,y,93,13,6,rim);rest(907,y-3,67,13,5,'#241811')}
c.restore()
}
layer(c,X,Y,0,()=>{
oval(c,0,0,321,321,'#14100d');ring(0,0,319,'#846949')
layer(c,0,0,spin,()=>{
c.save();c.shadowBlur=10+lift*32;c.shadowColor='#080403bc';c.shadowOffsetY=lift*12;oval(c,0,0,315,315,'#0c0a0a');c.restore()
c.beginPath();c.arc(0,0,314,0,pi*2);clip(()=>c.drawImage(deck,-X,-Y,1280,720))
oval(c,0,0,231,231,'#100e0d');ring(0,0,230,'#e1bc7e');ring(0,0,224,'#bc914b')
c.beginPath();c.arc(0,0,219,0,pi*2);clip(()=>pic(0,0,0,442,442,0,0,1.01))
},sc)
})
if(!custom)layer(c,710,132,.384*(1-park),()=>{
c.scale(1280/1672,720/941);c.translate(-927,-173)
c.beginPath();c.moveTo(899,64);c.quadraticCurveTo(928,41,955,64);c.lineTo(955,101);c.lineTo(942,102);c.lineTo(942,125);c.lineTo(960,140);c.lineTo(960,204);c.lineTo(941,214);c.lineTo(941,247);c.lineTo(958,249);c.lineTo(958,273);c.lineTo(939,276);c.lineTo(939,620);c.lineTo(950,661);c.lineTo(943,692);c.lineTo(990,713);c.lineTo(988,722);c.lineTo(940,704);c.lineTo(925,772);c.lineTo(888,763);c.lineTo(901,655);c.lineTo(914,617);c.lineTo(914,277);c.lineTo(897,276);c.lineTo(897,246);c.lineTo(912,245);c.lineTo(910,201);c.lineTo(887,198);c.lineTo(887,142);c.lineTo(915,117);c.closePath()
clip(()=>c.drawImage(deck,0,0,1672,941))
})
let slip=Q((1.26-near)/1.15)
if(slip>.001)layer(c,X-(going?1:0)*778*(1-slip),Y+(going?0:1)*802*(1-slip),-.085*(1-slip),()=>{
board(0,0,684,684,'#102c24',31);fade(.67,()=>box(c,-342,-342,684,684,c.createPattern(grain,'repeat')))
for(let v of [11,17])stroke(c,v-342,v-342,684-2*v,684-2*v,'#b69a63',1)
for(let d of [228,235,247])ring(0,0,d,'#c6a56a99')
for(let n=0;n<36;n++){let a=n*pi/18;oval(c,241*cos(a),241*sin(a),n%3?1.3:2.6,1.5,gold)}
oval(c,0,-98,37,37,gold);oval(c,12,-107,34,34,'#102c24')
txt(c,'Nocturne',0,38,76,gold,'italic 69px Georgia',410);line(-94,82,94,82,'#b69a63')
txt(c,'L O V E     O N     V I N Y L',0,136,16,gold,'16px Georgia')
})
let tx=1021
signature(tx,366,85,milk,409)
line(tx-127,402,tx-12,402,'#e4c99699');line(tx+12,402,tx+127,402,'#e4c99699')
layer(c,tx,402,pi/4,()=>box(c,-4,-4,8,8,gold))
fade(E(near/.82),()=>txt(c,'T R A C K    '+String(j+1).padStart(2,'0')+'     /     '+(set.eight?'08':'04'),tx,454,19,gold,'19px Georgia'))

break}
case 20:{
scene(12);box(c,0,0,1280,720,'#10264541')
let factor=Math.max(1,work.width/1280),plate=art('crystal'+factor,1280*factor,720*factor,()=>{}),dest=c;c=plate.getContext('2d');c.setTransform(factor,0,0,factor,0,0);scene(12);box(c,0,0,1280,720,'#10264541')
let [w,h]=size(430,596,880,526)
layer(c,640+7*pan,342+5*drift,0,()=>{
board(0,0,w+24,h+24,'#ebf7ff79',38)
stroke(c,-w/2-8,-h/2-8,w+16,h+16,'#fcffffcf',2)
pic(0,0,0,w,h,0,0,z)})
c=dest
let r=cl(near/1.35)
if(r===1)c.drawImage(plate,0,0,1280,720)
else{
let direction=going?1:-1
for(let k=0;k<576;k++){
let X=k%32,Y=k>>5,x=X*40+20,y=Y*40+20,n=seed24(k),m=seed24(k+731)
let front=going?Y/18:1-Y/18
let q=cl(((1-r)-.42*(1-front)-.16*n)/.42),g=q*q
if(q===1)continue
if(q===0){c.drawImage(plate,(x-20)*factor,(y-20)*factor,40*factor,40*factor,x-20,y-20,40,40);continue}
let a=x+((m-.5)*218+direction*100)*g,b=y+direction*(155+110*n)*g
fade(1-E((q-.39)/.61),()=>layer(c,a,b,(n-.5)*g*4,()=>{
c.scale(Math.abs(cos(g*m*3.4)),1)
c.drawImage(plate,(x-20)*factor,(y-20)*factor,40*factor,40*factor,-20,-20,40,40)
fade(sin(pi*q)*.74,()=>stroke(c,-20,-20,40,40,'#e5faff',1.5))
},1-.82*q))
fade(sin(pi*q),()=>{for(let l=1;l<=5;l++){let d=seed24(k*l+916),s=1+3*d;box(c,a+q*(d-.5)*160,b+q*(seed24(l+2*k)-.5)*125,s,s,'#def7ff')}})
}}
motes(42,190,'#e9fbff');signature(640,686,53,milk)

break}
case 21:{
scene(13,17*pan,8*rise,1.07)
let open=Q(near/1.15),[w,h]=size(404,537,724,471)
layer(c,640+12*pan,343+5*rise,.009*drift,()=>{
function oval(rx,ry,col,l){c.beginPath();c.ellipse(0,0,rx,ry,0,0,pi*2);c.lineWidth=l;c.strokeStyle=col;c.stroke()}
let a=w*.59,b=h*.55
c.save();c.shadowColor='#50380066';c.shadowBlur=30;c.shadowOffsetY=12;oval(a,b,'#fffbee',18);c.fillStyle='#fffbee';c.fill();c.restore()
oval(a+5,b+5,'#bf9d58',1.5);oval(a-3,b-3,'#dfc689',3)
clip(()=>{
pic(0,0,0,2*a,2*b,0,0,z)
for(let l=0;l<12;l++)layer(c,0,0,l*pi/6+.48*open,()=>{
let R=Math.max(a,b)*1.3
c.translate(R*open,0);c.beginPath();c.moveTo(-3,-3);c.quadraticCurveTo(R*.6,-R*.32,R*1.5,-R*.1);c.lineTo(R*1.5,R);c.quadraticCurveTo(R*.4,R*.17,-3,-3)
let g=c.createLinearGradient(0,-35,0,74);g.addColorStop(0,'#adbb7b');g.addColorStop(.42,'#f6efc4');g.addColorStop(1,'#fffbee');c.fillStyle=g;c.fill();c.strokeStyle='#d1af66';c.lineWidth=1;c.stroke()
})})
})
gardenLight();motes(23,170);signature(640,684,57,'#4c602d')

break}
case 22:{
scene(14,11*pan,6*rise,1.05)
let slip=1-Q(right/1.03),feed=Q(left/1.21),[w,h]=size(354,454,714,454)
layer(c,640+5*sin(T*.34),362+4*cos(T*.43),-.048+.012*drift,()=>{
let edge=-h/2-58
fade(1-E((near-.65)/.8),()=>{board(0,edge,818,28,'#38231a',17);box(c,-403,edge-6,806,12,'#0d0908')})
rect(-1100,edge-140*slip,2500,1300,()=>layer(c,1180*slip,(feed-1)*(h+148)+98*slip,.28*slip,()=>{
board(0,0,w+46,h+94,'#fff8e9',31);pic(0,0,-23,w,h,0,0,z)
fade((1-E((left-.36)/1.08))*.82,()=>box(c,-w/2,-23-h/2,w,h,'#ecd7b9'))
signature(0,h/2+12,46,'#523723',w-40)
}))
})
flare(238+65*rise,23,450,'#e590443b');motes(23,180,'#ffcb89')

break}
case 23:{
scene(15);box(c,0,0,1280,720,'#08142544')
let [w,h]=size(430,570,836,490),f=Q(near/1.16)
layer(c,640+4*sin(T*.41),342+5*rise,.005*sin(T*.41),()=>{
for(let a of [8,15])stroke(c,-w/2-a,-h/2-a,w+2*a,h+2*a,'#f9d18abf',a===8?2:1)
let edge=x=>(going?1:-1)*((f-.5)*(h+176)+37*sin(.008*x+tau*3)+15*cos(.022*x-tau*2))
rect(-w/2,-h/2,w,h,()=>{
c.beginPath();c.moveTo(-w/2,going?-h:h)
for(let x=-w/2;x<=w/2+4;x+=4)c.lineTo(x,edge(x))
c.lineTo(w/2,going?-h:h);c.closePath();clip(()=>pic(0,0,0,w,h,0,0,z))
})
fade(sin(pi*f),()=>{for(let n=1;n<=185;n++){let x=(seed24(n)-.5)*w,y=edge(x)+(seed24(n+50)-.5)*96,r=seed24(2*n);glow(c,x,y,6+r*20,'#ffb33281');box(c,x,y,1+r*2,1+r*2,'#fff3b7')}})
})
signature(640,680,59,milk);motes(48,213,'#ffda93')
for(let n=0;n<34;n++){let x=seed24(n)*1280,y=720*((seed24(n+27)+T/60)%1);if(Math.abs(x-640)>w/2+16)glow(c,x,y,14+24*seed24(n+45),'#ffbd503c')}
break}
}}
let work=canvas(1280,720),o=work.getContext('2d')
const decor=["assets/garden.png","assets/coast.png","assets/night.png"].map(src=>{let im=new Image();im.src=src;return im});
let deck=new Image;deck.src="assets/record.png";
decor.push(Object.assign(new Image(),{src:"assets/lake.png"}));
// The public demo uses individual landscape panels from the background sheets.
async function refresh(){
 cache.clear()
 await Promise.all([...decor,deck].map(im=>im.decode()))
 if(original.length){
   images=await Promise.all(original.map(async src=>{
     const im=new Image();im.src=src;await im.decode();return im
   }))
 }else{
   images=[[1,3],[3,0],[2,2],[0,1],[3,1],[2,0],[1,1],[3,3],[2,1]].map(([sheet,q])=>{
     const im=decor[sheet],w=im.width>>1,h=im.height>>1
     const panel=document.createElement('canvas');panel.width=w;panel.height=h
     panel.getContext('2d').drawImage(im,(q%2)*w,Math.floor(q/2)*h,w,h,0,0,w,h)
     return panel
   })
 }
 const pool=images.slice()
 images=Array.from({length:80},(_,i)=>pool[i%pool.length])
}
const groups={"1":[0,2,6,9],"2":[48,49,53,55],"5":[3,12,32,33],"6":[1,20,7,14],"7":[19,21,27,28],"8":[52,56,57,61],"9":[10,11,13,16],"10":[29,30,42,36],"12":[64,65,66,67],"13":[44,45,46,47],"14":[51,54,60,62],"15":[34,24,38,39],"16":[70,76,78,79],"18":[8,15,25,63],"19":[69,71,73,75],"20":[4,50,35,72],"21":[68,26,74,77],"22":[5,37,41,43],"23":[31,58,59,40],"24":[17,18,22,23]}
const lightness=[0,8,5,0,0,6,8,7,9,8,3,0,8,1,4,9,8,0,6,8,3,2,8,4,2]
const families=[[1,12,23],[5,7,16],[2,8,18],[9,10,19,22],[13,21,24],[6,15],[14,20]]
const timing={1:[1.12,1.12],2:[1.24,1.07],5:[1.21,0],6:[1.24,1.07],7:[1.19,1.07],8:[1.24,1.07],9:[1.81,1.81],10:[1.16,1.16],12:[1.19,1.07],13:[1.78,1.78],14:[.775,.775],15:[1.16,1.16],16:[1.25,0],18:[1.84,1.07],19:[1.18,1.18],20:[1.79,1.79],21:[1.35,1.35],22:[1.15,1.15],23:[1.5,1.5],24:[1.16,1.16]}
const period=i=>20+timing[i+1][0]+timing[i+1][1],lengthOf=id=>3*period(id-1)+20
const shuffle=a=>{a=a.slice();for(let n=a.length-1;n>0;n--){let k=Math.floor(Math.random()*(n+1));[a[n],a[k]]=[a[k],a[n]]}return a}
function playlist(prev){
 let available=Object.keys(groups).map(Number),order=[]
 while(available.length){
 let candidates=shuffle(available).filter(id=>id!==prev)
 let score=id=>Math.abs(lightness[id]-lightness[prev])+5*families.some(f=>f.includes(id)&&f.includes(prev))
 let id=prev?candidates.map(n=>[n,score(n)+Math.random()*4]).sort((a,b)=>a[1]-b[1])[0][0]:candidates[0]
 available.splice(available.indexOf(id),1);order.push(id);prev=id
 }
 return order
}
function assign(id){
 let slots=shuffle(groups[id]).map(n=>({...initial(n),y:[56,61,63,74,76,77,78,79].includes(n)?.1:[51,54,60,62].includes(n)?-1:-.78}))
 data.sets[id-1].slots=slots
}
const W=1920,H=1080
cv.width=W;cv.height=H;work.width=W;work.height=H
const buffer=()=>canvas(W,H),A=buffer(),B=buffer()
function view(out,id,sec){
 let i=id-1,L=period(i),elapsed=timing[id][0]+sec,j=Math.min(3,Math.floor(elapsed/L)),phase=elapsed/L-j
 o.save();o.setTransform(1.5,0,0,1.5,0,0);shot(o,i,j,phase,sec+id*3.3);o.restore()
 let g=out.getContext('2d'),x=sin(sec*.28+id)*3.7,y=cos(sec*.33+id)*2.4,s=1.014+.005*sin(sec*.24+id)
 if(id===12||id===20){g.drawImage(work,0,0);return}
 g.drawImage(work,(1-s)*W/2+x,(1-s)*H/2+y,W*s,H*s)
}
function bridgeTime(a,b){return 3.25+.17*Math.abs(lightness[a]-lightness[b])}
const soft=canvas(608,398),haze=canvas(608,398)
function lens(frame,q,zoom,pan){
 let z=1+zoom,dx=(1-z)*W/2+pan,dy=(1-z)*H/2
 if(q<.001){ctx.drawImage(frame,dx,dy,W*z,H*z);return}
 let g=soft.getContext('2d'),h=haze.getContext('2d')
 g.drawImage(frame,64,64,480,270)
 for(let u of [0,1]){
 g.drawImage(frame,u*(W-1),0,1,H,544*u,64,64,270)
 g.drawImage(soft,0,64+269*u,608,1,0,334*u,608,64)
 }
 h.clearRect(0,0,608,398);h.filter='blur('+(1+q*16)+'px)';h.drawImage(soft,0,0);h.filter='none'
 let blend=ease(q/.27)
 if(blend<1)ctx.drawImage(frame,dx,dy,W*z,H*z)
 ctx.save();ctx.globalAlpha*=blend;ctx.drawImage(haze,64,64,480,270,dx,dy,W*z,H*z);ctx.restore()
}
function passage(a,b,p){
 let w=ease((p-.25)/.50),q=sin(pi*p)**2,dir=(a+b)%2?1:-1,night=(lightness[a]+lightness[b])<8
 if(w<1)lens(A,q,.093*q,-dir*q*50)
 if(w>0){ctx.save();ctx.globalAlpha=w;lens(B,q,.084*q,dir*q*48);ctx.restore()}
 ctx.save();ctx.globalAlpha=q
 let x=W*(dir===1?p:1-p)
 glow(ctx,x*1.6-.3*W,180,1170,night?'#bacaff44':'#fff0c768')
 glow(ctx,W-x,1020,950,night?'#bc825436':'#ffce9632')
 for(let k=1;k<=14;k++){
 let r=35+100*rnd(k*3),X=(rnd(k*19+a)*1.25-.125)*W+dir*(p-.5)*390,Y=rnd(k*14+b)*H-155*p
 ctx.globalAlpha=q*(.08+.18*rnd(k*24))
 glow(ctx,X,Y,r*1.8,'#ffe1ad');oval(ctx,X,Y,r,r,'#fff7d944')
 }
 ctx.restore()
}
let queue=[],currentID,nextID,start,prepared=false
const recent=[]
function advance(){
 currentID=nextID;recent.push(currentID);if(recent.length>3)recent.shift()
 if(!queue.length){for(let tries=0;tries<25;tries++){queue=playlist(currentID);if(!queue.slice(0,3).some(id=>recent.includes(id)))break}}
 nextID=queue.shift();assign(nextID);prepared=false
}
function play(now){
 if(!start)start=now
 let t=(now-start)/1000,L=lengthOf(currentID),fadeTime=bridgeTime(currentID,nextID)
 if(t>=L+fadeTime){start=now;t=0;advance();L=lengthOf(currentID)}
 if(t<L)view(cv,currentID,t)
 else{
 if(!prepared){view(A,currentID,L);view(B,nextID,0);prepared=true}
 passage(currentID,nextID,(t-L)/fadeTime)
 }
 requestAnimationFrame(play)
}
refresh().then(()=>{queue=playlist();nextID=queue.shift();assign(nextID);advance();requestAnimationFrame(play)})

