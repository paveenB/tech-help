(function (root) {
  'use strict';
  const stop = new Set('i me my the a an is are it to for of on in with how do does can you please help need want get not working where what should using use from'.split(' '));
  function words(text) {
    return String(text).toLowerCase().replace(/wi[ -]?fi/g, 'wifi').replace(/macbook/g, 'mac').replace(/usb-c/g, 'usb c').replace(/sign-in/g, 'sign in').match(/[a-z0-9]+/g)?.filter(w => !stop.has(w)) || [];
  }
  function find(query, entries) {
    const terms = [...new Set(words(query))];
    if (!terms.length) return [];
    if (terms.includes('canva')) return entries.filter(entry => entry.id === 'canva');
    const q = String(query).toLowerCase();
    let preferred = '';
    if (/\b(wi[ -]?fi|internet|wireless|offline)\b/.test(q)) preferred = /\bipad\b/.test(q) ? 'ipad-wifi' : /\b(mac|macbook)\b/.test(q) ? 'mac-wifi' : 'wifi';
    else if (/\bzoom\b/.test(q) && /\b(permission|permissions|recording|blocked)\b/.test(q) && /\b(screen|share|sharing|privacy)\b/.test(q)) preferred = 'zoom-permissions';
    else if (/\bzoom\b/.test(q) && /\b(sound|audio|hear)\b/.test(q) && /\b(video|movie|music|sharing|share)\b/.test(q) && !/\b(mic|microphone|voice)\b/.test(q)) preferred = 'zoom-video-sound';
    else if (!/\b(zoom|ipad)\b/.test(q) && /\b(sound|audio|speaker|silent)\b/.test(q)) preferred = 'room-sound';
    else if (!/\bzoom\b/.test(q) && /no (picture|signal)|blank (screen|display)|black screen/.test(q)) preferred = 'no-picture';
    const macContext = !/\b(ipad|iphone|android)\b/.test(q);
    if (macContext && !/\bzoom\b/.test(q)) {
      if (/\b(screenshot|screenshots|snipping|snip|print screen)\b/.test(q)) preferred = 'mac-screenshot';
      else if (/\b(force quit|frozen|unresponsive|task manager)\b|(?:close|quit).*(?:app|window)|(?:app|program).*(?:still open|still running)|red (?:button|dot)|ctrl alt delete/.test(q)) preferred = 'mac-quit';
      else if (/\b(copy|paste|shortcut|shortcuts|ctrl c|ctrl v|alt tab|command tab)\b/.test(q)) preferred = 'mac-shortcuts';
      else if (/right[ -]?click|\b(scrolling|trackpad|gestures)\b/.test(q)) preferred = 'mac-click';
      else if (/file explorer|\b(downloads|downloaded|finder)\b/.test(q)) preferred = 'mac-files';
      else if (/start menu|\bspotlight\b|(?:find|open|launch).*(?:app|program)/.test(q)) preferred = 'mac-apps';
      else if (/new to (?:a )?mac|windows to mac|(?:switch|switching|moving).*(?:windows|mac)|mac beginner/.test(q)) preferred = 'mac-new';
      else if (/\b(mac|macbook)\b/.test(q) && /\b(sound|audio|speaker)\b/.test(q)) preferred = 'mac-sound';
    }
    return entries.map(entry => {
      const bag = new Set(words(entry.title + ' ' + entry.terms));
      let score = terms.reduce((sum, term) => sum + (bag.has(term) ? 1 : 0), 0);
      if (terms.includes('zoom') && !entry.id.startsWith('zoom') && entry.id !== 'recording') score = 0;
      if (terms.includes('ipad') && !entry.id.startsWith('ipad')) score = 0;
      if (terms.includes('mac') && entry.id.startsWith('ipad')) score = 0;
      if (entry.id === preferred) score += terms.length;
      return {entry, score, coverage: score / terms.length};
    }).filter(r => r.score >= Math.min(2, terms.length) && r.coverage >= 0.45).sort((a, b) => b.score - a.score).slice(0, 3).map(r => r.entry);
  }
  function referral(query) {
    const q = String(query).toLowerCase().replace(/[’']/g, '');
    if (/\b(password|passcode|verification code|student record|personal information|private information|locked account|unlock.*account)\b/.test(q)) return 'For account recovery or private information, use OIT’s approved support process. Do not enter passwords, verification codes, or sensitive information here.';
    if (/\b(ticket|helpdesk|help desk|human|live chat|support|additional help)\b|still (?:doesnt|does not|isnt|is not) work|didnt work|did not work|not resolved|need more help/.test(q)) return 'OIT can help with an unresolved problem. Use the service portal to submit a ticket or request, or contact the Help Desk. Live chat is not connected.';
    if (/\brequest\b|\b(?:need|want)\s+(?:access|a license|software installed|equipment|a loaner)\b/.test(q)) return 'Access, software, licensing, equipment, and other service requests go through the OIT portal. Sign in there if prompted and choose the appropriate request.';
    return '';
  }
  const api = {words, find, referral};
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  else root.ElectraEngine = api;
})(typeof window !== 'undefined' ? window : globalThis);
