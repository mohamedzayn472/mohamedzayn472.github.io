import * as T from 'three';
import {RoundedBoxGeometry} from 'three/examples/jsm/geometries/RoundedBoxGeometry.js';
const $=s=>document.querySelector(s), all=s=>Array.from(document.querySelectorAll(s)),clamp=(x,a=0,b=1)=>Math.min(b,Math.max(a,x));
const skills=[
['Verilog','I used Verilog to build a UART command shell with 19 commands on the Tang Nano 9K.','M4 22l12-12M4 22l12 12M40 22L28 10M40 22L28 34M26 4l-8 36'],
['FPGA','At NSIC, I synthesised a design, generated the bitstream and programmed a Spartan-6 board.','M4 4h14v14H4z M26 4h14v14H26z M4 26h14v14H4z M26 26h14v14H26z M18 11h8 M11 18v8 M33 18v8 M18 33h8'],
['VHDL','I modelled sequential and combinational circuits in VHDL and checked their waveforms in ModelSim.','M2 32h7V10h12v22h13V10h8'],
['Python','I trained the model for ASTRA. Our Python application uses MediaPipe to track hand landmarks for VLC control.','M10 8l14 14-14 14 M23 36h16'],
['VLSI','I study VLSI design and technology at Chennai Institute of Technology. My focus is RTL design and verification.','M8 8h28v28H8Z M16 16h12v12H16z M14 2v6m8-6v6m8-6v6M14 36v6m8-6v6m8-6v6 M2 14h6m-6 8h6m-6 8h6M36 14h6m-6 8h6m-6 8h6'],
['Edge AI','I trained EdgeShield’s SMS classifier and built the offline software. My teammate deployed and tested it on a Raspberry Pi 5.','M22 3l17 10v19L22 42 5 32V13zM5 13l17 10 17-10M22 23v19M14 8l17 10v9'],
['Timing','Our memory controller met its 125 MHz synthesis target with 0.63 ns of setup slack.','M22 5a17 17 0 1 0 .001 0M22 12v11l7 4'],
['RTL','I built the UART command parser with finite-state machines. It runs entirely in programmable logic.','M4 7h11v11H4z M29 26h11v11H29z M15 12h19v8m-5-4 5 5 5-5 M29 32H10v-8m-5 4 5-5 5 5'],
['Testing','I verified the ECC controller with fault injection. All 39 single-bit cases and 39 random double-bit cases passed.','M22 3l16 6v12q0 11-16 20Q6 32 6 21V9z M14 21l6 6 11-12']
];
let frozen=matchMedia('(prefers-reduced-motion:reduce)').matches, sound=false,actx, view=true,live=true,hover=-1,active=-1,stamp=-1000,progress=0;
const stage=$('#deck'),keylist=$('#keys'),msg=$('#explain'),canvas=$('#board'),scene=new T.Scene(),rig=new T.Group();
const hero=$('.hero'),home=$('.landing');
function syncMotion(){
 document.body.classList.toggle('still',frozen);$('#motion').setAttribute('aria-pressed',!frozen);$('#motion').title=frozen?'Enable motion':'Pause motion';$('#motion').setAttribute('aria-label',$('#motion').title);
}
syncMotion();
$('#motion').onclick=()=>{frozen=!frozen;syncMotion();scrollEffect();wake()};
$('#audio').onclick=()=>{sound=!sound;$('#audio').setAttribute('aria-pressed',sound);$('#audio').title=sound?'Mute key sounds':'Enable key sounds';if(sound)clack()};
function clack(){if(!sound||!window.AudioContext)return;actx??=new AudioContext();if(actx.state==='suspended')actx.resume();for(let i=0;i<2;i++){let o=actx.createOscillator(),g=actx.createGain(),t=actx.currentTime+i*.053;o.type='triangle';o.frequency.setValueAtTime(i?770:510,t);o.frequency.exponentialRampToValueAtTime(105,t+.034);g.gain.setValueAtTime(.085,t);g.gain.exponentialRampToValueAtTime(.0002,t+.058);o.connect(g).connect(actx.destination);o.start(t);o.stop(t+.06)}}
function press(i){active=i;stamp=performance.now();clack();wake();all('.key').forEach((e,j)=>e.setAttribute('aria-pressed',j===i));msg.innerHTML='<b>'+skills[i][0]+'</b> '+skills[i][1];msg.classList.add('shown');if(!frozen)msg.animate([{opacity:.36,transform:'translateY(6px)'},{opacity:1,transform:'none'}],{duration:260})}
skills.forEach(([label],i)=>{let b=document.createElement('button');b.className='key';b.setAttribute('aria-label',label+' experience');b.setAttribute('aria-pressed','false');b.title=label;b.onclick=()=>press(i);b.onpointerenter=b.onfocus=()=>{hover=i;wake()};b.onpointerleave=b.onblur=()=>{hover=-1;wake()};keylist.append(b)});
const keys=all('.key');
window.addEventListener('keydown',e=>{if(e.ctrlKey||e.metaKey||e.altKey||e.repeat)return;if(e.key==='Escape'){active=-1;keys.forEach(e=>e.setAttribute('aria-pressed','false'));msg.classList.remove('shown');wake()}if(view&&/^[1-9]$/.test(e.key))press(+e.key-1)});
let renderer,cam,board,pcb,lights=[],caps=[],t0=performance.now(),tickId=0,last=0,xx=0,yy=0,tx=0,ty=0,clock=0,awake=true,positions=[],hovers=Array(9).fill(0);
const lit=(color,roughness=.42,metalness=.2)=>new T.MeshStandardMaterial({color,roughness,metalness});
const basic=color=>new T.MeshBasicMaterial({color});
function put(obj,parent,x,y,z){obj.position.set(x,y,z);parent.add(obj);return obj}
const box=(p,mat,x,y,z,w,h,d,r=.02)=>put(new T.Mesh(new RoundedBoxGeometry(w,h,d,3,r),mat),p,x,y,z);
function cyl(p,mat,x,y,z,r,h,n=32){let m=put(new T.Mesh(new T.CylinderGeometry(r,r,h,n),mat),p,x,y,z);m.rotation.x=Math.PI/2;return m}
function pathTexture(i){
 let [label,,path]=skills[i],c=document.createElement('canvas');c.height=c.width=512;let g=c.getContext('2d');
 g.fillStyle=i===4?'#ff5a0c':'#292b31';g.fillRect(0,0,512,512);
 const fg=i===4?'#251407':'#f8f7f3';g.save();g.translate(256,i===4?249:209);let z=i===4?4.6:3.45;g.scale(z,z);g.translate(-22,-22);g.lineWidth=i===4?3:2.8;g.lineJoin=g.lineCap='round';g.strokeStyle=fg;g.stroke(new Path2D(path));g.restore();g.fillStyle=fg;
 if(i!==4){g.textAlign='center';g.font='600 50px "Space Grotesk", Arial';g.fillText(label,256,354)}
 g.font='400 26px "IBM", monospace';g.textAlign='left';g.globalAlpha=.72;g.fillText('0'+(i+1),77,99);
 let tex=new T.CanvasTexture(c);tex.colorSpace=T.SRGBColorSpace;tex.anisotropy=4;return tex
}
// Cross sections for a dished key top with a tapered skirt and rolled edges.
function capShape(){
 const P=[],U=[],idx=[],n=12,N=4*n;
 const bands=[[.444,.072,0],[.466,.096,.022],[.469,.098,.056],[.453,.101,.113],[.404,.093,.38],[.395,.095,.408],[.382,.095,.425],[.362,.092,.434],[.345,.089,.435],[.308,.082,.428],[.239,.075,.416],[.14,.05,.407],[.055,.024,.404],[.001,.0005,.404]];
 bands.forEach(([a,r,h],j)=>{for(let k=0;k<N;k++){let q=Math.floor(k/n),ang=q*Math.PI/2+(k%n)/(n-1)*Math.PI/2;
 let x=(q===0||q===3?1:-1)*(a-r)+r*Math.cos(ang),y=(q<2?1:-1)*(a-r)+r*Math.sin(ang);
 P.push(x,y,h);U.push(x+.5,y+.5);if(j){let a=(j-1)*N+k,b=(j-1)*N+(k+1)%N;idx.push(a,b,a+N,b,b+N,a+N)}}});
 const geo=new T.BufferGeometry();geo.setAttribute('position',new T.Float32BufferAttribute(P,3));geo.setAttribute('uv',new T.Float32BufferAttribute(U,2));geo.setIndex(idx);geo.computeVertexNormals();return geo
}
function makeRig(){
 scene.add(rig);
 board=put(new T.Group(),rig,0,0,0);pcb=put(new T.Group(),rig,0,0,0);
 let black=lit(0x111318,.33,.62),rim=lit(0x545760,.27,.8),alloy=lit(0x77777b,.32,.88),orange=basic(0xff6b20),gold=lit(0xdba255,.32,.74),shadow=lit(0x08090b,.68,.12);
 box(board,black,0,0,-.30,3.42,3.42,.31,.175);
 box(board,rim,0,0,-.185,3.43,3.43,.12,.155);
 box(board,black,0,0,-.115,3.43,3.43,.105,.153);
 box(pcb,orange,0,0,-.062,3.399,3.399,.038,.14);
 box(pcb,lit(0x373a40,.35,.55),0,0,.008,3.445,3.445,.128,.165);
 box(pcb,alloy,0,0,.061,3.403,3.403,.038,.14);
 box(pcb,black,0,0,.069,3.372,3.372,.037,.13);
 box(pcb,shadow,0,0,.088,3.08,3.08,.032,.069);
 for(let x of [-1.588,1.588])for(let y of [-1.588,1.588]){
 cyl(pcb,shadow,x,y,.09,.072,.02);cyl(pcb,alloy,x,y,.1,.052,.015);cyl(pcb,black,x,y,.109,.031,.008,6)}
 const led=basic(0xff6922);
 for(let i=0;i<5;i++){lights.push(box(pcb,led,1.607,-.94+i*.09,.097,.043,.045,.012,.006))}
 for(let i=0;i<10;i++){box(board,rim,-1.32+i*.062,-1.709,-.299,.022,.016,.102,.007)}
 for(let i=0;i<3;i++)box(board,orange,1.17+i*.075,-1.71,-.29,.035,.014,.082,.005).rotation.y=-.32;
 let geom=capShape();
 skills.forEach((_,i)=>{
 let x=(i%3-1)*1.006,y=(1-Math.floor(i/3))*1.006;
 box(pcb,rim,x,y,.122,.83,.83,.08,.065);
 box(pcb,black,x,y,.17,.754,.754,.12,.045);
 box(pcb,gold,x,y,.225,.61,.61,.079,.045);
 box(pcb,shadow,x,y,.29,.54,.54,.13,.05);
 box(pcb,orange,x,y,.365,.12,.42,.13);box(pcb,orange,x,y,.365,.42,.12,.13);
 const mat=new T.MeshStandardMaterial({map:pathTexture(i),roughness:i===4?.32:.48,metalness:i===4?.04:.18,emissive:i===4?0xff3100:0xff590e,emissiveIntensity:i===4?.39:0});
 let cap=put(new T.Mesh(geom,mat),rig,x,y,.23);caps.push(cap)
 });
 const lg=(col,str,x,y,z)=>put(new T.DirectionalLight(col,str),scene,x,y,z);
 scene.add(new T.HemisphereLight(0xfffaff,0x9491b6,1.09));
 lg(0xfff9ef,2.4,-3,5,4);lg(0xb1c9ff,2.25,5,2,1);lg(0xff6b32,2.9,-4,-1,-2);
 const warm=put(new T.PointLight(0xff4e0a,2,1.85),rig,0,0,.465);
 let env=document.createElement('canvas');env.width=512;env.height=256;let g=env.getContext('2d');g.fillStyle='#100f15';g.fillRect(0,0,512,256);
 [[0,40,170,80,'#ffffff'],[252,20,80,130,'#bfc7d9'],[192,140,123,64,'#ff7028'],[348,30,150,43,'#fff9f0'],[414,158,70,78,'#62627a']].forEach(([x,y,w,h,c])=>{g.fillStyle=c;g.fillRect(x,y,w,h)});
 const tex=new T.CanvasTexture(env);tex.mapping=T.EquirectangularReflectionMapping;tex.colorSpace=T.SRGBColorSpace;scene.environment=tex;scene.environmentIntensity=.82;
}

