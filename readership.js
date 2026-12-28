(()=>{
  if(location.origin!=='https://zyh55555.github.io') return;
  const pages={'/':'Home','/index.html':'Home','/cv.html':'CV','/publications.html':'Publications','/beyond.html':'Beyond','/experience.html':'Experience','/honors.html':'Honors'};
  const page=pages[location.pathname];
  if(!page||navigator.globalPrivacyControl||navigator.doNotTrack==='1')return;
  const key='readership-v1';
  const bar=document.createElement('div');
  bar.style.cssText='text-align:center;font:13px/1.6 system-ui;color:var(--muted);padding:12px 6%;max-width:840px;margin:auto';
  bar.innerHTML='<span></span> <button type="button">Allow</button> <button type="button">Decline</button>';
  const [yes,no]=bar.querySelectorAll('button');
  for(const b of [yes,no])b.style.cssText='font:inherit;color:inherit;text-decoration:underline;padding:4px 7px;cursor:pointer';
  document.querySelector('footer')?.before(bar);
  if(!bar.isConnected)return;
  const consent=()=>{try{return localStorage.getItem(key)}catch{return null}};
  function update(){
    const c=consent();
    bar.firstChild.textContent='Optional readership analytics '+(c?'('+c+') ':'')+'· Share pages and link clicks with the site owner, grouped by session and network provider via Cloudflare for 30 days. No raw IP stored in the analytics database.';
    yes.hidden=c==='on';no.hidden=c==='off';no.textContent=c?'Turn off':'Decline';
    if(c!=='on')try{localStorage.removeItem(key+'-session')}catch{}
  }
  function send(action='View',paper=''){
    if(consent()!=='on')return;
    try{
      const now=Date.now();
      const prev=JSON.parse(localStorage.getItem(key+'-session')||'{}');
      const id=now-prev.time<1800000?prev.id:crypto.randomUUID();
      localStorage.setItem(key+'-session',JSON.stringify({id,time:now}));
      fetch('https://yiheng-readership.johnzhongjohn.workers.dev/event',{method:'POST',credentials:'omit',keepalive:true,referrerPolicy:'no-referrer',
        body:JSON.stringify({id,page,action,paper})}).catch(()=>{});
    }catch{}
  }
  yes.onclick=()=>{localStorage.setItem(key,'on');update();send()};
  no.onclick=()=>{localStorage.setItem(key,'off');update()};
  addEventListener('storage',e=>{if(e.key===key||!e.key)update()});
  update();send();
  document.addEventListener('click',e=>{
    const el=e.target.closest('a,button.cover');
    if(!el||!e.isTrusted)return;
    const paper=el.closest('.paper')?.id;
    if(paper&&el.matches('.cover,.actions a,h3 a')){
      const action=el.matches('.cover')?'Figure':el.hostname==='github.com'?'Code':el.hostname==='arxiv.org'?'arXiv':'Paper';
      send(action,paper);
    }else if(el.hostname==='scholar.google.com')send('Scholar');
    else if(el.pathname==='/cv.html'&&el.target==='_blank')send('CV link');
  },true);
  addEventListener('pageshow',e=>{if(e.persisted)send()});
})();
