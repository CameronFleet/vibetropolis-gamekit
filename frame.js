// Runs first inside every game's own frame, before any of the game's code. It knows nothing about the game.
// It gives the host four things: the game's clock (requestAnimationFrame and timers), its lens, its sound, and how far it is with loading.
(() => {
  const raf = window.requestAnimationFrame.bind(window), due = new Map(); let id = 1;
  const V = window.verse = {
    kit: 1,
    room: { people: [], state: [], version: 0 },
    mode: 'held',      // held: the world draws a frame of the game when it wants one. free: the game runs by itself.
    // Where the street shows through the game's picture, that picture is left clear; the browser shows the street's own canvas behind it, and nothing is copied.
    // cam: the camera the picture was just drawn with; tri: triangles of [x, y, z, e] in the game's coordinates, half: half the mouth's width, for its rough edge
    clear(cam, tri, half, floor) {
      const cv = canvas(), G = papers.get(cv);
      if (!G || !tri.length) return false;
      if (G.gpu) {
        if (!drawGPU(G, cam, tri, half, floor)) return false;
        open(cv, true);
        return true;
      }
      open(cv, true);
      return pierce(G, cam, tri, half, floor);
    },
    shut() { open(null, false); },
    prepare() { const G = papers.get(canvas()); if (G?.gl && !G.kit) order(G); },
    releaseGPU() {
      const main = !!papers.get(canvas())?.gpu;
      for (const G of papers.values()) if (G.gpu) G.gpu.unconfigure();
      return main;
    },
    // the fingers on the page and the keys held down, so that a walk goes on in the hand it began in when control changes
    fingers: new Map(), keys: new Set(), canvas: document.currentScript?.dataset.canvas || 'canvas',
    view: null,        // while the world looks into the game: { m: camera relative to the way in (column-major 4x4), fov, k: 1 = the world's camera, 0 = the game's own }
    me: null,          // who comes in: { name, look: { cloth, trim, hair, skin }, stats }
    home: null,        // the way back to the street, in the game's own coordinates: { name, x, z }
    drawn: false, game: null, errors: [], at: null, asleep: false,
    // The game's clock is always its own, whoever asks for the picture: the same one performance.now() shows it, and never backwards. (The street's began earlier.)
    pump() { beat(performance.now()); },
    run(mode) { V.mode = mode; if (mode === 'free') { V.sleep(false); spin(); } },
    // The adapter calls this once: { anchor(), enter(me), leave(), stats() }
    join(game) { V.game = game; V.at = 1; window.dispatchEvent(new Event('verse')); },
    // Long work asks `due()` and, if so, waits for `turn()`: then the world has drawn a picture in between. All of a game's work shares one slice per picture,
    // as long as the world has time to spare (host.js sets it). A game that runs by itself is never held up. tools/breathe.mjs puts the questions in.
    slice: 9, due(m) { return V.mode !== 'free' && !(m && ++asked & m) && performance.now() > till; },
    turn() { return new Promise(y => { queue.push(y); if (queue.length === 1 && !going) next(); }); },
    // A shader the browser is still building holds nobody up: what wears it keeps its last one, or, if it is new, comes a few pictures later. (three.js asks this
    // through the changes in PATIENT, tools/breathe.mjs; p: its program, m: what it keeps about the material.) skipped: how much was missing from the last picture.
    // If three.js turns out to work differently inside, this switches itself off and everything is drawn at once, as without the kit.
    // full: are so many being built already that a new one had better wait?
    // unseen: is this one of the player's own things, while they aren't in yet? Then three.js does everything for it but draw it. So its shaders are ready before the opening shows (skipped
    // counts them), and it is there in the first picture. A three.js without the changes never asks; there `lens` hides those things as a whole.
    unseen(o) { knows = true; if (hidden.size) for (; o; o = o.parent) if (hidden.has(o)) return true; return false; },
    skipped: 0, full() { if (soon.size < 3) return false; missed++; return true; }, late(p, m, R, shadow) { try { return wait(p, m, R, shadow); } catch (e) { giveUp(e); return p; } },
    // How far loading is, 0..1, as often as you like. It only goes up.
    progress(p) { if (p >= 0) V.at = Math.max(V.at || 0, Math.min(1, +p)); },
    reload() { V.again?.(); }, leave() { V.out?.(); }, fail(why) { V.lost?.(String(why || 'it said it could not go on')); },
    // The game calls these two around drawing its main picture; `mine` are the player's own things, unseen until they are in.
    lens(cam, mine = []) {
      // In a game that lends its Three.js, default to the hero's scene.
      if (V.room?.THREE && !V.room.scene && mine[0]) {
        let root = mine[0];
        while (root.parent) root = root.parent;
        if (root.isScene) V.room.scene = root;
      }
      V.drawn = true; V.before?.(cam); const v = V.view; if (!v) return;
      const a = v.anchor, P = cam.position.clone(), Q = cam.quaternion.clone(), M = cam.matrixWorld.clone(), S = cam.scale.clone();
      V.was = { cam, P, Q, fov: cam.fov, near: cam.near, was: [] };
      const A = M.clone().makeRotationY(a.yaw).setPosition(a.x, a.y, a.z); M.fromArray(v.m).premultiply(A); const p = P.clone(), q = Q.clone(); M.decompose(p, q, S);
      cam.position.lerpVectors(P, p, v.k); cam.quaternion.slerpQuaternions(Q, q, v.k); cam.fov += (v.fov - cam.fov) * v.k;
      // a picture moved aside for a panel (three.js: setViewOffset) counts as far as the panel is there
      const o = cam.view; if (o?.enabled && v.aside < 1 && o.width === o.fullWidth && o.height === o.fullHeight) { V.was.view = { ...o }; o.offsetX *= v.aside; o.offsetY *= v.aside; }
      cam.updateProjectionMatrix(); cam.updateMatrixWorld(true); v.clip?.(cam);
      if (v.alone) for (const o of mine) if (o) if (knows && o.traverse) { hidden.add(o); o.traverse(c => { if (c.isLight) lend(c, 'intensity', 0); /* counted, but dark */ else if (c.frustumCulled) lend(c, 'frustumCulled', false); /* wherever it stands */ }); } else lend(o, 'visible', false);
    },
    unlens(depth) {
      const w = V.was;
      if (!w) return;
      // Bind only for this draw. The next picture may use a resized or entirely different target.
      sceneDepth = depth;
      try { V.after?.(w.cam); } finally {
        sceneDepth = null;
        V.was = null; w.cam.position.copy(w.P); w.cam.quaternion.copy(w.Q); w.cam.fov = w.fov; if (w.view) Object.assign(w.cam.view, w.view); w.cam.updateProjectionMatrix(); w.cam.updateMatrixWorld(true); for (const [o, k, v] of w.was) o[k] = v; hidden.clear();
      }
    },
    quiet(on) { V.silent = on; for (const c of sounds) if (on || !c.verseOff) c.verse(on ? 'suspend' : 'resume'); for (const m of new Set([...tapes, ...document.querySelectorAll('audio,video')])) if (on && !m.paused) { m.pause(); m.verseWas = 1; } else if (!on) { if (m.verseMute) m.verseMute = m.muted = false; if (m.verseWas) { m.verseWas = 0; play.call(m).catch(() => { }); } } },
    // A game nobody is near rests: its timers stop where they are and go on from there, each once, however long it slept. (A worker that keeps itself busy can't be held from here.)
    sleep(on) { if (on === V.asleep) return; V.asleep = on; const now = performance.now(); for (const t of timers.values()) if (on) { T.clear(t.h); t.h = 0; t.rest = Math.max(0, t.end - now); } else arm(t, t.rest); },
  };
  let knows = false; const hidden = new Set(), lend = (o, k, v) => { V.was.was.push([o, k, o[k]]); o[k] = v; };
  // every drawing context the page makes. What it last set is noted, because asking the graphics chip for it costs a wait
  const papers = new Map(), NOTE = { enable: (S, c) => S.on[c] = true, disable: (S, c) => S.on[c] = false, depthFunc: (S, f) => S.func = f, depthMask: (S, m) => S.mask = m, colorMask: (S, ...c) => S.col = c, useProgram: (S, p) => S.prog = p, bindVertexArray: (S, v) => S.vao = v, viewport: (S, ...v) => S.port = v,
    blendFunc: (S, a, b) => S.mix = [a, b, a, b], blendFuncSeparate: (S, ...m) => S.mix = m, blendEquation: (S, a) => S.sum = [a, a], blendEquationSeparate: (S, ...m) => S.sum = m,
    bindFramebuffer: (S, t, f) => { if (t !== 0x8CA8) S.fb = f; } };
  const canvas = () => document.querySelector(V.canvas) || document.querySelector('canvas');
  let sceneDepth;
  const watchGPU = (cv, gpu) => {
    if (!gpu || papers.has(cv)) return gpu;
    const G = { gpu }, { configure, unconfigure } = gpu;
    papers.set(cv, G);
    const reset = () => {
      G.device?.removeEventListener('uncapturederror', onError);
      G.kit?.dispose();
      G.kit = G.device = null;
      G.failed = false;
    };
    G.fail = reason => {
      if (G.failed || cv !== canvas()) return false;
      G.failed = true;
      V.fail('WebGPU: ' + reason);
      return false;
    };
    const onError = event => G.fail(event.error.message);
    gpu.configure = options => {
      const config = { ...options, alphaMode: 'premultiplied' };
      configure.call(gpu, config);
      if (G.device === config.device && G.format === config.format) return;
      reset();
      const device = G.device = config.device;
      G.format = config.format;
      device.addEventListener('uncapturederror', onError);
      device.lost.then(info => {
        if (G.device === device && info.reason !== 'destroyed') G.fail(info.message || 'Device lost');
      });
    };
    gpu.unconfigure = () => { reset(); unconfigure.call(gpu); };
    return gpu;
  };
  const drawGPU = (G, cam, tri, half, floor) => {
    if (G.failed || !G.device) return false;
    try {
      const d = sceneDepth, t = G.gpu.getCurrentTexture();
      if (!d?.format?.startsWith('depth') || !(d.usage & GPUTextureUsage.TEXTURE_BINDING) ||
          d.dimension !== '2d' || d.depthOrArrayLayers !== 1 || ![1, 4].includes(d.sampleCount) ||
          d.width !== t.width || d.height !== t.height) {
        return G.fail('Pass the full-size, sampleable scene depth texture to verse.unlens(depth).');
      }
      if (cam.reversedDepth) return G.fail('Use conventional depth for the opening.');
      if (!G.kit || G.samples !== d.sampleCount) {
        G.kit?.dispose();
        G.kit = gpuKit(G.device, G.format, d);
        G.samples = d.sampleCount;
      }
      return G.kit.draw(t, d, cam, tri, half, floor);
    } catch (error) {
      return G.fail(error.message);
    }
  };
  const get = HTMLCanvasElement.prototype.getContext; HTMLCanvasElement.prototype.getContext = function (kind, ask) {
    if (kind === 'webgpu') return watchGPU(this, get.call(this, kind, ask));
    if (kind !== 'webgl2') return get.call(this, kind, ask); const had = papers.has(this), gl = get.call(this, kind, had ? ask : { ...ask, alpha: true, premultipliedAlpha: true }); if (!gl || had) return gl;
    const S = { on: { 0x0BD0: true }, func: 0x0201, mask: true, col: [true, true, true, true], prog: null, vao: null, fb: null, port: null, mix: [1, 0, 1, 0], sum: [0x8006, 0x8006] }; for (const k in NOTE) { const f = gl[k], n = NOTE[k]; gl[k] = function (...a) { n(S, ...a); return f.apply(gl, a); }; }
    papers.set(this, { gl, S, kit: null }); this.addEventListener('webglcontextrestored', () => { const G = papers.get(this); G.kit = null; Object.assign(S, { on: { 0x0BD0: true }, func: 0x0201, mask: true, col: [true, true, true, true], prog: null, vao: null, fb: null, mix: [1, 0, 1, 0], sum: [0x8006, 0x8006] }); }); return gl; };
  // The presented WebGPU texture has no depth attachment of its own. Read the
  // game's depth (including individual MSAA samples) while drawing into that
  // texture. No readback, canvas copy or change to Three's render state.
  const gpuKit = (device, format, depth) => {
    const samples = depth.sampleCount;
    const module = device.createShaderModule({ label: 'GameKit opening', code: `
struct Gate {
  matrix: mat4x4f, way: vec4f, ground: vec4f, eye: vec4f, hero: vec4f, arch: vec4f,
  vertices: array<vec4f, 72>,
}
@group(0) @binding(0) var<uniform> g: Gate;
@group(0) @binding(1) var scene: texture_depth_${samples > 1 ? 'multisampled_' : ''}2d;
@vertex fn screen(@builtin(vertex_index) i: u32) -> @builtin(position) vec4f {
  return vec4f(vec2f(f32(i & 1u), f32(i >> 1u)) * 4.0 - 1.0, 0.0, 1.0);
}
@fragment fn solid() -> @location(0) vec4f { return vec4f(1.0); }
struct Point { @builtin(position) position: vec4f, @location(0) q: vec4f }
@vertex fn gate(@builtin(vertex_index) i: u32) -> Point {
  let q = g.vertices[i];
  return Point(g.matrix * vec4f(q.xyz, 1.0), q);
}
fn rough(p: vec3f) -> f32 {
  var t = fract(p * 0.1031);
  t += dot(t, t.zyx + 31.32);
  return fract((t.x + t.y) * t.z);
}
fn opening(q: vec4f) -> f32 {
  let c = g.eye.xyz;
  let side = vec2f(g.way.w, -g.way.z);
  let path = g.way.zw;
  if (q.w > 500.0) {
    // Intersect with the ground and leave the player's own floor under their feet.
    let t = (c.y - g.ground.z) / max(c.y - q.y, 0.05);
    let b = c.xz + (q.xz - c.xz) * t;
    let l = b - q.xz;
    let along = dot(b - g.way.xy, path);
    var k = (1.0 - smoothstep(g.ground.x, g.ground.x + max(g.ground.y, 0.001), along))
      * smoothstep(0.0, 0.4, g.eye.w - abs(dot(b - g.way.xy, side)));
    if (g.ground.w > 0.5) {
      let u = clamp(dot(g.hero.xy - q.xz, l) / max(dot(l,l), 1e-6), 0.0, 1.0);
      k *= smoothstep(0.35, 0.7, length(q.xz + l*u - g.hero.xy));
    }
    return k;
  }
  if (g.arch.x > 0.0) {
    let d = dot(c.xz - g.way.xy, path);
    let p = c + (q.xyz - c) * d / (d - dot(q.xz - g.way.xy, path));
    let x = abs(dot(p.xz - g.way.xy, side));
    let y = p.y - g.hero.z;
    return select(0.0, 1.0, x < g.arch.x && (y < g.arch.y || length(vec2f(x, y - g.arch.z)) < g.arch.w));
  }
  return select(0.0, 1.0, g.eye.w - abs(q.w) >= 0.3 * rough(floor(q.xyz / 0.22 + 0.01)));
}
@fragment fn cut(p: Point) -> @location(0) vec4f {
  var coverage = 0.0;
  for (var i = 0; i < ${samples}; i++) {
    let z = textureLoad(scene, vec2i(p.position.xy), i);
    coverage += select(0.0, 1.0, p.position.z <= z);
  }
  return vec4f(0.0, 0.0, 0.0, opening(p.q) * coverage / ${samples}.0);
}` });
    const pipeline = (vertex, fragment, settings) => device.createRenderPipeline({
      layout: 'auto', vertex: { module, entryPoint: vertex },
      fragment: { module, entryPoint: fragment, targets: [{ format, ...settings }] },
    });
    const solid = pipeline('screen', 'solid', { writeMask: GPUColorWrite.ALPHA });
    const keep = { srcFactor: 'zero', dstFactor: 'one-minus-src-alpha' };
    const cut = pipeline('gate', 'cut', { blend: { color: keep, alpha: keep } });
    const data = new Float32Array(36 + 72 * 4);
    const buffer = device.createBuffer({ size: data.byteLength, usage: GPUBufferUsage.UNIFORM | GPUBufferUsage.COPY_DST });
    let source, group;
    return {
      draw(texture, depth, cam, tri, half, floor) {
        if (source !== depth) {
          group = device.createBindGroup({ layout: cut.getBindGroupLayout(0), entries: [
            { binding: 0, resource: { buffer } },
            { binding: 1, resource: depth.createView({ aspect: 'depth-only' }) },
          ] });
          source = depth;
        }
        data.set(cam.projectionMatrix.clone().multiply(cam.matrixWorldInverse).elements);
        data.set(floor?.way || [0, 0, 0, 0], 16);
        data.set([floor?.from ?? 0, floor?.reach ?? 0, floor?.y ?? 0, floor?.hero ? 1 : 0], 20);
        const e = cam.matrixWorld.elements;
        data.set([e[12], e[13], e[14], half], 24);
        data.set([...(floor?.hero || [0, 0]), floor?.base ?? 0], 28);
        data.set(floor?.arch || [0, 0, 0, 0], 32);
        const count = Math.min(72, tri.length / 4);
        data.set(tri.slice(0, count * 4), 36);
        device.queue.writeBuffer(buffer, 0, data);
        const encoder = device.createCommandEncoder();
        const pass = encoder.beginRenderPass({ colorAttachments: [
          { view: texture.createView(), loadOp: 'load', storeOp: 'store' },
        ] });
        pass.setPipeline(solid);
        pass.draw(3);
        pass.setPipeline(cut);
        pass.setBindGroup(0, group);
        pass.draw(count);
        pass.end();
        device.queue.submit([encoder.finish()]);
        return true;
      },
      dispose() { buffer.destroy(); },
    };
  };
  const OFF = [0x0BE2, 0x0B44, 0x0C11, 0x0B90, 0x8037, 0x809E, 0x80A0]; // blend, cull, scissor, stencil, polygon offset, alpha to coverage, sample coverage
  const kit = gl => { const p = gl.createProgram(), add = (t, s) => { const o = gl.createShader(t); gl.shaderSource(o, s); gl.compileShader(o); gl.attachShader(p, o); };
    add(gl.VERTEX_SHADER, `#version 300 es
uniform vec4 v[72];uniform mat4 m;uniform float all;out vec4 q;void main(){q=v[gl_VertexID];gl_Position=all>.5?vec4(vec2(gl_VertexID&1,gl_VertexID>>1)*4.-1.,0.,1.):m*vec4(q.xyz,1.);}`);
    add(gl.FRAGMENT_SHADER, `#version 300 es
precision highp float;in vec4 q;uniform float all,half_,Y;uniform vec4 W,F,A;uniform vec3 C;uniform vec2 H;out vec4 o;float h(vec3 p){p=fract(p*.1031);p+=dot(p,p.zyx+31.32);return fract((p.x+p.y)*p.z);}
// the floor: over reach metres (F.y) one ground goes over into the other, and softly to the sides too. Reckoned where the line of sight meets the ground, not the sheet above it; and the game's own stays, with a soft rim, under the feet of its figure, on the whole way from the sheet down
float soft(){float t=(C.y-F.z)/max(C.y-q.y,.05);vec2 a=q.xz,b=C.xz+(a-C.xz)*t,l=b-a;float k=(1.-smoothstep(F.x,F.x+max(F.y,.001),dot(b-W.xy,W.zw)))*smoothstep(0.,.4,half_-abs(dot(b-W.xy,vec2(W.w,-W.z))));if(F.w>.5){float u=clamp(dot(H-a,l)/max(dot(l,l),1e-6),0.,1.);k*=smoothstep(.35,.7,length(a+l*u-H));}return k;}
// a mouth in a gate (A.x above 0): only what passes the mouth itself inside the arch, wherever this part of the opening stands. Without one the edge is rough
bool arch(vec2 p){float s=abs(p.x);return s<A.x&&(p.y<A.y||length(vec2(s,p.y-A.z))<A.w);}
bool through(){float c=dot(C.xz-W.xy,W.zw);vec3 p=C+(q.xyz-C)*c/(c-dot(q.xz-W.xy,W.zw));return arch(vec2(dot(p.xz-W.xy,vec2(W.w,-W.z)),p.y-Y));}
void main(){if(all>.5){o=vec4(1.);return;}if(q.w>500.){o=vec4(0.,0.,0.,soft());return;}if(A.x>0.?!through():half_-abs(q.w)<.3*h(floor(q.xyz/.22+.01)))discard;o=vec4(0.,0.,0.,1.);}`); // how clear it gets: 1 altogether
    gl.linkProgram(p); return { p, vao: gl.createVertexArray(), v: null }; };
  // The opening's shader is ordered while the game loads (prepare) and looked at some pictures later, at the start of one (tend). Every question to the graphics chip waits for all that was sent to it before:
  // asked for the first time right behind a whole picture, this one alone took 81 to 115 ms in WebKit. Whoever needs the opening sooner gets it one picture after it is done
  const ordered = new Set(), order = G => { G.kit = kit(G.gl); G.wait = 20; G.need = 0; ordered.add(G); };
  const done = G => { const { gl, kit: K } = G; if (gl.isContextLost()) { ordered.delete(G); return false; } K.par ??= gl.getExtension('KHR_parallel_shader_compile') || 0; if (K.par && !gl.getProgramParameter(K.p, K.par.COMPLETION_STATUS_KHR)) { G.wait = 5; return false; } for (const k of ['v', 'm', 'all', 'half_', 'W', 'F', 'C', 'H', 'A', 'Y']) K['u_' + k] = gl.getUniformLocation(K.p, k); K.v = new Float32Array(288); ordered.delete(G); return true; };
  const pierce = (G, cam, tri, half, floor) => { const { gl, S } = G; if (gl.isContextLost()) return false; if (!G.kit) order(G); const K = G.kit;
    if (!K.v) { if (++G.need === 1) G.wait = 1; if (G.need < 6 || !done(G)) return false; /* nobody lets the pictures begin here (a test page): then it is asked at once */ }
    const was = { ...S, on: { ...S.on }, col: [...S.col], port: S.port && [...S.port] }, n = Math.min(72, tri.length / 4); K.v.set(tri.slice(0, n * 4));
    gl.bindFramebuffer(0x8D40, null); gl.viewport(0, 0, gl.drawingBufferWidth, gl.drawingBufferHeight); for (const c of OFF) if (S.on[c]) gl.disable(c); gl.useProgram(K.p); gl.bindVertexArray(K.vao); gl.depthMask(false);
    // first the whole picture is made solid: a game may leave traces of clearness that nobody saw before
    gl.disable(0x0B71); gl.colorMask(false, false, false, true); gl.uniform1f(K.u_all, 1); gl.drawArrays(4, 0, 3);
    gl.enable(0x0B71); gl.depthFunc(0x0203); gl.colorMask(true, true, true, true); gl.uniform1f(K.u_all, 0); gl.uniform1f(K.u_half_, half); gl.uniform4fv(K.u_v, K.v); gl.enable(0x0BE2); gl.blendEquation(0x8006); gl.blendFunc(0, 0x0303); /* the picture keeps what isn't cleared */ if (floor) { const e = cam.matrixWorld.elements; gl.uniform4f(K.u_W, ...floor.way); gl.uniform4f(K.u_F, floor.from, floor.reach, floor.y, floor.hero ? 1 : 0); gl.uniform3f(K.u_C, e[12], e[13], e[14]); gl.uniform2f(K.u_H, ...(floor.hero || [0, 0])); } gl.uniform4f(K.u_A, ...(floor?.arch || [0, 0, 0, 0])); gl.uniform1f(K.u_Y, floor?.base || 0); gl.uniformMatrix4fv(K.u_m, false, cam.projectionMatrix.clone().multiply(cam.matrixWorldInverse).elements); gl.drawArrays(4, 0, n); gl.blendFuncSeparate(...was.mix); gl.blendEquationSeparate(...was.sum);
    for (const c of [0x0B71, ...OFF]) if (!!was.on[c] !== !!S.on[c]) was.on[c] ? gl.enable(c) : gl.disable(c); gl.depthFunc(was.func); gl.depthMask(was.mask); gl.colorMask(...was.col); gl.useProgram(was.prog); gl.bindVertexArray(was.vao); gl.bindFramebuffer(0x8D40, was.fb); if (was.port) gl.viewport(...was.port); return true; };
  // What a game's own page paints besides its canvas must not cover the street: its backgrounds, what it paints before and after itself (a night sky until its game has begun), and things that lie beneath the canvas, where nobody has ever seen them.
  // Only while there is an opening, at once (a page may let its colours change slowly), and as rules, so that they still hold when the page changes its classes meanwhile
  const OPEN = 'html.verse-open', BEHIND = [OPEN, OPEN + ' body', OPEN + ' .verse-behind'], CLEAR = `${BEHIND.join()}{background:none!important;box-shadow:none!important;backdrop-filter:none!important;-webkit-backdrop-filter:none!important;transition:none!important}${BEHIND.flatMap(b => [b + '::before', b + '::after'])},${OPEN} .verse-under,${OPEN} .verse-under *{visibility:hidden!important;transition:none!important}`;
  const level = e => { const s = getComputedStyle(e), up = s.position !== 'static', z = up && +s.zIndex || 0; return [z, z ? 1 : +(up || s.transform !== 'none' || s.opacity < 1)]; };
  const under = cv => { const R = cv.getBoundingClientRect(); for (let e = cv; e && e !== document.body && e.parentElement; e = e.parentElement) { const [z, t] = level(e); let before = true; for (const b of e.parentElement.children) { if (b === e) { before = false; continue; } if (/^(SCRIPT|STYLE|LINK|META|TEMPLATE)$/.test(b.tagName)) continue; const r = b.getBoundingClientRect(), w = Math.min(r.right, R.right) - Math.max(r.left, R.left), h = Math.min(r.bottom, R.bottom) - Math.max(r.top, R.top), [y, u] = level(b); b.classList.toggle('verse-under', w > 0 && h > 0 && w * h > r.width * r.height / 2 && (y - z || u - t || (before ? -1 : 1)) < 0); } } };
  let opened = false, sheet = null, looks = 0; const open = (cv, on) => { if (on && (!opened || ++looks % 60 === 0)) under(cv); if (on === opened) return; opened = on; const root = document.documentElement; if (on) { if (!sheet) { sheet = document.createElement('style'); document.head.append(sheet); for (let e = cv; e && e !== document.body; e = e.parentElement) e.classList.add('verse-behind'); }
    // A page that asks for `color-scheme: dark` covers the street too: a browser puts a solid ground under a frame whose scheme isn't the one of the page around it, and the street's is light. So the root is light that long. Its words and everything in it keep the colours they had, unless the game says otherwise (:where counts for nothing against the game's own rules)
    const { color, colorScheme } = getComputedStyle(root); sheet.textContent = `${CLEAR}${OPEN}{color-scheme:light!important}:where(${OPEN}){color:${color}}:where(${OPEN} body){color-scheme:${colorScheme || 'normal'}}`; } root.classList.toggle('verse-open', on); };
  // fingers and keys
  const finger = (what, e) => { if (what === 'down') V.fingers.set(e.pointerId, { x0: e.clientX, y0: e.clientY, x: e.clientX, y: e.clientY }); else { const f = V.fingers.get(e.pointerId); if (!f) return; f.x = e.clientX; f.y = e.clientY; if (what === 'up') V.fingers.delete(e.pointerId); } V.onfinger?.(what, e.pointerId, e.clientX, e.clientY); };
  for (const [k, what] of [['pointerdown', 'down'], ['pointermove', 'move'], ['pointerup', 'up'], ['pointercancel', 'up']]) window.addEventListener(k, e => finger(what, e), { capture: true, passive: true });
  window.addEventListener('keydown', e => V.keys.add(e.key.toLowerCase()), true); window.addEventListener('keyup', e => V.keys.delete(e.key.toLowerCase()), true);
  // The street may have lent us W. The game's own blur handler can't release that copy.
  const release = () => {
    V.keys.clear();
    // Walking out focuses the street while our captured finger still steers it.
    if (V.mode === 'free' || document.hidden) {
      for (const [id, f] of V.fingers) V.onfinger?.('up', id, f.x, f.y);
      V.fingers.clear();
    }
  };
  window.addEventListener('blur', release);
  window.addEventListener('visibilitychange', () => { if (document.hidden) release(); });
  // before a picture: which shaders are done? Asked now, while the graphics chip has nothing of ours to do. Taking one into use costs a moment too, so not all at once
  const soon = new Map(); let missed = 0;
  const giveUp = e => { V.late = V.full = null; soon.clear(); missed = 0; console.warn('verse: this three.js keeps its shaders differently, so nothing waits for them.', String(e)); };
  const wait = (p, m, R, shadow) => {
      if (p.verseOk) return m.verseHad = p; const q = soon.get(p) || { R, shadow, t: performance.now() }; q.shadow ||= shadow; soon.set(p, q);
      if (m.verseHad?.program) return m.verseHad; missed++; return null;
  };
  const tend = () => { V.skipped = missed; missed = 0; for (const G of ordered) if (--G.wait <= 0) done(G); if (soon.size) try { take(); } catch (e) { giveUp(e); } };
  const take = () => { const t = performance.now(); let shade = null; for (const [p, q] of soon) { if (performance.now() - t > 4) break; if (p.program) { if (!p.isReady() && t - q.t < 10000) continue; p.getUniforms(); p.verseOk = true; } soon.delete(p); if (q.shadow) shade = q.R; }
    if (shade && ![...soon.values()].some(q => q.shadow)) shade.shadowMap.needsUpdate = true; /* shadows that are drawn only once: once more, now that nothing is missing */ };
  // the queue for the slices: one after the other, never two in the same picture's time. No picture for a fifth of a second (a hidden page): on without it
  let till = 0, asked = 0, going = false; const queue = [], line = new MessageChannel();
  // Where pictures come slowly anyway, a slice grows with them (at most 60 ms); otherwise a slow computer would wait minutes for a game
  const next = () => { going = true; const t0 = performance.now(); let once = () => { once = () => { }; T.clear(h); due.delete(me); const more = Math.min(60, (performance.now() - t0) * .4); T.set(() => { till = performance.now() + Math.max(V.slice, more); serve(); }, 0); }; const h = T.set(() => once(), 200), me = id++; due.set(me, () => once()); };
  const serve = () => { if (!queue.length) { going = false; return; } if (performance.now() > till) return next(); queue.shift()(); line.port2.postMessage(0); }; line.port1.onmessage = serve;
  let clock = 0; const beat = t => { clock = Math.max(clock, t); tend(); const L = [...due.values()]; due.clear(); for (const f of L) try { f(clock); } catch (e) { V.errors.push(String(e)); console.error(e); } };
  const spin = () => raf(t => { if (V.mode !== 'free') return; spin(); V.tick?.(t); beat(t); });
  window.requestAnimationFrame = f => { due.set(id, f); return id++; }; window.cancelAnimationFrame = i => { due.delete(i); };
  // the timers, with numbers of our own
  const T = { set: window.setTimeout.bind(window), clear: window.clearTimeout.bind(window) }, timers = new Map();
  const arm = (t, ms) => { t.end = performance.now() + ms; if (V.asleep) t.rest = ms; else t.h = T.set(() => { if (t.every === undefined) timers.delete(t.id); else arm(t, t.every); t.f(...t.a); }, ms); };
  const timer = (f, ms, every, a) => { ms = Math.max(0, +ms || 0); const t = { id: id++, f: typeof f === 'function' ? f.bind(window) : new Function(String(f)), a, every: every ? Math.max(4, ms) : undefined }; timers.set(t.id, t); arm(t, ms); return t.id; };
  window.setTimeout = (f, ms, ...a) => timer(f, ms, false, a); window.setInterval = (f, ms, ...a) => timer(f, ms, true, a);
  window.clearTimeout = window.clearInterval = i => { const t = timers.get(+i); if (t) { T.clear(t.h); timers.delete(t.id); } };
  // Who walks in has tapped nothing in here, and a phone starts sound only while a finger is at work: so at every touch, whatever should be heard is started again. (host.js calls it for touches on the street's side)
  V.silent = true; V.sound = () => { if (!V.silent) for (const c of sounds) if (c.state !== 'running' && c.state !== 'closed' && !c.verseOff) c.verse('resume'); }; // (verseOff: the game itself wants it quiet)
  for (const k of ['pointerdown', 'pointerup', 'touchend', 'keydown']) window.addEventListener(k, V.sound, { capture: true, passive: true });
  // the same for <audio>: what the game starts while it should be silent begins as soon as it may be heard. (A film's picture plays on; only its sound is off.)
  const tapes = new Set(), play = HTMLMediaElement.prototype.play; HTMLMediaElement.prototype.play = function () { if (tapes.size > 24) for (const m of tapes) if (m.paused && !m.verseWas) tapes.delete(m); tapes.add(this); if (!V.silent) return play.call(this); if (this.tagName === 'AUDIO') { this.verseWas = 1; return Promise.resolve(); } if (!this.muted) this.verseMute = this.muted = true; return play.call(this); };
  // A seam gain follows the walker independently of the game's volume and mute.
  // Keep the native destination and the return value of chained connections.
  // WebKit can collect and recreate the destination wrapper during a walk.
  // Keep the gain with the live context so the rest of the fade still reaches it.
  const sounds = new Set(), buses = new WeakMap();
  let share = 1;
  if (window.AudioNode) {
    const node = AudioNode.prototype, { connect, disconnect } = node;
    node.connect = function (target, ...args) {
      const bus = buses.get(this.context);
      if (!bus || target !== this.context.destination) return connect.call(this, target, ...args);
      connect.call(this, bus, ...args);
      return target;
    };
    node.disconnect = function (...args) {
      const bus = buses.get(this.context);
      if (bus && args[0] === this.context.destination) args[0] = bus;
      return disconnect.apply(this, args);
    };
  }
  // Opt-in phone diagnostics. Only levels and clock state leave the mixer.
  const meters = new WeakMap();
  V.soundStatus = () => {
    const result = [];
    for (const c of sounds) {
      if (c.state === 'closed' || result.length >= 4) continue;
      const bus = buses.get(c);
      if (!bus) continue;
      let meter = meters.get(c);
      if (!meter && c.createAnalyser) {
        meter = c.createAnalyser();
        bus.connect(meter);
        meters.set(c, meter);
      }
      let peak = 0;
      if (meter) {
        const samples = new Float32Array(meter.fftSize);
        meter.getFloatTimeDomainData(samples);
        for (const value of samples) peak = Math.max(peak, Math.abs(value));
      }
      result.push(c.state + ' t=' + c.currentTime.toFixed(1) + ' gain=' + bus.gain.value.toFixed(2) + ' peak=' + peak.toFixed(4));
    }
    return (V.silent ? 'muted ' : '') + (result.join(', ') || 'unopened');
  };
  // Only games that explicitly offer music can sound while held. The host
  // ticks this separately from the preview camera, even when facing home.
  V.hallMix = value => {
    if (V.mode === 'free' || typeof V.game?.hallMusic !== 'function') return;
    if (value === null) { V.quiet(true); return; }
    V.mixSound(value);
    if (V.silent) V.quiet(false);
    V.game.hallMusic();
  };
  V.mixSound = value => {
    if (!Number.isFinite(value)) return;
    const next = Math.max(0, Math.min(1, value));
    if (next === share) return;
    share = next;
    for (const c of sounds) {
      if (c.state === 'closed') { sounds.delete(c); continue; }
      buses.get(c)?.gain.setTargetAtTime(share, c.currentTime, .09);
    }
  };
  for (const k of ['AudioContext', 'webkitAudioContext']) { const C = window[k]; if (C) window[k] = class extends C {
    constructor(...a) {
      super(...a);
      sounds.add(this);
      if (window.AudioNode) {
        const bus = this.createGain();
        bus.gain.value = share;
        bus.connect(this.destination);
        buses.set(this, bus);
      }
      if (V.mode !== 'free') this.verse('suspend');
    }
    verse(what) { if (this.state !== 'closed') super[what]()?.catch?.(() => { }); }
    suspend() { this.verseOff = true; return super.suspend(); } resume() { this.verseOff = false; return V.silent ? Promise.resolve() : super.resume(); } }; }
  // Speech stays on the player's own device: many browsers also offer voices that send the words to a company's computers. So only installed voices speak: the one the game wants, or one of the same language, or nobody,
  // and then the utterance still starts and ends, so that no game waits for it. Voices may come late: what is said before that waits its turn, 2 s at most. Listening (speech recognition) sends the player's voice away: there is none.
  // This is for games that mean well. A script that wants round it takes the street's own speechSynthesis (guide/limits.md).
  for (const k of ['SpeechRecognition', 'webkitSpeechRecognition', /* direct lines to other computers, which the server's rules (CSP) don't cover */ 'RTCPeerConnection', 'webkitRTCPeerConnection']) delete window[k];
  const talk = window.speechSynthesis, mouth = talk && Object.getPrototypeOf(talk); if (mouth?.speak) {
    const { speak, cancel } = mouth, tongue = l => String(l || '').toLowerCase().replace(/_/g, '-'), words = []; let since = 0;
    const local = u => { if (u.voice?.localService) return u.voice; const l = tongue(u.voice?.lang || u.lang || document.documentElement.lang || navigator.language), L = talk.getVoices().filter(v => v.localService && tongue(v.lang).split('-')[0] === l.split('-')[0]), same = L.filter(v => tongue(v.lang) === l); return same.find(v => v.default) || same[0] || L.find(v => v.default) || L[0]; };
    const mute = (u, ...say) => T.set(() => { for (const k of say) u.dispatchEvent(window.SpeechSynthesisEvent ? new SpeechSynthesisEvent(k, { utterance: u }) : new Event(k)); }, 50);
    const say = u => { const v = local(u); if (!v) return mute(u, 'start', 'end'); u.voice = v; speak.call(talk, u); };
    const wait = () => { if (!words.length) return; if (!talk.getVoices().length && performance.now() - since < 2000) return T.set(wait, 100); for (const u of words.splice(0)) say(u); };
    mouth.speak = function (u) { if (typeof u?.text !== 'string') return speak.call(this, u); /* the browser says what is wrong with it */ if (!words.length && talk.getVoices().length) return say(u); if (words.push(u) === 1) { since = performance.now(); T.set(wait, 100); } };
    mouth.cancel = function () { for (const u of words.splice(0)) mute(u, 'end'); return cancel.call(this); };
  }
  // last of all: the street fills in what is its own (me, mouth, fail and so on) now, before the page's next script
  window.frameElement?.verseReady?.();
})();
