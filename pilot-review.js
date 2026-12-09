(() => {
  'use strict';
  const form=document.getElementById('pilot-feedback-form');
  if(!form)return;
  const status=document.getElementById('feedback-status');
  const output=document.getElementById('feedback-preview');
  const tasks=[
    ['settings','Find Mac System Settings and Sound or Displays'],
    ['present','Find how to present using HDMI, room computer, or Apple TV'],
    ['zoom','Find Zoom SSO sign-in instructions'],
    ['sue','Ask Sue a technology question and open its source guide'],
    ['cms','Edit a CMS sample and preview the saved changes'],
    ['mobile','Use the site on a phone/tablet or with keyboard navigation']
  ];
  function result(){
    const data=new FormData(form);
    const lines=['# OIT Technology Help pilot feedback','','Pilot version: 2026-12-09-review-1','Date: '+new Date().toISOString().slice(0,10),'Reviewer role: '+(data.get('role')||'Not specified'),'Device: '+(data.get('device')||'Not specified'),'Browser: '+(data.get('browser')||'Not specified'),'Overall ease of use: '+(data.get('rating')||'Not rated'),'','## Tasks'];
    let meaningful=false;
    for(const [key,title] of tasks){const outcome=data.get(key+'-result')||'Not tested';const note=String(data.get(key+'-notes')||'').trim();if(outcome!=='Not tested'||note)meaningful=true;lines.push('', '### '+title,'Result: '+outcome);if(note)lines.push('Notes: '+note);}
    for(const [key,title] of [['page','Page or topic'],['issue','What was confusing or did not work?'],['expected','What did you expect to happen?'],['improvement','Most useful improvement'],['positive','What worked well?']]){const value=String(data.get(key)||'').trim();if(value){meaningful=true;lines.push('','## '+title,value);}}
    lines.push('','Feedback was prepared on the reviewer’s device. It has not been automatically submitted.');
    return {text:lines.join('\n'),meaningful};
  }
  function prepare(){if(!form.reportValidity())return null;const r=result();if(!r.meaningful){status.textContent='Record at least one task result or a comment before preparing feedback.';return null;}output.textContent=r.text;document.getElementById('feedback-result').hidden=false;status.textContent='Feedback prepared. Download or copy it, then send it to the person who invited you to review.';return r.text;}
  form.addEventListener('submit',event=>{event.preventDefault();prepare();});
  document.getElementById('download-feedback').onclick=()=>{
    const content=prepare();if(!content)return;
    const url=URL.createObjectURL(new Blob([content],{type:'text/markdown;charset=utf-8'}));const link=document.createElement('a');link.href=url;link.download='oit-pilot-feedback-'+new Date().toISOString().slice(0,10)+'.md';link.click();setTimeout(()=>URL.revokeObjectURL(url),1000);
    status.textContent='Feedback file downloaded. Send that file to the person who invited you; it has not been submitted automatically.';
  };
  document.getElementById('copy-feedback').onclick=async()=>{const content=prepare();if(!content)return;try{await navigator.clipboard.writeText(content);status.textContent='Feedback copied. Paste it into a message to the person who invited you.';}catch(_){status.textContent='Copy is unavailable in this browser. Download the file or select the prepared text below.';}};
  form.addEventListener('reset',()=>{output.textContent='';document.getElementById('feedback-result').hidden=true;status.textContent='Feedback cleared. Nothing has been submitted.';});
})();
