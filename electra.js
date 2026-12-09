(() => {
  'use strict';
  const launcher = document.querySelector('.floating-help');
  if (!launcher || document.getElementById('electra-panel')) return;
  const button = document.createElement('button');
  button.type = 'button'; button.className = 'floating-help electra-launcher';
  button.innerHTML = '<svg aria-hidden="true" viewBox="0 0 24 24" width="24" height="24" fill="none" stroke="currentColor" stroke-width="2"><path d="M21 11.5a8.4 8.4 0 0 1-.9 3.8 8.5 8.5 0 0 1-7.6 4.7 8.4 8.4 0 0 1-3.8-.9L3 21l1.9-5.7a8.4 8.4 0 0 1-.9-3.8 8.5 8.5 0 0 1 4.7-7.6 8.4 8.4 0 0 1 3.8-.9h.5a8.5 8.5 0 0 1 8 8v.5Z"/></svg><span>Ask Sue</span>'; button.setAttribute('aria-controls', 'electra-panel');
  button.setAttribute('aria-expanded', 'false'); launcher.replaceWith(button);
  const panel = document.createElement('section');
  panel.id = 'electra-panel'; panel.hidden = true; panel.setAttribute('aria-labelledby', 'electra-title');
  panel.innerHTML = '<div class="electra-header"><div><h2 id="electra-title">Sue</h2><span>Your OIT Technology Help Assistant</span></div><button type="button" aria-label="Close Sue">×</button></div><p class="electra-notice">Guided prototype · Answers from selected site guides. No live agent or generative AI connected yet.</p><div class="electra-messages" role="log" aria-label="Conversation with Sue" aria-live="polite" aria-relevant="additions"></div><div class="electra-suggestions" aria-label="Suggested questions"></div><form class="electra-form"><label for="electra-question">What do you need help with?</label><div><input id="electra-question" maxlength="500" autocomplete="off" placeholder="For example: Sign in to Zoom"><button type="submit">Ask</button></div></form><p class="electra-footer">Avoid personal information and passwords. <a href="resources.html#support">Contact the Help Desk</a> · <a href="electra-knowledge.html">About Sue’s knowledge</a></p>';
  document.body.append(panel);
  const intro = document.createElement('aside');
  intro.className = 'electra-intro';
  intro.setAttribute('aria-label', 'Meet Sue');
  intro.innerHTML = '<div><strong>Need technology help?</strong><p>Ask Sue for quick steps and illustrated guides.</p></div><button type="button" aria-label="Dismiss Sue introduction">×</button>';
  try { intro.hidden = sessionStorage.getItem('sue-intro-dismissed') === '1'; } catch (_) {}
  document.body.append(intro);
  function dismissIntro() {
    intro.hidden = true;
    try { sessionStorage.setItem('sue-intro-dismissed', '1'); } catch (_) {}
  }
  intro.querySelector('button').onclick = () => { dismissIntro(); button.focus(); };
  const log = panel.querySelector('[role="log"]'), input = panel.querySelector('input');
  const suggestions = panel.querySelector('.electra-suggestions');
  let knowledge, context = '', busy = false;
  function message(text, who = 'Sue') {
    const item = document.createElement('div'); item.className = 'electra-message';
    const label = document.createElement('strong'); label.textContent = who;
    const body = document.createElement('p'); body.textContent = text;
    item.append(label, body); log.append(item); item.scrollIntoView({block:'nearest'}); return item;
  }
  function choices(items) {
    suggestions.replaceChildren();
    for (const text of items) {const b = document.createElement('button'); b.type = 'button'; b.textContent = text; b.onclick = () => ask(text); suggestions.append(b);}
  }
  function open() {
    dismissIntro(); panel.hidden = false; button.setAttribute('aria-expanded', 'true'); input.focus();
  }
  function close() {panel.hidden = true; button.setAttribute('aria-expanded', 'false'); button.focus();}
  button.onclick = () => panel.hidden ? open() : close();
  panel.querySelector('[aria-label="Close Sue"]').onclick = close;
  panel.addEventListener('keydown', event => {if (event.key === 'Escape') close();});
  message('Hi, I’m Sue, your SU Electronic Assistant for OIT technology help. What do you need help with today? I can help with common Zoom, Mac, iPad, and presentation tasks.');
  choices(['Wi-Fi not working', 'No picture', 'No sound', 'Share my screen']);
  async function loadKnowledge() {
    if (!knowledge) {
      const response = await fetch('electra-knowledge.json?v=troubleshooting-1');
      if (!response.ok) throw new Error('Knowledge unavailable');
      const data = await response.json();
      if (!Array.isArray(data.entries)) throw new Error('Invalid knowledge');
      knowledge = data.entries;
    }
    return knowledge;
  }
  async function ask(raw) {
    const query = raw.trim(); if (!query || busy) return;
    input.value = ''; message(query, 'You'); choices([]);
    const q = query.toLowerCase();
    if (/^(new question|start over|reset)$/.test(q)) {context = ''; message('What would you like help with?'); choices(['Sign in to Zoom','No sound','Share my screen']); return;}
    if (/\b(human|helpdesk|help desk|live chat|support|emergency)\b/.test(q)) {
      const m = message('Live chat is not connected. Contact the Help Desk at 540-665-5555 or helpdesk@su.edu.');
      const a = document.createElement('a'); a.href = 'resources.html#support'; a.textContent = 'View support options'; m.append(a); return;
    }
    if (/\bzoom rooms?\b|\btap\b|\bqsys\b/.test(q) && !/\bcomputer|laptop\b/.test(q)) {
      message('Zoom Room instructions on this site are review drafts. I cannot confirm that a room has a deployed Zoom Room. For presenting now, which source are you using?');
      choices(['Room computer','Connect with HDMI','Mac Apple TV','iPad Apple TV']); return;
    }
    if (/\b(sound|audio|hear|speaker|mic|microphone)\b/.test(q) && !/\b(zoom|mac|macbook|ipad)\b/.test(q)) {
      context = 'audio'; message('Where is the sound missing: in the room, in a Zoom conversation, or in a video shared through Zoom?'); choices(['Room sound','Zoom microphone and speaker','Zoom video sound']); return;
    }
    if (/\b(share|mirror)\b/.test(q) && !/\b(zoom|mac|macbook|ipad|hdmi|apple|powerpoint|keynote)\b/.test(q)) {
      context = 'share'; message('Where do you want to show your screen?'); choices(['Share in Zoom','Mac Apple TV','iPad Apple TV']); return;
    }
    let effective = query;
    if (/^(zoom|mac|macbook|ipad)$/.test(q) && context) effective += ' ' + context;
    context = '';
    busy = true; panel.querySelector('form button').disabled = true;
    try {
      const found = window.ElectraEngine.find(effective, await loadKnowledge());
      if (!found.length) {message('I specialize in OIT technology help. I don’t have a matching answer in this prototype. For a technology issue, try a more specific task or contact the Help Desk. For other university questions, contact the relevant department.'); choices(['Sign in to Zoom','Connect with HDMI','Contact support']); return;}
      const entry = found[0]; const item = message(entry.title);
      const list = document.createElement('ol');
      for (const step of entry.steps) {const li = document.createElement('li'); li.textContent = step; list.append(li);}
      const a = document.createElement('a'); a.href = entry.url; a.textContent = 'Open source guide and screenshots';
      item.append(list, a);
      if (found.length > 1) {const p = document.createElement('p'); p.textContent = 'Related guides:'; item.append(p); for (const other of found.slice(1)) {const link = document.createElement('a'); link.href = other.url; link.textContent = other.title; link.className = 'electra-related'; item.append(link);}}
      choices(['New question','Contact support']);
    } catch (_) {message('I couldn’t load the guides. Please try again or use Resources & Support.'); choices(['Contact support']);}
    finally {busy = false; panel.querySelector('form button').disabled = false; log.scrollTop = log.scrollHeight;}
  }
  panel.querySelector('form').onsubmit = event => {event.preventDefault(); ask(input.value);};
  if (new URLSearchParams(location.search).get('electra') === 'open') open();
})();