function wake(){awake=true;if(!tickId&&renderer&&view&&live)tickId=requestAnimationFrame(render)}
function scrollEffect(){
 let r=home.getBoundingClientRect();progress=frozen?0:innerWidth<=800?clamp((innerHeight*.28-stage.getBoundingClientRect().top)/stage.clientHeight):clamp(-r.top/Math.max(1,r.height-hero.offsetHeight));
 hero.style.setProperty('--p',progress);hero.classList.toggle('exploded',progress>.46);
 document.body.classList.toggle('past',scrollY>50);wake()
}
window.addEventListener('scroll',scrollEffect,{passive:true});
const v=new T.Vector3();
function render(now){
 tickId=0;if(!view||!live)return;
 let delta=Math.min(48,now-last);last=now;clock+=frozen?0:delta;
 let t=clock*.001,entr=frozen?1:clamp((now-t0)/1200),f=1-(1-entr)**4,fl=frozen?0:1,p=progress,s=fl*Math.sin(t*1.3);
 let ease=1-Math.exp(-delta/124);xx+=(tx-xx)*ease;yy+=(ty-yy)*ease;
 rig.rotation.order='XYZ';
 rig.rotation.set(-.72-.09*fl*yy-.38*p+.034*s,.12+xx*.145*fl+.045*s+.2*p,-.34+(1-f)*1.16+p*.48+fl*.026*Math.cos(t));
 rig.position.y=.052*s-.08*p;rig.scale.setScalar(.985-(1-f)*.2-.135*p);
 board.position.z=-p*.85;pcb.position.z=-p*.24;
 caps.forEach((cap,i)=>{
 let o=clamp((1-entr)*1.23-(8-i)*.033);
 hovers[i]+=((hover===i?1:0)-hovers[i])*(frozen?1:ease*1.6);
 let keypress=i===active&&!frozen?Math.sin(Math.PI*clamp((now-stamp)/235)):0;
 cap.position.z=.23+hovers[i]*.064*fl-keypress*.113+o**4*2.3+p*(.67+(i%3)*.19);
 cap.position.x=(i%3-1)*(1.006+p*.18);cap.position.y=(1-Math.floor(i/3))*(1.006+p*.24);
 cap.material.emissiveIntensity=(i===4?.41+.05*s:0)+hovers[i]*.065+(i===active?.145:0);
 });
 renderer.render(scene,cam);
 caps.forEach((cap,i)=>{v.set(0,0,.414).applyMatrix4(cap.matrixWorld).project(cam);const x=(v.x+1)*50,y=(1-v.y)*50;positions[i]=[+x.toFixed(2),+y.toFixed(2)];keys[i].style.left=x+'%';keys[i].style.top=y+'%'});
 stage.classList.add('ready');if(!frozen)wake();
}
function resize(){
 if(!renderer)return;
 let w=stage.clientWidth,h=stage.clientHeight;
 renderer.setSize(w,h,false);cam.aspect=w/h;cam.updateProjectionMatrix();wake();
}
function fallback(){
 live=false;stage.classList.add('backup','ready');
 if(window.backupKeys){window.backupKeys.forEach(([x,y],i)=>{keys[i].style.left=x+'%';keys[i].style.top=y+'%'})}
 else {stage.classList.add('plain');keys.forEach((e,i)=>e.innerText=skills[i][0])}
}
function start(){
 try{
 renderer=new T.WebGLRenderer({canvas,alpha:true,antialias:true,preserveDrawingBuffer:location.hash==='#capture',powerPreference:'low-power'});
 renderer.setPixelRatio(Math.min(Math.max(1.3,devicePixelRatio),1.7));
 renderer.outputColorSpace=T.SRGBColorSpace;
 cam=new T.PerspectiveCamera(29,1,.1,52);cam.position.set(0,0,9.35);cam.lookAt(0,0,0);
 makeRig();resize();t0=performance.now();render(t0);canvas.addEventListener('webglcontextlost',fallback)
 }catch(err){console.warn(err);fallback()}
}
window.addEventListener('pointermove',e=>{if(!view||frozen||e.pointerType==='touch')return;tx=e.clientX/window.innerWidth*2-1;ty=e.clientY/innerHeight*2-1},{passive:true});
new IntersectionObserver(([entry])=>{view=entry.isIntersecting;wake()}).observe(home);
window.addEventListener('resize',()=>{scrollEffect();resize()});scrollEffect();
Promise.all([document.fonts.load('600 26px "Space Grotesk"'),document.fonts.load('400 18px "IBM"')]).then(start,start);
if(location.hash==='#capture')window.snapshot=()=>{frozen=true;progress=0;render(performance.now());return [positions,canvas.toDataURL('image/webp',.96)]};
let trial=9;
function replay(n){
 trial=(n+78)%78;
 let [addr,a,b,se,de,original,bare,final]=log[trial];
 $('#caseNo').textContent=String(trial+1).padStart(2,'0')+' / 78';
 $('#fault').textContent=b?'Bits '+a+' + '+b+' flipped':'Bit '+a+' flipped';
 $('#trialState').textContent=b?'Double error flagged':trial===38?'Overall parity bit flipped':bare===original?'Parity error detected':'Data corrected';
 $('#trace').innerHTML=[['Written',original],['Raw read',bare],['ECC read',final]].map(([t,x])=>'<div><span>'+t+'</span><b>0x'+x.split('').map((c,i)=>original[i]!==c?'<em>'+c+'</em>':c).join('')+'</b></div>').join('');
 $('#word').innerHTML=Array.from({length:39},(_,i)=>'<i class="'+(Number(a)===i||b&&Number(b)===i?'error':'')+'"></i>').join('');
 $('#single').setAttribute('aria-pressed',!b);$('#double').setAttribute('aria-pressed',!!b);
 if(!frozen)$('#trace').animate([{opacity:.35,transform:'translateY(4px)'},{opacity:1,transform:'none'}],{duration:265})
}
$('#single').onclick=()=>replay(9);$('#double').onclick=()=>replay(40);$('#prev').onclick=()=>replay(trial-1);$('#next').onclick=()=>replay(trial+1);replay(9);
const menu=$('#menu');menu.onclick=()=>{let state=document.body.classList.toggle('open');menu.setAttribute('aria-expanded',state)};
function close(){document.body.classList.remove('open');menu.setAttribute('aria-expanded','false')}
all('a').forEach(a=>a.addEventListener('click',close));window.addEventListener('keydown',e=>{if(e.key==='Escape')close()});
const io=new IntersectionObserver(es=>es.forEach(e=>{if(e.isIntersecting){e.target.classList.add('visible');io.unobserve(e.target)}}),{rootMargin:'0px 0px -6% 0px'});
all('.reveal').forEach(el=>io.observe(el));
all('.mini').forEach(el=>el.onpointermove=e=>{let r=el.getBoundingClientRect();el.style.setProperty('--x',e.clientX-r.x+'px');el.style.setProperty('--y',e.clientY-r.y+'px')});
$('#copy').onclick=async()=>{try{await navigator.clipboard.writeText($('#email').innerText);$('#copy span').innerText='Copied';setTimeout(()=>$('#copy span').innerText='Copy email',1800)}catch{location.href=$('#email').href}};

