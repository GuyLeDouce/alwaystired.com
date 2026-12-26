const patchNames=['The Good Egg','Coffee for a Cause','Tired but Giving','The Heavy Lifter','The Night Shift','The Insomniac','The Dream Maker','The Restless Legend']
const gates=[0,10,25,50,100,250,500,1000],usd=x=>x.toLocaleString('en-US',{style:'currency',currency:'USD'})
const providers=new Map()
let current=null,activeProvider=null,revision=0
window.addEventListener('eip6963:announceProvider',({detail:d})=>{
 if(d?.provider?.request&&d.info?.name){providers.set(d.provider,String(d.info.name));if(document.getElementById('choices'))walletButtons()}
})
window.dispatchEvent(new Event('eip6963:requestProvider'))
async function readJSON(url,init={}){
 const r=await fetch(url,{...init,referrerPolicy:'no-referrer',signal:AbortSignal.timeout(22000)})
 if(!r.ok)throw Error()
 return r.json()
}
async function eth(method,params){
 for(const host of ['ethereum-rpc.publicnode.com','eth.drpc.org']){
 try{const r=await readJSON('https://'+host,{method:'POST',headers:{'content-type':'application/json'},body:JSON.stringify({method,params,id:1,jsonrpc:'2.0'})})
 if(r.result!=null)return r.result}catch{}
 }
 throw Error('RPC unavailable')
}
async function entries(action,address){
 const donations=action==='txlist'
 const head=donations?parseInt(await eth('eth_blockNumber',[]).catch(()=>''),16):0
 const range=donations?'&endblock='+(Number.isSafeInteger(head)&&head>0?head:99999999):'' 
 const all=[]
 for(let p=1;p<=200;p++){
 const r=await readJSON('https://api.routescan.io/v2/network/mainnet/evm/1/etherscan/api?module=account&action='+action+'&address='+address+(action==='tokennfttx'?'&contractaddress='+contract:'')+'&sort='+(donations?'desc':'asc')+'&page='+p+'&offset=100'+range,donations?{cache:'no-store'}:{})
 if(r.status==='0'&&/no transactions/i.test(r.message))return all
 if(r.status!=='1'||!Array.isArray(r.result))throw Error()
 all.push(...r.result)
 if(r.result.length<100)return all
 }
 throw Error()
}
async function owned(a){
 const balance=Number(BigInt(await eth('eth_call',[{to:contract,data:'0x70a08231'+a.slice(2).padStart(64,'0')},'latest'])))
 if(!balance)return []
 const ids=new Set()
 for(const t of await entries('tokennfttx',a)){
 if(t.contractAddress.toLowerCase()!==contract)continue
 const id=Number(t.tokenID)
 if(t.from.toLowerCase()===a)ids.delete(id)
 if(t.to.toLowerCase()===a&&id>=1&&id<=7777)ids.add(id)
 }
 if(ids.size!==balance)throw Error('Index catching up')
 return [...ids].sort((x,y)=>x-y)
}
async function gifts(a){
 const seen=new Set(),rows=[],pending=[]
 let units=0n
 for(const t of await entries('txlist',fund)){
 if(t.from.toLowerCase()!==a||t.to.toLowerCase()!==fund.toLowerCase()||a===fund.toLowerCase()||t.isError!=='0'||t.txreceipt_status!=='1'||!/^0x[0-9a-f]{64}$/i.test(t.hash)||seen.has(t.hash)||BigInt(t.value)<=0n)continue
 seen.add(t.hash)
 const confirmations=Number(t.confirmations)
 if(!Number.isSafeInteger(confirmations)||confirmations<0)throw Error('Invalid confirmation count')
 if(confirmations<64){
  pending.push({eth:Number(t.value)/1e18,confirmations,hash:t.hash})
  continue
 }
 const ts=+t.timeStamp,h=Math.floor(ts/3600)*3600
 const c=await readJSON('https://api.exchange.coinbase.com/products/ETH-USD/candles?granularity=3600&start='+h+'&end='+(h+3600))
 const rate=Math.round(c.find(x=>x[0]===h)?.[3]*100)
 if(!(rate>0))throw Error()
 const u=BigInt(t.value)*BigInt(rate);units+=u
 rows.push({date:new Date(ts*1000).toISOString().slice(0,10),eth:Number(t.value)/1e18,amount:Number(u+'e-20'),hash:t.hash})
 }
 return {pending,total:Number(units+'e-20'),earned:gates.filter(x=>units>0n&&units>=BigInt(x)*10n**20n).length,rows}
}
function walletButtons(){
 const box=$('#choices');box.replaceChildren();$('#localBase').hidden=!window.ethereum?.request
 if(!providers.size&&window.ethereum?.request)providers.set(window.ethereum,'Browser wallet')
 for(const [p,name] of providers){
 const b=document.createElement('button');b.className='btn';b.textContent='View only · '+name
 b.onclick=async()=>{
 const status=$('#hint');b.disabled=true
 try{
 const [account]=await p.request({method:'eth_requestAccounts'})
 if(!/^0x[0-9a-f]{40}$/i.test(account)||!box.isConnected)throw Error()
 activeProvider=p;p.on?.('accountsChanged',endSession);p.on?.('disconnect',endSession)
 current={address:account.toLowerCase()};loadBase()
 }catch{status.textContent='Connection cancelled or unavailable. You can try again.'}finally{b.disabled=false}
 }
 box.append(b)
 }
 if(!providers.size)box.textContent='Open this page inside your wallet’s browser, or use a desktop wallet extension.'
}
function endSession(){
 receiptKey='';returnReady=receiptFallback=false;discordLogin=null;connectionNotice='';sessionStorage.removeItem('at:resume')
 activeProvider?.removeListener?.('accountsChanged',endSession);activeProvider?.removeListener?.('disconnect',endSession)
 activeProvider=null;current=null;revision++;modal.close();$('article').replaceChildren();$('.verify').textContent='Sign in ↗'
 if($('#base'))profilePage()
}
function loadBase(){
 const n=++revision,p=current;p.ids=undefined;p.checkingGifts=true;p.giftNotice='';profilePage()
 for(const [key,fn] of [['ids',owned],['giving',gifts]])fn(p.address).catch(()=>null).then(x=>{
 if(revision!==n)return
 if(key==='giving'){p.checkingGifts=false;if(!x){p.giftNotice='Could not update donations. Try again shortly.';x=p.giving||null}}
 p[key]=x;if(key==='giving')watchDonations(p);if($('#base'))paint()
 })
}
let pendingTimer
function watchDonations(p){
 clearTimeout(pendingTimer)
 if(p.giving?.pending?.length)pendingTimer=setTimeout(()=>{
  if(current===p&&$('#base')&&!document.hidden)refreshDonations()
  else if(current===p&&$('#base'))watchDonations(p)
 },60000)
}
async function refreshDonations(){
 const p=current,n=revision
 if(!p||p.checkingGifts)return
 p.checkingGifts=true;p.giftNotice='';paint()
 try{
  const result=await gifts(p.address)
  if(current!==p||n!==revision)return
  p.giving=result
  p.giftNotice='Checked at '+new Date().toLocaleTimeString()+' · '+result.rows.length+' confirmed'
 }catch{
  p.giftNotice='Could not update donations. Try again shortly.'
 }finally{
  if(current===p&&revision===n){p.checkingGifts=false;watchDonations(p);if($('#base'))paint()}
 }
}
function selectLinkedWallet(index){
 const address=discordLogin?.wallets?.[index]
 if(!/^0x[a-f0-9]{40}$/.test(address))return
 current={address,viaDiscord:true,matched:true}
 loadBase()
}
function profilePage(){
 $('.verify').textContent=discordLogin||current?'Home Base ↗':'Sign in ↗'
 if(!current){
 main.innerHTML=`<section class="editor dark" id=base><div><small>Always Tired / Members</small><h2>Home Base</h2><p>${discordLogin?'Signed in with Discord':receiptKey?'Connect Discord and your wallet to verify your roles.':'Sign in with Discord or your wallet. If you’ve linked them before, either one opens Home Base.'}</p>${connectionBox()}<button id=wcBase class=btn onclick="startPair('wc',this)">WalletConnect ↗</button><button class=btn id=localBase onclick="startPair('local',this)" hidden>Browser sign-in ↗</button><p class=explain>Sign a free message on verify.alwaystirednfts.com. Cancel any warning. Only new links and Discord verification require both accounts. Confirm with Link wallet &amp; refresh roles.</p><div id=choices></div><p id=hint>View only and public lookup skip signing and Discord matching. Public addresses are checked through Ethereum data providers.</p><form id=look><label for=publicAddress>Or preview a public wallet</label><div><input id=publicAddress placeholder="0x…" pattern="0x[a-fA-F0-9]{40}" required autocomplete=off><button class=btn>Look up</button></div></form></div>${art(2)}</section>`;walletButtons();$('#look').onsubmit=e=>{e.preventDefault();const address=$('#publicAddress').value.trim().toLowerCase();if(/^0x[a-f0-9]{40}$/.test(address)){current={address,lookup:true};loadBase()}};return
 }
 $('.verify').textContent='Home Base ↗'
 main.innerHTML='<div id=base></div>';paint()
}
function paint(){
 const {demo,address,ids,giving:g}=current
 const status=x=>x===null?'Unavailable':x===undefined?'Checking…':''
 const nick=demo?'Demo profile':(current.lookup?'Public preview · ':'')+address.slice(0,6)+'…'+address.slice(-4)
 const canShare=!current.lookup&&(g?.earned||ids?.length)
 const badges=ids?[...[1,3,6,11,20,40,100,200,300,400,500,600].filter(n=>ids.length>=n).slice(-1).map(n=>n+'+ Holder'),...['1 on 1','Fire','Rainbow','Electro','Pomade','Coffee','Bat','Poker'].filter((t,i)=>ids.some(id=>{let d=data[id]||{};return !i?d[t]:i===5?/^(coffee|jedi coffee)$/i.test(d.Hands)||/^(coffeehat|coffee|coffee to go)$/i.test(d.Hats):String(d[['','Skin','Skin','Skin','Hats','','Hands','Clothes'][i]]).toLowerCase()===t.toLowerCase()})).map(t=>t==='1 on 1'?'1/1 Collector':t)]:[]
 current.badges=badges
 $('#base').innerHTML=`<section class="dark identity"><div class=portrait>${ids?.length?art(ids[0]):'<img src=/studio/mark.png alt=AT>'}</div><div><small>${nick} / Ethereum</small><h2>Home Base</h2>${current.signed?'<p class=match>'+ (current.matched?'✓ Discord linked':'Wallet signed in · No Discord link found')+'</p>':''}${connectionBox()}<div class=flex>${canShare?'<button class=btn onclick="shareBase()">Share on X ↗</button>':''}${demo?'':'<button class=text onclick="loadBase()">Refresh</button>'}<button class=text onclick="endSession()">${demo?'Exit demo':current.lookup?'Exit lookup':current.viaDiscord?'Sign out':'Disconnect'}</button></div></div></section>
 <section class="paper baseBody"><div class=metrics><div><small>SleepyHeads</small><strong>${status(ids)||ids.length}</strong></div><div><small>Giving Club</small><strong>${status(g)||g.earned+' / 8'}</strong></div><div><small>Lifetime giving</small><strong>${status(g)||usd(g.total)}</strong></div></div>
 <h3>Earned badges</h3><div class=pins>${badges.map(b=>'<span>✦ '+b+'</span>').join('')||status(ids)||'Collect a SleepyHead to unlock holder badges.'}</div></section>
 <section id=club><small>The Giving Club</small><h2>My patches</h2><p>${status(g)||(g.earned===8?'Full set collected':g.earned?usd(gates[g.earned]-g.total)+' to '+patchNames[g.earned]:'Your first direct ETH donation unlocks The Good Egg.')}</p>
 <div id=badges>${patchNames.map((name,i)=>`<button class="patch ${i<g?.earned?'':'locked'}" onclick="showPatch(${i})"><img src="/studio/patches/${i}.webp?v=2" alt=""><strong>${name}</strong><small>${status(g)||(i<g.earned?'✓ Earned':i?'$'+gates[i]+'+':'Any donation')}</small></button>`).join('')}</div>
 <h3>Contributions</h3><button type=button class=btn onclick="refreshDonations()" ${current.checkingGifts?'disabled':''}>${current.checkingGifts?'Checking donations…':'Refresh my donations'}</button><p role=status>${current.giftNotice||''}</p>
 ${g?.pending?.length?'<div role=status><p>Donation received. Your total and patches update after 64 confirmations. Checking every minute.</p>'+g.pending.map(x=>'<div class="row gift"><span>Pending</span><span>'+x.eth+' ETH</span><b>'+x.confirmations+' / 64</b>'+link('Receipt','https://etherscan.io/tx/'+x.hash,'text')+'</div>').join('')+'</div>':''}
 ${status(g)||g.rows.map(x=>'<div class="row gift"><span>'+x.date+'</span><span>'+x.eth+' ETH</span><b>'+usd(x.amount)+'</b>'+(x.hash?link('Receipt','https://etherscan.io/tx/'+x.hash,'text'):'')+'</div>').join('')||(g.pending?.length?'':'No confirmed direct ETH gifts yet.')}
 <p>${demo?'Demo account · Sample holdings and historical gifts.':'Direct ETH gifts after 64 confirmations. Values use the hourly opening rate at donation time.'}</p>${link('Community fund','#donate')}</section>
 <section class="paper baseBody"><h3>My SleepyHeads</h3>${status(ids)||(ids.length?'<div class=grid>'+cards(ids)+'</div>':link('Explore collection','#collection'))}</section>
 <section class="bonus dark"><small>Optional / Discord</small><h3>${current.matched?'Discord linked':'Take your roles into Discord'}</h3><p>${returnReady?'Check your private reply in #verify-holder.':current.linkDone?'Check your connection status above.':current.matched?'Sleepy Bot recognized this wallet. Your existing roles and links are unchanged.':'Your wallet works on its own. Sign in with Discord above to link a signed wallet.'}</p>${link('Discord roles',verify)}</section>`
}
function showPatch(i){
 const earned=i<current.giving?.earned
 $('article').innerHTML=`<img src="/studio/patches/${i}.webp?v=2" alt=""><div><small>The Giving Club</small><h2>${patchNames[i]}</h2><p>${earned?'Earned':i?'Lifetime goal '+usd(gates[i]):'Any direct ETH donation'}</p>${earned&&!current.lookup?'<button class=btn onclick="shareBase('+i+')">Share on X ↗</button>':''}</div>`;modal.showModal()
}
function shareBase(index=0){
 if(current.lookup)return;const {demo,giving:g,badges}=current
 const options=patchNames.slice(0,g?.earned||0).concat(badges)
 $('article').innerHTML=`<canvas width=1080 height=1080></canvas><div class=share><small>${demo?'Demo / ':''}Share preview</small><h2>Share on X</h2><select aria-label="Badge">${options.map((x,i)=>'<option '+(index===i?'selected':'')+'>'+x+'</option>').join('')}</select>
 ${g?.earned?'<label><input type=checkbox> Include lifetime USD amount</label>':''}
 <p id=draft></p><a id=download download="Always-Tired.png">Save card ↓</a><a class=btn id=intent target=_blank rel="noopener noreferrer">Open X draft ↗</a><p>Save the card and attach it in X. No wallet address or Discord ID is included.</p></div>`
 if(!modal.open)modal.showModal();modal.scrollTop=0
 let version=0
 async function redraw(){
 const v=++version,i=$('.share select').selectedIndex,name=options[i],amount=$('.share input')?.checked,patch=i<(g?.earned||0)
 const message=(demo?'Demo preview · ':'')+(patch?'I earned '+name+' in the @alwaystirednfts Giving Club.':'My @alwaystirednfts badge — '+name+'.')+(amount?' I’ve contributed '+usd(g.total)+' to the Community Fund.':'')+' Always Tired. Never Alone.'
 $('#draft').textContent=message
 $('#intent').href='https://twitter.com/intent/tweet?text='+encodeURIComponent(message)
 const canvas=$('canvas'),ctx=canvas.getContext('2d'),pic=new Image(),down=$('#download');down.removeAttribute('href')
 pic.src=patch?'/studio/patches/'+i+'.webp?v=2':'/studio/mark.png'
 await Promise.all([pic.decode(),document.fonts.load('80px Heavy')]);if(v!==version||!canvas.isConnected)return
 ctx.fillStyle='#161514';ctx.fillRect(0,0,1080,1080);ctx.fillStyle='#c54b42';ctx.fillRect(64,130,952,6)
 ctx.textAlign='center';ctx.fillStyle='#f2ebdd';ctx.font='bold 32px monospace';ctx.fillText((demo?'DEMO  /  ':'')+'ALWAYS TIRED   ✦   '+(patch?'THE GIVING CLUB':'HOLDER CLUB'),540,87)
 let scale=Math.min(680/pic.width,540/pic.height);ctx.drawImage(pic,540-pic.width*scale/2,438-pic.height*scale/2,pic.width*scale,pic.height*scale)
 ctx.font='105px Heavy';ctx.fillText(name.toUpperCase(),540,851,945);ctx.font='bold 38px monospace';ctx.fillText(amount?usd(g.total)+' CONTRIBUTED':'ALWAYS TIRED. NEVER ALONE.',540,962)
 down.href=canvas.toDataURL()
 }
 $('.share').onchange=redraw;redraw()
}
const pairingHost='https://verify.alwaystirednfts.com'
async function basePost(path,body){
 const r=await fetch(pairingHost+'/base/'+path,{method:'POST',headers:{'Content-Type':'text/plain'},body:JSON.stringify(body),cache:'no-store',referrerPolicy:'no-referrer',signal:AbortSignal.timeout(path==="link"?60000:15000)})
 if(!r.ok)throw Error()
 return r.json()
}
async function startPair(mode,button){
 const hint=$('#hint')
 button.disabled=true
 hint.textContent='Preparing your sign-in…'
 try{
 const {key,secret}=await basePost('start',{mode,linkable:true})
 if(!button.isConnected||!/^\w{64}$/.test(key)||!/^\w{64}$/.test(secret))throw Error()
 saveSession(secret);sessionStorage.setItem('at:pending',secret)
 location.assign(pairingHost+'/home-base#'+key)
 }catch{button.disabled=false;hint.textContent='Sign-in unavailable. Try again or use a public lookup.'}
}
async function finishPair(key){
 history.replaceState(null,'','#profile')
 main.innerHTML='<section>Checking your wallet…</section>'
 try{
 const proof=sessionStorage.getItem('at:pending')
 sessionStorage.removeItem('at:pending')
 if(!proof||!/^\w{64}$/.test(key))throw Error()
 const {address,matched,walletProof}=await basePost('return',{key,proof})
 if(!/^0x[0-9a-f]{40}$/i.test(address))throw Error()
 if(location.hash!=='#profile')return
 restoreSession(proof)
 current={signed:true,walletProof,address:address.toLowerCase(),matched:matched===true}
 loadBase()
 }catch{if(location.hash==='#profile'){profilePage();if($('#hint'))$('#hint').textContent='Sign-in expired. Please retry in the same browser.'}}
}

