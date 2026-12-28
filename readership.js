(()=>{
  if(location.origin!=='https://zyh55555.github.io') return;
  const pages={'/':'Home','/index.html':'Home','/cv.html':'CV','/publications.html':'Publications','/beyond.html':'Beyond','/experience.html':'Experience','/honors.html':'Honors'};
  const page=pages[location.pathname];
  if(!page||navigator.globalPrivacyControl||navigator.doNotTrack==='1')return;
  const key='readership-v2';
  try{
    if(localStorage.getItem('readership-v1')==='off'&&!localStorage.getItem(key)) localStorage.setItem(key,'off');
    localStorage.removeItem('readership-v1-session');
    localStorage.setItem('readership-v1','off');
  }catch{return}
  function referrer(){
    try{
      const url=new URL(document.referrer);
      if(url.origin===location.origin)return 'internal';
      return /^https?:$/.test(url.protocol)?url.hostname.toLowerCase().replace(/^www[.]/,'').slice(0,100):'';
    }catch{return ''}
  }
  function deviceType(){
    const ua=navigator.userAgent||'';
    if(/iPad|Tablet|Kindle|Silk/i.test(ua)||(/Android/i.test(ua)&&!/Mobile/i.test(ua))||(/Macintosh/i.test(ua)&&navigator.maxTouchPoints>1))return 'Tablet';
    if(/Mobile|iPhone|Android/i.test(ua))return 'Phone';
    return ua?'Desktop':'Unknown';
  }
  let activeId;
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
    bar.firstChild.textContent='Optional readership analytics '+(c?'('+c+') ':'')+'· Share pages, clicks, estimated visit duration, referring domain, device type, approximate location and network with the site owner via Cloudflare. Kept for 30 days without raw IPs in the analytics database.';
    yes.hidden=c==='on';no.hidden=c==='off';no.textContent=c?'Turn off':'Decline';
    if(c!=='on')try{localStorage.removeItem(key+'-session')}catch{}
  }
  function send(action='View',paper=''){
    if(consent()!=='on')return;
    try{
      const now=Date.now();
      const prev=JSON.parse(localStorage.getItem(key+'-session')||'{}');
      const recent=prev.id&&now-prev.time<1800000;
      if(action==='Hidden'&&(!recent||activeId!==prev.id))return;
      const id=recent?prev.id:crypto.randomUUID();
      activeId=id;
      const source=recent?prev.source:referrer();
      const device=deviceType();
      localStorage.setItem(key+'-session',JSON.stringify({id,time:now,source}));
      fetch('https://yiheng-readership.johnzhongjohn.workers.dev/event',{method:'POST',credentials:'omit',keepalive:true,referrerPolicy:'no-referrer',
        body:JSON.stringify({id,page,action,paper,v:2,device,source})}).catch(()=>{});
    }catch{}
  }
  yes.onclick=()=>{localStorage.setItem(key,'on');update();send()};
  no.onclick=()=>{localStorage.setItem(key,'off');update()};
  addEventListener('storage',e=>{if(e.key===key||!e.key)update()});
  update();send();
  document.addEventListener('visibilitychange',()=>{
    if(document.visibilityState==='hidden')send('Hidden');
  });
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
