(()=>{
 const block=document.querySelector('[data-shipping]');
 if(!block)return;
 const box=document.getElementById('order'),wa=box.querySelector('a[href^="https://wa.me/"]'),tg=box.querySelector('a[href="https://t.me/gikst3d"]');
 const base=new URL(wa.href),original=(base.searchParams.get('text')||document.title).replace(/Город доставки:\s*$/,'').trim();
 const select=block.querySelector('select'),office=block.querySelector('input'),label=block.querySelector('label');
 function refresh(){
  const courier=select.value==='door';
  label.hidden=courier;
  const delivery=courier?'СДЭК до двери':'СДЭК, пункт выдачи '+(office.value.trim()||'(подберём вместе)');
  const msg=original+'\n'+delivery+'\nГород доставки: ';
  base.searchParams.set('text',msg);wa.href=base.href;
  tg.dataset.msg=msg;tg.href='https://t.me/gikst3d?text='+encodeURIComponent(msg);
 }
 select.addEventListener('change',refresh);office.addEventListener('input',refresh);refresh();
})();