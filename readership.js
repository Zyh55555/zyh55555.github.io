(()=>{
  if(location.origin!=='https://zyh55555.github.io') return;
  const pages={'/':'Home','/index.html':'Home','/cv.html':'CV','/publications.html':'Publications','/beyond.html':'Beyond','/experience.html':'Experience','/honors.html':'Honors'};
  const page=pages[location.pathname];
  // main.js runs first (both scripts defer). If unavailable, do not record.
  const allowed = () => window.siteCountingAllowed?.() === true;
  if(!page || !allowed()) return;
  try {
    for(const k of ['readership-v1-session','readership-v2-session'])localStorage.removeItem(k);
  }catch{return}
  const note=document.createElement('p');
  note.style.cssText='text-align:center;font:12px/1.6 system-ui;color:var(--muted);margin:14px 5%';
  note.textContent='Aggregate page, click, referral and academic network counts · 30 days · No visitor IDs in these counts';
  document.querySelector('footer')?.before(note);
  function source(){
    if(!document.referrer)return 'Direct / unknown';
    try{
      const url=new URL(document.referrer);
      if(url.origin===location.origin)return 'Internal';
      const host=url.hostname.replace(/^www[.]/,'');
      if(/^scholar[.]google[.]/.test(host))return 'Google Scholar';
      if(/^google[.]/.test(host))return 'Google';
      return ({'github.com':'GitHub','linkedin.com':'LinkedIn','bing.com':'Bing','arxiv.org':'arXiv','openreview.net':'OpenReview','pubmed.ncbi.nlm.nih.gov':'PubMed'})[host]||'Other';
    }catch{return 'Direct / unknown'}
  }
  function send(data){
    // A different tab can change the setting after this page has loaded.
    if (!allowed()) return;
    fetch('https://yiheng-readership.johnzhongjohn.workers.dev/count',{method:'POST',credentials:'omit',keepalive:true,referrerPolicy:'no-referrer',body:JSON.stringify(data)}).catch(()=>{});
  }
  send({page,source:source()});
  addEventListener('pageshow',e=>{if(e.persisted)send({page,source:'Internal'})});
  document.addEventListener('click',e=>{
    const el=e.target.closest('a,button.cover');
    if(!el||!e.isTrusted)return;
    const paper=el.closest('.paper')?.id;
    if(paper&&el.matches('.cover,.actions a,h3 a')){
      const action=el.matches('.cover')?'Figure':el.hostname==='github.com'?'Code':el.hostname==='arxiv.org'?'arXiv':'Paper';
      send({action,paper});
    }else if(el.hostname==='scholar.google.com')send({action:'Scholar'});
    else if(el.pathname==='/cv.html'&&el.target==='_blank')send({action:'CV link'});
  },true);
})();