let receiptKey='',returnReady=false,receiptFallback=false
const verifyChannel='https://discord.com/channels/943847323690217482/948591828784005190'
let discordLogin=null, connectionNotice=''
function connectionBox(){
 if(current?.viaDiscord){
  const choices=discordLogin.wallets.map((a,i)=>'<option value="'+i+'" '+(a===current.address?'selected':'')+'>'+a.slice(0,8)+'…'+a.slice(-6)+'</option>').join('')
  return '<p>✓ Signed in with Discord · '+discordLogin.id+'</p>'+(discordLogin.wallets.length>1?'<label>Linked wallet <select style="padding:10px;color:#111;background:#fff" onchange="selectLinkedWallet(this.value)">'+choices+'</select></label>':'<p>Verified wallet linked</p>')+'<p>Showing this wallet’s NFTs, patches and contributions.</p>'
 }
 if(current && !current.signed)return ''
 if(!receiptKey && current?.matched && !discordLogin)return ''
 const label=discordLogin?'Discord · '+discordLogin.id:'Discord'
 const action=!discordLogin?'<button class=btn onclick="startDiscord(this)">Sign in with Discord ↗</button>':
 current?.walletProof?'<p style="overflow-wrap:anywhere">'+current.address+'</p><button class=btn onclick="confirmAccounts(this)">Link wallet & refresh roles</button>':
 (receiptKey?'<p>Sign in with your wallet to finish verification.</p>':'<p>No verified wallet yet. Add one to see your collection or keep browsing with Discord.</p>')
 return '<div style="margin:1rem 0;padding:1rem;border:1px solid #888;border-radius:12px"><small>'+label+'</small><p role=status>'+connectionNotice+'</p>'+
 (returnReady||receiptFallback?'<a class=btn href="'+verifyChannel+'">Return to #verify-holder ↗</a>':'')+
 (current?.linkDone?'':action)+(discordLogin?'<button class=text onclick="endSession()">Sign out</button>':'')+'</div>'
}
function saveSession(secret){
 const wallet=current?.walletProof?{address:current.address,walletProof:current.walletProof,matched:current.matched,signed:true}:null
 sessionStorage.setItem('at:resume',JSON.stringify({secret,wallet,discordLogin:discordLogin&&{id:discordLogin.id,discord:discordLogin.discord},receiptKey,until:Date.now()+300000}))
}
function restoreSession(secret){
 const raw=sessionStorage.getItem('at:resume')
 sessionStorage.removeItem('at:resume')
 if(!raw)return
 const saved=JSON.parse(raw)
 if(saved.secret!==secret||saved.until<Date.now())return
 if(/^[a-f0-9]{48}$/.test(saved.receiptKey))receiptKey=saved.receiptKey
 if(/^0x[a-f0-9]{40}$/.test(saved.wallet?.address))current=saved.wallet
 if(/^\d{17,20}$/.test(saved.discordLogin?.id))discordLogin=saved.discordLogin
}
async function startDiscord(button){
 button.disabled=true
 try{
  const {url,secret}=await basePost('oauth',{siteLogin:!receiptKey})
  if(!url.startsWith('https://discord.com/oauth2/authorize?')||!button.isConnected)throw Error()
  saveSession(secret)
  sessionStorage.setItem('at:oauth',secret)
  location.assign(url)
 }catch{connectionNotice='Discord unavailable. Wallet-only access is still available.';profilePage()}
}
async function finishDiscord(key){
 history.replaceState(null,'','#verify')
 main.innerHTML='<section>Checking Discord…</section>'
 const proof=sessionStorage.getItem('at:oauth')
 sessionStorage.removeItem('at:oauth')
 if(proof)restoreSession(proof)
 try{
  if(!proof||!/^[a-f0-9]{64}$/.test(key))throw Error()
  const result=await basePost('discord',{key,proof})
  if(!/^\d{17,20}$/.test(result.id))throw Error()
  discordLogin=result
  if(!receiptKey && Array.isArray(result.wallets)){
   result.wallets=result.wallets.filter(a=>/^0x[a-f0-9]{40}$/.test(a))
   if(result.wallets.length && (!current || result.wallets.includes(current.address))){
    const index=current?result.wallets.indexOf(current.address):0
    if(location.hash==='#verify')selectLinkedWallet(index)
    return
   }
  }
  connectionNotice=current||receiptKey?'Check your Discord ID before linking.':''
 }catch{
  connectionNotice=key==='restricted'?'Join the Always Tired Discord server, then sign in again.':key==='cancelled'?'Discord sign-in cancelled.':'Discord sign-in failed or expired. Retry in the same browser.'
 }
 if(location.hash==='#verify')current?loadBase():profilePage()
}
async function confirmAccounts(button){
 const wallet=current
 if(!wallet?.walletProof||!discordLogin||wallet.linking)return
 button.disabled=true
 wallet.linking=true
 connectionNotice='Checking your roles…'
 try{
  const {result,receipt,summary}=await basePost('link',{receiptKey,discord:discordLogin.discord,proof:wallet.walletProof,address:wallet.address})
  if(wallet!==current)return
  wallet.linkDone=true
  if(result==='mismatch'){wallet.matched=false;connectionNotice='Use the same Discord account that opened Verify Wallet. Sign out and start again from Discord.';return paint()}
  if(result!=='conflict')wallet.matched=true
  connectionNotice=result==='synced'?'Wallet linked · Discord roles refreshed.':result==='pending'?'Wallet linked. Use Refresh Roles in Discord to retry.':'Already linked to another account. No changes made.'
  if(receiptKey && result==='synced'){
   wallet.receiptSummary=summary||{}
   receiptKey=''
   if(receipt==='delivered'){
    returnReady=true
    connectionNotice='✓ Discord verification successful. Your roles have been checked.'

   }else{
    receiptFallback=true
    connectionNotice='Wallet linked and roles refreshed. The private reply is unavailable. Choose Refresh Roles in Discord to see your roles.'
   }
  }
 }catch{if(wallet===current){wallet.linkDone=true;connectionNotice='Could not confirm the update. Check Manage Wallets in Discord before retrying. Sign out to restart.'}}
 if(current===wallet&&$('#base')){
  paint()
  if(wallet.receiptSummary)showVerified(wallet)
 }
}
function showVerified(wallet){
 const s=wallet.receiptSummary
 const app=verifyChannel.replace('https://discord.com/','discord://')
 const article=$('article')
 const counts=/^\d+$/.test(s.count)&&Number.isInteger(s.holders)&&Number.isInteger(s.traits)
  ? String(s.count)+' NFTs · '+s.holders+' holder roles · '+s.traits+' trait roles'
  : 'Wallet linked and roles checked'
 const status=s.changed===false?'Roles unchanged':s.changed===true?'Roles updated':'Roles confirmed'
 article.innerHTML='<small>Always Tired / '+status+'</small><h2 style="font-size:clamp(32px,5vw,62px)">Discord verification successful</h2><p>'+counts+'</p><p>Look for your private receipt in #verify-holder. If you don’t see it, tap Refresh Roles for a fresh copy.</p><a class=btn href="'+app+'">Open Discord app ↗</a><a class=btn href="'+verifyChannel+'" target="_blank" rel="noopener noreferrer">Discord web ↗</a><p id=returnHint></p>'
 modal.showModal()
 const hint=$('#returnHint')
 if(!returnReady){hint.textContent='The original reply expired. Your verification is complete.';return}
 hint.textContent='Returning to Discord in 4 seconds. Close to stay here.'
 let cancel=false
 const stop=()=>{cancel=true;hint.textContent='If Discord didn’t open, choose the app or web above.'}
 article.onclick=stop
 modal.addEventListener('close',()=>{article.onclick=null;stop()},{once:true})
 setTimeout(()=>{
  if(cancel||current!==wallet||!modal.open||!returnReady||!hint.isConnected)return
  stop()
  if(!document.hidden)location.assign(/Android|iPhone|iPad/i.test(navigator.userAgent)?app:verifyChannel)
 },4000)
}
