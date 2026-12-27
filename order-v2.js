(()=>{
 const hit=(event)=>{try{if(typeof window.ym==='function'){
 const item=location.pathname;
 ym(114006332,'params',{shop:{[event]:item}});
 ym(114006332,'reachGoal',event,{item});
 }}catch{}};
 document.addEventListener('click',e=>{
 const a=e.target.closest('a');if(!a)return;
 const h=a.hostname;
 if(/(^|\.)ozon\.ru$/.test(h))hit('shop_ozon');
 if(h==='market.yandex.ru')hit('shop_market');
 if(a.matches('.gik-pay'))hit('payment_open');
 if(a.closest('.item')&&h===location.hostname)hit('catalog_product');
 },true);
 const block=document.querySelector('[data-shipping]');
 if(!block)return;
 hit('product_view');
 if('IntersectionObserver' in window){
 const io=new IntersectionObserver(entries=>{if(entries.some(e=>e.isIntersecting)){hit('shipping_view');io.disconnect()}});
 io.observe(block);
 }

 const box=document.getElementById('order'),wa=box.querySelector('a[href^="https://wa.me/"]'),tg=box.querySelector('a[href="https://t.me/gikst3d"]');
 const base=new URL(wa.href),original=(base.searchParams.get('text')||document.title).replace(/Город доставки:\s*$/,'').trim();
 const select=block.querySelector('select'),office=block.querySelector('input'),label=block.querySelector('label');
 let quote='';
 const priceText=(box.querySelector('.price-big')||document.querySelector('.facts span:nth-child(2)'))?.textContent.replace(/\s/g,'')||'';
 const price=/^\d+₽$/.test(priceText)?Number(priceText.slice(0,-1)):0;
 const money=value=>value.toLocaleString('ru-RU')+' ₽';
 const size=Array.from(document.querySelectorAll('dt')).find(d=>d.textContent.trim()==='Размер')?.nextElementSibling?.textContent || document.querySelector('.facts span')?.textContent || '';
 if(/^\s*29\s*[×хx]\s*29\s*см\s*$/i.test(size)||(!size&&/29\s*[×хx]\s*29\s*см/i.test(original))){
  const panel=document.createElement('div');
  panel.innerHTML='<label>Индекс получателя<input class="ym-disable-keys" inputmode="numeric" autocomplete="postal-code" maxlength="6" placeholder="Например, 101000"></label><button type="button" style="border:0;border-radius:10px;padding:12px 16px;background:#215440;color:white;font:inherit;cursor:pointer;margin:8px 0">Рассчитать доставку</button><div role="status" style="line-height:1.5;margin-bottom:8px"></div>';
  block.insertBefore(panel,block.querySelector('small'));
  const zip=panel.querySelector('input'),button=panel.querySelector('button'),status=panel.querySelector('[role=status]');
  let request;
  function reset(){
   request?.abort();request=null;button.disabled=false;
   quote='';status.textContent='';refresh();
  }
  zip.addEventListener('input',reset);
  select.addEventListener('change',()=>{
   if(quote||button.disabled)calculate();else reset();
  });
  async function calculate(){
   reset();
   if(!/^[1-9][0-9]{5}$/.test(zip.value)){
    hit('shipping_invalid');status.textContent='Введите шесть цифр почтового индекса.';zip.focus();return;
   }
   const current=request=new AbortController(),door=select.value==='door';
   const timer=setTimeout(()=>current.abort(),21000);
   hit('shipping_start');button.disabled=true;status.textContent='Уточняем тариф СДЭК…';
   try{
    const response=await fetch('https://functions.yandexcloud.net/d4etjce5hkrjc9l5vf8r?to='+zip.value,{signal:current.signal,credentials:'omit'});
    if(!response.ok)throw Error();
    const rate=(await response.json()).rates.find(r=>r.code===(door?137:136));
    if(request!==current)return;
    if(!rate||!Number.isFinite(rate.rub)||rate.rub<=0||rate.minDays<0||rate.maxDays<rate.minDays||![rate.minDays,rate.maxDays].every(Number.isInteger))throw Error();
    const days=rate.minDays===rate.maxDays?rate.minDays:rate.minDays+'–'+rate.maxDays;
    quote='Индекс '+zip.value+' · примерно '+rate.rub.toLocaleString('ru-RU')+' ₽ · '+days+' дн. после отправки';
    hit('shipping_success');status.textContent=(door?'До двери':'До ПВЗ')+' · '+quote;
    if(price){
      const total=document.createElement('strong');
      total.style.display='block';
      total.textContent='Карта с доставкой ≈ '+money(price+rate.rub);
      status.append(total,'Карта — '+money(price)+'. Доставка оплачивается отдельно.');
    }
    refresh();
   }catch{
    if(request===current)hit('shipping_error');if(request===current)status.textContent='Не удалось получить тариф. Проверьте индекс или напишите нам для расчёта.';
   }finally{
    clearTimeout(timer);
    if(request===current)button.disabled=false;
   }
  }
  button.addEventListener('click',calculate);
  zip.addEventListener('keydown',e=>{if(e.key==='Enter'&&!button.disabled){e.preventDefault();calculate()}});
 }
 function refresh(){
  const courier=select.value==='door';
  label.hidden=courier;
  const delivery=courier?'СДЭК до двери':'СДЭК, пункт выдачи '+(office.value.trim()||'(подберём вместе)');
  const msg=original+'\n'+delivery+(quote?'\n'+quote:'')+'\nГород доставки: ';
  base.searchParams.set('text',msg);wa.href=base.href;
  tg.dataset.msg=msg;tg.href='https://t.me/gikst3d?text='+encodeURIComponent(msg);
 }
 select.addEventListener('change',refresh);office.addEventListener('input',refresh);refresh();
})();