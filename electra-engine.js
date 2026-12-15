(function (root) {
  'use strict';
  function normalize(text) {
    return String(text).toLowerCase().replace(/[’']/g, '').replace(/\bmac\s?os\b|\bmacbook\b|\bimac\b/g,'mac').replace(/\bwi[ -]?fi\b/g,'wifi')
      .replace(/\bwindwos\b/g,'windows').replace(/\bscreeenshot\b|\bscreensot\b/g,'screenshot').replace(/\bmicrofone\b|\bmicrphone\b/g,'microphone')
      .replace(/\bapple\s*tv\b/g,'apple tv').replace(/\bpower point\b/g,'powerpoint').replace(/\bright-click\b/g,'right click').replace(/\bsign-in\b/g,'sign in');
  }
  function words(text) { return normalize(text).match(/[a-z0-9]+/g) || []; }
  function deviceIn(q) {
    if (/windows to mac|(?:switch|switching|moving|moved).*(?:windows|pc).*(?:mac)|new to (?:a )?mac/.test(q)) return 'mac';
    const devices = [];
    if (/\bmac\b/.test(q)) devices.push('mac');
    if (/\bwindows\b|\bwin\s?(?:10|11)\b|\bpc\b/.test(q)) devices.push('windows');
    for (const d of ['ipad','iphone','android','linux','chromebook']) if (new RegExp('\\b'+d+'\\b').test(q)) devices.push(d);
    return devices.length === 1 ? devices[0] : '';
  }
  function deviceOnly(q) {
    return /^(?:(?:im|i am|actually|using|on|its|a|an|my|the|computer|device|laptop|is|now)\s+)*(?:mac|windows|win\s?(?:10|11)|pc|ipad|iphone|android|linux|chromebook)(?:\s+(?:computer|laptop|please))?[.!?]*$/.test(q);
  }
  const deviceNames = {mac:'Mac',windows:'Windows',ipad:'iPad',iphone:'iPhone',android:'Android',linux:'Linux',chromebook:'Chromebook'};
  const desktop = ['mac','windows','linux','chromebook'];
  function classify(q) {
    const task = (id, devices) => ({id, devices});
    const missing = topic => ({missing:topic});
    if (/\b(print|printing|printer|wepa)\b/.test(q) && !/\bprint\s*screen\b/.test(q)) return missing('printing');
    if (/\bcanva\b/.test(q)) {
      if (/wont|cannot|cant|doesnt|does not|not (?:load|open|work|respond)|unable|broken|stuck|freez|login|log in|sign in|sso|crash|error|license|access/.test(q)) return missing('that Canva access or troubleshooting question');
      if (!/present|slideshow|\bslides\b|notes|full.?screen/.test(q) && !/^canva(?: on (?:mac|windows|linux|chromebook))?[.!?]*$/.test(q)) return missing('that Canva task');
      return task('canva',desktop);
    }
    if (/\bcanvas\b/.test(q)) {
      if (/assignment|quiz|grade|submit|discussion|profile|notification|calendar/.test(q)) return missing('that Canvas course task');
      return task('canvas-sign-in');
    }
    if (/\bzoom\b/.test(q)) {
      if (/background|breakout|poll|caption|transcript|whiteboard|webinar/.test(q)) return missing('that Zoom feature');
      if (/sso|sign in|log in|login|company domain/.test(q)) return task('zoom-sso');
      if (/recording|recordings/.test(q) && /find|where|panopto|missing/.test(q)) return task('recording');
      if (/\brecord\b|\brecording\b/.test(q)) return missing('starting or managing a Zoom recording');
      if (/permission|privacy|blocked/.test(q) && /screen|share|sharing/.test(q)) return task('zoom-permissions',['mac']);
      if (/sound|audio|hear/.test(q) && /video|movie|music|sharing|share/.test(q) && !/mic|microphone|voice/.test(q)) return task('zoom-video-sound',['mac','windows','linux']);
      if (/sound|audio|hear|speaker|microphone|\bmic\b|mute/.test(q)) return task('zoom-audio',['mac','windows','linux']);
      if (/camera|webcam|\bvideo\b/.test(q)) return task('zoom-camera',['mac','windows','linux']);
      if (/share|sharing|screen/.test(q)) return task('zoom-share',['mac','windows','linux']);
      return missing('that Zoom question');
    }
    if (/\bpowerpoint\b|\bkeynote\b|\bgoogle slides\b/.test(q)) {
      if (/wont|cannot|cant|doesnt|does not|crash|error|unable|broken|stuck|freez|not (?:open|load|respond)/.test(q)) return missing('troubleshooting that presentation app');
      if (!/present|slideshow|speaker notes|play/.test(q) && !/^(?:powerpoint|google slides|keynote)(?: on (?:mac|windows|linux|chromebook))?[.!?]*$/.test(q)) return missing('that presentation app task');
      return task(/\bpowerpoint\b/.test(q)?'powerpoint':/\bkeynote\b/.test(q)?'keynote':'slides',/\bkeynote\b/.test(q)?['mac']:desktop);
    }
    if (/\bpanopto\b/.test(q) && /zoom|recording/.test(q)) return task('recording');
    if (/\bpanopto\b/.test(q)) return missing('that Panopto question');
    if (/new to (?:a )?mac|windows to mac|(?:switch|switching|moving|moved).*(?:windows|pc).*mac|mac beginner/.test(q)) return task('mac-new',['mac']);
    if (/hdmi|usb[ -]?c|\bwired\b/.test(q)) return task('hdmi');
    if (/room computer|mac mini|lectern computer|podium computer/.test(q)) return task('room-computer');
    if (/apple tv|airplay/.test(q)) return {deviceTask:'airplay',devices:['mac','ipad','iphone']};
    if (/\bwifi\b|\binternet\b|\bwireless network\b|\boffline\b/.test(q)) return {deviceTask:'wifi',devices:['mac','ipad']};
    if (/screenshot|snipping|\bsnip\b|print\s*screen|screen capture/.test(q)) return task('mac-screenshot',['mac']);
    if (/force quit|frozen|unresponsive|task manager|(?:close|quit|exit).*(?:app|window|program)|(?:app|program).*(?:still open|still running)|red (?:button|dot)|ctrl alt delete/.test(q)) return task('mac-quit',['mac']);
    if (/\b(copy|paste|shortcuts?|undo)\b|ctrl [cv]|alt tab|command tab|switch (?:between )?apps/.test(q)) return task('mac-shortcuts',['mac']);
    if (/right click|rightclick|scrolling|trackpad|gestures/.test(q)) return task('mac-click',['mac']);
    if (/file explorer|downloads?|downloaded|finder|find.*(?:files|folders|documents)/.test(q)) return task('mac-files',['mac']);
    if (/start menu|spotlight|(?:find|open|launch).*(?:app|program)/.test(q)) return task('mac-apps',['mac']);
    if (/system settings|control panel|apple menu|(?:where|find|open).*(?:mac )?settings/.test(q) && !/app settings|zoom|canva|powerpoint/.test(q)) return task('mac-settings',['mac']);
    if (/no (?:picture|signal)|blank (?:screen|display)|black screen|screen is black/.test(q)) {
      if (/room|projector|television|\btv\b|hdmi/.test(q)) return task('no-picture',['mac']);
      return {clarify:'picture'};
    }
    if (/sound|audio|hear|speaker|silent|\bmic\b|microphone/.test(q)) {
      if (/\broom\b|\bclassroom\b/.test(q)) return task('room-sound',['mac']);
      if (deviceIn(q)) return task('mac-sound',['mac']);
      return {clarify:'audio'};
    }
    if (/mirror|extend|(?:room|projector).*(?:display|wallpaper)|(?:display|wallpaper).*(?:room|projector)/.test(q)) return task('mac-display',['mac']);
    if (/share|sharing/.test(q)) return {clarify:'share'};
    if (/presenter|speaker notes|slideshow/.test(q)) return {clarify:'app'};
    if (/microsoft office|software|licensing|license|install/.test(q)) return task('apps-software');
    return missing('that question');
  }
  function select(intent, device, entries) {
    if (intent.missing || intent.clarify) return [];
    if (intent.devices && (!device || !intent.devices.includes(device))) return [];
    let id=intent.id;
    if(intent.deviceTask==='wifi') id=device==='ipad'?'ipad-wifi':'mac-wifi';
    if(intent.deviceTask==='airplay') id=device==='ipad'?'ipad-share':device==='iphone'?'iphone-airplay':'mac-airplay';
    return entries.filter(e=>e.id===id).map(e=>({...e,steps:device && device!=='mac' ? e.steps.filter(step=>!step.startsWith('On a Mac,')) : e.steps}));
  }
  function find(query, entries) {
    const q=normalize(query); const intent=classify(q);
    return select(intent,deviceIn(q),entries);
  }
  function referral(query) {
    const q = String(query).toLowerCase().replace(/[’']/g, '');
    if (/\b(password|passcode|verification code|student record|personal information|private information|locked account|unlock.*account)\b/.test(q)) return 'For account recovery or private information, use OIT’s approved support process. Do not enter passwords, verification codes, or sensitive information here.';
    if (/\b(ticket|helpdesk|help desk|human|live chat|support|additional help)\b|still (?:doesnt|does not|isnt|is not) work|didnt work|did not work|not resolved|need more help/.test(q)) return 'OIT can help with an unresolved problem. Use the service portal to submit a ticket or request, or contact the Help Desk. Live chat is not connected.';
    if (/\brequest\b|\b(?:need|want)\s+(?:access|a license|software installed|equipment|a loaner)\b/.test(q)) return 'Access, software, licensing, equipment, and other service requests go through the OIT portal. Sign in there if prompted and choose the appropriate request.';
    return '';
  }

  function respond(query, entries, previous = {}) {
    let q = normalize(query).trim(), state = {device:previous.device || ''};
    const reply=(message,choices=['New question','Contact support'],extra={})=>({message,choices,state,...extra});
    if (/^(new question|start over|reset)[.!?]*$/.test(q)) {
      state={device:''}; return reply('What would you like help with?',['Sign in to Zoom','No sound','New to Mac']);
    }
    const referralText=referral(query);
    if (referralText) return reply(referralText,['New question'],{referral:true});
    const named=deviceIn(q);
    if(named) state.device=named;
    if(deviceOnly(q)) {
      if(previous.pending?.kind==='device') q=previous.pending.query;
      else if(previous.pending?.kind==='audio' && named) q=named+' sound';
      else return reply('I’ll use '+deviceNames[named]+' for device-specific questions. What would you like help with?',['New question']);
    } else if (previous.pending?.kind==='audio' && /^zoom[.!?]*$/.test(q)) q='zoom audio';
    if (/\b(?:room|classroom|conference room|study room)\s*#?\s*\d+[a-z]?\b|\bhpb\s*\d+/i.test(q)) {
      return reply('I do not have verified instructions for that specific room. Equipment and source labels vary. Which connection are you using?',['Room computer','Connect with HDMI','Mac Apple TV','iPad Apple TV']);
    }
    if (/\bzoom rooms?\b|\btap\b|\bq[ -]?sys\b/.test(q) && !/\bcomputer|laptop\b/.test(q)) {
      return reply('Zoom Rooms are not available in every location. Confirm your room’s setup with OIT. Which source are you presenting from?',['Room computer','Connect with HDMI','Mac Apple TV','iPad Apple TV']);
    }
    let intent=classify(q);
    if(intent.clarify==='audio' && /computer sound/.test(q) && state.device) intent={id:'mac-sound',devices:['mac']};
    if(intent.clarify) {
      state.pending={kind:intent.clarify};
      if(intent.clarify==='audio' && /^computer sound[.!?]*$/.test(q)) { state.pending={kind:'device',query:'computer sound'}; return reply('Are you using a Mac, Windows computer, or iPad?',['Mac','Windows','iPad']); }
      if(intent.clarify==='audio') return reply('Where is sound missing: on your computer, in the room, or in Zoom?',[state.device ? deviceNames[state.device]+' computer sound' : 'Computer sound','Room sound','Zoom microphone and speaker','Zoom video sound']);
      if(intent.clarify==='picture') return reply('Is the missing picture on a room screen or on your own computer?',['Room projector no picture','Contact support']);
      if(intent.clarify==='app') return reply('Which presentation app are you using?',['PowerPoint presenter notes','Google Slides presenter notes','Keynote presenter notes','Canva presenter notes']);
      return reply('Where do you want to show your screen?',['Share in Zoom','Mac Apple TV','iPad Apple TV']);
    }
    if(intent.deviceTask==='airplay' && state.device==='windows') {
      return reply('Windows does not include native AirPlay screen mirroring to Apple TV. These room AirPlay instructions are for Mac, iPhone, and iPad. Use the room’s HDMI/USB-C presentation connection instead; choose the matching laptop or guest source on the room controls.', ['Connect with HDMI','Room computer','New question'], {entry:select({id:'hdmi'},'windows',entries)[0]});
    }
    if(intent.deviceTask==='airplay' && !state.device) {
      state.pending={kind:'device',query:q};
      return reply('To mirror to a room’s Apple TV, use a Mac, iPhone, or iPad. Which device are you using?',['Mac','iPhone','iPad','Windows']);
    }
    if(intent.devices && !state.device) {
      state.pending={kind:'device',query:q};
      return reply('Are you using a Mac, Windows computer, or iPad?',['Mac','Windows','iPad']);
    }
    if(intent.devices && !intent.devices.includes(state.device)) {
      return reply('I don’t have a verified '+deviceNames[state.device]+' guide for this task yet. Use Contact OIT or Submit a ticket below for help.');
    }
    const matches=select(intent,state.device,entries);
    if(!matches.length) return reply('I don’t have a verified guide for '+(intent.missing||'that task')+' yet. Use Contact OIT or Submit a ticket below for additional help.');
    return reply('', ['New question','Contact support'],{entry:matches[0]});
  }
  const api={words,find,referral,respond};
  if (typeof module !== 'undefined' && module.exports) module.exports=api;
  else root.ElectraEngine=api;
})(typeof window !== 'undefined' ? window : globalThis);
