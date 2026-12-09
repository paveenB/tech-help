(function (root) {
  'use strict';
  const stop = new Set('i me my the a an is are it to for of on in with how do does can you please help need want get not working where what should using use from'.split(' '));
  function words(text) {
    return String(text).toLowerCase().replace(/wi[ -]?fi/g, 'wifi').replace(/macbook/g, 'mac').replace(/usb-c/g, 'usb c').replace(/sign-in/g, 'sign in').match(/[a-z0-9]+/g)?.filter(w => !stop.has(w)) || [];
  }
  function find(query, entries) {
    const terms = [...new Set(words(query))];
    if (!terms.length) return [];
    const q = String(query).toLowerCase();
    let preferred = '';
    if (/\b(wi[ -]?fi|internet|wireless|offline)\b/.test(q)) preferred = /\bipad\b/.test(q) ? 'ipad-wifi' : /\b(mac|macbook)\b/.test(q) ? 'mac-wifi' : 'wifi';
    else if (/\bzoom\b/.test(q) && /\b(permission|permissions|recording|blocked)\b/.test(q) && /\b(screen|share|sharing|privacy)\b/.test(q)) preferred = 'zoom-permissions';
    else if (/\bzoom\b/.test(q) && /\b(sound|audio|hear)\b/.test(q) && /\b(video|movie|music|sharing|share)\b/.test(q) && !/\b(mic|microphone|voice)\b/.test(q)) preferred = 'zoom-video-sound';
    else if (!/\bzoom\b/.test(q) && /\b(sound|audio|speaker|silent)\b/.test(q)) preferred = 'room-sound';
    else if (!/\bzoom\b/.test(q) && /no (picture|signal)|blank (screen|display)|black screen/.test(q)) preferred = 'no-picture';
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
  const api = {words, find};
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  else root.ElectraEngine = api;
})(typeof window !== 'undefined' ? window : globalThis);
