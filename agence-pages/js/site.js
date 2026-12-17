// Shared by every page: each block only runs when its element is on the page.
{
const $=s=>document.querySelector(s), $$=s=>document.querySelectorAll(s);
const still=matchMedia('(prefers-reduced-motion: reduce)').matches;
const hasIO='IntersectionObserver' in window;
requestAnimationFrame(()=>document.documentElement.classList.add('go'));
$('#year').textContent=new Date().getFullYear();

// home: the real site is drawn at desktop / phone width, then scaled to fit its frame (+17px hides its scrollbar)
const stage=$('.stage');
if(stage){
  const fit=f=>{const box=f.parentElement,k=box.clientWidth/+f.dataset.w;f.style.width=(+f.dataset.w+17)+'px';f.style.transform=`scale(${k})`;f.style.height=box.clientHeight/k+'px'};
  const ro=new ResizeObserver(es=>{for(const e of es)fit(e.target.querySelector('.fit'))});
  for(const f of stage.querySelectorAll('.fit')){fit(f);ro.observe(f.parentElement)}
  // the live site (~1.2 MB of images) loads after this page, once its frame is on screen; a screenshot stands in until then
  const loadLive=()=>{for(const f of stage.querySelectorAll('iframe[data-src]')){f.src=f.dataset.src;f.removeAttribute('data-src')}};
  addEventListener('load',()=>setTimeout(()=>{
    if(!hasIO)return loadLive();
    const o=new IntersectionObserver(es=>{if(es[0].isIntersecting){o.disconnect();loadLive()}});o.observe(stage);
  },1500));
}

// header hides going down, comes back going up
const nav=$('nav.top');let lastY=scrollY;
addEventListener('scroll',()=>{const y=scrollY;nav.classList.toggle('hide',y>lastY&&y>200);lastY=y},{passive:true});
nav.addEventListener('focusin',()=>nav.classList.remove('hide'));

// mobile menu: a modal <dialog> traps focus and closes on Escape by itself
const menu=$('#menu'),burger=$('.burger');
burger.addEventListener('click',()=>{menu.showModal();burger.setAttribute('aria-expanded','true')});
menu.addEventListener('close',()=>burger.setAttribute('aria-expanded','false'));
menu.addEventListener('click',e=>{if(e.target.closest('a,.close'))menu.close()});

if(!still&&hasIO){
  // headings rise from a mask line; blocks ease in once; content stays visible without JS
  const o=new IntersectionObserver(es=>{for(const e of es)if(e.isIntersecting){e.target.classList.add('in');o.unobserve(e.target)}},{threshold:.15});
  for(const h of $$('[data-split]')){h.innerHTML=`<span class="ln"><span>${h.innerHTML}</span></span>`;o.observe(h)}
  for(const el of $$('[data-r]')){el.classList.add('rv');o.observe(el)}
  const sc=$('#score');
  if(sc){const o2=new IntersectionObserver(es=>{if(es[0].isIntersecting){o2.disconnect();const t0=performance.now();const step=t=>{const k=Math.min(1,(t-t0)/1400);sc.textContent=Math.round(38*(1-(1-k)**3));if(k<1)requestAnimationFrame(step)};requestAnimationFrame(step)}},{threshold:.4});o2.observe(sc)}
}

// the dot follows the reader down the method steps
const track=$('.track');
if(track){
  const thread=$('.thread');let ticking=false;
  const follow=()=>{ticking=false;const r=track.getBoundingClientRect(),max=r.height-21;
    const p=Math.min(1,Math.max(0,(innerHeight*.55-r.top)/r.height));thread.style.setProperty('--y',8+p*max+'px')};
  addEventListener('scroll',()=>{if(!ticking){ticking=true;requestAnimationFrame(follow)}},{passive:true});follow();
}

// phones: the bottom bar hides while the page's own call to action or the footer is on screen
const dock=$('.dock');
if(dock&&hasIO){
  const seen=new Set();
  const od=new IntersectionObserver(es=>{for(const e of es)e.isIntersecting?seen.add(e.target):seen.delete(e.target);dock.classList.toggle('on',!seen.size)});
  for(const el of $$('.hero .acts, .phead .acts, .band, footer'))od.observe(el);
}

// swipe rows get dots that follow the card in view
for(const row of $$('.swipe')){
  const n=row.children.length,dots=document.createElement('div');dots.className='dots';dots.setAttribute('aria-hidden','true');
  dots.innerHTML='<i></i>'.repeat(n);row.after(dots);
  const mark=()=>{const w=row.children[0].offsetWidth+12,k=Math.min(n-1,Math.round(row.scrollLeft/w));[...dots.children].forEach((d,i)=>d.classList.toggle('on',i===k))};
  row.addEventListener('scroll',mark,{passive:true});mark();
}

// contact page: links like contact.html?demande=audit pre-select the request type
const form=$('form.big');
if(form){
  const need={creation:"Création d'un site",refonte:'Refonte de mon site',audit:'Audit gratuit de mon site',suivi:'Suivi mensuel'}[new URLSearchParams(location.search).get('demande')];
  if(need)for(const r of form.querySelectorAll('input[name=demande]'))r.checked=r.value===need;

  // sent to Netlify in the background, the button morphs into a loader then a check
  // shortcut: any http host that is not a Claude preview or localhost counts as live; adjust if hosted elsewhere than Netlify
  const live=location.protocol.startsWith('http')&&!/claude|anthropic|usercontent|localhost|127\.0\.0\.1/i.test(location.hostname);
  const btn=form.querySelector('.morph'),lbl=btn.querySelector('.lbl'),ok=form.querySelector('.ok');
  form.addEventListener('submit',async e=>{
    e.preventDefault();
    btn.style.width=btn.offsetWidth+'px';btn.offsetWidth;btn.style.width='52px';btn.dataset.state='sending';
    let sent=!live;
    if(live){try{sent=(await fetch('/',{method:'POST',headers:{'Content-Type':'application/x-www-form-urlencoded'},body:new URLSearchParams(new FormData(form))})).ok}catch{}}
    else await new Promise(r=>setTimeout(r,900));
    if(!sent){btn.dataset.state='';btn.style.width='';return form.submit()} // network failed: fall back to the normal post and the thank-you page
    lbl.textContent='Demande envoyée ✓';btn.dataset.state='done';
    btn.style.width='auto';const w=btn.offsetWidth+'px';btn.style.width='52px';btn.offsetWidth;btn.style.padding='0 26px';btn.style.width=w;
    ok.textContent=live?'Merci, on vous répond sous 24 h.':'Aperçu : rien n\'a été envoyé. Le formulaire marchera une fois le site en ligne.';
  });
}
}
