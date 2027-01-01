import {sandboxHost} from './sandbox.js';
import {boardFace} from './board.mjs';
const $ = s => document.querySelector(s);
const d = await (await fetch('/review')).json();
const { game:g, scan, patch, choices, issues, licences, street } = d;
const flat = g.view === '2d', building = flat ? 'Cabinet' : 'Tower';
const items = g.keepsakes || [], controls = g.controls || [];
const blocked = scan.verdict === 'blocked';
let frame = $('iframe');
const practice = frame.cloneNode(false);
const add = (parent, tag, text) => {
  const el = document.createElement(tag);
  if (text != null) el.textContent = text;
  parent.append(el);
  return el;
};
function group(title, parent = $('#decisions')) {
  const row = add(parent,'details');
  add(row,'summary',title);
  return row;
}
function source(row, title, data) {
  if (data != null) add(group(title,row),'pre',typeof data === 'string' ? data : JSON.stringify(data,null,2));
}
function line(row, name, value) {
  const p = add(row,'p');
  add(p,'b',name + '  ');
  p.append(String(value));
}
function warn(row, value) { add(row,'p',value).className = 'warn'; }
document.title = g.name + ' · GameKit';
$('h1').textContent = g.name;
$('#by').textContent = 'by ' + g.maker;

const general = group('Game & controls');
const face=boardFace({...g,...d.presentation});
face.style.cssText='display:block;width:100%;height:auto;margin:12px 0';
face.setAttribute('aria-label',g.name+' entrance board');
general.append(face);
const style=d.presentation.board;
line(general,'Entrance board',[style.style,style.material,style.trim,style.ornament].join(' · '));
if(!flat)add(general,'p','The city adds your controls and a tappable game info panel to this sign.');
if(d.presentation.discovery){
  line(general,'Public listing',d.presentation.discovery.summary);
  source(general,'Public fields',d.presentation);
}else add(general,'p','Automatic design. To customise it, save proof/listing.json from the listing editor before preview.');
line(general, g.view.toUpperCase() + ' · ' + (g.kind || g.id), ' /  ' + g.skill + ' skill');
line(general,'Players', typeof g.players === 'object' ? JSON.stringify(g.players) : g.players || (flat ? 'Default (8)' : 'Solo (default)'));
if (choices.Game) add(general,'p',choices.Game);
for (const c of controls) line(general,c.does,[Array.isArray(c.keys) ? c.keys.join(' ') : c.keys,c.touch].filter(Boolean).join('  ·  '));
if (!controls.some(c => c.touch)) warn(general,'No touch controls listed.');
async function turntable(panel,paint) {
  const [T,{consoleGeometry,screen,marquee},{couchMaterial}]=await Promise.all([
    import('/example/coinfield/three.module.js'),import('/front/console.js'),import('/front/sculpt.js')
  ]);
  const canvas=add(panel,'canvas');
  canvas.setAttribute('aria-label',g.name+' TV and four-seat sofa');
  const renderer=new T.WebGLRenderer({canvas,antialias:true,alpha:true});
  renderer.setSize(900,744,false);
  const scene=new T.Scene(),cam=new T.PerspectiveCamera(34,900/744,.1,30);
  const {tv,ctx}=screen(T);
  marquee(ctx,paint,g.name);
  const geo=consoleGeometry(T,paint);
  scene.add(new T.Mesh(geo,couchMaterial(T)),tv);
  const controls=add(panel,'div');
  controls.className='couch-views';
  const angle=add(controls,'input');
  angle.setAttribute('aria-label','Rotate couch console');
  Object.assign(angle,{type:'range',min:-80,max:80,value:23});
  const focus=add(controls,'button','Sofa detail');
  let close=false;
  function render(){
    const t=angle.valueAsNumber*Math.PI/180, r=close?7.55:10.2, z=close?1:0;
    tv.visible=!close;
    geo.setDrawRange(close?geo.userData.sofaStart:0,Infinity);
    cam.position.set(r*Math.sin(t),close?3.63:4.85,z+r*Math.cos(t));
    cam.lookAt(0,close?.72:1.89,z);
    renderer.render(scene,cam);
  }
  focus.onclick=()=>{
    close=!close;
    angle.min=close?-180:-80;
    angle.max=close?180:80;
    angle.value=close?155:23;
    focus.textContent=close?'Full console':'Sofa detail';
    render();
  };
  angle.oninput=render;
  canvas.onpointerdown=e=>canvas.setPointerCapture(e.pointerId);
  canvas.onpointermove=e=>{
    if(canvas.hasPointerCapture(e.pointerId)){
      angle.value=angle.valueAsNumber-e.movementX*(angle.max-angle.min)/canvas.clientWidth;
      render();
    }
  };
  render();
}
let couchPanel;
if (d.sofa) {
  const {paint}=d.sofa;
  const panel=group('Couch console');
  couchPanel=panel;
  line(panel,'Seats',g.couch.minPlayers+'–4');
  line(panel,'TV and sofa',paint.bezel+' / '+paint.sofa);
  const view=add(panel,"div");
  view.className="couch-preview";
  turntable(view,paint).catch(()=>warn(view,"3D preview unavailable. Check WebGL and reload."));
  source(panel,'Colours and shapes',paint);
}
const exterior = group(building + ' design');
const spec = d.design;
line(exterior, flat ? spec?.machine || 'Default machine' : spec?.shape || 'Default tower',
  [spec?.material,d.built,spec?.crown && spec.crown+' crown',spec?.screen && spec.screen+' screen'].filter(Boolean).join(' · '));
