/* Homepage copy from Pages CMS. Keep existing HTML and interactions as fallbacks. */
(()=>{
 'use strict';
 function start(){
  const root=document.querySelector('#home');
  if(!root)return;
  function text(el,value){
    if(el && typeof value==='string')el.textContent=value;
  }
  // Treat line breaks entered in CMS as visible breaks without inserting HTML from users.
  function multi(el,value){
    if(!el || typeof value!=='string')return;
    const parts=value.split(/\r?\n/),nodes=[];
    parts.forEach((part,i)=>{
      if(i)nodes.push(document.createElement('br'));
      nodes.push(document.createTextNode(part));
    });
    el.replaceChildren(...nodes);
  }
  function firstText(el,value){
    if(!el || typeof value!=='string')return;
    const child=[...el.childNodes].find(n=>n.nodeType===Node.TEXT_NODE);
    if(child)child.textContent=value+' ';
    else el.prepend(document.createTextNode(value+' '));
  }
  function heroHeading(h1,title,accent){
    if(!h1)return;
    const span=h1.querySelector(':scope > span');
    if(!span)return;
    if(typeof title==='string'){
      while(h1.firstChild && h1.firstChild!==span)h1.firstChild.remove();
      const parts=title.split(/\r?\n/);
      parts.forEach((part,i)=>{
        if(i)h1.insertBefore(document.createElement('br'),span);
        h1.insertBefore(document.createTextNode(part),span);
      });
      h1.insertBefore(document.createElement('br'),span);
    }
    multi(span,accent);
  }
  function apply(data){
    if(!data || typeof data!=='object')return;
    const hero=document.querySelector('#home .hero-copy');
    if(hero && data.hero){
      heroHeading(hero.querySelector('h1'),data.hero.title,data.hero.accent);
      text(hero.querySelector('p'),data.hero.description);
      text(hero.querySelector('a[data-request-open]'),data.hero.button);
      multi(document.querySelector('#home .hero-tag'),data.hero.tag);
    }
    const formats=document.querySelector('#formats');
    if(formats && data.formats){
      multi(formats.querySelector('.section-heading h2'),data.formats.title);
      if(Array.isArray(data.formats.cards)){
        [...formats.querySelectorAll('.formats > article.format')].forEach((card,i)=>{
          const row=data.formats.cards[i];
          if(!row)return;
          text(card.querySelector('.format-image-title span'),row.title);
          text(card.querySelector('strong'),row.subtitle);
          text(card.querySelector('p'),row.description);
          const button=card.querySelector('button.format-more');
          if(button && typeof row.button==='string'){
            const label=row.button.replace(/\s*↗[\uFE0E\uFE0F]?\s*$/u,'').trim();
            const ns='http://www.w3.org/2000/svg';
            const arrow=document.createElementNS(ns,'svg');
            for(const [key,value] of Object.entries({viewBox:'0 0 24 24',width:'16',height:'16',fill:'none',stroke:'currentColor','stroke-width':'2.2','stroke-linecap':'round','stroke-linejoin':'round','aria-hidden':'true'}))arrow.setAttribute(key,value);
            arrow.style.verticalAlign='-.18em';
            arrow.style.marginLeft='4px';
            const line=document.createElementNS(ns,'path');
            line.setAttribute('d','M7 17 17 7M8 7h9v9');
            arrow.append(line);
            button.replaceChildren(document.createTextNode(label+' '),arrow);
          }
          text(card.querySelector('.duration b'),row.duration);
        });
      }
    }
    const genres=document.querySelector('#genres');
    if(genres && data.genres){
      multi(genres.querySelector('.section-heading h2'),data.genres.title);
      firstText(genres.querySelector('.genre-all-toggle'),data.genres.button);
      const hint=genres.querySelector('.genre-swipe-hint');
      const hintText=hint && [...hint.childNodes].find(n=>n.nodeType===Node.TEXT_NODE);
      if(hintText && typeof data.genres.hint==='string')hintText.textContent=' '+data.genres.hint;
    }
    const gallery=document.querySelector('#gallery');
    if(gallery && data.gallery){
      multi(gallery.querySelector('.section-heading h2'),data.gallery.title);
      text(gallery.querySelector('.section-heading p'),data.gallery.description);
      firstText(gallery.querySelector('button.media-open'),data.gallery.button);
      text(gallery.querySelector('.media-entry p'),data.gallery.caption);
    }
    const price=document.querySelector('#price .price-feature');
    if(price && data.price){
      text(price.querySelector('.pf-meta'),data.price.eyebrow);
      text(price.querySelector('.pf-title'),data.price.title);
      text(price.querySelector('.pf-sub'),data.price.subtitle);
      firstText(price.querySelector('.pf-action'),data.price.button);
    }
    const contact=document.querySelector('#contacts .contact-finale-copy');
    if(contact && data.contacts){
      multi(contact.querySelector('h2'),data.contacts.title);
      text(contact.querySelector('p'),data.contacts.description);
      text(contact.querySelector('a[data-request-open]'),data.contacts.button);
    }
    if(data.seo){
      if(typeof data.seo.title==='string' && data.seo.title)document.title=data.seo.title;
      const desc=document.querySelector('meta[name="description"]');
      if(desc && typeof data.seo.description==='string')desc.content=data.seo.description;
    }
  }
  // Compact interactive price teaser; the existing button still opens the complete price modal.
  const priceButton=document.querySelector('#price .price-feature');
  if(priceButton&&!priceButton.querySelector('.pf-preview')){
    const preview=document.createElement('span');
    preview.className='pf-preview';
    const label=document.createElement('span');
    label.className='pf-preview-label';
    label.textContent='Стоимость в формате РАУС';
    preview.append(label);
    const rows=document.createElement('span');
    rows.className='pf-preview-rows';
    preview.append(rows);
    const more=document.createElement('span');
    more.className='pf-preview-more';
    more.setAttribute('aria-hidden','true');
    more.innerHTML='<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="m6 9 6 6 6-6"/></svg>';
    preview.append(more);
    const sub=priceButton.querySelector('.pf-sub');
    if(sub)sub.hidden=true;
    const action=priceButton.querySelector('.pf-action');
    if(action){
      firstText(action,'ПОЛНЫЙ ПРАЙС');
      action.querySelector('path')?.setAttribute('d','m6 9 6 6 6-6');
    }
    priceButton.setAttribute('aria-haspopup','dialog');
    function renderPrice(items){
      rows.replaceChildren();
      for(const item of items){
        const row=document.createElement('span');
        row.className='pf-preview-row';
        const name=document.createElement('span');
        name.textContent=item.name;
        const value=document.createElement('strong');
        value.textContent=item.price;
        row.append(name,value);rows.append(row);
      }
    }
    renderPrice([{name:'Ходулист',price:'9 000 ₽/час'},{name:'Жонглёр',price:'10 000 ₽/час'}]);
    priceButton.querySelector('.pf-action')?.before(preview);
    fetch('/price-data.json',{cache:'no-store'}).then(r=>{if(!r.ok)throw Error('Price data unavailable');return r.json()}).then(data=>{
      const items=data?.raus?.blocks?.filter(item=>item.type==='item'&&typeof item.name==='string'&&typeof item.price==='string').slice(0,2);
      if(items?.length===2)renderPrice(items);
    }).catch(()=>{});
    const style=document.createElement('style');
    style.textContent=`
      #price .price-feature{grid-template-columns:minmax(0,1fr) auto!important;gap:12px 24px!important;padding:12px 0 25px!important;}
      #price .pf-title{font-size:clamp(34px,5vw,58px)!important;grid-column:1/-1!important;}
      #price .pf-sub{display:none!important;}
      #price .pf-preview{display:block;grid-column:1;grid-row:auto;min-width:0;width:min(100%,560px);margin-top:5px;}
      #price .pf-preview-label{display:block;color:#68646a;font:600 12px/1.4 Arial,sans-serif;margin-bottom:8px;}
      #price .pf-preview-rows{display:grid;gap:0;border-top:1px solid #e6e2e0;}
      #price .pf-preview-row{display:flex;justify-content:space-between;align-items:baseline;gap:10px;padding:10px 0;border-bottom:1px solid #e6e2e0;font:500 15px/1.3 Arial,sans-serif;color:#18171b;}
      #price .pf-preview-row strong{font:800 16px/1.3 Arial,sans-serif;white-space:nowrap;}
      #price .pf-preview-more{display:flex;justify-content:center;align-items:center;width:100%;height:28px;color:#77716e;}
      #price .pf-preview-more svg{width:18px;height:18px;display:block;}
      #price .pf-action{grid-column:2!important;grid-row:2!important;align-self:end;justify-self:end;min-height:40px!important;padding:8px 0!important;margin:0!important;border:0!important;border-bottom:0!important;background:transparent!important;color:#171717!important;font:900 11px/1.2 Arial,Helvetica,sans-serif!important;letter-spacing:.07em!important;gap:16px!important;}
      #price .pf-action svg{width:17px!important;height:17px!important;color:currentColor!important;stroke-width:2.6!important;stroke-linecap:square!important;stroke-linejoin:miter!important;}
      #price .price-feature:hover .pf-action{color:#ed082c!important;}
      #price .price-feature:hover .pf-preview-more{color:#ed082c;}
      @media(max-width:600px){
        #price .price-feature{grid-template-columns:1fr!important;gap:9px!important;}
        #price .pf-title{font-size:clamp(34px,9vw,48px)!important;}
        #price .pf-preview,#price .pf-action{grid-column:1!important;grid-row:auto!important;}
        #price .pf-action{justify-self:end;margin-top:0!important;}
      }
    `;
    document.head.append(style);
  }
  fetch('/home-page-content.json',{cache:'no-store'})
    .then(r=>{if(!r.ok)throw new Error('Homepage CMS text unavailable');return r.json()})
    .then(apply)
    .catch(()=>{/* Original content remains visible and functional. */});
 }
 if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',start,{once:true});
 else start();
})();
