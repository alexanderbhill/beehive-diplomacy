(() => {
  const $=s=>document.querySelector(s);
  const clock=new Intl.DateTimeFormat('en-US',{hour:'numeric', minute:'2-digit',timeZone:'America/Denver'});
  function minute(){$('#utah-time').textContent=clock.format(new Date())}
  minute();setInterval(minute,30000);
  document.querySelectorAll('.turns').forEach(group=>{
    const row=document.getElementById(group.dataset.for);
    const [prev,next]=group.querySelectorAll('button');
    function refresh(){
      const end=row.scrollWidth-row.clientWidth;
      prev.disabled=row.scrollLeft<2;next.disabled=row.scrollLeft>=end-2;
    }
    function turn(sign){
      const [a,b]=row.children;
      const increment=b.offsetLeft-a.offsetLeft;
      row.scrollBy({left:sign*increment*maxStep(),behavior:matchMedia('(prefers-reduced-motion:reduce)').matches?'instant':'smooth'});
      function maxStep(){return row.id==='timeline'?Math.max(1,Math.floor(row.clientWidth/increment)):1}
    }
    prev.onclick=()=>turn(-1);next.onclick=()=>turn(1);
    row.addEventListener('scroll',refresh,{passive:true});new ResizeObserver(refresh).observe(row);refresh();
  });
  const credits=$('#credit-dialog');
  $('#show-credits').onclick=()=>{
    document.getElementById('credit-list').innerHTML='<p>Utah panorama and food illustration created with generative AI. Globe relief and boundaries from <a href="https://www.naturalearthdata.com/" target="_blank" rel="noopener">Natural Earth</a>.</p>'+
    Object.entries(EDITION_IMAGES).map(([kind,list])=>'<h3>'+(kind==='features'?'Story photographs':'Portraits')+'</h3>'+Object.entries(list).map(([id,x])=>
      `<div><img loading="lazy" src="/${kind}/${x.file}" alt=""><p>${x.name||x.alt}<br><a href="${x.source}" target="_blank" rel="noopener">${x.credit}</a> · ${x.licenseUrl?'<a target="_blank" rel="noopener" href="'+x.licenseUrl+'">'+x.license+'</a>':x.license}</p></div>`).join('')).join('');
    credits.showModal();credits.scrollTop=0;
  };
  credits.querySelector('button').onclick=()=>credits.close();
  // Keep the keyboard inside the frontmost panel and return focus to its opener.
  const layers=['#drawer','#search','#feedback'].map($).filter(Boolean);
  function active(){return layers.findLast(x=>x.id==='drawer'?x.classList.contains('open'):!x.hidden)}
  let opener=null;
  document.addEventListener('focusin',e=>{if(!active()&&!credits.open)opener=e.target});
  const update=()=>{
    const cur=active();
    for (const n of document.querySelectorAll('body>header,body>main,body>footer'))n.inert=!!cur;
    for (const n of layers)n.inert=n!==cur&&(n.id!=='drawer'||!n.classList.contains('open')||!!cur);
    if(cur&&!cur.contains(document.activeElement))cur.querySelector('textarea,input,button')?.focus();
    if(!cur&&opener?.isConnected&&document.activeElement===document.body)opener.focus({preventScroll:true});
  };
  for(const n of layers){
    new MutationObserver(update).observe(n,{attributes:true,attributeFilter:['class','hidden']});
  }
  document.addEventListener('keydown',e=>{
    const cur=active();if(!cur||e.key!=='Tab')return;
    const all=[...cur.querySelectorAll('button,a,input,textarea,[tabindex="0"]')].filter(n=>n.tabIndex>=0&&n.offsetWidth&&!n.disabled);
    if(e.shiftKey&&(document.activeElement===all[0]||document.activeElement===cur)){e.preventDefault();all.at(-1)?.focus()}
    else if(!e.shiftKey&&document.activeElement===all.at(-1)){e.preventDefault();all[0]?.focus()}
  });
})();