add(exterior,'p',choices[building]);
add(exterior,'p','Practice address · ' + d.address + '. The city assigns the final location.');
source(exterior,'Design & colours',spec);
const seam = group(flat ? 'Seam & screen' : 'Seam & hall');
add(seam,'p',choices.Seam);
if (flat) line(seam,'Screen', (g.canvas || 'canvas') + ' · Play or E at the cabinet');
else {
  for (const m of g.mouths || []) {
    line(seam,m.side || m.id,'at ('+m.x+', '+m.z+') · '+m.width+' m approach');
    if (m.gate) line(seam,'Gate',m.gate.width+' m wide × '+m.gate.height+' m high × '+m.gate.depth+' m deep');
  }
  line(seam,'Hall',g.way?.word || g.name);
  source(seam,'Gate, palette & signs',{mouths:g.mouths,hall:g.hall,way:g.way,style:g.style});
}
source(seam,'Seam settings',d.seam);
const rack = group('Keepsakes · ' + items.length);
add(rack,'p',choices.Keepsakes || (items.length ? 'Try the pieces together or one at a time.' : 'No items proposed.'));
for (const it of items) {
  line(rack,it.name,it.slot+' · '+it.price+' VTBITs'+(it.limit ? ' · limit '+it.limit : '')+(it.art ? '' : ' · standard model'));
  source(rack,it.id,it);
}
const other = Object.entries(choices).filter(([k]) => !['Game',building,'Seam','Keepsakes'].includes(k));
const edits = group('Integration & files');
for (const [k,v] of other) line(edits,k,v);
line(edits,'Release',scan.files+' files · '+(scan.bytes/1e6).toFixed(2)+' MB');
for (const c of patch.changes) line(edits,c.file,c.why || 'Text replacement');
for (const c of patch.add || []) line(edits,'Add',c.file+' from '+c.from);
for (const f of patch.skip || []) line(edits,'Skip',f);
source(edits,'Full manifest',g);
source(edits,'Exact replacements',patch);
source(edits,'Startup files',d.start);
for (const [k,v] of Object.entries(d.sources)) source(edits,k,v);
source(edits,'File inventory',scan.inventory);
const rights = group('Licences & credits');
line(rights,'Manifest',g.licence || 'No licence declared');
if (!licences.length) warn(rights,'No separate credits supplied for saveGame.');
for (const l of licences) line(rights,l.what,l.licence+' · '+l.by);
source(rights,'Detected notices',{licences:scan.licences,libraries:scan.libraries});
const findings = group('Checks & open issues');
const counts = [scan.count.block+' blocked',scan.count.person+' for review',scan.count.note+' notes'].join(' · ');
for (const s of [...issues,...d.warnings]) warn(findings,s);
add(findings,'p',counts);
for (const f of scan.findings.filter(f => f.severity !== 'note')) line(findings,f.file+(f.line ? ':'+f.line : ''),f.reason);
source(findings,'All scan findings',scan.findings);
line(findings,'Revision',d.revision.slice(0,12));
$('#status').textContent = blocked ? 'Scan blocked · Fix the issues to preview.' :
  [issues.length ? issues.length+' open issues' : '',scan.count.person ? scan.count.person+' for review' : 'Scan clear','Local only'].filter(Boolean).join(' · ');
