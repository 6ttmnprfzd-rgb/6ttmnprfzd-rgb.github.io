/* Shared navigation and the swipeable costume catalog teaser on the homepage. */
(()=>{
'use strict';
const arrow='<svg viewBox="0 0 24 24" width="21" height="21" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m9 5 7 7-7 7"/></svg>';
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
    +'<div class="costumes-preview-progress" aria-hidden="true"><span></span></div>'
    +'<div class="costumes-preview-bottom"><a class="costumes-preview-all" href="/kostyumy/">ВСЕ КОСТЮМЫ '+arrow+'</a></div>'
    +'</div>';
  gallery.before(section);
  const grid=section.querySelector('#costumes-preview-grid');
  const prev=section.querySelector('.costumes-preview-prev');
  const next=section.querySelector('.costumes-preview-next');
  const indicator=section.querySelector('.costumes-preview-progress span');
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
  function updateControls(){
    const total=grid.scrollWidth,visible=grid.clientWidth;
    const max=Math.max(0,total-visible);
    const current=Math.max(0,Math.min(max,grid.scrollLeft));
    const scrollable=max>5;
    prev.hidden=!scrollable||current<5;
    next.hidden=!scrollable||current>max-5;
    indicator.style.width=scrollable
      ? Math.min(100,Math.max(8,100*(current+visible)/total))+'%'
      :'100%';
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
      const caption=document.createElement('span');
      const number=document.createElement('span');
      number.textContent=String(i+1).padStart(2,'0');
      const label=document.createElement('strong');label.textContent=item.title;
      caption.append(number,label);
      link.append(img,caption);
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
