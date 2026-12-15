/* Shared navigation and the swipeable costume catalog teaser on the homepage. */
(()=>{
'use strict';
const arrow='<svg viewBox="0 0 24 24" width="21" height="21" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m9 5 7 7-7 7"/></svg>';
const downArrow='<svg viewBox="0 0 24 24" width="19" height="19" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m7 10 5 5 5-5"/></svg>';
function ready(){
  const header=document.querySelector('header.top,header.site-head');
  if(header){
    for(const nav of header.querySelectorAll('nav.links,nav.mobile-menu-panel')){
      if(nav.querySelector('a[href="/kostyumy/"]'))continue;
      const link=document.createElement('a');
      link.href='/kostyumy/';link.textContent='Костюмы';
      const genres=nav.querySelector('a[href="#genres"],a[href="/#genres"]');
      const gallery=nav.querySelector('a[href="#gallery"],a[href="/#gallery"]');
      if(genres)genres.after(link);
      else if(gallery)gallery.before(link);
      else nav.appendChild(link);
      if(nav.classList.contains('mobile-menu-panel')){
        link.addEventListener('click',()=>{
          const menu=header.querySelector('.mobile-menu');
          if(menu)menu.open=false;
        });
      }
    }
  }
  const genres=document.getElementById('genres');
  const gallery=document.getElementById('gallery');
  if(!genres||!gallery)return;

  // Home sections: 01 formats, 02 genres, 03 costumes, 04 gallery,
  // 05 price, 06 contacts. Change only the displayed counters.
  const galleryNumber=gallery.querySelector('.eyebrow');
  if(galleryNumber?.textContent.trim()==='03')galleryNumber.textContent='04';
  const priceNumber=document.querySelector('#price .pf-meta');
  if(priceNumber && /^04\s*\//.test(priceNumber.textContent.trim())){
    priceNumber.textContent=priceNumber.textContent.replace(/^04(?=\s*\/)/,'05');
  }
  const contactNumber=document.querySelector('#contacts .eyebrow');
  if(contactNumber?.textContent.trim()==='05')contactNumber.textContent='06';

  if(document.getElementById('costumes-preview'))return;
  if(!document.querySelector('link[data-costumes-teaser]')){
    const stylesheet=document.createElement('link');
    stylesheet.rel='stylesheet';
    stylesheet.href='/costumes-teaser.css?v=20261215carousel03';
    stylesheet.dataset.costumesTeaser='1';
    document.head.appendChild(stylesheet);
  }
  const section=document.createElement('section');
  section.className='section costumes-preview';
  section.id='costumes-preview';
  section.setAttribute('aria-labelledby','costumes-preview-title');
  section.innerHTML='<div class="container">'
    +'<div class="eyebrow">03</div>'
    +'<div class="section-heading"><h2 id="costumes-preview-title">КОСТЮМЫ<br>И ОБРАЗЫ</h2></div>'
    +'<div class="costumes-preview-carousel">'
    +'<div class="costumes-preview-grid" id="costumes-preview-grid" role="region" aria-label="Костюмы, листайте вправо или влево" tabindex="0"></div>'
    +'<button class="costumes-preview-prev" type="button" aria-label="Предыдущие костюмы" hidden>'+arrow+'</button>'
    +'<button class="costumes-preview-next" type="button" aria-label="Следующие костюмы">'+arrow+'</button>'
    +'</div>'
    +'<div class="costumes-preview-bottom"><a class="costumes-preview-all" href="/kostyumy/">ВСЕ КОСТЮМЫ '+downArrow+'</a></div>'
    +'</div>';
  gallery.before(section);
  const grid=section.querySelector('#costumes-preview-grid');
  const prev=section.querySelector('.costumes-preview-prev');
  const next=section.querySelector('.costumes-preview-next');
  let signature='',scrollPending=false;
  const safeImage=value=>{
    if(typeof value!=='string')return null;
    const path=value.trim().replace(/^\/+/, '');
    if(!/^images\/[A-Za-z0-9_./-]+\.(?:webp|jpg|jpeg|png)$/i.test(path)||path.includes('..'))return null;
    return '/'+path;
  };
  const prepare=list=>(Array.isArray(list)?list:[]).map(item=>{
    const full=safeImage(item?.image);
    const thumbnail=safeImage(item?.thumbnail)||full;
    const title=typeof item?.title==='string'?item.title.trim():'';
    return full&&thumbnail&&title?{title,full,src:thumbnail}:null;
  }).filter(Boolean).slice(0,100);

  // Home-only catalogue: keep the canonical page as a real link, but open
  // a native modal for ordinary taps. Both views use the same CMS items.
  let catalogItems=[],selected=-1,previousFocus=null,previousOverflow='',catalogScroll=0;
  const dialog=document.createElement('dialog');
  dialog.id='costumes-catalog-dialog';
  dialog.setAttribute('aria-labelledby','costumes-catalog-title');
  dialog.innerHTML='<div class="cc-head"><div class="cc-heading"><div class="cc-kicker">НОГИ в РУКИ / КОСТЮМЫ</div><h2 id="costumes-catalog-title">КОСТЮМЫ И ОБРАЗЫ</h2></div><button class="cc-close" type="button" aria-label="Закрыть костюмы">×</button></div>'
    +'<div class="cc-grid"></div><div class="cc-view" hidden><button class="cc-back" type="button">← Все костюмы</button><div class="cc-stage"><button class="cc-prev" type="button" aria-label="Предыдущий костюм">‹</button><img alt=""><button class="cc-next" type="button" aria-label="Следующий костюм">›</button></div><div class="cc-count" aria-live="polite"></div></div>';
  document.body.appendChild(dialog);
  const css=document.createElement('style');
  css.textContent=`
#costumes-preview .costumes-preview-prev,#costumes-preview .costumes-preview-next{top:50%!important}
#costumes-catalog-dialog{position:fixed;inset:0;margin:auto;box-sizing:border-box;width:min(1150px,calc(100% - 40px));max-width:none;max-height:94dvh;padding:clamp(20px,3vw,38px);overflow:auto;overscroll-behavior:contain;color:#fff;background:rgba(20,20,25,.82);border:1px solid rgba(255,255,255,.2);border-radius:20px;box-shadow:0 28px 85px #0006,inset 0 1px 0 #ffffff1a;backdrop-filter:blur(12px) saturate(115%);-webkit-backdrop-filter:blur(12px) saturate(115%);font-family:Arial,Helvetica,sans-serif}
#costumes-catalog-dialog:not([open]){display:none!important}
#costumes-catalog-dialog::backdrop{background:rgba(13,12,15,.43);backdrop-filter:blur(3px);-webkit-backdrop-filter:blur(3px)}
#costumes-catalog-dialog [hidden]{display:none!important}
#costumes-catalog-dialog .cc-head{position:sticky;top:0;z-index:3;display:flex;align-items:flex-start;justify-content:space-between;gap:12px;margin-bottom:20px}
#costumes-catalog-dialog.cc-scrolled .cc-head{background:rgba(25,24,29,.94);border-radius:12px;box-shadow:0 6px 20px #0003;padding:10px}
#costumes-catalog-dialog .cc-kicker{color:#ff6078;font-size:11px;font-weight:800;letter-spacing:.1em}
#costumes-catalog-dialog h2{color:#fff;font-size:clamp(27px,4vw,46px);line-height:1.05;letter-spacing:-.045em;margin:12px 0 0;font-weight:900}
#costumes-catalog-dialog button{cursor:pointer;font-family:inherit}
#costumes-catalog-dialog .cc-close{position:sticky;top:0;flex:0 0 43px;width:43px;height:43px;display:grid;place-items:center;padding:0;border-radius:50%;border:1px solid #ffffffd1;background:rgba(250,248,249,.93);color:#161419;font-size:28px;line-height:1;box-shadow:0 8px 25px #0003}
#costumes-catalog-dialog .cc-grid{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:13px}
#costumes-catalog-dialog .cc-card{display:block;width:100%;padding:0;border:0;border-radius:12px;overflow:hidden;background:#f7f0ec}
#costumes-catalog-dialog .cc-card img{display:block;width:100%;height:auto;aspect-ratio:9/16;object-fit:contain}
#costumes-catalog-dialog .cc-back{color:#fff;background:transparent;border:1px solid #ffffff50;border-radius:30px;padding:10px 15px;font-size:13px;font-weight:800;margin:0 0 12px}
#costumes-catalog-dialog .cc-stage{display:flex;justify-content:center;align-items:center;gap:8px;position:relative}
#costumes-catalog-dialog .cc-stage img{display:block;max-width:100%;max-height:67dvh;width:auto;height:auto;object-fit:contain;border-radius:10px}
#costumes-catalog-dialog .cc-prev,#costumes-catalog-dialog .cc-next{position:absolute;top:50%;transform:translateY(-50%);width:38px;height:38px;display:grid;place-items:center;border:1px solid #ffffff50;border-radius:50%;background:#19191de6;color:#fff;font-size:28px;line-height:1;padding:0}
#costumes-catalog-dialog .cc-prev{left:0}#costumes-catalog-dialog .cc-next{right:0}
#costumes-catalog-dialog .cc-count{text-align:center;color:#fff;font-size:12px;margin-top:12px}
#costumes-catalog-dialog button:focus-visible{outline:2px solid #ff6078;outline-offset:3px}
html:has(#costumes-catalog-dialog[open]) .club-pointer{display:none!important}
@media(max-width:650px){#costumes-catalog-dialog{inset:auto 0 0;margin:0;width:100%;max-height:92dvh;border-radius:19px 19px 0 0;padding:23px 16px 30px;padding-bottom:max(30px,env(safe-area-inset-bottom))}#costumes-catalog-dialog .cc-grid{grid-template-columns:repeat(2,minmax(0,1fr));gap:8px}#costumes-catalog-dialog .cc-head{margin-bottom:18px}#costumes-catalog-dialog .cc-stage img{max-height:65dvh}}
`;
  document.head.appendChild(css);
  const catalogGrid=dialog.querySelector('.cc-grid'),view=dialog.querySelector('.cc-view');
  const viewImage=view.querySelector('img'),closeButton=dialog.querySelector('.cc-close');
  function renderCatalog(){
    const fragment=document.createDocumentFragment();
    catalogItems.forEach((item,i)=>{
      const button=document.createElement('button');
      button.type='button';button.className='cc-card';
      button.setAttribute('aria-label','Увеличить: '+item.title);
      const img=document.createElement('img');img.src=item.src;img.alt=item.title;
      img.width=380;img.height=676;img.loading=i<4?'eager':'lazy';img.decoding='async';
      if(item.src!==item.full)img.addEventListener('error',()=>{img.src=item.full},{once:true});
      button.appendChild(img);button.addEventListener('click',()=>showCostume(i));
      fragment.appendChild(button);
    });
    catalogGrid.replaceChildren(fragment);
  }
  function showCostume(i){
    if(!catalogItems.length)return;
    if(selected===-1)catalogScroll=dialog.scrollTop;
    selected=(i+catalogItems.length)%catalogItems.length;
    const item=catalogItems[selected];
    catalogGrid.hidden=true;view.hidden=false;
    viewImage.src=item.full;viewImage.alt=item.title;
    view.querySelector('.cc-count').textContent=(selected+1)+' / '+catalogItems.length;
    dialog.scrollTop=0;
  }
  function showCatalog(){
    const old=selected;selected=-1;view.hidden=true;catalogGrid.hidden=false;
    viewImage.removeAttribute('src');dialog.scrollTop=catalogScroll;
    if(old>=0)catalogGrid.children[old]?.focus({preventScroll:true});
  }
  function openCatalog(event,index=-1){
    if(event&&(event.defaultPrevented||event.button!==0||event.metaKey||event.ctrlKey||event.shiftKey||event.altKey))return;
    if(typeof dialog.showModal!=='function'||!catalogItems.length)return;
    if(event)event.preventDefault();
    if(dialog.open)return;
    previousFocus=event?.currentTarget||document.activeElement;
    previousOverflow=document.documentElement.style.overflow;
    document.querySelectorAll('details.mobile-menu[open]').forEach(menu=>menu.open=false);
    catalogScroll=0;selected=-1;view.hidden=true;catalogGrid.hidden=false;
    renderCatalog();
    dialog.showModal();document.documentElement.style.overflow='hidden';dialog.scrollTop=0;
    if(index>=0)showCostume(index);
    closeButton.focus({preventScroll:true});
  }
  dialog.addEventListener('scroll',()=>dialog.classList.toggle('cc-scrolled',dialog.scrollTop>8),{passive:true});
  closeButton.addEventListener('click',()=>dialog.close());
  dialog.addEventListener('click',event=>{
    if(event.target!==dialog)return;
    const r=dialog.getBoundingClientRect();
    if(event.clientX<r.left||event.clientX>r.right||event.clientY<r.top||event.clientY>r.bottom)dialog.close();
  });
  dialog.addEventListener('close',()=>{
    document.documentElement.style.overflow=previousOverflow;
    viewImage.removeAttribute('src');
    if(previousFocus?.closest('details.mobile-menu'))previousFocus=header?.querySelector('.mobile-menu > summary');
    previousFocus?.focus({preventScroll:true});
    previousFocus=null;selected=-1;
  });
  view.querySelector('.cc-back').addEventListener('click',showCatalog);
  view.querySelector('.cc-prev').addEventListener('click',()=>showCostume(selected-1));
  view.querySelector('.cc-next').addEventListener('click',()=>showCostume(selected+1));
  dialog.addEventListener('keydown',event=>{
    if(selected<0)return;
    if(event.key==='ArrowLeft'){event.preventDefault();showCostume(selected-1)}
    if(event.key==='ArrowRight'){event.preventDefault();showCostume(selected+1)}
  });
  let touchStart=null;
  viewImage.addEventListener('touchstart',event=>{touchStart=event.touches[0]?.clientX??null},{passive:true});
  viewImage.addEventListener('touchend',event=>{
    if(touchStart===null||selected<0)return;
    const delta=event.changedTouches[0].clientX-touchStart;touchStart=null;
    if(Math.abs(delta)>50)showCostume(selected+(delta<0?1:-1));
  },{passive:true});
  section.querySelector('.costumes-preview-all').addEventListener('click',event=>openCatalog(event));
  header?.querySelectorAll('a[href="/kostyumy/"]').forEach(link=>link.addEventListener('click',event=>openCatalog(event)));

  function updateControls(){
    const total=grid.scrollWidth,visible=grid.clientWidth;
    const max=Math.max(0,total-visible);
    const current=Math.max(0,Math.min(max,grid.scrollLeft));
    const scrollable=max>5;
    prev.hidden=!scrollable||current<5;
    next.hidden=!scrollable||current>max-5;
  }
  function scrollCards(step){
    const cards=[...grid.querySelectorAll('.costumes-preview-card')];
    if(cards.length<2)return;
    const first=cards[0].offsetLeft;
    const current=grid.scrollLeft;
    const offsets=cards.map(card=>card.offsetLeft-first);
    let target;
    if(step>0)target=offsets.find(value=>value>current+3);
    else target=offsets.filter(value=>value<current-3).pop();
    if(target==null)target=step>0?grid.scrollWidth-grid.clientWidth:0;
    const reduced=window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    grid.scrollTo({left:target,behavior:reduced?'auto':'smooth'});
  }
  prev.addEventListener('click',()=>scrollCards(-1));
  next.addEventListener('click',()=>scrollCards(1));
  grid.addEventListener('keydown',event=>{
    if(event.key==='ArrowRight'){event.preventDefault();scrollCards(1);}
    if(event.key==='ArrowLeft'){event.preventDefault();scrollCards(-1);}
  });
  grid.addEventListener('scroll',()=>{
    if(scrollPending)return;
    scrollPending=true;
    requestAnimationFrame(()=>{scrollPending=false;updateControls();});
  },{passive:true});
  window.addEventListener('resize',updateControls,{passive:true});
  function render(list){
    const items=prepare(list);
    if(!items.length)return;
    const nextSignature=JSON.stringify(items);
    if(signature===nextSignature)return;
    signature=nextSignature;
    catalogItems=items;
    if(dialog.open&&selected===-1)renderCatalog();
    const fragment=document.createDocumentFragment();
    items.forEach((item,i)=>{
      const link=document.createElement('a');
      link.className='costumes-preview-card';
      link.href='/kostyumy/';
      link.setAttribute('aria-label','Посмотреть все костюмы, включая '+item.title);
      const img=document.createElement('img');
      img.src=item.src;img.alt=item.title;
      img.loading=i<2?'eager':'lazy';img.decoding='async';
      img.width=380;img.height=676;
      if(item.src!==item.full){
        img.addEventListener('error',()=>{
          if(img.getAttribute('src')!==item.full)img.src=item.full;
        },{once:true});
      }
      link.append(img);
      link.addEventListener('click',event=>openCatalog(event,i));
      fragment.append(link);
    });
    grid.replaceChildren(fragment);
    grid.scrollLeft=0;
    requestAnimationFrame(updateControls);
  }
  // All cards appear immediately; CMS may later replace them with a new order.
  const fallback=
    [
      {
        "title": "Классическое шапито",
        "image": "images/costumes/classic-shapito.webp",
        "thumbnail": "images/costumes/classic-shapito-thumb.webp"
      },
      {
        "title": "Шахматный цирк",
        "image": "images/costumes/chess-circus.webp",
        "thumbnail": "images/costumes/chess-circus-thumb.webp"
      },
      {
        "title": "Цирковое кабаре",
        "image": "images/costumes/circus-cabaret.webp",
        "thumbnail": "images/costumes/circus-cabaret-thumb.webp"
      },
      {
        "title": "Зимние костюмы",
        "image": "images/costumes/winter-costumes.webp",
        "thumbnail": "images/costumes/winter-costumes-thumb.webp"
      },
      {
        "title": "Триколор",
        "image": "images/costumes/tricolor.webp",
        "thumbnail": "images/costumes/tricolor-thumb.webp"
      },
      {
        "title": "Чёрно-белая классика",
        "image": "images/costumes/black-white-classic.webp",
        "thumbnail": "images/costumes/black-white-classic-thumb.webp"
      },
      {
        "title": "Чёрно-красный цирк",
        "image": "images/costumes/black-red-circus.webp",
        "thumbnail": "images/costumes/black-red-circus-thumb.webp"
      },
      {
        "title": "Скоморохи",
        "image": "images/costumes/skomorokhi.webp",
        "thumbnail": "images/costumes/skomorokhi-thumb.webp"
      },
      {
        "title": "Пьеро",
        "image": "images/costumes/pierrot.webp",
        "thumbnail": "images/costumes/pierrot-thumb.webp"
      },
      {
        "title": "Новогодние эльфы",
        "image": "images/costumes/new-year-elves.webp",
        "thumbnail": "images/costumes/new-year-elves-thumb.webp"
      },
      {
        "title": "Золотая карусель",
        "image": "images/costumes/golden-carousel.webp",
        "thumbnail": "images/costumes/golden-carousel-thumb.webp"
      },
      {
        "title": "Неоновый цирк",
        "image": "images/costumes/neon-circus.webp",
        "thumbnail": "images/costumes/neon-circus-thumb.webp"
      }
    ];
  render(fallback);
  fetch('/costumes-data.json',{cache:'no-store'}).then(response=>{
    if(!response.ok)throw Error('Costume list unavailable');
    return response.json();
  }).then(data=>{
    if(Array.isArray(data?.costumes)&&data.costumes.length)render(data.costumes);
  }).catch(error=>console.warn('Costume catalogue uses local previews:',error));
}
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',ready,{once:true});
else ready();
})();
