const $=s=>document.querySelector(s), dialog=$('dialog'),panel=$('#panel');
const ids=[10,404,100,222,43,777,333,1,123,555,666,77];
const art=id=>'/assets/nfts/'+id+'.jpg';
const reduce=matchMedia('(prefers-reduced-motion: reduce)');
let ac,sound=false;
async function audio(){
 if(!ac){
 ac=new AudioContext();const mix=ac.createGain();mix.gain.value=.12;mix.connect(ac.destination);
 const noise=ac.createBuffer(1,ac.sampleRate*5,ac.sampleRate),data=noise.getChannelData(0);
 let b=0;for(let i=0;i<data.length;i++)data[i]=b=.95*b+.07*(Math.random()-.5);
 let source=ac.createBufferSource();source.buffer=noise;source.loop=true;source.connect(mix);source.start();
 [110,164.81,220,261.63,329.63,392].forEach((f,i)=>{let osc=ac.createOscillator(),gain=ac.createGain(),lfo=ac.createOscillator(),depth=ac.createGain();osc.frequency.value=f;lfo.frequency.value=.04+i*.017;gain.gain.value=.033;depth.gain.value=.031;lfo.connect(depth).connect(gain.gain);osc.connect(gain).connect(mix);lfo.start();osc.start()})
 }
 if(sound)await ac.suspend();else await ac.resume();sound=!sound;$('#audio').setAttribute('aria-pressed',sound);$('#audio span').textContent=sound?'Sound on':'Sound off';$('#audio').ariaLabel=sound?'Mute room':'Play room sound'
}
$('#audio').onclick=audio;
const pages={
 story:['Our story','7,777 SleepyHeads landed on Ethereum with a shared cause, raising awareness of ME/CFS.','When founder Simon (Sethi1337) stepped away, the Discord lights stayed on. Holders ran games, donated NFTs for raffles and kept each other company on late nights.','Eventually the people still showing up took over the website, social accounts and community wallet. This is their story.','Meet the community','/community'],
 mission:['ME/CFS awareness','The tired faces carry a serious message. Always Tired was created to raise awareness of myalgic encephalomyelitis / chronic fatigue syndrome.','Listen to people living with ME/CFS and explore the resources collected by the community.','','Visit the mission page','/mission'],
 coffee:['$COFFEE','The best part of a late night in Discord was having someone to spend it with.','SleepyHeads earned $COFFEE through community games and used it in raffles. Members donated their own NFTs to keep the prize pool going.','','Explore community history','/community'],
 fund:['Community fund','The Always Tired community keeps its donation wallet public so anyone can follow the funds.','See the wallet address, fund goal and transaction links on the donation page.','','View donation fund','/donate'],
 collection:['The collection','7,777 SleepyHeads. Search by token number or filter the collection by trait.','','','Browse all 7,777','/collection']
};
const button=(key,txt)=>'<button class="link" data-open="'+key+'">'+txt+'</button>';
const link=(url,txt)=>'<a class="link" href="'+url+'">'+txt+' ↗</a>';
function title(t,k='ALWAYS TIRED'){return '<div class="kicker">'+k+'</div><h2 id="title">'+t+'</h2>'}
let still=reduce.matches;
const stage=$('#stage'),cards=ids.map(id=>{
 const b=document.createElement('button');b.className='art';b.dataset.open=id;b.ariaLabel='SleepyHead #'+id;
 b.innerHTML='<img draggable="false" alt="" src="thumb/'+id+'.webp">';stage.append(b);return b
});
function show(key){
 if(key==='menu')panel.innerHTML=title('The Last All-Nighter')+['Intro','SleepyHeads','Our story'].map((t,i)=>'<button class="link" data-go="'+i+'">'+t+'</button>').join('')+link('/collection','View all 7,777')+button('coffee','$COFFEE')+button('mission','ME/CFS')+button('fund','Donation fund')+link('/links','Official links');
 else if(pages[key]){let [t,a,b,c,l,u]=pages[key];panel.innerHTML=title(t)+[a,b,c].filter(Boolean).map(p=>'<p>'+p+'</p>').join('')+link(u,l)}
 else{let id=+key,i=ids.indexOf(id);panel.innerHTML=title('SleepyHead #'+id,'ORIGINAL ARTWORK')+'<img src="'+art(id)+'" alt="Always Tired NFT '+id+'"><div class="actions"><button data-open="'+ids[(i+11)%12]+'">← Prev</button><a download href="'+art(id)+'">Download ↓</a><button data-open="'+ids[(i+1)%12]+'">Next →</button></div>'}
 if(!dialog.open)dialog.showModal();dialog.scrollTop=0;$('#close').focus({preventScroll:true});
}
$('#close').onclick=()=>dialog.close();dialog.onclick=e=>{if(e.target===dialog)dialog.close()};
const stops=[0,.215,1],clamp=x=>Math.max(0,Math.min(1,x)),lerp=(x,y,t)=>x+(y-x)*t;
function smooth(a,b,p){let x=clamp((p-a)/(b-a));return x*x*(3-2*x)}
function go(p){dialog.close();scrollTo({top:clamp(p)*range,behavior:still?'instant':'smooth'})}
document.onclick=e=>{let b=e.target.closest('[data-open],[data-go]');if(!b)return;if(b.dataset.open)show(b.dataset.open);else go(stops[b.dataset.go])};
let w,h,range,size,portrait,index=0,chapter=0,tick=false;
const intro=$('#intro'),outro=$('#outro'),gallery=$('#gallery'),focusRow=$('#focus'),orbit=$('#orbit'),stars=$('#stars');
function resize(){
 w=stage.clientWidth;h=stage.clientHeight;range=document.documentElement.scrollHeight-innerHeight;
 portrait=w/h<1.06;size=Math.min(h*.435,w*(portrait?.69:.34));stage.style.setProperty('--size',size+'px');
 let d=Math.min(devicePixelRatio,2);stars.width=w*d;stars.height=h*d;
 const ctx=stars.getContext('2d');ctx.scale(d,d);let seed=101;const rnd=()=>((seed=seed*16807%2147483647)/2147483647);
 for(let i=0;i<w*h/2300;i++){ctx.fillStyle='rgba(228,205,255,'+(.12+.65*rnd())+')';ctx.beginPath();ctx.arc(w*rnd(),h*rnd(),rnd()*1.25,0,Math.PI*2);ctx.fill()}
 for(let [x,y,r] of [[.31,.27,11],[.69,.68,16],[.63,.2,6],[.35,.79,6],[.08,.4,7],[.91,.61,8],[.48,.15,4]]){
 ctx.save();ctx.translate(w*x,h*y);if(portrait)ctx.scale(.65,.65);ctx.fillStyle=r>8?'#ffe093':'#d7acff';ctx.beginPath();
 for(let j=0;j<4;j++){ctx.moveTo(0,-r);ctx.quadraticCurveTo(0,0,r*.72,0);ctx.lineTo(0,0);ctx.fill();ctx.rotate(Math.PI/2)}ctx.restore()
 }
 paint()
}
const desktop=[[-35,-22,16,-13,22],[35,22,17,-9,-21],[-40,8,17,9,23],[39,-14,18,12,-24],[-25,30,12,-8,20],[23,-32,10,9,-19],[50,33,9,12,12],[-49,-34,8,10,-20],[-20,-34,8,7,-15],[28,0,9,-12,5],[-26,6,7,10,0],[0,35,9,-8,10]];
const phone=[[-29,-27,31,-13,22],[29,27,30,10,-18],[0,-24,22,8,-10],[33,-28,28,14,-23],[-30,25,30,-12,15],[0,28,22,5,-9]];
function reveal(el,a){el.style.opacity=a;el.style.visibility=a<.02?'hidden':'visible';el.inert=a<.45}
function paint(){
 tick=false;let raw=clamp(scrollY/range);chapter=raw<.16?0:raw>.887?2:1;
 let p=still?[0,Math.max(.22,Math.min(.81,raw)),1][chapter]:raw;
 let enter=smooth(.05,.215,p),exit=smooth(.81,.986,p),slide=clamp((p-.215)/.595)*11;
 index=Math.round(slide);if(still)slide=index;else{let k=Math.floor(slide);slide=k+smooth(.12,.88,slide-k)}
 let a=1-smooth(.012,.115,p),b=smooth(.145,.212,p)*(1-smooth(.815,.9,p)),c=smooth(.89,.98,p);
 reveal(intro,a);reveal(gallery,b);reveal(focusRow,b);reveal(outro,c);
 intro.style.transform='translate(-50%,-50%) scale('+(1+1.2*(1-a))+')';
 outro.style.transform='translate(-50%,-50%) scale('+(.65+.35*c)+')';
 orbit.style.transform='rotate('+p*110+'deg) scale('+(1+.45*b)+')';
 stars.style.transform='scale('+(1+.38*p)+')';
 const layout=portrait?phone:desktop;
 cards.forEach((card,i)=>{
  const [fx,fy,fs,rz,ry]=layout[i%layout.length],near=i<6;
  const z1=smooth(0,.13,p),z2=smooth(.83,1,p);
  const delta=((i-slide+18)%12)-6,ang=delta*Math.PI/6;
  const depth=1-Math.cos(ang),k=1/(1+depth*2.25);
  let x=Math.sin(ang)*size*2.30*k,y=size*(.04+depth*.36)*k,scale=k;
  let turn=-Math.sin(ang)*73,roll=delta*1.5,alpha=clamp(1.4-depth*1.45);
  if(p<.215){
   const travel=1+.82*z1,blend=enter;
   let sx=fx*w*.01,sy=fy*h*.01;
   if(!near){sx=x*1.4;sy=y+h*.08}
   x=lerp(sx*travel,x,blend);y=lerp(sy*travel,y,blend);
   scale=lerp(near?Math.min(fs*w*.01,.27*h)*travel/size:.3,scale,blend);
   turn=lerp(ry,turn,blend);roll=lerp(rz,roll,blend);
   alpha=lerp(near?1:0,alpha,blend)
  }else if(p>.81){
   const j=(i+1)%12,pose=layout[j%layout.length],end=j<6;
   x=lerp(x,pose[0]*w*.01,exit);y=lerp(y,(pose[1]+(portrait?Math.sign(pose[1])*3:0))*h*.01,exit);
   scale=lerp(scale,Math.min(pose[2]*w*.009,h*.235)/size,exit);
   turn=lerp(turn,-pose[4],exit);roll=lerp(roll,pose[3],exit);
   alpha=lerp(alpha,end?1:0,z2)
  }
  let z=1100*(1-1/scale);
  card.style.transform='translate3d('+x/scale+'px,'+y/scale+'px,'+z+'px) rotateZ('+roll+'deg) rotateY('+turn+'deg)';
  card.style.opacity=alpha;card.style.visibility=alpha<.02?'hidden':'visible';card.style.pointerEvents=alpha>.5?'auto':'none';card.tabIndex=alpha>.7?0:-1;
 });
 $('#token').textContent='SleepyHead #'+ids[index]+' ↗';$('#token').dataset.open=ids[index];
 $('#meter i').style.width=(raw*100)+'%';$('#count').textContent='0'+(chapter+1);
 document.querySelectorAll('nav button').forEach((el,i)=>el.classList.toggle('active',i===chapter));
 $('#prompt b').textContent=['Scroll to explore','Our story','Back to top'][chapter];$('#prompt span').textContent=chapter===2?'↑':'↓';
 $('#motion').textContent=still?'Motion off':'Motion on';$('#motion').setAttribute('aria-pressed',still);
}
$('#motion').onclick=()=>{still=!still;paint()};
$('#prompt').onclick=()=>go(stops[(chapter+1)%3]);
function step(d){const i=(index+d+12)%12;go(.215+.595*i/11)}
$('#prev').onclick=()=>step(-1);$('#next').onclick=()=>step(1);
addEventListener('keydown',e=>{if(!dialog.open&&chapter===1&&['ArrowLeft','ArrowRight'].includes(e.key))step(e.key==='ArrowRight'?1:-1)});
addEventListener('scroll',()=>{if(!tick){tick=true;requestAnimationFrame(paint)}},{passive:true});
addEventListener('resize',resize);resize();
