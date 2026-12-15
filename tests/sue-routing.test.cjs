'use strict';
const assert=require('node:assert/strict');
const engine=require('../electra-engine.js');
const entries=require('../electra-knowledge.json').entries;
let count=0;
function check(q,expected,state={}) {
  const result=engine.respond(q,entries,state);
  assert.equal(typeof expected==='string' ? result.entry?.id===expected : expected(result),true,q);
  count++; return result;
}
const unsupported=r=>!r.entry && /don’t have a verified/.test(r.message);
const clarify=r=>!r.entry && r.state.pending?.kind==='device';
for (const [q,id] of [["New to Mac","mac-new"],["Where is File Explorer on a Mac?","mac-files"],["Mac downloads","mac-files"],["Mac copy paste","mac-shortcuts"],["Mac right click","mac-click"],["Mac screenshot","mac-screenshot"],["Mac Print Screen","mac-screenshot"],["my Mac app is still open","mac-quit"],["Mac force quit","mac-quit"],["where are Mac settings","mac-settings"],["Mac sound","mac-sound"],["Mac mirror display","mac-display"],["Mac Apple TV","mac-airplay"],["iPad Apple TV","ipad-share"],["Mac wifi","mac-wifi"],["iPad wifi","ipad-wifi"],["Zoom SSO","zoom-sso"],["Zoom SSO on Windows","zoom-sso"],["Mac Zoom microphone","zoom-audio"],["Windows Zoom audio","zoom-audio"],["Windows Zoom camera","zoom-camera"],["Windows Zoom share screen","zoom-share"],["Mac Zoom screen sharing permission","zoom-permissions"],["Zoom share video sound Windows","zoom-video-sound"],["Find my Zoom recording in Panopto","recording"],["Canvas sign in","canvas-sign-in"],["PowerPoint presenter view on Windows","powerpoint"],["Google Slides on Mac","slides"],["Keynote presenter notes on Mac","keynote"],["Canva presenter view on Windows","canva"],["Connect with HDMI","hdmi"],["Room computer","room-computer"],["Mac projector no picture","no-picture"],["Mac room sound","room-sound"],["Mac screensot","mac-screenshot"],["Windwos Zoom microfone","zoom-audio"]]) check(q,id);
for (const q of ["How do I print?","Mac printer","Canva wont load","Canva login","Canvas assignments","How do I change my Zoom background?","Where is File Explorer on Windows?","Windows downloads","Windows copy and paste","iPad copy paste","Windows screenshot","iPad screenshot","Windows Zoom permissions for screen share","iPad Zoom share screen","Mac change wallpaper","How do I use Gmail?","How do I report phishing?","Where is my video?","How do I bake a cake?","Canva not responding","Canva design link","How do I add a slide in PowerPoint on Mac?","PowerPoint not responding","Change Canvas profile","Canva animation timing","How do I change fonts in Keynote on Mac?","Google Slides won't open"]) check(q,unsupported);
for (const q of ['copy paste','downloads','screenshot','right click','How do I connect to wifi?','Zoom audio','PowerPoint presenter notes']) check(q,clarify);
for (const q of ['forgot password','verification code','I need a license','Contact support']) check(q,r=>r.referral&&!r.entry);
let r=check('How do I copy and paste?',clarify);
r=check('Mac','mac-shortcuts',r.state);
r=check('and downloads?','mac-files',r.state);
r=check('Actually Windows',x=>x.state.device==='windows'&&!x.entry,r.state);
r=check('and downloads?',unsupported,r.state);
r=check('Mac wifi','mac-wifi',r.state);
r=check('New question',x=>!x.state.device&&!x.state.pending,r.state);
check('downloads',clarify,r.state);
r=check('No sound',x=>x.state.pending?.kind==='audio');
r=check('Computer sound',clarify,r.state);
check('Windows',unsupported,r.state);
check('Zoom SSO','zoom-sso',{device:'mac',pending:{kind:'device',query:'copy paste'}});

check('How do I connect to Apple TV?',r=>r.state.pending?.kind==='device' && r.choices.includes('iPhone'));
check('Windows Apple TV',r=>r.entry?.id==='hdmi' && /native AirPlay/.test(r.message) && !r.entry.steps.some(s=>s.startsWith('On a Mac,')));
check('Mac Apple TV','mac-airplay');
check('iPhone Apple TV','iphone-airplay');
check('iPad Apple TV','ipad-share');
let airplay=check('Connect to Apple TV',clarify);
check('Windows',r=>r.entry?.id==='hdmi' && /HDMI/.test(r.message),airplay.state);
check('iPhone', 'iphone-airplay', airplay.state);

check('Windows appletv',r=>r.entry?.id==='hdmi');
console.log(count+' Sue routing checks passed.');
