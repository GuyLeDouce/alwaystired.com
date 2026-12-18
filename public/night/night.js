const $=s=>document.querySelector(s), hero=$('.hero'),scene=$('#scene'),dialog=$('dialog'),panel=$('#panel'),rail=$('#rail');
const ids=[10,404,100,222,43,777,333,1,123,555,666,77];
const art=id=>'/assets/nfts/'+id+'.jpg';
const reduce=matchMedia('(prefers-reduced-motion: reduce)');
let still=reduce.matches,cleanup,modelScript,active;
const thumb=id=>'/night/thumb/'+id+'.webp';
rail.innerHTML=ids.map(id=>'<button data-open="'+id+'" aria-label="Inspect SleepyHead '+id+'"><img loading="lazy" src="'+thumb(id)+'" alt=""><span>#'+id+'</span></button>').join('');
function scrollRail(d){
 let x=rail.scrollLeft, end=rail.scrollWidth-rail.clientWidth;
 rail.scrollTo({left:d===1&&x>=end-3?0:d===-1&&x<3?end:x+d*rail.clientWidth*.72,behavior:still?'instant':'smooth'})
}
$('#prev').onclick=()=>scrollRail(-1);$('#next').onclick=()=>scrollRail(1);
const spots=[['collection','Collection',34,57],['story','Our story',73,90],['model','SleepyHead #100',68,28],['coffee','$COFFEE',48,80],['mission','ME/CFS',87,17],['sound','Stereo',46,37],['fund','Community fund',92,58]];
$('#spots').innerHTML=spots.map(([key,label,x,y])=>'<button data-open="'+key+'" style="left:'+x+'%;top:'+y+'%"><b>+</b>'+label+'</button>').join('');
function explore(on){
 document.body.classList.toggle('exploring',on);scene.style.transform='';hero.scrollLeft=on?(hero.scrollWidth-hero.clientWidth)*.66:0;
 if(on){$('#exit').focus({preventScroll:true});window.scrollTo(0,0)}else $('#explore').focus({preventScroll:true})
}
$('#explore').onclick=()=>explore(true);$('#exit').onclick=()=>explore(false);
document.addEventListener('keydown',e=>{if(e.key==='Escape'&&!dialog.open&&document.body.classList.contains('exploring'))explore(false)});
hero.onpointermove=e=>{if(still||e.pointerType!=='mouse'||document.body.classList.contains('exploring'))return;let r=hero.getBoundingClientRect();scene.style.transform='scale(1.022) translate('+(.5-e.clientX/r.width)*2+'%,'+(.5-(e.clientY-r.top)/r.height)*1.8+'%)'};
hero.onpointerleave=()=>scene.style.transform='';
const rain=$('#rain'),ctx=rain.getContext('2d');rain.width=1881;rain.height=836;
let last=0;
function weather(t){
 requestAnimationFrame(weather);if(still||document.hidden||dialog.open||t-last<45||scrollY>hero.offsetHeight)return;last=t;
 ctx.clearRect(0,0,1881,836);ctx.strokeStyle='#c5acff66';ctx.lineWidth=1.3;
 for(let i=0;i<75;i++){let x=1565+i*71%316,y=(t*(.05+i%6*.013)+i*130)%330;if(x>1750&&y>290)continue;ctx.beginPath();ctx.moveTo(x,y);ctx.lineTo(x-2,y+12+i%14);ctx.stroke()}
 for(let i=0;i<10;i++){let a=(t/2900+i*.1)%1;ctx.beginPath();ctx.fillStyle='rgba(211,228,254,'+(.045*Math.sin(a*Math.PI))+')';ctx.ellipse(879+14*Math.sin(8*a+t/970),608-132*a,9+a*13,21,0,0,7);ctx.fill()}
}requestAnimationFrame(weather);
let ac,sound=false;
async function audio(){
 if(!ac){
 ac=new AudioContext();const mix=ac.createGain();mix.gain.value=.12;mix.connect(ac.destination);
 const noise=ac.createBuffer(1,ac.sampleRate*5,ac.sampleRate),data=noise.getChannelData(0);
 let b=0;for(let i=0;i<data.length;i++)data[i]=b=.95*b+.07*(Math.random()-.5);
 let source=ac.createBufferSource();source.buffer=noise;source.loop=true;source.connect(mix);source.start();
 [110,164.81,220,261.63,329.63,392].forEach((f,i)=>{let osc=ac.createOscillator(),gain=ac.createGain(),lfo=ac.createOscillator(),depth=ac.createGain();osc.frequency.value=f;lfo.frequency.value=.04+i*.017;gain.gain.value=.033;depth.gain.value=.031;lfo.connect(depth).connect(gain.gain);osc.connect(gain).connect(mix);lfo.start();osc.start()})
 }
 if(sound)await ac.suspend();else await ac.resume();sound=!sound;$('#audio').setAttribute('aria-pressed',sound);$('#audio span').textContent=sound?'Sound on':'Sound off';$('#audio').ariaLabel=sound?'Mute room':'Play room sound';$('#spots [data-open=sound]').innerHTML='<b>♪</b>'+(sound?'Mute':'Play')
}
$('#audio').onclick=audio;
const pages={
 story:['Our story','7,777 SleepyHeads landed on Ethereum with a shared cause, raising awareness of ME/CFS.','When founder Simon (Sethi1337) stepped away, the Discord lights stayed on. Holders ran games, donated NFTs for raffles and kept each other company on late nights.','Eventually the people still showing up took over the website, social accounts and community wallet. This room is for them.','Meet the community','/community'],
 mission:['ME/CFS awareness','The tired faces carry a serious message. Always Tired was created to raise awareness of myalgic encephalomyelitis / chronic fatigue syndrome.','Listen to people living with ME/CFS and explore the resources collected by the community.','','Visit the mission page','/mission'],
 coffee:['$COFFEE','The best part of a late night in Discord was having someone to spend it with.','SleepyHeads earned $COFFEE through community games and used it in raffles. Members donated their own NFTs to keep the prize pool going.','','Explore community history','/community'],
 fund:['Community fund','The Always Tired community keeps its donation wallet public so anyone can follow the funds.','See the wallet address, fund goal and transaction links on the donation page.','','View donation fund','/donate'],
 collection:['The collection','7,777 SleepyHeads. Search by token number or filter the collection by trait.','','','Browse all 7,777','/collection']
};
const button=(key,txt)=>'<button class="link" data-open="'+key+'">'+txt+'</button>';
const link=(url,txt)=>'<a class="link" href="'+url+'">'+txt+' ↗</a>';
function title(t,k='ALWAYS TIRED'){return '<div class="kicker">'+k+'</div><h2 id="title">'+t+'</h2>'}
function dispose(){cleanup?.();cleanup=null}
function show(key){
 if(key==='sound'){audio();if(dialog.open)dialog.close();return}
 if(key==='motion'){still=!still;scene.style.transform='';ctx.clearRect(0,0,1881,836);document.documentElement.style.scrollBehavior=still?'auto':'smooth';key='menu'}
 dispose();active=key;
 if(key==='objects')panel.innerHTML=title('Room guide')+spots.map(([k,l])=>button(k,k==='sound'?(sound?'Mute stereo':'Play stereo'):l)).join('');
 else if(key==='menu')panel.innerHTML=title('The Last All-Nighter')+button('model','SleepyHead #100 in 3D')+button('collection','Collection')+button('story','Our story')+button('mission','ME/CFS')+button('fund','Donation fund')+link('/links','Official links')+button('motion',still?'Enable motion':'Reduce motion');
 else if(key==='model')panel.innerHTML=title('SleepyHead #100','3D STUDY')+'<div id="stage" tabindex="0" aria-label="Drag or use arrow keys to rotate"><img src="'+thumb(100)+'" alt="Original SleepyHead #100"></div><p id="hint">Loading the 3D model…</p><div class="actions"><button id="reset">Reset view</button><button data-open="100">Original artwork</button></div>';
 else if(pages[key]){let [t,a,b,c,l,u]=pages[key];panel.innerHTML=title(t)+[a,b,c].filter(Boolean).map(p=>'<p>'+p+'</p>').join('')+link(u,l)+(key==='collection'?button('100','View featured artwork'):'')}
 else{let id=Number(key),i=ids.indexOf(id);panel.innerHTML=title('SleepyHead #'+id,'ORIGINAL ARTWORK')+'<img src="'+art(id)+'" alt="Always Tired NFT '+id+'"><div class="actions"><button data-open="'+ids[(i+ids.length-1)%ids.length]+'">← Prev</button><a download href="'+art(id)+'">Download ↓</a><button data-open="'+ids[(i+1)%ids.length]+'">Next →</button></div>'+(id===100?button('model','View in 3D'):'')}
 if(!dialog.open)dialog.showModal();dialog.scrollTop=0;$('#close').focus({preventScroll:true});
 if(key==='model'){
 const stage=$('#stage');
 modelScript??=['three.js','model.js'].reduce((prev,url)=>prev.then(()=>new Promise((res,rej)=>{const s=document.createElement('script');s.onload=res;s.onerror=rej;s.src=url;document.head.append(s)})),Promise.resolve());
 modelScript.then(()=>{if(stage.isConnected&&dialog.open)cleanup=buildModel(stage,still)}).catch(err=>{console.error(err);if(stage.isConnected){$('#hint').textContent='3D is unavailable on this device. Showing the original artwork.';$('#reset').hidden=true}})
 }
}
document.addEventListener('click',e=>{const el=e.target.closest('[data-open]');if(el)show(el.dataset.open)});
$('#close').onclick=()=>dialog.close();dialog.onclick=e=>{if(e.target===dialog)dialog.close()};dialog.onclose=()=>{dispose();panel.replaceChildren()};

document.querySelectorAll('a[href="#"]').forEach(a=>a.onclick=()=>{if(document.body.classList.contains('exploring'))explore(false)});
