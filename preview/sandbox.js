// Only the approval UI can update this slot, which lives for one page visit.
// A fresh frame and port on each launch prevent a late save crossing visits.
export function sandboxHost(panel, loading, hint) {
  const row = () => panel.appendChild(document.createElement('p'));
  const saves = row(), audio = row(), errors = panel.appendChild(document.createElement('div'));
  errors.className = 'warn';
  let frame, port, timer, slot = null;
  const issue = text => {
    if (typeof text === 'string' && errors.childElementCount < 8)
      errors.appendChild(document.createElement('p')).textContent = text.slice(0,240);
  };
  function stop() {
    clearTimeout(timer);
    port?.close();
    frame = port = null;
  }
  function play(child, url, flat) {
    frame = child;
    frame.title = 'Sandbox game';
    frame.sandbox = flat ? 'allow-scripts' : 'allow-scripts allow-pointer-lock';
    frame.allow = 'autoplay *; gamepad *';
    frame.setAttribute('credentialless', '');
    frame.referrerPolicy = 'no-referrer';
    frame.src = url;
    errors.replaceChildren();
    saves.textContent = slot ? 'Previous save supplied to game' : 'No saved progress yet';
    audio.textContent = 'Checking Web Audio…';
    hint.textContent = 'Opening isolated game…';
    loading.hidden = false;
    loading.textContent = 'Starting game…';
    timer = setTimeout(() => {
      loading.textContent = 'Still waiting for verse.join and enter. Check Sandbox diagnostics and the console.';
    }, 30000);
  }
  addEventListener('message', e => {
    if (!frame || port || e.source !== frame.contentWindow || e.origin !== 'null' || e.data !== 'game-handshake') return;
    const {port1, port2} = new MessageChannel();
    port = port1;
    let writes = 0, reset = 0;
    port.onmessage = ({data:m}) => {
      if (port !== port1 || !m) return;
      if (m.op === 'issue') {
        issue(m.reason);
        if (!loading.hidden) loading.textContent = 'Check Sandbox diagnostics for details.';
      }
      if (m.op === 'audio' && typeof m.status === 'string') audio.textContent = 'Web Audio · ' + m.status.slice(0,260);
      if (m.op === 'ready') {
        clearTimeout(timer);
        loading.hidden = true;
        hint.textContent = 'Click inside to play and enable sound. Esc exits.';
        frame.focus();
      }
      if (m.op === 'closed' || m.op === 'failed') {
        loading.hidden = false;
        hint.textContent = '';
        loading.textContent = m.op === 'closed' ? 'Game closed. Select Reopen to return.' : 'Entry failed. Check Sandbox diagnostics.';
        frame.removeAttribute('src');
        stop();
      }
      if (m.op === 'save' && Number.isSafeInteger(m.n)) {
        const reply = {op:'saved', n:m.n, time:Date.now()};
        if (performance.now() >= reset) { writes = 0; reset = performance.now() + 10000; }
        if (++writes > 24) reply.code = 'offline';
        else if (typeof m.json !== 'string' || !Number.isSafeInteger(m.version) || m.version < 0) reply.code = 'format';
        else if (m.json.length > 1048576 || new TextEncoder().encode(m.json).length > 1048576) reply.code = 'too-big';
        else try { slot = {data:JSON.parse(m.json), version:m.version, time:reply.time}; }
        catch { reply.code = 'format'; }
        if (reply.code) issue('Save failed (' + reply.code + ')');
        else saves.textContent = 'Saved locally · version ' + slot.version + ' · ' + new Date(slot.time).toLocaleTimeString();
        port.postMessage(reply);
      }
    };
    frame.contentWindow.postMessage('join', '*', [port2]);
    port.postMessage({op:'init', slot});
  });
  document.addEventListener('visibilitychange', () => port?.postMessage({op:'pause', value:document.hidden}));
  return {play, stop};
}
