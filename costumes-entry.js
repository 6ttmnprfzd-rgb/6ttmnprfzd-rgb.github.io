
/* Shared costume navigation and a compact homepage preview. */
(()=>{
  'use strict';
  function ready(){
    const header=document.querySelector('header.top,header.site-head');
    if(header){
      for(const nav of header.querySelectorAll('nav.links,nav.mobile-menu-panel')){
        if(nav.querySelector('a[href="/kostyumy/"]'))continue;
        const link=document.createElement('a');
        link.href='/kostyumy/';
        link.textContent='Костюмы';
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
    const genreSection=document.getElementById('genres');
    const gallerySection=document.getElementById('gallery');
    if(!genreSection||!gallerySection||document.getElementById('costumes-preview'))return;
    if(!document.querySelector('link[data-costumes-teaser]')){
      const css=document.createElement('link');
      css.rel='stylesheet';css.href='/costumes-teaser.css?v=20261215';
      css.dataset.costumesTeaser='1';
      document.head.appendChild(css);
    }
    const section=document.createElement('section');
    section.className='section costumes-preview';
    section.id='costumes-preview';
    section.setAttribute('aria-labelledby','costumes-preview-title');
    section.innerHTML='<div class="container"><div class="costumes-preview-heading"><div><p class="costumes-preview-label">НОГИ В РУКИ / КОСТЮМЫ И ОБРАЗЫ</p><h2 id="costumes-preview-title">КОСТЮМЫ <span>И ОБРАЗЫ</span></h2><p class="costumes-preview-lead">У каждого мероприятия своя атмосфера. Посмотрите, в каких образах могут выступать наши артисты.</p></div><a class="costumes-preview-all" href="/kostyumy/">Все костюмы <span aria-hidden="true">↗</span></a></div><div class="costumes-preview-grid" id="costumes-preview-grid"></div><a class="costumes-preview-mobile-link" href="/kostyumy/">Смотреть все костюмы <span aria-hidden="true">↗</span></a></div>';
    gallerySection.before(section);
    const grid=section.querySelector('#costumes-preview-grid');
    const safeImage=path=>{
      if(typeof path!=='string')return null;
      path=path.trim().replace(/^\/+/,'');
      if(!/^images\/[A-Za-z0-9_./-]+\.(?:webp|jpg|jpeg|png)$/i.test(path)||path.includes('..'))return null;
      return '/'+path;
    };
    function render(picks){
    const fragment=document.createDocumentFragment();
    picks.forEach((item,i)=>{
      const a=document.createElement('a');
      a.className='costumes-preview-card';a.href='/kostyumy/';
      a.setAttribute('aria-label','Смотреть костюмы: '+item.title);
      const img=document.createElement('img');
      img.src=item.src;img.alt=item.title;
      img.loading='lazy';img.decoding='async';img.width=380;img.height=676;
      if(item.src!==item.full)img.addEventListener('error',()=>{if(img.getAttribute('src')!==item.full)img.src=item.full;},{once:true});
      const caption=document.createElement('span');
      const number=document.createElement('span');number.textContent='0'+(i+1);
      const label=document.createElement('strong');label.textContent=item.title;
      caption.append(number,label);
      a.append(img,caption);fragment.appendChild(a);
    });
    grid.replaceChildren(fragment);
    }
    // Draw three ready-to-use thumbnails before waiting for the CMS response.
    render([
      {title:'Классическое шапито',full:'/images/costumes/classic-shapito.webp',src:'/images/costumes/classic-shapito-thumb.webp'},
      {title:'Чёрно-белая классика',full:'/images/costumes/black-white-classic.webp',src:'/images/costumes/black-white-classic-thumb.webp'},
      {title:'Неоновый цирк',full:'/images/costumes/neon-circus.webp',src:'/images/costumes/neon-circus-thumb.webp'}
    ]);
    fetch('/costumes-data.json',{cache:'no-store'})
      .then(response=>{if(!response.ok)throw Error('Costume list unavailable');return response.json();})
      .then(data=>{
        const entries=Array.isArray(data?.costumes)?data.costumes:[];
        const safe=entries.map(item=>{
          const full=safeImage(item?.image);
          const thumb=safeImage(item?.thumbnail);
          const title=typeof item?.title==='string'?item.title.trim():'';
          if(!full||!title)return null;
          return {title,full,src:thumb||full};
        }).filter(Boolean);
        if(!safe.length)return;
        const picks=[safe[0],safe[Math.floor((safe.length-1)/2)],safe[safe.length-1]].filter((item,i,array)=>array.indexOf(item)===i);
        render(picks);
      }).catch(error=>console.warn('Costume preview unavailable',error));
  }
  if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',ready,{once:true});
  else ready();
})();