function show(row) {
  for (const sibling of $('#decisions').children) sibling.open = sibling === row;
  $('#decisions').scrollTop = 0;
}

let mode, state, timer;
const send = data => frame.contentWindow.postMessage(data,street);
const worn = new Map();
function outfit() {
  for (const it of items) worn.set(it.slot,it.id);
}
outfit();
function dress() { send({wear:[...worn.values()].map(id => g.id+':'+id)}); }
function clothes() {
  const bar = $('#rack');
  bar.replaceChildren();
  if (mode !== 'fit') return;
  const update = () => {
    dress();
    clothes();
  };
  for (const it of items) {
    const btn = add(bar,'button',it.name+' · '+it.price);
    const on = worn.get(it.slot) === it.id;
    btn.setAttribute('aria-pressed',on);
    btn.onclick = () => { if (on) worn.delete(it.slot); else worn.set(it.slot,it.id); update(); };
  }
  add(bar,'button',worn.size ? 'Clear' : 'Try set').onclick = () => { if (worn.size) worn.clear(); else outfit(); update(); };
}
const isolated = group('Sandbox diagnostics');
add(isolated,'p','Direct play uses an isolated frame. Try the controls and menus, then reopen to check saved progress. Refresh this page to clear the temporary save.');
const sandbox = sandboxHost(isolated, $('#loading'), $('#hint'));
const tabs = [['tower',building,couchPanel||exterior],['seam','Seam',seam],['game','Game',general],['sandbox','Sandbox',isolated],['fit','Keepsakes',rack]];
function view(next,row) {
  show(row);
  const resume = mode === 'seam' && next === 'game' && state === 'threshold';
  if (mode === 'sandbox' || next === 'sandbox') {
    sandbox.stop();
    const fresh = next === 'sandbox' ? document.createElement('iframe') : practice.cloneNode(false);
    frame.replaceWith(fresh);
    frame = fresh;
  }
  mode = next;
  const walk = mode === 'seam' || mode === 'game';
  for (const btn of $('nav').children) btn.setAttribute('aria-pressed',btn.dataset.mode === (mode === 'door' ? 'tower' : mode));
  $('#minus').hidden = $('#plus').hidden = walk || mode === 'sandbox';
  $('#hint').textContent = walk ? 'Walking in… Click inside to take control.' :
    mode === 'fit' ? 'Drag to turn · Prices in VTBITs' : 'Drag to rotate · One practice block';
  const action = $('#action');
  action.hidden = mode === 'fit' || flat && !walk;
  action.textContent = walk ? 'Replay' : mode === 'door' ? 'Full tower' : 'Street level';
  action.onclick = () => view(walk ? mode : mode === 'door' ? 'tower' : 'door',row);
  clothes();
  if (mode === 'sandbox') {
    clearTimeout(timer);
    action.hidden = false;
    action.textContent = 'Reopen';
    action.onclick = () => view(mode,row);
    sandbox.play(frame,d.sandbox,flat);
    return;
  }
  if (resume) { state = ''; send({enter:true}); frame.focus(); return; }
  state = '';
  $('#loading').hidden = false;
  $('#loading').textContent = 'Building the block…';
  clearTimeout(timer);
  timer = setTimeout(() => { $('#loading').textContent = 'The preview has not started. Check WebGL and reload.'; },30000);
  const at = mode === 'fit' ? d.fitting : d.at;
  frame.src = street+'/?preview='+mode+'&at='+at.join(',');
}
addEventListener('message',e => {
  if (mode === 'sandbox' || e.origin !== street || e.source !== frame.contentWindow || !e.data?.preview) return;
  state = e.data.preview;
  clearTimeout(timer);
  $('#loading').hidden = true;
  if (state === 'ready' && mode === 'fit') dress();
  const hint = {
    walking:'Approaching the entrance… Click inside to walk manually.',
    hall:'Walking through the hall… Click inside to take control.',
    manual:'WASD to walk · Arrow keys to look',
    threshold:flat ? 'Press E or tap Play to enter.' : 'At the seam · Walk forward with W or select Game.',
    playing:'Click inside to play · Use Street to return.',
    home:'Back on the block · Walk in again or replay.'
  }[state];
  if (hint) $('#hint').textContent = hint;
  if (state === 'threshold') frame.focus();
});
$('#minus').onclick = () => send({zoom:-1});
$('#plus').onclick = () => send({zoom:1});
$('#full').onclick = () => document.fullscreenElement ? document.exitFullscreen() : $('#stage').requestFullscreen();
if (!document.fullscreenEnabled) $('#full').hidden = true;

