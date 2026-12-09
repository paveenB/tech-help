(() => {
  const workspace = document.getElementById('workspace');
  const frame = document.getElementById('editor');
  document.getElementById('start').onclick = () => {
    workspace.hidden = false;
    document.getElementById('introduction').hidden = true;
    if (!frame.getAttribute('src')) frame.src = 'editor.html';
    document.getElementById('exit').focus();
  };
  document.getElementById('exit').onclick = () => {
    workspace.hidden = true;
    document.getElementById('introduction').hidden = false;
    document.getElementById('start').focus();
  };
  document.getElementById('export').onclick = () => {
    const child = frame.contentWindow;
    if (!child?.repoFiles) {document.getElementById('export-status').textContent = 'Open the editor before downloading.'; return;}
    const data = {sandboxOnly:true, note:'Not an automatic publishing package. Includes saved entries and saved workflow drafts, not unsaved typing.', files:child.repoFiles, drafts:child.repoFilesUnpublished};
    const url = URL.createObjectURL(new Blob([JSON.stringify(data,null,2)],{type:'application/json'}));
    const a = document.createElement('a');a.href=url;a.download='decap-sandbox-edits.json';a.click();
    setTimeout(()=>URL.revokeObjectURL(url),1000);
    document.getElementById('export-status').textContent = 'Downloaded saved test edits; nothing was published.';
  };
  document.getElementById('preview').onclick = () => {
    const child=frame.contentWindow;
    const status=document.getElementById('export-status');
    if(!child?.repoFiles){status.textContent='Open the editor and save a sample change first.';return;}
    const fileAt=path=>path.split('/').filter(Boolean).reduce((node,key)=>node?.[key],child.repoFiles);
    const savedContent=path=>{
      const draft=Object.values(child.repoFilesUnpublished||{}).flatMap(entry=>entry.diffs||[]).find(diff=>diff.path===path);
      return draft?.content??fileAt(path)?.content;
    };
    try{
      const guide=JSON.parse(savedContent('content/pilot/mac-settings.json'));
      const answers=JSON.parse(savedContent('electra-knowledge.json'));
      const imagePath=String(guide.image||'').replace(/^\/tech-help\//,'').replace(/^\//,'');
      const image=savedContent(imagePath);
      if(image?.fileObj instanceof child.Blob)guide.image=URL.createObjectURL(image.fileObj);
      const data={sandboxOnly:true,createdAt:new Date().toISOString(),guide,answers};
      sessionStorage.setItem('oit-cms-pilot-preview-v1',JSON.stringify(data));
      const tab=window.open('preview.html','_blank');
      if(tab){tab.opener=null;status.textContent='Opened a preview of saved demo changes. Saved drafts are included; public content is unchanged.';}
      else status.textContent='Allow a new tab for this site, then choose Preview saved changes again.';
    }catch(_){status.textContent='The preview could not be prepared. Save a sample guide or answer, then try again. Your browser must allow session storage for this preview.';}
  };
})();

