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
  panel.innerHTML = '<div class="electra-header"><div><h2 id="electra-title">Sue</h2><span>Your OIT Technology Help Assistant</span></div><button type="button" aria-label="Close Sue">×</button></div><p class="electra-notice">Automated technology help · For individual assistance, contact OIT.</p><div class="electra-messages" role="log" aria-label="Conversation with Sue" aria-live="polite" aria-relevant="additions"></div><div class="electra-suggestions" aria-label="Suggested questions"></div><form class="electra-form"><label for="electra-question">What do you need help with?</label><div><input id="electra-question" maxlength="500" autocomplete="off" placeholder="For example: Sign in to Zoom"><button type="submit">Ask</button></div></form><div class="electra-handoff" aria-label="OIT assistance"><a href="https://su.teamdynamix.com/TDClient/2836/Portal/Home/" target="_blank" rel="noopener" aria-label="Submit a ticket in the OIT portal (opens in a new tab)">Submit a ticket ↗</a><a href="resources.html#support">Contact OIT</a><a href="tel:+15406655555">Call OIT</a></div><p class="electra-footer">Keep passwords and private information out of chat. <a href="electra-knowledge.html">About Sue</a> · <a href="privacy-policies.html">Privacy &amp; University Policies</a></p>';
  document.body.append(panel);
  const log = panel.querySelector('[role="log"]'), input = panel.querySelector('input');
  const suggestions = panel.querySelector('.electra-suggestions');
  let knowledge, conversation = {}, busy = false;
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
  const headerButton = document.createElement('button');
  headerButton.type = 'button'; headerButton.className = 'sue-header-button';
  headerButton.textContent = 'Ask Sue'; headerButton.setAttribute('aria-controls', 'electra-panel');
  headerButton.setAttribute('aria-expanded', 'false');
  document.querySelector('.nav-topics')?.append(headerButton);
  let returnFocus = button;
  function open(source = button) {
    returnFocus = source; panel.hidden = false;
    button.setAttribute('aria-expanded', 'true'); headerButton.setAttribute('aria-expanded', 'true'); input.focus();
  }
  function close() {
    panel.hidden = true; button.setAttribute('aria-expanded', 'false');
    headerButton.setAttribute('aria-expanded', 'false'); returnFocus.focus();
  }
  headerButton.onclick = () => open(headerButton);
  button.onclick = () => panel.hidden ? open(button) : close();
  panel.querySelector('[aria-label="Close Sue"]').onclick = close;
  panel.addEventListener('keydown', event => {if (event.key === 'Escape') close();});
  message('Hi, I’m Sue, your SU Electronic Assistant for OIT technology help. What do you need help with today? I can explain common technology tasks and point you to OIT for individual help or requests.');
  choices(['Wi-Fi not working', 'No picture', 'No sound', 'New to Mac']);
  async function loadKnowledge() {
    if (!knowledge) {
      const response = await fetch('electra-knowledge.json?v=airplay-devices-1');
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
    busy = true; panel.querySelector('form button').disabled = true;
    try {
      const result = window.ElectraEngine.respond(query, await loadKnowledge(), conversation);
      conversation = result.state;
      if (result.message) message(result.message);
      if (result.referral) {
        const item = message('For a problem interrupting a class or meeting, call 540-665-5555. I have not submitted a ticket.');
        const a = document.createElement('a');
        a.href = 'https://su.teamdynamix.com/TDClient/2836/Portal/Home/';
        a.target = '_blank'; a.rel = 'noopener'; a.textContent = 'Open the OIT portal (new tab)'; item.append(a);
      }
      if (result.entry) {
        const entry = result.entry, item = message(entry.title), list = document.createElement('ol');
        for (const step of entry.steps) {const li = document.createElement('li'); li.textContent = step; list.append(li);}
        const a = document.createElement('a'); a.href = entry.url; a.textContent = 'Open step-by-step guide';
        item.append(list, a);
      }
      choices(result.choices);
    } catch (_) {
      message('I couldn’t load the guides. Please try again or use Contact OIT below.'); choices(['Contact support']);
    } finally {
      busy = false; panel.querySelector('form button').disabled = false; log.scrollTop = log.scrollHeight;
    }
  }
  panel.querySelector('form').onsubmit = event => {event.preventDefault(); ask(input.value);};
  if (new URLSearchParams(location.search).get('electra') === 'open') open();
})();

