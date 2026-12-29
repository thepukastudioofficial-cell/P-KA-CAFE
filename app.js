const categories=[{label:'The Originals',items:[['PUKA Black','Freshly brewed coffee.',100],['PUKA Sweet','Lightly sweetened coffee.',110],['PUKA Cream','Creamy brewed coffee.',120]]},{label:'Cocoa Club',items:[['PUKA Choco','Smooth chocolate milk.',110],['PUKA Dark','Richer cocoa.',120],['PUKA Cloud','Creamy cocoa.',130]]},{label:'Specials',items:[['PUKA Mocha','Coffee meets cocoa.',130],['PUKA Duo','Layered coffee and chocolate.',140],['PUKA Melt','Warm coffee-chocolate blend.',140]]}];
const all=categories.flatMap(c=>c.items);const $=s=>document.querySelector(s);let category=0,cart={},saved=[],savedOnly=false;try{cart=JSON.parse(localStorage.getItem('puka-cart')||'{}');saved=JSON.parse(localStorage.getItem('puka-books')||'[]')}catch(e){}
const store=()=>{try{localStorage.setItem('puka-cart',JSON.stringify(cart));localStorage.setItem('puka-books',JSON.stringify(saved))}catch(e){}};
let timer;function toast(message){$('#toast').textContent=message;$('#toast').classList.add('show');clearTimeout(timer);timer=setTimeout(()=>$('#toast').classList.remove('show'),2200)}
function renderMenu(){ $('#menuTabs').innerHTML=categories.map((c,i)=>'<button class="tab" role="tab" aria-selected="'+(i===category)+'" data-category="'+i+'">'+c.label+'</button>').join('');$('#categoryTitle').textContent=categories[category].label;$('#menuItems').innerHTML=categories[category].items.map(([n,d,p])=>'<div class="menu-item"><div><h3>'+n+'</h3><p>'+d+'</p></div><span class="price">₱'+p+'</span><button class="add" data-add="'+n+'" aria-label="Add '+n+' to bag">+</button></div>').join('') }
const dialog=$('#cartDialog');function renderCart(){let entries=all.filter(([n])=>cart[n]>0);$('#cartCount').textContent=entries.reduce((a,[n])=>a+cart[n],0);$('#cartItems').innerHTML=entries.length?entries.map(([n,d,p])=>'<div class="cart-row"><div><h3>'+n+'</h3><span>₱'+p*cart[n]+'</span></div><div class="qty"><button data-minus="'+n+'" aria-label="Remove one '+n+'">−</button><span>'+cart[n]+'</span><button data-add="'+n+'" aria-label="Add one '+n+'">+</button></div></div>').join(''):'<p class="empty">Your bag is waiting for a little something.</p>';$('#cartTotal').textContent='₱'+entries.reduce((a,[n,d,p])=>a+p*cart[n],0);$('#cartSummary').hidden=!entries.length;store()}
function openCart(){renderCart();if(!dialog.open)dialog.showModal()}
$('#openCart').onclick=openCart;$('#menuCart').onclick=openCart;$('#closeCart').onclick=()=>dialog.close();dialog.addEventListener('click',e=>{if(e.target===dialog&&e.clientX<dialog.getBoundingClientRect().left)dialog.close()});
$('#copyOrder').onclick=async()=>{let items=all.filter(([n])=>cart[n]>0),draft='PUKA CAFE — Order draft\n'+items.map(([n,d,p])=>cart[n]+' × '+n+' — ₱'+p*cart[n]).join('\n')+'\nSubtotal: '+$('#cartTotal').textContent+'\nNot yet submitted.';try{await navigator.clipboard.writeText(draft);toast('Order draft copied.')}catch(e){const a=document.createElement('a');a.href=URL.createObjectURL(new Blob([draft],{type:'text/plain'}));a.download='puka-order-draft.txt';a.click();setTimeout(()=>URL.revokeObjectURL(a.href),500);toast('Order draft downloaded.')}};
const books=[['A quiet little escape','A cozy fiction story for slow afternoons.','#9d250e','✳'],['A different kind of day','A short collection of poems or reflections.','#777e58','❋'],['A page worth keeping','A creative essay or personal memoir.','#76513d','✦']];
function renderBooks(){$('#bookList').innerHTML=books.map(([n,d,c,s],i)=>({n,d,c,s,i})).filter(b=>!savedOnly||saved.includes(b.i)).map(({n,d,c,s,i})=>'<div class="book-row"><div class="book-cover" style="background:'+c+'">'+s+'</div><div><h3>'+n+'</h3><p>'+d+'</p></div><button class="save-book" data-book="'+i+'" aria-pressed="'+saved.includes(i)+'">'+(saved.includes(i)?'✓ Saved':'+ Save')+'</button></div>').join('')||'<p class="empty">No saved reading ideas yet.</p>';$('#savedCount').textContent=saved.length+' saved to your reading list';$('#readingToggle').textContent=savedOnly?'View all ↗':'View saved ↗';$('#readingToggle').setAttribute('aria-pressed',savedOnly);store()}
$('#readingToggle').onclick=()=>{savedOnly=!savedOnly;renderBooks()};
document.addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;if(b.dataset.category!==undefined){category=Number(b.dataset.category);renderMenu();$('#menuTabs').querySelector('[aria-selected=true]').focus()}if(b.dataset.add){cart[b.dataset.add]=(cart[b.dataset.add]||0)+1;renderCart();toast(b.dataset.add+' added to your bag')}if(b.dataset.minus){cart[b.dataset.minus]=Math.max(0,(cart[b.dataset.minus]||0)-1);renderCart()}if(b.dataset.go){document.getElementById(b.dataset.go).scrollIntoView({behavior:matchMedia('(prefers-reduced-motion: reduce)').matches?'instant':'smooth'});history.replaceState(null,'','#'+b.dataset.go)}if(b.dataset.book!==undefined){let i=Number(b.dataset.book);saved=saved.includes(i)?saved.filter(x=>x!==i):[...saved,i];renderBooks();toast(saved.includes(i)?'Saved to your reading list.':'Removed from your reading list.')}});
renderMenu();renderCart();renderBooks();
// Native scroll controls the camera. The courtyard film runs on its own clock.
const stage=$('.scene'),world=$('.world'),film=$('#garden'),pins=$('.pins');
const motion=matchMedia('(prefers-reduced-motion:reduce)');
const narrow=matchMedia('(max-width:760px),(max-aspect-ratio:4/5)');
const ids=['home','courtyard','menu','story','books'],stops=[0,5,14,28,39.95];
const dots=[...document.querySelectorAll('.route button')],panels=ids.map(id=>document.getElementById(id));
let still=motion.matches,playing=false,started=0,raf=0,last=0,position=0,goal=0,span,w,h,frames,active=-1;
const clamp=(x,a=0,b=1)=>Math.max(a,Math.min(b,x));
const ease=x=>clamp(x)**2*(3-2*clamp(x));
function request(){if(!raf)raf=requestAnimationFrame(draw)}
function read(){if(!playing)goal=40*clamp(scrollY/span);request()}
function measure(){
 w=stage.clientWidth;h=stage.clientHeight;span=Math.max(1,document.documentElement.scrollHeight-innerHeight);
 const small=narrow.matches&&!(w>h&&innerHeight<=495);
 // Source coordinates are in the original 1672 by 941 illustration.
 const frame=(cx,cy,scale,fx=.5,fy=.5)=>{
   const width=1672*scale,height=941*scale;
   return [clamp(w*fx-cx*scale,w-width,0),clamp(h*fy-cy*scale,h-height,0),width];
 };
 const size=Math.max(w,1.05*h);
 const sky=[(w-size)*.5,Math.max(h-size*941/1672,h*.48),size];
 // Keep the full width through both pullbacks. Favor the seating on wide screens.
 const spare=h-w*9/16;
 const full=[0,spare>=0?spare*.5:Math.min(0,spare+Math.min(-spare*.35,w*.011)),w];
 function detail(i,cx,cy,sw,sh){
   const p=panels[i];
   if(small){
     const space=Math.max(95,h-p.offsetHeight-61);
     const scale=Math.max(w/1672,(space+14)/830,Math.min(w/sw,space/sh));
     return [clamp(w*.5-cx*scale,w-1672*scale,0),Math.min(0,Math.max(space+14-941*scale,space*.5-cy*scale)),1672*scale];
   }
   const available=w-p.offsetWidth-(i===3?w*.05:0);
   const scale=Math.max(w/1672,h/941,Math.min(available/sw,h/sh));
   return frame(cx,cy,scale,i===2?1-available/(2*w):available/(2*w),.47);
 }
 const menu=detail(2,1290,493,735,704),table=detail(3,475,684,693,506),books=detail(4,368,466,548,416);
 frames=[[0,sky],[5,full],[6,full],[11,menu],[16,menu],[20,full],[25,table],[30,table],[35,books],[40,books]];
 read();
}
function draw(now){
 raf=0;
 if(playing){goal=Math.min(40,(now-started)/1000);scrollTo(0,span*goal/40);if(goal>=40)stop()}
 const dt=Math.min(65,now-last);last=now;
 position+=(goal-position)*(motion.matches||playing?1:1-Math.exp(-dt/102));
 if(Math.abs(position-goal)<.005)position=goal;
 const t=motion.matches?stops.reduce((a,b)=>Math.abs(position-a)<Math.abs(position-b)?a:b):position;
 const k=frames.findIndex(([end],i)=>i&&end>=t);
 const [a,A]=frames[k-1],[b,B]=frames[k],f=ease((t-a)/(b-a));
 const [x,y,size]=A.map((v,i)=>v+(B[i]-v)*f);
 const translate='translate3d('+x+'px,'+y+'px,0)';
 world.style.transform=translate+' scale('+size/3840+')';
 pins.style.width=size+'px';pins.style.height=size*941/1672+'px';pins.style.transform=translate;
 const lift=ease(t/3);
 $('.branches').style.transform='translateY('+(-lift*30)+'%)';
 $('.sky').style.transform='translateY('+(-lift*17)+'%)';
 $('.intro').style.transform='translateY('+(-lift*66)+'%)';
 $('.intro').style.opacity=1-ease(t/2.5);
 pins.style.opacity=ease((t-3.8)/1.2)*(1-ease((t-6)/1.2));
 const current=t<2.3?0:t>=4.4&&t<6.7?1:t>=10&&t<17?2:t>=24&&t<31?3:t>=34?4:-1;
 if(current!==active){
   active=current;stage.classList.toggle("overview",current===1);
   panels.forEach((p,i)=>{p.inert=i!==current;p.classList.toggle('active',i===current)});
   document.querySelectorAll('nav a').forEach(link=>link.setAttribute('aria-current',String(link.hash==='#'+ids[current])));
 }
 const chapter=t<3?0:t<8?1:t<18?2:t<22?1:t<32?3:4;
 dots.forEach((el,i)=>el.setAttribute('aria-current',String(i===chapter)));
 $('.progress').style.transform='scaleX('+position/40+')';
 if(playing||goal!==position)request();
}
function stop(){playing=false;$('.play').innerHTML='<b>▶</b><span>Play tour</span>'}
function jump(i){
 stop();scrollTo({top:span*stops[i]/40,behavior:motion.matches?'instant':'smooth'});
}
dots.forEach((el,i)=>{el.title=el.getAttribute('aria-label');el.onclick=()=>jump(i)});
document.querySelectorAll('a[href^="#"]').forEach(link=>link.onclick=e=>{
 e.preventDefault();jump(ids.indexOf(link.hash.slice(1)));
});
$('.play').onclick=()=>{
 if(playing){stop();read();return}
 if(goal>39.7)goal=0;
 started=performance.now()-goal*1000;playing=true;
 $('.play').innerHTML='<b>Ⅱ</b><span>Pause tour</span>';request();
};
function updateLive(){
 document.body.classList.toggle('still',still);
 $('.motion span').textContent=still?'Resume':'Live';
 $('.motion').setAttribute('aria-label',still?'Resume live effects':'Pause live effects');
 if(still||document.hidden)film.pause();
 else film.play().catch(()=>{if(!document.hidden&&film.paused){still=true;updateLive()}});
}
$('.motion').onclick=()=>{still=!still;updateLive()};
motion.addEventListener('change',()=>{stop();still=motion.matches;updateLive();measure()});
document.addEventListener('visibilitychange',()=>{if(document.hidden)stop();updateLive()});
for(const event of ['wheel','touchstart','keydown','pointerdown'])addEventListener(event,e=>{
 if(playing&&!$(".play").contains(e.target)){stop();read()}
},{passive:true});
document.querySelectorAll('[data-dialog]').forEach(b=>b.onclick=()=>{const dialog=$('#'+b.dataset.dialog);dialog.showModal();if(dialog.id==='journal')dialog.scrollTop=0});
document.querySelectorAll('dialog .close').forEach(b=>b.onclick=()=>b.closest('dialog').close());
document.querySelectorAll('dialog').forEach(d=>d.addEventListener('click',e=>{if(e.target===d&&!d.matches(':hover'))d.close()}));
addEventListener('scroll',read,{passive:true});
addEventListener('resize',measure);
const resize=new ResizeObserver(measure);[stage,...panels.slice(2)].forEach(p=>resize.observe(p));
measure();updateLive();
