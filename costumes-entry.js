/* Homepage preview for the costume catalog. On costume pages this script does nothing. */
(()=>{
'use strict';
const gallery=document.getElementById('gallery');
if(!gallery||document.getElementById('costumes'))return;
const section=document.createElement('section');
section.id='costumes';
section.className='costumes-home-preview';
section.setAttribute('aria-labelledby','costumes-home-heading');
section.innerHTML='<div class="costumes-home-inner"><div class="costumes-home-intro"><div><p class="costumes-home-kicker">НОГИ в РУКИ / ОБРАЗЫ</p><h2 id="costumes-home-heading">КОСТЮМЫ <span>И ОБРАЗЫ</span></h2><p class="costumes-home-text">Выберите стиль, который подойдёт атмосфере вашего мероприятия.</p></div><a class="costumes-home-all" href="/kostyumy/">Все костюмы <span aria-hidden="true">↗</span></a></div><div class="costumes-home-cards" aria-label="Примеры костюмов"></div></div>';
gallery.before(section);
const style=document.createElement('style');
style.textContent=[
  '#costumes.costumes-home-preview{padding:55px 0 56px;background:#faf9f6;color:#111114;border-top:1px solid #eae5e2}',
  '#costumes .costumes-home-inner{width:min(1120px,calc(100% - 64px));margin:0 auto}',
  '#costumes .costumes-home-intro{display:flex;align-items:flex-end;justify-content:space-between;gap:25px;margin-bottom:26px}',
  '#costumes .costumes-home-kicker{font:900 11px/1.3 Arial,sans-serif;letter-spacing:.13em;color:#ed082c;margin:0 0 12px}',
  '#costumes .costumes-home-intro h2{font:950 clamp(34px,4.7vw,61px)/.97 Arial,sans-serif;letter-spacing:-.06em;margin:0}',
  '#costumes .costumes-home-intro h2 span{color:#ed082c}',
  '#costumes .costumes-home-text{font:400 14px/1.5 Arial,sans-serif;max-width:460px;margin:17px 0 0;color:#575158}',
  '#costumes .costumes-home-all{display:flex;align-items:center;gap:18px;padding:13px 18px;border:1px solid #19181c;border-radius:999px;font:800 12px/1.3 Arial,sans-serif;text-decoration:none;color:#18171a;white-space:nowrap;transition:background .2s}',
  '#costumes .costumes-home-all:hover{background:#e8e4e0}',
  '#costumes .costumes-home-all span{color:#ed082c;font-size:22px}',
  '#costumes .costumes-home-cards{display:grid;grid-template-columns:repeat(3,minmax(0,195px));gap:16px}',
  '#costumes .costumes-home-card{display:block;color:#222;text-decoration:none;min-width:0}',
  '#costumes .costumes-home-photo{display:block;aspect-ratio:9/16;border-radius:10px;background:#f6eeeb;overflow:hidden}',
  '#costumes .costumes-home-photo img{width:100%;height:100%;object-fit:contain;display:block}',
  '#costumes .costumes-home-caption{display:flex;justify-content:space-between;align-items:center;padding:11px 1px 3px;gap:5px;font:800 12px/1.3 Arial,sans-serif}',
  '#costumes .costumes-home-caption span:last-child{color:#ed082c;font-size:18px}',
  '@media(max-width:650px){#costumes.costumes-home-preview{padding:38px 0 40px}#costumes .costumes-home-inner{width:calc(100% - 32px)}#costumes .costumes-home-intro{display:block}#costumes .costumes-home-intro h2{font-size:clamp(34px,9vw,48px)}#costumes .costumes-home-all{display:inline-flex;margin-top:19px}#costumes .costumes-home-cards{grid-template-columns:repeat(3,minmax(0,1fr));gap:8px}#costumes .costumes-home-caption{font-size:10px;display:block;padding-top:7px}#costumes .costumes-home-caption span:last-child{display:none}}'
].join('');
document.head.appendChild(style);
const grid=section.querySelector('.costumes-home-cards');
const defaults=[
{title:'Классическое шапито',thumbnail:'images/costumes/classic-shapito-thumb.webp'},
{title:'Шахматный цирк',thumbnail:'images/costumes/chess-circus-thumb.webp'},
{title:'Цирковое кабаре',thumbnail:'images/costumes/circus-cabaret-thumb.webp'}
];
const safe=value=>typeof value==='string'&&/^images\/[A-Za-z0-9_./-]+\.(?:webp|jpg|jpeg|png)$/i.test(value)&&!value.includes('..');
function draw(items){
  const fragment=document.createDocumentFragment();
  items.slice(0,3).forEach(item=>{
    if(!item||!safe(item.thumbnail)||typeof item.title!=='string')return;
    const link=document.createElement('a');link.className='costumes-home-card';link.href='/kostyumy/';
    link.setAttribute('aria-label','Смотреть костюмы: '+item.title);
    const media=document.createElement('span');media.className='costumes-home-photo';
    const image=document.createElement('img');image.src='/'+item.thumbnail;image.alt=item.title+' — образы команды НОГИ в РУКИ';
    image.loading='lazy';image.decoding='async';image.width=312;image.height=556;media.appendChild(image);
    const caption=document.createElement('span');caption.className='costumes-home-caption';
    const title=document.createElement('strong');title.textContent=item.title;
    const arrow=document.createElement('span');arrow.textContent='↗';arrow.setAttribute('aria-hidden','true');
    caption.append(title,arrow);link.append(media,caption);fragment.appendChild(link);
  });
  if(fragment.childNodes.length)grid.replaceChildren(fragment);
}
draw(defaults);
fetch('/costumes-data.json',{cache:'no-store'}).then(r=>r.ok?r.json():Promise.reject(Error('Costumes data missing'))).then(data=>{
 const items=Array.isArray(data?.costumes)?data.costumes:[];
 const valid=items.filter(item=>item&&typeof item.title==='string'&&safe(item.thumbnail||item.image));
 if(valid.length)draw(valid.map(item=>({...item,thumbnail:item.thumbnail||item.image})));
}).catch(()=>{});
})();
