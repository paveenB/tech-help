(function (root) {
  'use strict';
  const stop = new Set('i me my the a an is are it to for of on in with how do does can you please help need want get not working where what should using use from'.split(' '));
  function words(text) {
    return String(text).toLowerCase().replace(/usb-c/g, 'usb c').replace(/sign-in/g, 'sign in').match(/[a-z0-9]+/g)?.filter(w => !stop.has(w)) || [];
  }
  function find(query, entries) {
    const terms = [...new Set(words(query))];
    if (!terms.length) return [];
    return entries.map(entry => {
      const bag = new Set(words(entry.title + ' ' + entry.terms));
      let score = terms.reduce((sum, term) => sum + (bag.has(term) ? 1 : 0), 0);
      if (terms.includes('zoom') && !entry.id.startsWith('zoom') && entry.id !== 'recording') score = 0;
      if (terms.includes('ipad') && !entry.id.startsWith('ipad')) score = 0;
      if (terms.includes('mac') && entry.id.startsWith('ipad')) score = 0;
      return {entry, score, coverage: score / terms.length};
    }).filter(r => r.score >= 1 && r.coverage >= 0.45).sort((a, b) => b.score - a.score).slice(0, 3).map(r => r.entry);
  }
  const api = {words, find};
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  else root.ElectraEngine = api;
})(typeof window !== 'undefined' ? window : globalThis);