if (blocked) {
  show(findings);
  $('#loading').textContent = 'The scan blocked this build. Check the findings before running the game.';
  $('.float').hidden = $('#action').hidden = $('#review').hidden = true;
} else {
  for (const [key,label,row] of tabs) {
    if (key === 'fit' && !items.length || key === 'sandbox' && !d.sandbox) continue;
    const btn = add($('nav'),'button',label);
    btn.dataset.mode = key;
    btn.onclick = () => view(key,row);
  }
  view('tower',couchPanel||exterior);
}
$('#scope').textContent = g.name+' by '+g.maker+' · '+g.id+' · '+d.revision.slice(0,12);
const summary = $('#summary');
line(summary, building, [g.skill, g.view, spec?.shape || spec?.machine, d.built].filter(Boolean).join(' · '));
for (const [k,v] of Object.entries(choices)) line(summary,k,v);
for (const item of items) line(summary,item.name,item.slot+' · '+item.price+' VTBITs');
for (const l of licences) line(summary,l.what,l.licence+' · '+l.by);
if (!licences.length) warn(summary,'No separate credits supplied.');
for (const s of [...issues,...d.warnings,counts]) warn($('#risks'),s);
$('#review').onclick = () => { $('dialog').showModal(); $('dialog').scrollTop = 0; };
$('#cancel').onclick = () => $('dialog').close();
$('#approve').onclick = async () => {
  $('#approve').disabled = true;
  try {
    const r = await fetch('/approve',{method:'POST',headers:{'x-preview':d.revision}});
    $('#status').textContent = await r.text();
    $('#review').hidden = r.ok;
  } catch { $('#status').textContent = 'Could not reach the preview. Check the local server.'; }
  $('#approve').disabled = false;
  $('dialog').close();
};

if (d.avatarName) {
  const panel = add($('#rack').parentNode, 'section');
  add(panel, 'h2', 'Public avatar · ' + d.avatarName);
  const photo = add(panel, 'img');
  photo.style.width = '100%';
  photo.src = '/avatar.png';
  photo.alt = d.avatarName + ' from four angles, walking and running';
  add(panel, 'p', 'Anyone can wear this avatar while your game is live. Check all sides and confirm you have permission to share it.');
}
