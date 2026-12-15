
(()=>{
  'use strict';
  const grid=document.getElementById('costumes-grid');
  const dialog=document.getElementById('costume-lightbox');
  if(!grid||!dialog)return;
  const image=dialog.querySelector('.costume-viewer-image');
  const name=dialog.querySelector('.costume-viewer-name');
  const count=dialog.querySelector('.costume-viewer-count');
  const close=dialog.querySelector('.costume-viewer-close');
  const prev=dialog.querySelector('.costume-viewer-prev');
  const next=dialog.querySelector('.costume-viewer-next');
  const safePath=(value)=>{
    if(typeof value!=='string')return null;
    const path=value.replace(/^\/+/,'').trim();
    if(!/^images\/[a-zA-Z0-9_./-]+\.(?:webp|jpg|jpeg|png)$/i.test(path)||path.includes('..'))return null;
    return '/'+path;
  };
  let costumes=[...grid.querySelectorAll('.costume-card')].map((card)=>{
    return {title:card.dataset.costumeTitle,image:card.getAttribute('href'),thumbnail:card.querySelector('img')?.getAttribute('src')};
  });
  let active=0,previousFocus=null,touchStart=null;
  function show(index){
    if(!costumes.length)return;
    active=(index+costumes.length)%costumes.length;
    const item=costumes[active];
    image.src=item.image;
    image.alt=item.title+' — костюм цирковой команды НОГИ в РУКИ';
    name.textContent=item.title;
    count.textContent=(active+1)+' / '+costumes.length;
  }
  grid.addEventListener('click',event=>{
    const card=event.target.closest('.costume-card[data-costume-index]');
    if(!card||!grid.contains(card))return;
    if(event.metaKey||event.ctrlKey||event.shiftKey||event.altKey)return;
    event.preventDefault();
    previousFocus=card;
    show(Number(card.dataset.costumeIndex));
    dialog.showModal();
    close.focus();
  });
  prev.addEventListener('click',()=>show(active-1));
  next.addEventListener('click',()=>show(active+1));
  close.addEventListener('click',()=>dialog.close());
  dialog.addEventListener('click',event=>{if(event.target===dialog)dialog.close();});
  dialog.addEventListener('close',()=>{
    image.removeAttribute('src');
    if(previousFocus?.isConnected)previousFocus.focus();
  });
  dialog.addEventListener('keydown',event=>{
    if(event.key==='ArrowRight'){event.preventDefault();show(active+1);}
    if(event.key==='ArrowLeft'){event.preventDefault();show(active-1);}
  });
  dialog.addEventListener('touchstart',event=>{
    touchStart=event.changedTouches?.[0]?.clientX??null;
  },{passive:true});
  dialog.addEventListener('touchend',event=>{
    if(touchStart===null)return;
    const dx=(event.changedTouches?.[0]?.clientX??touchStart)-touchStart;
    touchStart=null;
    if(Math.abs(dx)>55)show(active+(dx<0?1:-1));
  },{passive:true});
  const isMatching=(a,b)=>a.length===b.length&&a.every((x,i)=>x.title===b[i].title&&x.image===b[i].image&&x.thumbnail===b[i].thumbnail);
  function paint(list){
    if(isMatching(costumes,list))return;
    const fragment=document.createDocumentFragment();
    list.forEach((item,i)=>{
      const card=document.createElement('a');
      card.className='costume-card';card.dataset.costumeIndex=String(i);
      card.dataset.costumeTitle=item.title;
      card.href=item.image;card.setAttribute('aria-label','Открыть образ «'+item.title+'»');
      const visual=document.createElement('span');visual.className='costume-card-visual';
      const img=document.createElement('img');img.src=item.thumbnail;img.width=380;img.height=676;
      img.loading=i<3?'eager':'lazy';img.decoding='async';
      img.alt=item.title+' — костюмы цирковой команды НОГИ в РУКИ';
      if(item.thumbnail!==item.image)img.addEventListener('error',()=>{
        if(img.getAttribute('src')!==item.image)img.src=item.image;
      },{once:true});
      visual.appendChild(img);
      const caption=document.createElement('span');caption.className='costume-card-caption';
      const num=document.createElement('span');num.textContent=String(i+1).padStart(2,'0');
      const title=document.createElement('strong');title.textContent=item.title;
      const arrow=document.createElement('span');arrow.className='costume-card-arrow';arrow.innerHTML='<svg viewBox="0 0 24 24" width="21" height="21" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round"><path d="M5 19 19 5M8 5h11v11"/></svg>';arrow.setAttribute('aria-hidden','true');
      caption.append(num,title,arrow);card.append(visual,caption);fragment.appendChild(card);
    });
    grid.replaceChildren(fragment);
    costumes=list;
  }
  fetch('/costumes-data.json',{cache:'no-store'}).then(response=>{
    if(!response.ok)throw Error('Costume catalog not available');
    return response.json();
  }).then(data=>{
    const raw=Array.isArray(data?.costumes)?data.costumes:[];
    const list=raw.map(item=>{
      const image=safePath(item?.image);
      const thumbnail=safePath(item?.thumbnail);
      const title=typeof item?.title==='string'?item.title.trim():'';
      if(!image||!title)return null;
      const sameImage=!thumbnail||image.replace(/-thumb(?=\.)/,'')!==thumbnail.replace(/-thumb(?=\.)/,'');
      return {title,image,thumbnail:sameImage?image:thumbnail};
    }).filter(Boolean);
    if(list.length)paint(list);
  }).catch(error=>console.warn('Costume catalog: static cards are retained',error));
})();
