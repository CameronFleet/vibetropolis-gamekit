// Runs inside the opaque game. The maker page owns one temporary slot.
(() => {
  const [host, json] = window.__setup;
  delete window.__setup;
  const {body, mouth} = JSON.parse(json);
  if (body) {
    const types = {Uint8Array, Uint16Array, Uint32Array, Float32Array};
    for (const [name,value] of Object.entries(body.skin.data)) {
      if (value?.typed) body.skin.data[name] = new types[value.typed](value.values);
    }
  }
  const v = window.verse;
  let port, slot, entered = false, leaving = false, init, sequence = 0;
  const ready = new Promise(resolve => { init = resolve; });
  const pending = new Map();
  const failure = code => Object.assign(Error('Save failed (' + code + ')'), {code});
  v.body = () => structuredClone(body);
  v.mouth = mouth;
  v.stats = () => {};
  v.load = async () => { await ready; return structuredClone(slot); };
  v.save = async (data, {version = 1} = {}) => {
    let json;
    try { json = JSON.stringify(data); } catch { throw failure('format'); }
    if (!json || !Number.isSafeInteger(version) || version < 0) throw failure('format');
    if (new TextEncoder().encode(json).length > 1048576) throw failure('too-big');
    await ready;
    if (pending.size >= 8) throw failure('offline');
    const n = ++sequence;
    return new Promise((resolve, reject) => {
      const timer = setTimeout(() => { pending.delete(n); reject(failure('offline')); }, 12000);
      pending.set(n, ({code, time}) => {
        clearTimeout(timer);
        pending.delete(n);
        if (code) return reject(failure(code));
        slot = {version, data:JSON.parse(json), time};
        resolve();
      });
      port.postMessage({op:'save', n, json, version});
    });
  };
  v.run('free');
  const issues = new Set();
  const report = reason => {
    const text = String(reason).slice(0,240);
    if (issues.size >= 8 || issues.has(text)) return;
    issues.add(text);
    port?.postMessage({op:'issue', reason:text});
  };
  addEventListener('securitypolicyviolation', e => report(e.effectiveDirective === 'worker-src'
    ? 'Hosted games cannot start workers. Use a main-thread fallback.'
    : e.effectiveDirective + ' blocked ' + e.blockedURI));
  addEventListener('error', e => report(e.message || 'Could not load ' + (e.target.src || e.target.href || 'a resource')), true);
  addEventListener('unhandledrejection', e => report(e.reason));
  addEventListener('pointerlockerror', () => report('Pointer lock failed. Click inside the game or try drag controls.'));
  async function enter() {
    if (entered || !v.game || !port) return;
    entered = true;
    try {
      const saved = await v.load(), at = v.game.anchor?.() || {};
      v.me = {name:'Player', stats:{}};
      await v.game.enter(v.me, 'street', {...at, look:at.look ?? at.yaw ?? 0, resume:!!saved});
      v.quiet(false);
      port.postMessage({op:'ready'});
      setInterval(() => port.postMessage({op:'audio', status:v.soundStatus()}), 1000);
    } catch (e) { report(e); port.postMessage({op:'failed'}); }
  }
  async function quit() {
    if (leaving) return;
    leaving = true;
    try {
      await v.game?.checkpoint?.();
      await v.game?.leave?.();
    } catch (e) { report(e); }
    finally { port?.postMessage({op:'closed'}); }
  }
  v.leave = quit;
  addEventListener('verse', enter);
  addEventListener('keydown', e => { if (e.key === 'Escape') void quit(); });
  addEventListener('message', event => {
    if (port || event.origin !== host || event.source !== parent || event.data !== 'join' || event.ports.length !== 1) return;
    port = event.ports[0];
    for (const reason of issues) port.postMessage({op:'issue', reason});
    port.onmessage = ({data:m}) => {
      if (m.op === 'init' && init) { slot = m.slot; init(); init = null; enter(); }
      if (m.op === 'saved') pending.get(m.n)?.(m);
      if (m.op === 'pause') {
        v.game?.pause?.(m.value);
        v.quiet(m.value);
        if (m.value) v.game?.checkpoint?.();
      }
      if (m.op === 'exit') void quit();
    };
  });
  parent.postMessage('game-handshake', host);
})();
