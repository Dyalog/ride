// Getting Started pane. Its text is the #gst element of index.html; a button there
// holds an expression to try.
D.GST = function GST() {
  const gst = this;
  const title = 'Getting Started';

  gst.dom = I.gst;
  gst.dom.hidden = 0;

  const atPrompt = () => {
    const { ide } = D;
    if (ide.connected && ide.promptType === 1 && !ide.pending.length) return true;
    toastr.warning('The Session is not at its prompt; try again when it is.', title);
    return false;
  };
  const insert = (expr) => {
    if (!atPrompt()) return;
    const se = D.ide.wins[0];
    se.loadLine(`      ${expr}`);
    se.focus();
  };

  // A guess at where a new folder for the user's work belongs. Only a local interpreter has
  // the file system that Ride can see; for any other the user has to give the path.
  const projectFolder = () => {
    const { arch = '', platform = '', version = '' } = D.remoteIdentification || {};
    if (!D.el || !D.isLocalInterpreter || /^win/i.test(platform) !== D.win) return '/path/to/folder';
    const path = nodeRequire('path');
    let parent = nodeRequire('os').homedir();
    if (D.win) {
      // Dyalog's own folder for the user's files, such as "Dyalog APL-64 21.0 Unicode Files".
      const [edition, bits] = arch.split('/');
      const release = version.split('.').slice(0, 2).join('.');
      parent = D.el.app.getPath('documents');
      const own = path.join(parent, `Dyalog APL${bits === '64' ? '-64' : ''} ${release} ${edition} Files`);
      if (nodeRequire('fs').existsSync(own)) parent = own;
    }
    const folder = path.join(parent, 'firstDyalogProj');
    return /\s/.test(folder) ? `"${folder}"` : folder;
  };

  // GoldenLayout removes a closed pane with jQuery, which also drops the handlers
  // jQuery bound inside it, so these are the elements' own.
  gst.dom.onclick = (e) => {
    const a = e.target.closest('a');
    if (a) { D.openExternal(a.href); return false; }
    const b = e.target.closest('button');
    if (b === I.gst_link) insert(`]LINK.Create # ${projectFolder()}`);
    else if (b) insert(b.textContent);
    return true;
  };

  const showPreference = (x) => { I.gst_hide.checked = !x; };
  showPreference(D.prf.gettingStarted());
  D.prf.gettingStarted(showPreference);
  I.gst_hide.onchange = () => { D.prf.gettingStarted(I.gst_hide.checked ? 0 : 1); };

  gst.identify();
};
D.GST.prototype = {
  // Array notation needs version 20. The interpreter can be identified before or
  // after the pane opens.
  identify() {
    const { version = '' } = D.remoteIdentification || {};
    I.gst_matrix.textContent = parseInt(version, 10) >= 20
      ? 'matrix←[1 2 3 ⋄ 4 5 6]' : 'matrix←2 3⍴⍳6';
  },
  // Says where the Session is, seen from the pane, which can be docked anywhere. There is no
  // direction while one of them hides the other: a hidden element has no size.
  locate() {
    const p = this.dom.getBoundingClientRect();
    const s = D.ide.wins[0].dom.getBoundingClientRect();
    let where = 'the big blank text area';
    if (p.width && s.width) {
      if (s.left >= p.right) where = 'to the right';
      else if (s.right <= p.left) where = 'to the left';
      else if (s.top >= p.bottom) where = 'below';
      else if (s.bottom <= p.top) where = 'above';
    }
    I.gst_where.textContent = where;
  },
};
