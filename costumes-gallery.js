/* Costume catalog: static HTML stays usable while Pages CMS data loads. */
(()=>{
'use strict';
const grid=document.getElementById('costumes-grid');
const dialog=document.getElementById('costume-viewer');
if(!grid||!dialog)return;
const photo=dialog.querySelector('#costume-viewer-image');
const title=dialog.querySelector('#costume-viewer-title');
const count=dialog.querySelector('#costume-viewer-count');
const close=dialog.querySelector('.costume-viewer-close');
let cards=[...grid.querySelectorAll('.costume-card')],position=0,lastFocus=null,touchX=null;
const validImage=value=>typeof value==='string'&&/^images\/[a-zA-Z0-9_./-]+\.(?:webp|jpg|jpeg|png)$/i.test(value)&&!value.includes('..');
function show(n){
 cards=[...grid.querySelectorAll('.costume-card')];
 if(!cards.length)return;
 position=(n+cards.length)%cards.length;
 const card=cards[position];
 const src=card.dataset.image;
 if(!src||!src.startsWith('/images/'))return;
 photo.src=src;
 photo.alt=card.dataset.title;
 title.textContent=card.dataset.title;
 count.textContent=(position+1)+' / '+cards.length;
}
function openCard(card){
 cards=[...grid.querySelectorAll('.costume-card')];
 const i=cards.indexOf(card);
 if(i<0)return;
 lastFocus=document.activeElement;
 show(i);
 if(!dialog.open)dialog.showModal();
}
grid.addEventListener('click',event=>{
 const card=event.target.closest('.costume-card');
 if(!card||!grid.contains(card))return;
 if(event.metaKey||event.ctrlKey||event.altKey||event.shiftKey)return;
 event.preventDefault();
 openCard(card);
});
close.addEventListener('click',()=>dialog.close());
dialog.addEventListener('click',event=>{if(event.target===dialog)dialog.close();});
dialog.addEventListener('close',()=>{photo.removeAttribute('src');if(lastFocus?.isConnected)lastFocus.focus();});
dialog.querySelector('.costume-viewer-prev').addEventListener('click',()=>show(position-1));
dialog.querySelector('.costume-viewer-next').addEventListener('click',()=>show(position+1));
dialog.addEventListener('keydown',event=>{
 if(event.key==='ArrowRight'){event.preventDefault();show(position+1);}
 if(event.key==='ArrowLeft'){event.preventDefault();show(position-1);}
});
dialog.addEventListener('touchstart',event=>{touchX=event.changedTouches[0]?.clientX??null;},{passive:true});
dialog.addEventListener('touchend',event=>{
 if(touchX===null)return;
 const delta=(event.changedTouches[0]?.clientX??touchX)-touchX;touchX=null;
 if(Math.abs(delta)>50)show(position+(delta<0?1:-1));
},{passive:true});
fetch('/costumes-data.json',{cache:'no-store'}).then(r=>r.ok?r.json():Promise.reject(Error('CMS costumes unavailable')))
.then(data=>{
 if(!Array.isArray(data?.costumes)||!data.costumes.length)return;
 const items=data.costumes.filter(item=>item&&validImage(item.image)&&validImage(item.thumbnail)&&typeof item.title==='string'&&item.title.trim()).slice(0,100);
 if(!items.length)return;
 const existing=[...grid.querySelectorAll('.costume-card')].map(card=>[card.dataset.title,card.dataset.image,card.dataset.thumb].join('|'));
 const incoming=items.map(item=>[item.title,'/'+item.image,'/'+item.thumbnail].join('|'));
 if(JSON.stringify(existing)===JSON.stringify(incoming))return;
 const fragment=document.createDocumentFragment();
 items.forEach((item,i)=>{
   const a=document.createElement('a');a.className='costume-card';a.href='/'+item.image;
   a.dataset.title=item.title;a.dataset.image='/'+item.image;a.dataset.thumb='/'+item.thumbnail;
   a.setAttribute('aria-label','Посмотреть образ: '+item.title);
   const visual=document.createElement('span');visual.className='costume-visual';
   const image=document.createElement('img');image.src='/'+item.thumbnail;image.alt=item.title+' — костюмы НОГИ в РУКИ';
   image.loading=i<3?'eager':'lazy';image.decoding='async';image.width=312;image.height=556;
   visual.append(image);
   const label=document.createElement('span');label.className='costume-card-info';
   const b=document.createElement('strong');b.textContent=item.title;
   const arrow=document.createElement('span');arrow.textContent='↗';arrow.setAttribute('aria-hidden','true');
   label.append(b,arrow);a.append(visual,label);fragment.append(a);
 });
 grid.replaceChildren(fragment);
 const num=document.querySelector('.costume-intro-bottom span:first-child');
 if(num)num.textContent=items.length+' коллекций';
}).catch(()=>{});
})();
