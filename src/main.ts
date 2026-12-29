import './style.css';
import * as Blockly from 'blockly';
import { toolbox } from './blocks';
import { defaultProject, type EntityProject, type Rule } from './model';
import { compileProject } from './compiler';
import { exportAddon, exportMcpack } from './exporter';
import { EntityViewport } from './viewport';

const app=document.querySelector<HTMLDivElement>('#app')!;
let project=loadProject(); let viewport:EntityViewport|undefined; let workspace:Blockly.WorkspaceSvg|undefined;
let activeTab='builder';
const $=(s:string)=>document.querySelector<HTMLElement>(s)!;
function loadProject():EntityProject {try{const v=localStorage.getItem('bf-project');return v?JSON.parse(v):defaultProject();}catch{return defaultProject();}}
function save(){localStorage.setItem('bf-project',JSON.stringify(project));}
function render(){
 workspace?.dispose(); workspace=undefined;
 viewport?.dispose(); viewport=undefined;
 app.innerHTML=`
 <header class="topbar"><div class="brand"><div class="mark">BF</div><div><b>BedrockForge</b><small>Mobile Studio · Offline-first</small></div></div>
 <div class="top-actions"><button id="theme" class="icon-btn" aria-label="Toggle theme">◐</button><button id="export" class="primary">Export add-on</button></div></header>
 <div class="shell"><aside class="sidebar"><div class="side-label">WORKSPACE</div>
 <button class="nav active" data-tab="builder">◈ <span>Entity builder</span></button>
 <button class="nav" data-tab="logic">▦ <span>Visual logic</span></button>
 <button class="nav" data-tab="preview">◇ <span>3D preview</span></button>
 <button class="nav" data-tab="output">⌘ <span>Generated files</span></button>
 <div class="side-foot"><span class="dot"></span> Local project saved</div></aside>
 <main class="main"><div class="page-head"><div><div class="eyebrow">PROJECT / ${project.namespace.toUpperCase()}</div><h1>${escapeHtml(project.name)}</h1><p>Build an entity, define behavior, then package it for Minecraft Bedrock.</p></div><button id="import" class="secondary">Import project</button></div>
 <section id="view"></section></main></div>`;
 document.getElementById('theme')!.addEventListener('click',toggleTheme);
 document.getElementById('export')!.addEventListener('click',()=>void doExport());
 document.getElementById('import')!.addEventListener('click',()=>void importProject());
 document.querySelectorAll<HTMLButtonElement>('[data-tab]').forEach(b=>b.addEventListener('click',()=>{activeTab=b.dataset.tab!;render();}));
 drawView();
}
function drawView(){
 document.querySelectorAll('.nav').forEach(n=>n.classList.toggle('active',(n as HTMLElement).dataset.tab===activeTab));
 const v=$('#view');
 if(activeTab==='builder') v.innerHTML=`
 <div class="grid2"><article class="panel"><div class="panel-title"><div><h2>Entity identity</h2><p>Basic behavior-pack identity</p></div><span class="tag">STEP 01</span></div>
 <label>Display name<input id="name" value="${escapeAttr(project.name)}"></label>
 <div class="two"><label>Namespace<input id="namespace" value="${escapeAttr(project.namespace)}"></label><label>Identifier<input id="identifier" value="${escapeAttr(project.identifier)}"></label></div>
 <label>Description<textarea id="description" rows="3">${escapeHtml(project.description)}</textarea></label>
 <button id="saveIdentity" class="primary full">Save entity details</button></article>
 <article class="panel"><div class="panel-title"><div><h2>Entity properties</h2><p>Maximum 32 custom properties</p></div><span class="counter">${project.properties.length}/32</span></div>
 <div class="property-list">${project.properties.map((p,i)=>`<div class="property"><b>${escapeHtml(p.name)}</b><small>${p.type} · default ${p.default}</small><button data-remove="${i}" class="remove">×</button></div>`).join('')||'<div class="empty">No custom properties yet.</div>'}</div>
 <div class="two"><label>Property name<input id="propName" placeholder="mood"></label><label>Type<select id="propType"><option value="int">Integer</option><option value="float">Float</option><option value="bool">Boolean</option></select></label></div>
 <label>Default value<input id="propDefault" type="number" value="0"></label><button id="addProp" class="secondary full" ${project.properties.length>=32?'disabled':''}>＋ Add property</button></article></div>
 <article class="panel"><div class="panel-title"><div><h2>Animation controls</h2><p>Simple terrain and movement-reactive motion</p></div><span class="tag">ANIMATION</span></div>
 <div class="two"><label class="switchline">Speed-reactive bobbing<input id="speedReactive" type="checkbox" ${project.animation.speedReactive?'checked':''}></label><label class="switchline">Terrain-reactive mode<input id="terrainReactive" type="checkbox" ${project.animation.terrainReactive?'checked':''}></label></div>
 <label>Idle bob amplitude <output id="bobVal">${project.animation.bob}</output><input id="bob" type="range" min="0" max=".5" step=".01" value="${project.animation.bob}"></label></article>`;
 if(activeTab==='logic') v.innerHTML=`<article class="panel"><div class="panel-title"><div><h2>Visual behavior editor</h2><p>Drag blocks from the toolbox into the workspace.</p></div><span class="tag">BLOCKLY</span></div><div id="blocklyArea" class="blockly-area"></div><div class="actions"><button id="saveLogic" class="primary">Save visual logic</button><button id="clearLogic" class="secondary">Clear workspace</button></div><p class="hint">The workspace is saved locally, but its blocks are not yet connected to exported behavior. Review generated Bedrock APIs against your target game version.</p></article>`;
 if(activeTab==='preview') v.innerHTML=`<article class="panel preview-panel"><div class="panel-title"><div><h2>Live entity preview</h2><p>Low-power Three.js viewport · simplified placeholder geometry</p></div><span class="tag">WEBGL</span></div><div id="viewport" class="viewport"></div><div class="hint">This preview is a visual proxy, not a Bedrock runtime simulation or imported geometry renderer.</div></article>`;
 if(activeTab==='output') {const result=compileProject(project);v.innerHTML=`<article class="panel"><div class="panel-title"><div><h2>Validation & generated files</h2><p>Compiler output from the current entity configuration</p></div><span class="tag">${result.errors.length?'NEEDS FIX':'CHECKED'}</span></div>
 ${result.errors.map(e=>`<div class="notice error">Error · ${escapeHtml(e)}</div>`).join('')}${result.warnings.map(w=>`<div class="notice warn">Warning · ${escapeHtml(w)}</div>`).join('')}${Object.entries(result.files).map(([k,d])=>`<details class="file"><summary>${escapeHtml(k)}</summary><pre>${escapeHtml(typeof d==='string'?d:JSON.stringify(d,null,2))}</pre></details>`).join('')}
 <button id="downloadJson" class="secondary full">Download project JSON</button><div class="actions"><button id="downloadBehaviorPack" class="secondary">Export behavior .mcpack</button><button id="downloadResourcePack" class="secondary">Export resource .mcpack</button></div></article>`;$('#downloadJson').addEventListener('click',()=>download(new Blob([JSON.stringify(project,null,2)],{type:'application/json'}),'bedrockforge-project.json'));$('#downloadBehaviorPack').addEventListener('click',()=>void doExportPack('behavior'));$('#downloadResourcePack').addEventListener('click',()=>void doExportPack('resource'));}
 if(activeTab==='builder') bindBuilder();
 if(activeTab==='logic') initBlockly();
 if(activeTab==='preview'){viewport?.dispose();viewport=new EntityViewport($('#viewport'));}
}
function bindBuilder(){
 $('#saveIdentity').addEventListener('click',()=>{project.name=(($('#name') as HTMLInputElement).value||'New Entity').trim();project.namespace=(($('#namespace') as HTMLInputElement).value||'bedrockforge').trim();project.identifier=(($('#identifier') as HTMLInputElement).value||'entity').trim();project.description=(($('#description') as HTMLTextAreaElement).value||'').trim();save();render();});
 $('#addProp').addEventListener('click',()=>{const name=(($('#propName') as HTMLInputElement).value||'').trim();const type=(($('#propType') as HTMLSelectElement).value) as 'int'|'float'|'bool';const value=type==='bool'?false:Number((($('#propDefault') as HTMLInputElement).value)||0);if(!name)return;project.properties.push({name,type,default:value});save();render();});
 document.querySelectorAll<HTMLButtonElement>('[data-remove]').forEach(b=>b.addEventListener('click',()=>{project.properties.splice(Number(b.dataset.remove),1);save();render();}));
 $('#speedReactive').addEventListener('change',e=>{project.animation.speedReactive=(e.target as HTMLInputElement).checked;save();});
 $('#terrainReactive').addEventListener('change',e=>{project.animation.terrainReactive=(e.target as HTMLInputElement).checked;save();});
 $('#bob').addEventListener('input',e=>{project.animation.bob=Number((e.target as HTMLInputElement).value);$('#bobVal').textContent=String(project.animation.bob);save();});
}
function initBlockly(){
 const host=$('#blocklyArea');workspace=Blockly.inject(host,{toolbox,trashcan:true,renderer:'zelos',grid:{spacing:20,length:3,colour:'#8b949e',snap:true},zoom:{controls:true,wheel:true,startScale:.8,maxScale:1.2,minScale:.55}});
 const saved=localStorage.getItem('bf-blocks');if(saved){try{Blockly.serialization.workspaces.load(JSON.parse(saved),workspace);}catch{}}
 $('#saveLogic').addEventListener('click',()=>{localStorage.setItem('bf-blocks',JSON.stringify(Blockly.serialization.workspaces.save(workspace!)));alert('Visual workspace saved on this device.');});
 $('#clearLogic').addEventListener('click',()=>workspace?.clear());
}
async function doExport(){
 try{const blob=await exportAddon(project);download(blob,`${project.identifier}.mcaddon`);}
 catch(e){alert(e instanceof Error?e.message:String(e));}
}
async function doExportPack(kind:'behavior'|'resource'){
 try{const blob=await exportMcpack(project,kind);download(blob,`${project.identifier}-${kind}.mcpack`);}
 catch(e){alert(e instanceof Error?e.message:String(e));}
}
async function importProject(){
 const input=document.createElement('input');input.type='file';input.accept='.json,application/json';
 input.onchange=async()=>{const f=input.files?.[0];if(!f)return;try{project=JSON.parse(await f.text());save();render();}catch{alert('That file is not a valid BedrockForge project JSON.');}};
 input.click();
}
function download(blob:Blob,name:string){const url=URL.createObjectURL(blob);const a=document.createElement('a');a.href=url;a.download=name;a.click();setTimeout(()=>URL.revokeObjectURL(url),1500);}
function toggleTheme(){const next=document.documentElement.dataset.theme==='night'?'day':'night';document.documentElement.dataset.theme=next;localStorage.setItem('bf-theme',next);}
function escapeHtml(s:string){return s.replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]!));}
function escapeAttr(s:string){return escapeHtml(s);}
const savedTheme=localStorage.getItem('bf-theme')|| (matchMedia('(prefers-color-scheme: dark)').matches?'night':'day');document.documentElement.dataset.theme=savedTheme;
render();
