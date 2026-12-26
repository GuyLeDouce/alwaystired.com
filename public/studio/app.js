const $=s=>document.querySelector(s),main=$('main'),modal=$('dialog'),discord='https://discord.gg/xheBXt48pR',verify='https://discord.com/channels/943847323690217482/948591828784005190/1586369834260758529',sea='https://opensea.io/collection/always-tired-official',contract='0x3ccbd9c381742c04d81332b5db461951672f6a99',scan='https://etherscan.io/address/',fund='0xce2b924F55470381E072a6379D46f89093B7f7Ea',cid='/ipfs/QmcMWvNKhSzFqbvyCdcaiuBgQLTSEmHXWjys2N1dBUAHFe/',featured=[2,10,1,9,43,777],local=[43,77,123,777],safe=s=>String(s).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('"','&quot;')
let data={},saved=JSON.parse(localStorage.getItem('tired-stars')||'[]'),slide=0,page=0,stars=false,query='',category='',value=''
const ready=fetch('/studio/archive.json').then(r=>r.json()).then(d=>data=d)
function art(id){return '<img loading="lazy" alt="Always Tired #'+id+'" src="'+(id<=21||local.includes(+id)?'/studio/':'https://ipfs.chlewigen.ch'+cid)+id+'.jpg">'}
document.addEventListener('error',e=>{let i=e.target;if(i.tagName!=='IMG'||!i.src.includes('.jpg'))return;let f=i.src.split('/').pop();if(!i.dataset.retry){i.dataset.retry=1;i.src='https://gateway.pinata.cloud'+cid+f}else if(i.dataset.retry==1){i.dataset.retry=2;i.src='https://ipfs.io'+cid+f}else i.outerHTML='<span class=error>Artwork unavailable</span>'},true)
function cards(ids){return ids.map(i=>'<button class=card onclick="detail('+i+')">'+art(i)+'<span class=row>#'+i+'<span>'+(saved.includes(+i)?'♥':'↗')+'</span></span></button>').join('')}
function link(t,l,c='btn'){return '<a class="'+c+'" href="'+l+'" '+(l.startsWith('#')?'':'target="_blank" rel="noopener noreferrer"')+'>'+t+(l.startsWith('#')?' →':' ↗')+'</a>'}
function turn(n){slide=(slide+n+featured.length)%featured.length;let id=featured[slide];$('.deck').innerHTML='<button class=photo onclick="detail('+id+')">'+art(id)+'<span class=row>ALWAYS TIRED #'+id+'<i class=bars></i></span></button>';$('.controls span').textContent='0'+(slide+1)+' / 06'}
function home(){main.innerHTML=`<div class=hero><div><h1><img src=/studio/word.png alt="Always Tired"></h1><p>Always Tired. Never Alone.</p><div class=flex>${link('Explore collection','#collection')}${link('Our story','#story','text')}</div></div><div><div class=deck></div><div class=controls><button aria-label="Previous artwork" onclick="turn(-1)">←</button><span></span><button aria-label="Next artwork" onclick="turn(1)">→</button></div></div></div><div class=strip>${'<i>✦</i> 7,777 ORIGINALS <i>✦</i> ETHEREUM <i>✦</i> EST. 2022 <i>✦</i> ME/CFS AWARENESS '.repeat(2)}</div><section class=paper><div class=row><h2>Meet the SleepyHeads</h2>${link('View all 7,777','#collection','text')}</div><div class=grid>${cards([10,77,12,3])}</div></section><section class="editor dark"><div><span class=eyebrow>Our story</span><h2>The tired still remain.</h2><p>The founder stepped away. The SleepyHeads kept playing games, donating prizes and showing up for each other. Today the community runs Always Tired.</p>${link('Meet the community','#community')}</div>${art(1)}</section><section class=paper><span class=eyebrow>Our mission</span><h2>More than tired.</h2><p class=lead>Always Tired began with a reason to speak up about ME/CFS. That work continues with the people behind the art.</p>${link('Explore the mission','#mission')}</section>`;turn(0)}
async function detail(id){await ready;let a=data[id];if(!a)return;$('article').innerHTML=art(id)+'<div><small>Always Tired / Ethereum</small><h2>#'+id+'</h2>'+Object.entries(a).map(([k,v])=>'<div class=row>'+safe(k)+'<b>'+safe(v)+'</b></div>').join('')+link('OpenSea','https://opensea.io/assets/ethereum/'+contract+'/'+id)+'<button class=btn id=star>'+(saved.includes(id)?'♥ Saved':'♡ Save')+'</button></div>';$('#star').onclick=()=>{saved=saved.includes(id)?saved.filter(x=>x!==id):[...saved,id];localStorage.setItem('tired-stars',JSON.stringify(saved));$('#star').textContent=saved.includes(id)?'♥ Saved':'♡ Save';if($('#grid'))draw();else if(!location.hash||location.hash==='#home')$('.grid').innerHTML=cards([10,77,12,3])};modal.showModal();modal.scrollTop=0}
$('#closeBtn').onclick=()=>modal.close();modal.onclick=e=>{if(e.target===modal)modal.close()}
function options(arr){return [...new Set(arr.filter(Boolean))].sort().map(x=>'<option>'+safe(x)+'</option>').join('')}
function collection(){main.innerHTML=`<section class=paper><span class=eyebrow>7,777 originals / Ethereum</span><h2>The collection</h2>${link('OpenSea',sea,'text')} &nbsp; ${link('Trait offers',sea+'/offers','text')}<div class=filters><input type=search aria-label="Search" placeholder="Token # or trait"><select aria-label="Trait type" id=cat><option value="">All traits</option>${options(Object.values(data).flatMap(Object.keys))}</select><select id=val aria-label="Trait value"></select><button id=favs>♥ Saved</button><button id=reset>Reset</button></div><p id=results></p><div class=grid id=grid></div><div class="pages row"></div></section>`
let c=$('#cat'),v=$('#val'),q=$('input');function values(){v.innerHTML='<option value="">All values</option>'+options(Object.values(data).map(a=>a[category]));v.disabled=!category;v.value=value}
q.value=query;c.value=category;values();function update(){page=0;draw()}q.oninput=()=>{query=q.value;update()};c.onchange=()=>{category=c.value;value='';values();update()};v.onchange=()=>{value=v.value;update()};$('#favs').onclick=()=>{stars=!stars;update()};$('#reset').onclick=()=>{stars=false;page=0;query=category=value='';collection()};draw()}
function draw(){let q=query.trim().replace(/^#/,'').toLowerCase(),ids=Object.keys(data).filter(id=>{let a=data[id];return (!stars||saved.includes(+id))&&(!category||a[category]&&(!value||value===a[category]))&&(!q||(/^\d+$/.test(q)?id===q:Object.values(a).join(' ').toLowerCase().includes(q)))})
let pages=Math.max(1,Math.ceil(ids.length/20));page=Math.min(page,pages-1);$('#favs').classList.toggle('on',stars);$('#results').textContent=ids.length?ids.length.toLocaleString('en-US')+(ids.length===1?' result':' results')+(stars?' saved on this device':''):stars?'No saved matches. Open a token and tap Save.':'No matches. Try another trait or reset.';$('#grid').innerHTML=cards(ids.slice(page*20,page*20+20));$('.pages').innerHTML='<button '+(!page?'disabled':'')+' onclick="move(-1)">← Previous</button>Page '+(page+1)+' of '+pages+'<button '+(page+1>=pages?'disabled':'')+' onclick="move(1)">Next →</button>'}
function move(n){page+=n;draw();$('.filters').scrollIntoView()}
const pages={
story:[43,'Since 2022','The tired still remain.','It started with 7,777 tired faces on Ethereum and a mission to bring attention to ME/CFS. Then the original founder, Simon, stepped away.','Inside Discord, the games kept going. Holders donated prizes. Mods ran raffles. Guy LeDouce stayed on with the other SleepyHeads and eventually took over day-to-day operations with the community.',[['Our mission','#mission'],['What’s next','#plans']]],
mission:[1,'ME/CFS awareness','More than tired.','Myalgic encephalomyelitis/chronic fatigue syndrome is the reason this collection exists. The name opens a conversation about an illness that can be invisible to the people around us.','Start with the CDC overview, explore current NIH research or visit the National ME/FM Action Network in Canada.',[['CDC overview','https://www.cdc.gov/me-cfs/about/index.html'],['NIH research','https://www.nih.gov/advancing-mecfs-research'],['ME/FM Action Network','https://www.mefmaction.com/'],['Community fund','#donate']]],
community:[777,'The SleepyHeads','Still showing up.','There’s room here for the people who came for the artwork, stayed for the dark humour or just need somewhere to spend a sleepless night.','Join Discord to catch up on games and $COFFEE raffles. Holders can verify to unlock every eligible tier and trait group.',[['Join Discord',discord],['Discord roles',verify],['Official links','#links']]],
plans:[123,'Plans','What comes next.','First, keep the collection accessible, make verification easier and preserve the story of the people who kept Always Tired going.','Holder voting for the community fund is a future goal. We’re also exploring ways to take the brush lettering and AT monogram onto clothing. No release date has been set.',[['Community fund','#donate'],['Discuss in Discord',discord]]],
links:[77,'Official links','Find us here.','Use these shortcuts to check the collection, contract and community accounts.','', [['Discord',discord],['X','https://x.com/alwaystirednfts'],['OpenSea',sea],['Ethereum contract',scan+contract],['Community fund','#donate'],['Discord roles',verify]]]}
function route(){modal.close();$('nav').classList.remove('open');let key=location.hash.startsWith("#donate/")?"donate":location.hash.slice(1)||'home';document.querySelectorAll('nav a').forEach(a=>a.classList.toggle('active',a.hash===location.hash));scrollTo(0,0)
if(/^(?:verify|pilot)\/[a-f0-9]{48}$/.test(key)){
 receiptKey=key.split('/')[1];history.replaceState(null,'','#verify');key='verify'
}
if(key==='pilot'){history.replaceState(null,'','#verify');key='verify'}
if(key.startsWith('discord/'))return finishDiscord(key.slice(8))
if(key.startsWith('profile/'))return finishPair(key.slice(8))
else if(key==='collection'){main.innerHTML='<section>Loading the collection…</section>';ready.then(()=>{if(location.hash==='#collection')collection()}).catch(()=>main.textContent='Collection unavailable. Please reload.')}
else if(["profile","wallet","verify"].includes(key))profilePage()
else if(key==="donate")fundPage()
else if(Object.hasOwn(pages,key)){let [id,sub,title,a,b,links]=pages[key];main.innerHTML='<section class="editor paper"><div><span class=eyebrow>'+sub+'</span><h2>'+title+'</h2><p>'+a+'</p><p>'+b+'</p>'+links.map(([t,l])=>link(t,l,key==='links'?'link':'btn')).join('')+'</div>'+art(id)+'</section>'}else home()}
if(!location.hash && /^\/(collection|mission|donate|community|plans|links|story|profile|verify|wallet)$/.test(location.pathname))history.replaceState(null,'','/#'+location.pathname.slice(1))
$('#menu').onclick=()=>$('nav').classList.toggle('open');$('nav').onclick=()=>$('nav').classList.remove('open');window.onhashchange=route;route();ready.then(()=>{if(current&&$("#base"))paint()})
function fundPage(){
 main.innerHTML=`<section class="paper editor treasury"><div><span class=eyebrow>Community fund / ETH</span><h2>Community fund</h2>
 <p>SleepyHeads choose where the fund goes to support ME/CFS awareness. Anyone can suggest a recipient in Discord.</p>
 <div id=ledger aria-live=polite></div>
 <div class=flex style="margin:0 0 1.3rem"><button type=button class=btn id=refreshFund>Refresh donations</button></div>
 <small>Donation wallet · Ethereum mainnet</small>
 <div class=address><code id=address tabindex=0>${fund}</code><button class=btn id=copy>Copy address</button></div>
 <div id=feedback role=status>Send ETH on Ethereum mainnet only. Check the address in your wallet.</div>
 <div class=flex>${link('View on Etherscan',scan+fund,'text')}${link('Join Discord',discord,'text')}</div><a class=clubJump href="#donate" onclick="document.getElementById('club').scrollIntoView();return false">The Giving Club ↓</a></div>${art(9)}</section>`
 const ledger=$('#ledger'),copy=$('#copy'),feedback=$('#feedback'),address=$('#address')
 copy.onclick=async()=>{
 try{await navigator.clipboard.writeText(fund);copy.textContent='Copied ✓';feedback.textContent='Address copied. Check it before sending ETH on Ethereum mainnet.'}
 catch{const range=document.createRange();range.selectNodeContents(address);const selection=getSelection();selection.removeAllRanges();selection.addRange(range);feedback.textContent='Address selected. Press Ctrl+C, ⌘C or use Copy on your phone.'}
 }
 const money=n=>n.toLocaleString('en-US',{style:'currency',currency:'USD'})
 function render(d,caption){
 const pct=d.usdValue/5000*100
 ledger.innerHTML=`<div class=row><small>Wallet balance</small><small>$5,000 USD goal</small></div><div class=row><strong>${money(d.usdValue)}</strong><b>${pct.toFixed(2)}%</b></div><progress max=5000 value="${d.usdValue}" aria-label="USD balance toward goal"></progress><div class=row><b>${d.ethBalance.toFixed(8)} ETH</b><span>${pct>=100?'Goal reached':money(5000-d.usdValue)+' to go'}</span></div><div class=stamp>${caption} · ${new Date(d.lastUpdated).toLocaleString('en-US',{dateStyle:'medium',timeStyle:'medium'})} local time</div>`
 }
 let last={ethBalance:0.01673079,usdValue:26.4368232027,lastUpdated:'2026-12-26T19:59:31.789Z'}
 render(last,'Snapshot')
 const refreshButton=$('#refreshFund')
 let timer
 refreshButton.onclick=()=>refresh(true)
 async function refresh(manual=false){
 if(!ledger.isConnected||refreshButton.disabled)return
 clearTimeout(timer)
 refreshButton.disabled=true
 refreshButton.textContent='Checking balance…'
 const get=async(url,options={})=>{const r=await fetch(url,{cache:'no-store',signal:AbortSignal.timeout(7500),...options});if(!r.ok)throw Error();return r.json()}
 try{
 let d
 if(['alwaystirednfts.com','www.alwaystirednfts.com'].includes(location.hostname)){
 d=await get('/api/donation-balance'+(manual?'?refresh=1':''))
 if(d.walletAddress!==fund||d.source!=='live'||d.goalUsd!==5000)throw Error()
 }else{
 const [balance,price]=await Promise.all([get('https://ethereum-rpc.publicnode.com',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({jsonrpc:'2.0',id:1,method:'eth_getBalance',params:[fund,'latest']})}),get('https://api.coinbase.com/v2/prices/ETH-USD/spot')])
 if(!/^0x[\da-f]+$/i.test(balance.result)||price.data.currency!=='USD'||!(Number(price.data.amount)>0))throw Error()
 const ethBalance=Number(BigInt(balance.result))/1e18
 d={ethBalance,usdValue:ethBalance*Number(price.data.amount),lastUpdated:Date.now()}
 }
 if(![d.ethBalance,d.usdValue].every(x=>Number.isFinite(x)&&x>=0)||!Number.isFinite(new Date(d.lastUpdated).getTime()))throw Error()
 last=d;render(d,manual?'Balance checked':'Updated')
 }catch{render(last,'Snapshot · Refresh unavailable')}
 refreshButton.disabled=false
 refreshButton.textContent='Refresh donations'
 if(ledger.isConnected)timer=setTimeout(refresh,60000)
 }
 refresh();club()
}
async function club(){
 const names=patchNames
 const levels=[0,10,25,50,100,250,500,1000]
 const cash=n=>n.toLocaleString('en-US',{style:'currency',currency:'USD'})
 const need=i=>i?'$'+levels[i].toLocaleString('en-US')+'+':'Any donation'
 const preview=false
 const key=location.hash.split('/')[1]
 if(key)history.replaceState(null,'','#donate')
 main.insertAdjacentHTML('beforeend',`<section id=club><div class=row><img src=/studio/mark.png alt=AT width=66><small>01 — 08 / Patch collection</small></div><h2>The Giving Club</h2><p class=lead>Always tired. Still giving.</p><p>Connect your wallet to see the patches you’ve earned from past and new direct ETH donations. Discord is optional.</p><div id=choose class=flex><button id=all>All patches</button><button id=mine>My Home Base</button></div><div id=personal></div><div id=badges></div><details><summary>How recognition works</summary><p>Send ETH directly to the community fund on Ethereum mainnet. Exchange withdrawals, tokens and transfers through other contracts can’t be attributed to your verified address. Your profile checks confirmed direct ETH transfers on refresh.</p><p>Each gift uses the opening ETH/USD rate for its UTC hour on Coinbase Exchange. The fund balance moves with ETH, but your earned patches stay put. Your Discord identity stays private. Ethereum transactions are public.</p><p>Your wallet profile works independently. Discord is optional.</p></details></section>`)
 const box=$('#personal'),gallery=$('#badges'),all=$('#all'),mine=$('#mine')
 function display(r){
 all.setAttribute('aria-pressed',!r);mine.setAttribute('aria-pressed',!!r)
 gallery.innerHTML=names.map((name,i)=>`<button class="patch ${r&&i>=r.earned?'locked':''}"><img src="/studio/patches/${i}.webp?v=2" alt=""><strong>${name}</strong><b>${need(i)}</b>${r?'<small>'+(i<r.earned?'✓ Earned':'Locked')+'</small>':''}</button>`).join('')
 ;[...gallery.children].forEach((el,i)=>el.onclick=()=>{
 $('article').innerHTML=`<img src="/studio/patches/${i}.webp?v=2" alt="${names[i]}"><div><small>The Giving Club / 0${i+1}</small><h2>${names[i]}</h2><p>${i?cash(levels[i])+' in lifetime donations':'Your first direct ETH donation of any size'} unlocks this patch.</p><b>${!r?'':i<r.earned?'✓ Earned':cash(levels[i]-r.total)+' to go'}</b></div>`
 modal.showModal();modal.scrollTop=0})
 box.innerHTML=r?`<div class=report><small>${preview?'Demo account · Two historical transfers':'Private report · '+new Date(r.last).toLocaleString()}</small><div class=row><strong>${cash(r.total)} lifetime</strong><b>${r.earned} / 8 earned</b></div><p>${r.earned===8?'All eight patches earned':!r.earned?'Your first donation unlocks The Good Egg':cash(levels[r.earned]-r.total)+' to '+names[r.earned]}</p><details><summary>Donation history (${r.count})</summary>${r.history.map(x=>'<div class=row><span>'+safe(x.date)+'</span><span>'+Number(x.eth)+' ETH</span><b>'+cash(+x.amount)+'</b></div>').join('')}</details></div>`:''
 }
 display(null)
 let report=null
 all.onclick=()=>display(null)
 mine.onclick=()=>location.hash='profile'
}
