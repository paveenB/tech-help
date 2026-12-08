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
})();
