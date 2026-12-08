(async () => {
  'use strict';
  const loading = document.getElementById('loading');
  try {
    const responses = await Promise.all([fetch('mac-settings.json'), fetch('../electra-knowledge.json')]);
    if (responses.some(r => !r.ok)) throw new Error('Sample content could not be loaded.');
    const [guide, answers] = await Promise.all(responses.map(r => r.json()));
    // Official Decap test backend reads this in-memory tree. Never includes credentials.
    window.repoFiles = {
      content:{pilot:{'mac-settings.json':{path:'content/pilot/mac-settings.json',content:JSON.stringify(guide,null,2)}}},
      'electra-knowledge.json':{path:'electra-knowledge.json',content:JSON.stringify(answers,null,2)}
    };
    window.repoFilesUnpublished = {};
    const script = document.createElement('script');
    script.src = 'https://cdn.jsdelivr.net/npm/decap-cms@3.19.0/dist/decap-cms.js';
    await new Promise((resolve,reject) => {script.onload=resolve;script.onerror=()=>reject(new Error('The Decap library could not load. Check your connection and try again.'));document.head.append(script);});
    const CMS = window.CMS;
    const h = window.h;
    if (!CMS || !h) throw new Error('The Decap editor did not initialize.');
    CMS.registerPreviewStyle('body{font:16px/1.6 system-ui,sans-serif;color:#172c40;padding:24px;background:#f3f6fa}h1,h2{line-height:1.25}article{background:white;border:1px solid #d7e0e6;border-radius:12px;padding:22px;margin:16px 0}li{margin:10px 0}img{max-width:100%;height:auto;border-radius:6px}small{color:#5c6771}a{color:#174f78}.notice{background:#fff1c7;padding:12px}',{raw:true});
    function sourceLink(path) {
      if (!/^[a-z0-9-]+\.html(?:#[a-z0-9-]+)?$/.test(path || '')) return null;
      return h('a',{href:'https://paveenb.github.io/tech-help/'+path,target:'_blank',rel:'noopener'},'View original source guide');
    }
    CMS.registerPreviewTemplate('mac-settings', props => {
      const data = props.entry.get('data').toJS();
      const image = data.image ? String(props.getAsset(data.image)) : '';
      const safeImage = /^(https?:\/\/|blob:|\/tech-help\/)/.test(image);
      return h('article',{},
        h('small',{},'GUIDE PREVIEW · SANDBOX'),h('h1',{},data.title),h('p',{},data.summary),
        h('p',{},'Device: '+data.device+' · Owner: '+data.owner),
        h('ol',{},(data.steps||[]).map((text,i)=>h('li',{key:i},text))),
        safeImage ? h('figure',{},h('img',{src:image,alt:data.image_alt||''}),h('figcaption',{},data.image_alt)) : null,
        h('p',{className:'notice'},data.note),sourceLink(data.source)
      );
    });
    CMS.registerPreviewTemplate('answers', props => {
      const entries = props.entry.getIn(['data','entries']);
      return h('div',{},h('h1',{},'Electra answers'),h('p',{className:'notice'},'Preview only. These edits do not affect the public chat.'),
        ...(entries ? entries.toJS() : []).map(item => h('article',{key:item.id},h('small',{},item.id),h('h2',{},item.title),h('ol',{},(item.steps||[]).map((s,i)=>h('li',{key:i},s))),sourceLink(item.url)))
      );
    });
    CMS.registerEventListener({name:'preSave',handler:({entry})=>{
      const data = entry.get('data');
      if (entry.get('collection') === 'electra') {
        const entries = data.get('entries')?.toJS() || [];
        if (new Set(entries.map(e=>e.id)).size !== entries.length) throw new Error('Each Electra answer needs a unique ID.');
        if (entries.some(e=>!/^[a-z0-9-]+\.html(?:#[a-z0-9-]+)?$/.test(e.url))) throw new Error('Use relative source links such as mac-basics.html#sound.');
      }
      return data;
    }});
    CMS.init({config:window.decapPilotConfig});
    loading.remove();
  } catch (error) {
    loading.textContent = 'Unable to start the CMS sandbox. '+error.message+' Return to the pilot page to try again.';
  }
})();
