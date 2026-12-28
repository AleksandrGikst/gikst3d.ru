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
 const enabled=["baikal","elbrus","sulakskiy-kanon","sverdlovskaya-oblast","bashkiria","moscow-oblast","dagestan","chechnya","zyuratkul","krym","georgia","azerbaydzhan","kamchatka","ladoga","belukha","respublika-altay","issyk-kul"].includes(location.pathname.split('/')[1]);
 let quote='';
 const priceText=(box.querySelector('.price-big')||document.querySelector('.facts span:nth-child(2)'))?.textContent.replace(/\s/g,'')||'';
 const price=/^\d+₽$/.test(priceText)?Number(priceText.slice(0,-1)):0;
 const money=value=>value.toLocaleString('ru-RU')+' ₽';
 const size=Array.from(document.querySelectorAll('dt')).find(d=>d.textContent.trim()==='Размер')?.nextElementSibling?.textContent || document.querySelector('.facts span')?.textContent || '';
 if(/^\s*29\s*[×хx]\s*29\s*см\s*$/i.test(size)||(!size&&/29\s*[×хx]\s*29\s*см/i.test(original))){
  if(enabled&&price===5900){
   const note=block.querySelector('small');
   if(note)note.textContent='Для оплаты картой или СБП рассчитайте доставку и заполните форму. Если нужна помощь с выбором ПВЗ, напишите нам до оплаты.';
   office.placeholder='Код ПВЗ с карты СДЭК';
   const old=box.querySelector('details.gik-order');if(old?.style)old.style.display='none';
   const info=box.querySelector('.order-note');if(info&&info.innerHTML)info.innerHTML=info.innerHTML.replace('Доставка из Челябинска оплачивается отдельно.','Доставка из Челябинска включается в итоговую сумму после расчёта.');
  }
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
      total.textContent='Карта с доставкой · '+money(price+rate.rub);
      status.append(total,'Карта — '+money(price)+'. Доставка — '+money(rate.rub)+'.');
      const endpoint=enabled&&price===5900?'https://functions.yandexcloud.net/d4efjkh4bhe23luhp193':'';
      if(endpoint&&/^https:\/\/functions\.yandexcloud\.net\/[a-z0-9]+$/.test(endpoint)){
        const form=document.createElement('form');
        form.style.cssText='display:grid;gap:12px;margin:16px 0;min-width:0';form.className='ym-disable-keys';
        form.innerHTML='<label>Имя и фамилия<input required name="recipient" autocomplete="name" minlength="3" maxlength="100" class="ym-disable-keys"></label><label>Телефон<input type="tel" class="ym-disable-keys" name="phone" required autocomplete="tel" placeholder="+7 900 000-00-00"></label>'+(door?'<label>Город, улица, дом и квартира<input name="address" class="ym-disable-keys" required minlength="5" maxlength="200" autocomplete="street-address"></label>':'<p>Укажите код пункта выдачи в поле выше.</p>')+'<label><input type="checkbox" required style="width:auto"> Принимаю <a href="/oferta/" target="_blank" rel="noopener">оферту</a></label><label><input type="checkbox" required style="width:auto"> Согласен на обработку данных для оформления и доставки заказа</label><button type="submit">Перейти к оплате · '+money(price+rate.rub)+'</button><p role="alert"></p>';
        status.append(form);
        const pay=form.querySelector('button'),notice=form.querySelector('[role=alert]');
        pay.style.cssText=button.style.cssText;
        form.onsubmit=async e=>{
          e.preventDefault();if(pay.disabled||request!==current||current.signal.aborted)return;
          const destination=door?form.elements.address.value.trim():office.value.trim().toUpperCase();
          const phone=form.elements.phone.value.replace(/\D/g,'').replace(/^8/,'7');
          if(!/^7\d{10}$/.test(phone)){notice.textContent='Укажите телефон с кодом +7.';return}
          if(!door&&!/^[A-Z0-9_-]{3,24}$/.test(destination)){notice.textContent='Проверьте код ПВЗ.';office.focus();return}
          const data={item:location.pathname.split('/')[1],zip:zip.value,delivery:door?'door':'point',destination,name:form.elements.recipient.value.trim(),phone:'+'+phone,consent:true,total:Math.round((price+rate.rub)*100)};
          let leaving=false;pay.disabled=true;notice.textContent='Проверяем тариф СДЭК…';
          const controls=[...form.elements,office,select,zip,button];controls.forEach(x=>x.disabled=true);
          try{
            const r=await fetch(endpoint,{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(data),signal:AbortSignal.timeout(40000),redirect:'error'});
            if(r.status===409){notice.textContent='Стоимость изменилась. Рассчитайте доставку заново.';return}
            if(!r.ok)throw Error();
            const p=await r.json();
            if(p.MerchantLogin!=='gikst3d'||!/^\d+$/.test(p.InvId)||p.OutSum!==(data.total/100).toFixed(2)||!/^\w{32}$/.test(p.SignatureValue))throw Error();
            const target=document.createElement('form');target.method='POST';target.action='https://auth.robokassa.ru/Merchant/Index.aspx';
            for(const k of ['MerchantLogin','InvId','OutSum','SignatureValue']){
              const input=document.createElement('input');input.type='hidden';input.name=k;input.value=p[k];target.append(input);
            }
            document.body.append(target);hit('payment_open');target.submit();leaving=true;pay.textContent='Переходим к оплате…';return;
          }catch{notice.textContent='Не удалось перейти к оплате. Свяжитесь с нами для проверки заказа.'}
          finally{if(!leaving)controls.forEach(x=>x.disabled=false)}
        };
      }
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
