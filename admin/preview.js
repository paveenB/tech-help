(async()=>{
  'use strict';
  const status=document.getElementById('preview-status');
  const allowedSource=value=>/^[a-z0-9-]+\.html(?:#[a-z0-9-]+)?$/.test(value||'');
  try{
    let data;
    try{const saved=sessionStorage.getItem('oit-cms-pilot-preview-v1');if(saved)data=JSON.parse(saved);}catch(_){}
    if(!data?.sandboxOnly||!Array.isArray(data.answers?.entries)||!Array.isArray(data.guide?.steps)){
      const responses=await Promise.all([fetch('mac-settings.json'),fetch('../electra-knowledge.json')]);if(responses.some(r=>!r.ok))throw new Error('Could not load sample content.');
      const [guide,answers]=await Promise.all(responses.map(r=>r.json()));data={guide,answers};
      status.textContent='Showing original samples. To see edited content, save changes in the CMS and choose Preview saved changes.';
    }else status.textContent='Showing saved CMS demo changes from '+new Date(data.createdAt).toLocaleString()+'. Saved drafts are included; unsaved typing is not. These changes have not been published to the public site.';
    const guide=data.guide;
    document.getElementById('guide-title').textContent=guide.title;
    document.getElementById('guide-summary').textContent=guide.summary;
    document.getElementById('guide-note').textContent=guide.note||'';
    const steps=document.getElementById('guide-steps');for(const step of guide.steps){const li=document.createElement('li');li.textContent=step;steps.append(li);}
    const img=document.getElementById('guide-image');
    const image=String(guide.image||'');
    if(/^\/tech-help\/assets\//.test(image)||image.startsWith('blob:')){img.src=image;img.alt=guide.image_alt||'Sample guide screenshot';img.hidden=false;img.onerror=()=>{img.hidden=true;document.getElementById('image-note').textContent='This test image is unavailable. Keep the CMS tab open for temporary uploaded images.';};}
    if(allowedSource(guide.source)){const a=document.getElementById('guide-source');a.href='../'+guide.source;a.hidden=false;}
    const entries=data.answers.entries;
    const render=query=>{
      const target=document.getElementById('preview-answer');target.replaceChildren();
      const found=window.ElectraEngine.find(query,entries);
      if(!found.length){target.textContent='Sue has no matching prepared answer in this demo. Try a specific task such as Zoom sign in or Mac sound.';return;}
      const entry=found[0];const title=document.createElement('h3');title.textContent=entry.title;const ol=document.createElement('ol');
      for(const step of entry.steps||[]){const li=document.createElement('li');li.textContent=step;ol.append(li);}
      target.append(title,ol);
      if(allowedSource(entry.url)){const link=document.createElement('a');link.href='../'+entry.url;link.textContent='Open original source guide';target.append(link);}
      const note=document.createElement('p');note.textContent='This answer uses the saved demo knowledge, not the public chat.';target.append(note);
    };
    const form=document.getElementById('preview-question-form');form.onsubmit=event=>{event.preventDefault();const q=document.getElementById('preview-question').value.trim();if(q)render(q);};
    for(const button of document.querySelectorAll('[data-query]'))button.onclick=()=>{document.getElementById('preview-question').value=button.dataset.query;render(button.dataset.query);};
    document.getElementById('preview-count').textContent=entries.length+' prepared answers in this preview';
  }catch(error){status.textContent='Preview could not load. Return to the CMS, save a sample change, and try Preview saved changes again.';}
})();
