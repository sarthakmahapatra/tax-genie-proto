// All records are fictional and live only for this browser session.
const $=s=>document.querySelector(s);
const $$=s=>[...document.querySelectorAll(s)];
const icon=k=>`<svg class="ico" viewBox="0 0 24 24" aria-hidden="true">${icons[k]||''}</svg>`;
const esc=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const act=(action,text,cls='',data='')=>`<button class="${cls}" data-act="${action}" ${data}>${text}</button>`;
const navTo=(id,text,cls='')=>`<button class="${cls}" data-go="${id}">${text}</button>`;
const detail=(a,b)=>`<div class="row between detail"><span>${a}</span><b>${b}</b></div>`;
const titleCase=s=>s.charAt(0).toUpperCase()+s.slice(1);
const monthLabel=m=>new Date(2026,m,1).toLocaleString('en-IN',{month:'long',year:'numeric'});
const shortMonth=m=>monthLabel(m).slice(0,3);
const pages={home:'Document overview',clients:'Clients',docs:'Documents',review:'Review queue',integrations:'Integrations',scope:'Scope'};
const names=['Apex Textiles','Sunrise Foods','Vertex Technologies','Greenleaf Retail','Orbit Logistics','Prism Industries','Lotus Trading Co.','Bluewave Exports','Zenith Pharma','Kaveri Motors','Silverline Metals','Saffron Organics','Nexus Systems','Veda Fabrics','Everest Tools','Riverstone Infra','Aranya Design','Bharat Ceramics','Kohinoor Prints','Pearl Packaging','Axis Components','Oak & Pine','Vista Energy','Mayur Electricals','Ember Media','Cobalt Telecom','Pioneer Plastics','Nila Enterprises','Skyline Ventures','Horizon Furnishings','Shanti Traders','Cedar Healthcare'];
const types=['Sales register','Purchase register','GSTR-2B','Bank statement','GSTR-1'];
const states=['Maharashtra','Gujarat','Karnataka','Tamil Nadu','Delhi','Odisha'];
const prefixes=['27','24','29','33','07','21'];
const clients=names.map((name,i)=>({name,i,state:states[i%6],gst:prefixes[i%6]+`AAB${String.fromCharCode(65+i%26)}C${1328+137*i}K1Z${(i*7+3).toString(36).toUpperCase().slice(-1)}`}));
const statusText={r:'Received',q:'In review',m:'Missing'};
const statusClass={r:'received',q:'review',m:'missing'};
const statusIcon={r:'check',q:'clock-3',m:'minus'};
const colors={r:'#0ca58c',q:'#ffb547',m:'#e1e7ee'};
const tag=s=>`<span class="tag ${statusClass[s]}">${icon(statusIcon[s])}${statusText[s]}</span>`;
const status=s=>`<span class="status ${statusClass[s]}">${icon(statusIcon[s])}</span>`;
const logos=[
  ['#f0ebff','#8052df','<path d="M2 24 15 3l13 21h-6L15 12 8 24zm9 0 4-7 4 7z"/>'],
  ['#fff1e5','#f48029',Array.from({length:10},(_,i)=>`<rect x="13" y="2" width="4" height="11" rx="2" transform="rotate(${36*i} 15 15)"/>`).join('')+'<circle cx="15" cy="15" r="4"/>'],
  ['#e9f2ff','#3777dc','<path d="M2 5h6l8 13-3 6zM13 5h6l1 2-3 6zm10 0h6L16 26l-2-4z"/>'],
  ['#e5f7ed','#17a572','<path d="M5 22Q-1 7 25 3q1 24-17 21L21 9z"/><path d="m3 27 14-13-13 14z"/>'],
  ['#eaeef5','#273853','<ellipse cx="15" cy="15" rx="6" ry="13" transform="rotate(45 15 15)" fill="none" stroke="currentColor" stroke-width="3"/><circle cx="15" cy="15" r="5"/>'],
  ['#ffebef','#e15173','<path d="M3 9 15 2l12 7-12 7zm0 3 11 7v10L3 21zm24 0-11 7v10l11-8z"/>']
];
function logo(c){
  const [bg,fg,paths]=logos[c.i%6];
  return `<span class="logo" style="--bg:${bg};--fg:${fg}">${c.i<6?`<svg viewBox="0 0 30 30" aria-hidden="true">${paths}</svg>`:`<b style="color:inherit">${c.name.split(' ').slice(0,2).map(w=>w[0]).join('')}</b>`}</span>`;
}
const identity=c=>`${logo(c)}<span><b>${c.name}</b><small>${c.gst}</small></span>`;
// Integration types: Gmail is the first supported type; every type shares one
// ingestion path. Adding a connection never changes the type definitions.
const integrationTypes=[
 {id:'gmail',name:'Gmail',icon:'mail',auth:'OAuth 2.0 · gmail.readonly',cadence:'Every 3 minutes',scopeHint:'Inbound attachments from first connection',status:'Ready',statusClass:'connected',placeholder:'documents@example.com',accountLabel:'Gmail address',fields:'PDF, spreadsheets, ZIP'},
 {id:'outlook',name:'Outlook',icon:'mail',auth:'Microsoft Graph · Mail.Read',cadence:'Every 5 minutes',scopeHint:'Inbound attachments from first connection',status:'Prototype',statusClass:'prototype',placeholder:'team@firm.in',accountLabel:'Microsoft account',fields:'PDF, spreadsheets, ZIP'},
 {id:'google-drive',name:'Google Drive',icon:'folder-sync',auth:'OAuth 2.0 · drive.readonly',cadence:'Every 5 minutes',scopeHint:'Selected folders only',status:'Prototype',statusClass:'prototype',placeholder:'GST documents folder',accountLabel:'Folder or shared drive',fields:'PDF, spreadsheets, ZIP'},
 {id:'onedrive',name:'OneDrive',icon:'cloud',auth:'Microsoft Graph · Files.Read',cadence:'Every 5 minutes',scopeHint:'Selected folders only',status:'Prototype',statusClass:'prototype',placeholder:'GST documents folder',accountLabel:'Folder or shared drive',fields:'PDF, spreadsheets, ZIP'},
 {id:'local-folder',name:'Local folder',icon:'folder',auth:'No account · host path',cadence:'Watches for new files',scopeHint:'One watched folder per connection',status:'Prototype',statusClass:'prototype',placeholder:'/Users/you/Documents/GST inbox',accountLabel:'Folder path',fields:'PDF, spreadsheets, ZIP'},
 {id:'api',name:'API / Webhook',icon:'link-2',auth:'Signed webhook token',cadence:'Push on receipt',scopeHint:'Files posted to a workspace endpoint',status:'Planned',statusClass:'planned',placeholder:'https://…/api/intake',accountLabel:'Endpoint or token label',fields:'PDF, spreadsheets, JSON, ZIP'}
];
const typeById=id=>integrationTypes.find(t=>t.id===id)||integrationTypes[0];
let integrations=[
 {uid:1,type:'gmail',name:'Main office inbox',account:'documents@example.com',enabled:true,lastSync:'2 min ago',polling:'Every 3 minutes',mode:'From first connection',clients:'All clients',docTypes:'All document types',files:112,status:'Connected'},
 {uid:2,type:'gmail',name:'Partner inbox',account:'partners@example.com',enabled:true,lastSync:'18 min ago',polling:'Every 3 minutes',mode:'From first connection',clients:'All clients',docTypes:'All document types',files:36,status:'Connected'},
 {uid:3,type:'google-drive',name:'Client documents',account:'GST documents folder',enabled:true,lastSync:'1 hour ago',polling:'Every 5 minutes',mode:'Selected folders',clients:'All clients',docTypes:'All document types',files:48,status:'Connected'},
 {uid:4,type:'local-folder',name:'GST inbox folder',account:'~/Documents/GST inbox',enabled:false,lastSync:'Yesterday',polling:'Watches for new files',mode:'Single folder',clients:'All clients',docTypes:'All document types',files:21,status:'Paused'}
];
let nextUid=5,expandedIntegration=1,scopeFilter='all',sourceFilter='',pendingRemove=null;
let explorerFilters={source:'',type:'',status:'',client:''},explorerBrowse='',explorerLayout='grid',explorerSort='name',explorerChunk=1;
const scopeItems=[
 {p:'p0',area:'Registry',detail:'Clients, multiple GSTIN registrations, sender mappings and shared senders.'},
 {p:'p0',area:'Ingestion',detail:'Manual uploads plus every enabled integration. Gmail is first; all types share storage, classification and review.'},
 {p:'p0',area:'Classification',detail:'Rules first; local LLM only when a field scores below 0.80. Field-level confidence for type, client/registration and period.'},
 {p:'p0',area:'Review',detail:'Review queue, accept / edit / reject suggestions, and an audit trail for manual decisions.'},
 {p:'p0',area:'Dashboard',detail:'Client → registration → financial year → reporting period checklist: received, in review, missing.'},
 {p:'p1',area:'Bulk & history',detail:'Bulk corrections, reclassification, version history and configurable checklists.'},
 {p:'p1',area:'Quality & operations',detail:'Classification metrics, durable retry, backup and tested restore.'},
 {p:'deferred',area:'Extraction & calculations',detail:'OCR/vision, transaction or line-item extraction, reconciliation, tax calculations.'},
 {p:'deferred',area:'Filing & outreach',detail:'GST filing, merchant reminders, sending email, following email links.'},
 {p:'deferred',area:'Cloud & access',detail:'Public deployment, login and role-based access, push sync, multiple workspaces.'}
];
const taxonomy=[
 ['GST forms and statements',['GSTR-1','GSTR-2','GSTR-2A','GSTR-2B','GSTR-3B','GSTR-4','GSTR-6','GSTR-7','GSTR-8','GSTR-9','GSTR-9C','CMP-08']],
 ['Accounting',['Sales register','Purchase register','Ledger','Trial balance','Bank statement','Cash book']],
 ['Income tax and TDS',['Form 16','Form 16A','Form 24Q','Form 26Q','Form 26AS','AIS','TIS']],
 ['Transactions',['Invoice','Credit note','Debit note','E-invoice','E-way bill']],
 ['Other',['Registration document','Unknown']]
];
let page='home',month=3,mode='line',filter='',query='',sort=0,chunk=1,timer;
const store=new Map(),syncLog=[];
function records(m=month){
  if(store.has(m))return store.get(m);
  const patterns=['rrrrr','rrqrm','rmrrr','mrmrq','rrrmr','rrrrr','rmmrr','rrmmm'];
  const slots=Array.from({length:160},(_,i)=>i).sort((a,b)=>(a*73+17*m)%161-(b*73+17*m)%161);
  const target=[130,107,98,120,111,102,132,118,95,89,106,93][m];
  const data=Array.from({length:160},(_,id)=>{
    const i=Math.floor(id/5),t=id%5,n=slots.indexOf(id);
    const s=m===3?patterns[i%8][t]:(n>=target?'m':n%14===0?'q':'r');
    const source=['Gmail · Main office inbox','Gmail · Partner inbox','Google Drive · Client documents','Local folder · GST inbox folder'][id%4];
    return {id,i,t,s,source,file:`${names[i].split(' ')[0]}_${types[t].replaceAll(' ','_')}_${shortMonth(m)}_2026.${[0,1].includes(t)?'xlsx':'pdf'}`};
  });
  // Distribute arrivals into the same two-day buckets used by the chart.
  const days=[2,6,5,9,4,7,12,8,6,10,9,13,7,9,13].flatMap((n,j)=>Array.from({length:n},(_,k)=>Math.min(2*j+k%2+1,new Date(2026,m+1,0).getDate())));
  data.filter(d=>d.s!=='m').forEach((d,i,arr)=>d.day=days[Math.floor(i*days.length/arr.length)]);
  store.set(m,data);
  return data;
}
const items=i=>records().filter(d=>d.i===i);
const count=s=>records().filter(d=>d.s===s).length;
const tally=i=>items(i).filter(d=>d.s==='r').length;
const progress=i=>`<div class="row progress"><span class="track"><i style="width:${20*tally(i)}%"></i></span>${tally(i)}/5</div>`;
const chosen=(k,v)=>k===v?'active':'';
function renderNav(){
  const node=(k,label,sym)=>navTo(k,icon(sym)+label+(k==='review'&&count('q')?`<span class="badge">${count('q')}</span>`:''),`navitem ${chosen(k,page)}`);
  $('#nav').innerHTML=act('profile',`<span class="logo">${icon('building-2')}</span><span><b>Mehta & Co.</b><small>CA workspace</small></span>${icon('chevrons-up-down')}`,'firm')+
    `<div class="eyebrow">Workspace</div>${node('home','Overview','layout-dashboard')}${node('clients','Clients','users')}${node('docs','Documents','files')}${node('review','Review queue','inbox')}
    <div class="eyebrow">Integrations</div>${node('integrations','Integrations','plug')}
    <div class="eyebrow">Configure</div>${node('scope','Scope','crosshair')}`;
}
function render(){
  renderNav();
  $('#title').textContent=pages[page];
  document.title=`TaxGenie · ${pages[page]}`;
  $('#period').innerHTML=icon('calendar-days')+monthLabel(month)+icon('chevron-down');
  $('#period').hidden=['integrations','scope'].includes(page);
  $('#stats').innerHTML=page==='home'?stats():'';
  if(page==='home'){drawPlot();bindLegend()}
  if(page==='integrations')return renderIntegrations();
  if(page==='scope')return renderScope();
  if(page==='docs')return renderDocsExplorer();
  const title={home:'Client checklist',clients:'Client directory',docs:'Document library',review:'Needs review'}[page];
  const clientView=['home','clients'].includes(page);
  $('#content').innerHTML=`<section class="card list">
   <div class="row between list-toolbar"><h2 class="row">${title}<span class="count" id="count"></span></h2>
     <div class="row"><label class="row searchbox">${icon('search')}<input type="search" id="search" aria-label="Search ${clientView?'clients':'documents'}" placeholder="Search ${clientView?'clients':'documents'}..." value="${esc(query)}"></label>
     ${page==='review'?'':act('filter',icon('sliders-horizontal')+(filter?statusText[filter]:'Filter'),'btn '+(filter?'filtered':''))}
     ${['docs','review'].includes(page)?act('sourcefilter',icon('plug')+(sourceFilter?sourceFilter.split(' · ')[0]:'All sources'),'btn '+(sourceFilter?'filtered':'')):''}</div>
   </div><div id="results"></div></section>`;
  renderTable();
  $('#search').oninput=e=>{query=e.target.value;chunk=1;renderTable()};
}
function go(k,f=''){
  closeAll();page=k;query='';filter=f;sourceFilter='';sort=0;chunk=1;explorerFilters={source:'',type:'',status:'',client:''};explorerBrowse='';explorerChunk=1;render();window.scrollTo(0,0);
}
function stats(){
  const total=records().length,received=count('r'),intake=total-count('m');
  const previous=month?records(month-1).filter(d=>d.s!=='m').length:115;
  const delta=(intake/previous-1)*100;
  let offset=0;
  const segments=Object.keys(colors).map(s=>{
    const portion=count(s)/total*100;
    const segment=portion?`<circle data-act="status" data-id="${s}" cx="100" cy="100" r="87" pathLength="100" fill="none" stroke="${colors[s]}" stroke-width="17" stroke-dasharray="${portion-.57} ${100-portion+.57}" stroke-dashoffset="${-offset-.29}"/>`:'';
    offset+=portion;
    return segment;
  }).join('');
  const help=(id,label)=>act('help',icon('info'),'help',`data-id="${id}" aria-label="${label}"`);
  return `<section class="card">
    <div class="row between card-title"><h2 class="row">Document activity ${help('activity','About document activity')}</h2>
      <div class="row chart-choice">${['line','bar'].map((k,i)=>act('mode',icon(i?'chart-column':'chart-spline'),'icon '+chosen(k,mode),`data-id="${k}" aria-label="${titleCase(k)} chart" aria-pressed="${mode===k}"`)).join('')}</div>
    </div>
    <div class="row metric"><strong>${intake}</strong><span class="trend ${delta<0?'down':''}">${icon(delta<0?'arrow-down-right':'arrow-up-right')}${Math.abs(delta).toFixed(1)}%</span><span class="muted">vs last month</span></div>
    <div id="plot" class="plot"></div>
    </section><section class="card">
    <div class="row between card-title"><h2 class="row">Collection status ${help('collection','About collection status')}</h2><span class="total">${total} expected</span></div>
    <div class="breakdown"><div class="donut"><svg viewBox="0 0 200 200" role="img" aria-label="${received} of ${total} expected documents accepted">${segments}</svg><div><strong>${Math.round(100*received/total)}%</strong><span>Complete</span></div></div>
    <div class="legend">${Object.entries(colors).map(([s,c])=>act('status',`${statusText[s]}<b>${count(s)}</b>`,'',`style="--c:${c}" data-id="${s}"`)).join('')}</div></div></section>`;
}
function bindLegend(){
  $$('.legend button').forEach(btn=>{
    const circle=$(`circle[data-id="${btn.dataset.id}"]`);
    if(circle){btn.onmouseenter=()=>circle.classList.add('chosen');btn.onmouseleave=()=>circle.classList.remove('chosen')}
  });
}
function drawPlot(){
  const el=$('#plot');
  if(!el)return;
  const w=el.clientWidth,h=el.clientHeight,base=h-23;
  const last=new Date(2026,month+1,0).getDate(),n=Math.ceil(last/2);
  const nums=Array.from({length:n},(_,i)=>records().filter(d=>d.s!=='m'&&Math.floor((d.day-1)/2)===i).length);
  const step=Math.max(5,Math.ceil(Math.max(...nums)/3)),top=step*3;
  const gap=(w-44)/(n-1),xs=i=>29+i*gap,ys=y=>base-(base-6)*y/top;
  const lines=Array.from({length:4},(_,i)=>`<text x="0" y="${ys(i*step)+4}">${i*step}</text><path d="M27 ${ys(i*step)}H${w-3}" stroke="#e5ebee" ${i?'stroke-dasharray="4 4"':''}/>`).join('');
  const labels=Array.from({length:w<430?4:6},(_,j)=>j);
  const dates=labels.map(j=>{
    const i=j*(n-1)/(labels.length-1);
    return `<text x="${xs(i)}" y="${h-1}" text-anchor="middle">${shortMonth(month)} ${Math.round(i*2)+1}</text>`;
  }).join('');
  // Cubic segments with horizontal tangents at the local maxima and minima.
  const val=i=>ys(nums[i]),slope=i=>(val(i+1)-val(i))*(val(i)-val(i-1))>0?(val(i+1)-val(i-1))/6:0;
  let curve=`M${xs(0)},${val(0)}`;
  for(let i=1;i<n;i++)curve+=` C${xs(i-1)+gap*.4},${val(i-1)+slope(i-1)} ${xs(i)-gap*.4},${val(i)-slope(i)} ${xs(i)},${val(i)}`;
  const chart=mode==='line'?`<path d="${curve}V${base}H${xs(0)}Z" fill="url(#area)"/><path d="${curve}" fill="none" stroke="#009d87" stroke-width="2.8" stroke-linecap="round"/><circle cx="${xs(n-1)}" cy="${val(n-1)}" r="4.5" stroke="white" stroke-width="2" fill="#009d87"/>`:
    nums.map((v,i)=>`<rect x="${xs(i)-gap*.31}" y="${ys(v)}" width="${gap*.62}" height="${base-ys(v)}" rx="4" fill="#11aa94"/>`).join('');
  const caption=i=>`${shortMonth(month)} ${i*2+1}${i*2+1<last?'–'+(i*2+2):''} · ${nums[i]} docs`;
  el.innerHTML=`<svg aria-label="New documents by date" viewBox="0 0 ${w} ${h}">
    <defs><linearGradient id="area" x1="0" y1="0" x2="0" y2="1"><stop stop-color="#2ec2a8" stop-opacity=".3"/><stop offset="1" stop-color="#39c9b0" stop-opacity=".025"/></linearGradient></defs>
    ${lines}${dates}${chart}
    <g id="cursor" visibility="hidden"><path stroke="#009e84" stroke-dasharray="3 3"/><circle r="5" fill="#009d87" stroke="white" stroke-width="2"/></g>
    ${nums.map((v,i)=>`<rect class="hit" tabindex="0" aria-label="${caption(i)}" x="${xs(i)-gap/2}" y="0" width="${gap}" height="${base+3}" fill="transparent"/>`).join('')}
  </svg><div class="tip" hidden></div>`;
  const tip=$('.tip'),cursor=$('#cursor');
  $$('.hit').forEach((node,i)=>{
    node.onfocus=node.onmouseenter=node.ontouchstart=()=>{
      cursor.setAttribute('visibility','visible');
      cursor.firstChild.setAttribute('d',`M${xs(i)} ${val(i)}V${base}`);
      cursor.lastChild.setAttribute('cx',xs(i));cursor.lastChild.setAttribute('cy',val(i));
      tip.hidden=false;tip.textContent=caption(i);
      tip.style.left=`${Math.max(60,Math.min(w-60,xs(i)))}px`;tip.style.top=`${val(i)-10}px`;
    };
    node.onblur=node.onmouseleave=()=>{tip.hidden=true;cursor.setAttribute('visibility','hidden')};
  });
}
const matches=(c,q)=>`${c.name} ${c.gst} ${c.state}`.toLowerCase().includes(q);
const matchesDoc=(d,q)=>matches(clients[d.i],q)||`${types[d.t]} ${d.s==='m'?'':d.file} ${d.source}`.toLowerCase().includes(q);
function explorerFiles(){
  let data=records().filter(d=>d.s!=='m');
  if(explorerFilters.source)data=data.filter(d=>d.source===explorerFilters.source);
  if(explorerFilters.type!=='')data=data.filter(d=>d.t===+explorerFilters.type);
  if(explorerFilters.status)data=data.filter(d=>d.s===explorerFilters.status);
  if(explorerFilters.client!=='')data=data.filter(d=>d.i===+explorerFilters.client);
  const q=query.trim().toLowerCase();if(q)data=data.filter(d=>matchesDoc(d,q));
  if(explorerSort==='name')data.sort((a,b)=>types[a.t].localeCompare(types[b.t])||names[a.i].localeCompare(names[b.i]));
  else if(explorerSort==='date')data.sort((a,b)=>b.day-a.day||a.id-b.id);
  else if(explorerSort==='client')data.sort((a,b)=>names[a.i].localeCompare(names[b.i])||a.id-b.id);
  return data;
}
const explorerFilterEntries=()=>Object.entries(explorerFilters).filter(([,v])=>v!=='');
const explorerBrowseLabel=()=>({source:'Integrations',type:'Document types',status:'Status',client:'Clients'})[explorerBrowse]||'';
const explorerTitle=()=>{
  const active=explorerFilterEntries();
  if(active.length>1)return 'Filtered documents';
  if(active.length===1){
    const [k,v]=active[0];
    return k==='source'?v:k==='type'?types[+v]:k==='status'?statusText[v]:names[+v];
  }
  return explorerBrowse?'Browse documents':'All documents';
};
const filterSelect=(kind,label,allLabel,options)=>`<label class="explorer-filter ${explorerFilters[kind]?'filtered':''}"><span>${label}</span><select id="filter-${kind}" class="input" aria-label="Filter by ${label}"><option value="">${allLabel}</option>${options.map(([v,text])=>`<option value="${esc(v)}" ${String(explorerFilters[kind])===String(v)?'selected':''}>${esc(text)}</option>`).join('')}</select></label>`;
function renderDocsExplorer(){
  const hasFilters=explorerFilterEntries().length>0;
  const breadcrumb=`${act('explorer-nav','Documents','crumb',`data-id="root"`)}<span>/</span>${explorerBrowse?`<span class="crumb-current">${explorerBrowseLabel()}</span><span>/</span>`:''}${hasFilters?`<span class="crumb-current">${esc(explorerTitle())}</span><span>/</span>`:''}<span class="crumb-current">${monthLabel(month)}</span>`;
  $('#content').innerHTML=`<section class="card explorer-main-card">
    <div class="row between explorer-toolbar">
      <nav class="breadcrumb" aria-label="Breadcrumb">${breadcrumb}</nav>
      <div class="row explorer-tools">
        <label class="row searchbox">${icon('search')}<input type="search" id="search" aria-label="Search documents" placeholder="Search files..." value="${esc(query)}"></label>
        <div class="row chart-choice">${['grid','list'].map(k=>act('explorer-layout',icon(k==='grid'?'layout-grid':'list'),'icon '+chosen(k,explorerLayout),`data-id="${k}" aria-label="${titleCase(k)} view" aria-pressed="${explorerLayout===k}"`)).join('')}</div>
        <select id="explorer-sort" class="input sort-select" aria-label="Sort documents">
          <option value="name" ${explorerSort==='name'?'selected':''}>Sort: Type</option>
          <option value="client" ${explorerSort==='client'?'selected':''}>Sort: Client</option>
          <option value="date" ${explorerSort==='date'?'selected':''}>Sort: Newest</option>
        </select>
      </div>
    </div>
    <div class="explorer-filters" aria-label="Document filters">
      ${filterSelect('source','Integration','All integrations',integrationSources().map(s=>[s,s]))}
      ${filterSelect('type','Document type','All types',types.map((t,i)=>[i,t]))}
      ${filterSelect('status','Status','All statuses',[['r','Received'],['q','In review']])}
      ${filterSelect('client','Client','All clients',clients.map(c=>[c.i,c.name]))}
    </div>
    <div id="explorer-main"></div>
  </section>`;
  $('#search').oninput=e=>{query=e.target.value;explorerChunk=1;renderExplorerMain()};
  $('#explorer-sort').onchange=e=>{explorerSort=e.target.value;explorerChunk=1;renderExplorerMain()};
  $$('.explorer-filters select').forEach(select=>select.onchange=e=>{
    const kind=e.target.id.replace('filter-','');
    explorerFilters[kind]=e.target.value;explorerBrowse='';explorerChunk=1;renderDocsExplorer();
  });
  renderExplorerMain();
}
const fileCard=d=>{const c=clients[d.i];return `<button class="file-card" data-act="doc" data-id="${d.id}">
  <span class="file-icon ${d.s==='q'?'review':''}">${icon(d.t<2?'file-spreadsheet':'file-text')}</span>
  <b>${types[d.t]}</b><small>${c.name}</small><small class="file-src">${esc(d.source)}</small>
  <span class="file-meta"><span>${d.day} ${shortMonth(month)} 2026</span>${tag(d.s)}</span>
  <small class="file-name">${esc(d.file)}</small></button>`};
function renderExplorerMain(){
  const el=$('#explorer-main');if(!el)return;
  const data=explorerFiles(),active=explorerFilterEntries();
  const folderCard=(key,label,icn,meta)=>`<button class="folder-card" data-act="explorer-nav" data-id="${esc(key)}">${icon(icn)}<span><b>${esc(label)}</b><small>${esc(meta)}</small></span>${icon('chevron-right')}</button>`;
  const fileCount=pred=>data.filter(pred).length;
  if(!active.length&&!query.trim()){
    if(!explorerBrowse){
      el.innerHTML=`<div class="explorer-head"><h2>Browse documents</h2><span class="count">${data.length} files · ${monthLabel(month)}</span></div>
        <div class="folder-grid browse-grid">
          ${folderCard('browse:source','Integrations','plug',`${integrationSources().length} folders`)}
          ${folderCard('browse:type','Document types','files',`${types.length} folders`)}
          ${folderCard('browse:status','Status','list-checks','2 folders')}
          ${folderCard('browse:client','Clients','users',`${clients.length} folders`)}
        </div>
        <h3 class="explorer-h3">Recent files</h3><div class="file-grid">${[...data].sort((a,b)=>b.day-a.day||a.id-b.id).slice(0,8).map(fileCard).join('')}</div>`;
      return;
    }
    const folders=explorerBrowse==='source'?integrationSources().map(s=>folderCard(`source:${s}`,s,'plug',`${fileCount(d=>d.source===s)} files`)):
      explorerBrowse==='type'?types.map((t,i)=>folderCard(`type:${i}`,t,i<2?'file-spreadsheet':'file-text',`${fileCount(d=>d.t===i)} files`)):
      explorerBrowse==='status'?['r','q'].map(s=>folderCard(`status:${s}`,statusText[s],statusIcon[s],`${fileCount(d=>d.s===s)} files`)):
      clients.map(c=>folderCard(`client:${c.i}`,c.name,'users',`${fileCount(d=>d.i===c.i)} files`));
    el.innerHTML=`<div class="explorer-head"><h2>${explorerBrowseLabel()}</h2><span class="count">${folders.length} folders</span></div><div class="folder-grid">${folders.join('')}</div>`;
    return;
  }
  if(!data.length){el.innerHTML=`<div class="empty">${icon('folder-open')}<strong>No files match these filters</strong><span>Try another folder, filter, or search.</span>${act('explorer-clear','Clear filters','btn')}</div>`;return}
  const limit=explorerLayout==='grid'?24:10,pagesN=Math.ceil(data.length/limit);
  explorerChunk=Math.min(explorerChunk,pagesN);const start=(explorerChunk-1)*limit,pageData=data.slice(start,start+limit);
  const pg=(i,label,cls='')=>act('explorer-chunk',label,`icon ${cls} ${chosen(i,explorerChunk)}`,`data-id="${i}" ${i<1||i>pagesN?'disabled':''} aria-label="Page ${i}"`);
  const chips=active.map(([k,v])=>`<button class="filter-chip" data-act="explorer-remove-filter" data-id="${k}"><span>${k==='source'?'Integration':k==='type'?'Type':k==='status'?'Status':'Client'}: ${esc(k==='source'?v:k==='type'?types[+v]:k==='status'?statusText[v]:names[+v])}</span>${icon('x')}</button>`).join('');
  const body=explorerLayout==='grid'?`<div class="file-grid">${pageData.map(fileCard).join('')}</div>`:
    `<div class="file-list">${pageData.map(d=>`<button class="file-row" data-act="doc" data-id="${d.id}">${icon(d.t<2?'file-spreadsheet':'file-text')}<span class="file-row-main"><b>${types[d.t]}</b><small>${esc(d.file)}</small></span><span>${clients[d.i].name}</span><span class="file-src">${esc(d.source)}</span><span>${d.day} ${shortMonth(month)} 2026</span>${tag(d.s)}${icon('chevron-right')}</button>`).join('')}</div>`;
  el.innerHTML=`${chips?`<div class="filter-chips">${chips}<button class="filter-chip clear" data-act="explorer-clear">Clear all</button></div>`:''}
    <div class="explorer-head"><h2>${esc(explorerTitle())}</h2><span class="count">${data.length} file${data.length===1?'':'s'}</span></div>${body}
    ${pagesN>1?`<div class="row between foot"><span>${start+1}–${Math.min(start+limit,data.length)} of ${data.length} files</span><div class="row">${pg(explorerChunk-1,icon('chevron-left'))}${Array.from({length:pagesN},(_,i)=>i+1).filter(i=>Math.abs(i-explorerChunk)<3||pagesN<=5).map(i=>pg(i,i,'num')).join('')}${pg(explorerChunk+1,icon('chevron-right'))}</div></div>`:''}`;
}

function renderTable(){
  const q=query.trim().toLowerCase(),byClient=['home','clients'].includes(page);
  let data=byClient?clients.filter(c=>matches(c,q)&&(!filter||items(c.i).some(d=>d.s===filter))):
    records().filter(d=>(page==='review'?d.s==='q':filter?d.s===filter:d.s!=='m')&&(!sourceFilter||d.source===sourceFilter)&&matchesDoc(d,q));
  if(sort)data.sort((a,b)=>sort*names[a.i].localeCompare(names[b.i]));
  $('#count').textContent=data.length;
  const empty=page==='review'&&!q?'Your review queue is clear':'No matching records';
  if(!data.length){
    $('#results').innerHTML=`<div class="empty">${icon('folder-open')}<strong>${empty}</strong>${act('resetfilter',q||filter?'Clear filters':'Back to overview','btn')}</div>`;
    return;
  }
  const limit=8,pagesN=Math.ceil(data.length/limit);
  chunk=Math.min(chunk,pagesN);
  const start=(chunk-1)*limit;
  const head=act('sort',`Client name ${icon(sort===0?'arrow-up-down':sort>0?'arrow-up':'arrow-down')}`,'row');
  const cols=page==='home'?[head,...types,'Progress','']:byClient?[head,'State','Received','In review','Missing','Progress','']:['Document',head,'Period','Source','Status',''];
  const rows=data.slice(start,start+limit).map(d=>{
    const c=clients[d.i];
    const who=`<td>${act('client',identity(c),'row client',`data-id="${c.i}"`)}</td>`;
    const cells=byClient?`${who}${page==='home'?items(c.i).map(x=>`<td>${act('doc',icon(statusIcon[x.s]),`status ${statusClass[x.s]}`,`data-id="${x.id}" title="${types[x.t]} · ${statusText[x.s]}" aria-label="${c.name}, ${types[x.t]}, ${statusText[x.s]}"`)}</td>`).join(''):
      `<td>${c.state}</td>`+Object.keys(colors).map(s=>`<td>${items(c.i).filter(x=>x.s===s).length}</td>`).join('')}<td>${progress(c.i)}</td>`:
      `<td>${act('doc',`${icon(d.t<2?'file-spreadsheet':'file-text')}<span class="two"><b>${types[d.t]}</b><small>${d.s==='m'?'No file yet':esc(d.file)}</small></span>`,'row',`data-id="${d.id}" style="text-align:left"`)}</td>${who}<td>${monthLabel(month)}</td><td>${d.s==='m'?'—':d.source}</td><td>${tag(d.s)}</td>`;
    return `<tr data-act="${byClient?'client':'doc'}" data-id="${byClient?c.i:d.id}">${cells}<td>${icon('chevron-right')}</td></tr>`;
  }).join('');
  const pg=(i,label,cls='')=>act('chunk',label,`icon ${cls} ${chosen(i,chunk)}`,`data-id="${i}" ${i<1||i>pagesN?'disabled':''} aria-label="Page ${i}"`);
  $('#results').innerHTML=`<div class="table-wrap"><table class="${page==='home'?'checklist':''}"><thead><tr>${cols.map(h=>`<th>${h}</th>`).join('')}</tr></thead><tbody>${rows}</tbody></table></div>
    <div class="row between foot"><span>${start+1}–${Math.min(start+limit,data.length)} of ${data.length} ${byClient?'clients':'items'}</span>
    <div class="row">${pg(chunk-1,icon('chevron-left'))}${Array.from({length:pagesN},(_,i)=>i+1).filter(i=>Math.abs(i-chunk)<3||pagesN<=5).map(i=>pg(i,i,'num')).join('')}${pg(chunk+1,icon('chevron-right'))}</div></div>`;
}

const modal=$('#modal'),pop=$('#pop');
function closeAll(){
  modal.close();pop.hidden=true;document.body.classList.remove('open');$('#scrim').hidden=true;
}
function toast(text){
  clearTimeout(timer);
  $('#toast').innerHTML=icon('circle-check')+esc(text);
  $('#toast').hidden=false;
  timer=setTimeout(()=>$('#toast').hidden=true,3200);
}
function show(title,body,drawer=false){
  closeAll();
  modal.className=drawer?'drawer':'';
  modal.innerHTML=`<div class="row between modal-head"><h2 id="modal-title">${title}</h2>${act('close',icon('x'),'icon','aria-label="Close"')}</div><div class="body">${body}</div>`;
  modal.showModal();modal.scrollTop=0;
}
function menu(btn,html){
  const rect=btn.getBoundingClientRect();
  pop.innerHTML=html;pop.hidden=false;
  pop.style.left=Math.max(10,Math.min(innerWidth-pop.offsetWidth-10,rect.right-pop.offsetWidth))+'px';
  pop.style.top=Math.max(10,Math.min(innerHeight-pop.offsetHeight-10,rect.bottom+8))+'px';
  pop.querySelector('button')?.focus({preventScroll:true});
}
function result(d){
  return act('doc',`${status(d.s)}<span class="two"><b>${types[d.t]}</b><small>${d.s==='m'?'Awaiting document':esc(d.file)}</small></span>${tag(d.s)}${icon('chevron-right')}`,'result',`data-id="${d.id}"`);
}
function clientSheet(i){
  const c=clients[i];
  show('Client checklist',`<div class="row client">${identity(c)}</div>
    <div class="box">${detail('Registration',c.state)}${detail('Reporting period',monthLabel(month))}${detail('Checklist progress',progress(i))}</div>
    <h3>Expected documents</h3>${items(i).map(result).join('')}
    ${items(i).some(d=>d.s==='m')?act('upload',icon('upload')+'Upload for '+c.name,'btn primary full',`data-id="${i}" style="margin-top:20px"`):'<div class="box">All five documents have arrived.</div>'}
    <p style="margin-top:12px">Progress reflects accepted documents for this period. Filing status is tracked separately by your CA.</p>`,true);
}
function docSheet(id){
  const d=records()[id],c=clients[d.i],review=d.s==='q',missing=d.s==='m';
  const evidence=missing?`<div class="box"><b>Awaiting ${types[d.t].toLowerCase()}</b><p>No file is linked to this checklist item. Upload a sample to see the review workflow.</p></div>`:
    `<div class="box"><div class="eyebrow">${d.source} · ${d.day} ${shortMonth(month)} 2026</div><b>${esc(d.file)}</b></div>
    <h3>${review?'Suggested classification':'Classification'}</h3>
    ${detail('Document type',types[d.t])}${detail('Reporting period',monthLabel(month))}${detail('GSTIN',c.gst)}
    ${detail('Ingestion source',d.source)}${detail('Classification source',review?'Local model suggestion':d.manual?'Manual review':'Classification rules')}
    <div class="box"><div class="eyebrow">${review?'Why this needs review':'Evidence'}</div>
    <p>${review?`The file suggests ${types[d.t].toLowerCase()} for ${monthLabel(month)}, but the taxpayer GSTIN is unclear. Confirm the client and period before accepting.`:`${d.manual?'The reviewer confirmed this document.':'The report title and taxpayer GSTIN match the selected registration.'} This version counts toward the ${monthLabel(month)} checklist.`}</p>
    ${!d.manual?detail('Type / registration / period',review?'96% / 61% / 92%':'99% / 98% / 97%'):''}</div>`;
  show(types[d.t],`<div class="row between">${act('client',identity(c),'row client',`data-id="${c.i}"`)}${tag(d.s)}</div>
    ${missing?detail('Reporting period',monthLabel(month)):''}${evidence}
    ${missing?act('fill',icon('upload')+'Upload document','btn primary full',`data-id="${id}"`):
    `<div class="row end">${act('edit','Edit details','btn',`data-id="${id}"`)}
      ${review?act('accept',icon('check')+'Confirm & accept','btn primary',`data-id="${id}"`):act('client','View checklist '+icon('arrow-right'),'btn primary',`data-id="${c.i}"`)}</div>`}`,true);
}
const select=(label,key,list,v)=>`<label class="form-label">${label}<select id="${key}" class="input">${list.map((s,i)=>`<option value="${i}" ${v===i?'selected':''}>${s}</option>`).join('')}</select></label>`;
function documentForm(original=null,client=null,type=null){
  const editing=!!original,defaultClient=original?.i??client??records().find(d=>d.s==='m')?.i??0;
  const defaultType=original?.t??type??items(defaultClient).find(d=>d.s==='m')?.t??0;
  show(editing?'Edit classification':'Upload documents',`
    <p>${editing?'Confirm the client, document type and reporting period for this sample file.':'Use a sample file or choose a file name from your device. This demo never reads or sends file contents.'}</p>
    ${editing?`<div class="box">${esc(original.file)}</div>`:`<input type="file" id="file" hidden><button class="upload-zone" id="pick">${icon('cloud-upload')}<b>Choose a file</b><small>PDF, spreadsheet, JSON or ZIP</small></button>`}
    ${select('Client','clientInput',names,defaultClient)}
    ${select('Document type','typeInput',types,defaultType)}
    ${select('Reporting period','monthInput',Array.from({length:12},(_,i)=>monthLabel(i)),month)}
    <div class="note" id="warning" style="margin-top:12px"></div>
    <div class="row end">${act('close','Cancel','btn')}<button id="save" class="btn primary">${editing?'Save & accept':'Use sample file'}</button></div>`);
  const destination=()=>records(+$('#monthInput').value)[+$('#clientInput').value*5+(+$('#typeInput').value)];
  const update=()=>{
    const target=destination();
    $('#save').disabled=target!==original&&target.s!=='m';
    $('#warning').textContent=$('#save').disabled?'This checklist item already has a file. Choose a missing item.':editing?'This will lock the selected values as a manual decision.':'The document will appear in your review queue.';
  };
  if(!editing){
    $('#pick').onclick=()=>$('#file').click();
    $('#file').onchange=()=>{
      const name=$('#file').files[0]?.name;
      $('#pick b').textContent=name||'Choose a file';
      $('#save').textContent=name?'Add to review':'Use sample file';
    };
  }
  $$('#modal select').forEach(node=>node.onchange=()=>{
    if(!editing&&node.id!=='typeInput'){
      const first=records(+$('#monthInput').value).find(d=>d.i===+$('#clientInput').value&&d.s==='m');
      if(first)$('#typeInput').value=first.t;
    }
    update();
  });
  update();
  $('#save').onclick=()=>{
    const target=destination();
    month=+$('#monthInput').value;
    if(editing){
      if(original!==target){
        Object.assign(target,{file:original.file,source:original.source,day:Math.min(original.day,new Date(2026,month+1,0).getDate())});
        original.s='m';original.manual=false;
      }
      target.s='r';target.manual=true;
    }else{
      target.file=$('#file').files[0]?.name||`Sample_${types[target.t].replaceAll(' ','_')}_${shortMonth(month)}.pdf`;
      target.s='q';target.source='Upload';target.day=new Date(2026,month+1,0).getDate();
    }
    go(editing?'home':'review');docSheet(target.id);
  };
}
function globalSearch(){
  show('Search workspace',`<label class="row searchbox">${icon('search')}<input id="lookup" type="search" placeholder="Client, GSTIN or document name" aria-label="Search workspace"></label><div id="matches"></div>`);
  const input=$('#lookup');
  input.oninput=()=>{
    const q=input.value.trim().toLowerCase(),found=clients.filter(c=>matches(c,q)).slice(0,4);
    const docs=records().filter(d=>d.s!=='m'&&matchesDoc(d,q)).slice(0,5);
    $('#matches').innerHTML=(found.length?`<h3>Clients</h3>${found.map(c=>act('client',identity(c),'result client',`data-id="${c.i}"`)).join('')}`:'')+
      (docs.length?`<h3>Documents · ${monthLabel(month)}</h3>${docs.map(result).join('')}`:'')||'<div class="empty">No matching clients or documents.</div>';
  };
  input.oninput();input.focus();
}
const integrationSources=()=>[...new Set(records().filter(d=>d.s!=='m').map(d=>d.source)),'Upload'];
const pillFor=st=>`<span class="pill ${st==='Connected'?'connected':st==='Paused'?'paused':'planned'}">${st}</span>`;
function renderIntegrations(){
  const connected=integrations.filter(x=>x.enabled).length;
  const cards=integrations.map(x=>{
    const t=typeById(x.type),open=expandedIntegration===x.uid;
    return `<article class="card int-card">
      <div class="int-head">
        <span class="int-icon" style="--fg:${x.type==='gmail'?'#1a73e8':x.type==='outlook'?'#0f6cbd':'#007d6e'}">${icon(t.icon)}</span>
        <div class="int-id"><b>${esc(x.name)}</b><small>${t.name} · ${esc(x.account)}</small></div>
        ${pillFor(x.status)}
      </div>
      <div class="int-meta">
        ${detail('Auth',t.auth)}${detail('Scope',`${esc(x.mode)} · ${esc(x.clients)} · ${esc(x.docTypes)}`)}
        ${detail('Sync',x.enabled?x.polling:'Paused')}${detail('Last sync',x.lastSync)}${detail('Documents',String(x.files))}
      </div>
      <div class="row int-actions">
        ${x.enabled?act('sync-integration',icon('refresh-cw')+'Sync now','btn primary',`data-id="${x.uid}"`):act('toggle-integration',icon('play')+'Resume','btn primary',`data-id="${x.uid}"`)}
        ${x.enabled?act('toggle-integration',icon('pause')+'Pause','btn',`data-id="${x.uid}"`):''}
        ${act('expand-integration',open?'Hide import':'Historical import','btn',`data-id="${x.uid}"`)}
        ${act('edit-integration',icon('pencil')+'Edit','btn',`data-id="${x.uid}"`)}
        ${act('remove-integration',icon('trash-2'),'icon',`data-id="${x.uid}" aria-label="Remove ${esc(x.name)}"`)}
      </div>
      ${open?`<div class="int-import"><h3>Historical import — ${esc(x.name)}</h3>
        <p class="muted">Inclusive date range in Indian Standard Time. Simulated in this prototype; the live cursor is never changed by a backfill.</p>
        <form data-backfill="${x.uid}"><div class="row">
          <label class="form-label">From<input class="input" type="date" name="from" value="2026-04-01" required></label>
          <label class="form-label">Through<input class="input" type="date" name="through" value="2026-04-30" required></label>
        </div><button class="btn">${icon('calendar-check')}Simulate import</button></form>
        <p class="muted int-note">Recent activity: ${syncLog.filter(s=>s.startsWith(x.name)).map(esc).join(' · ')||'No backfills yet in this session.'}</p></div>`:''}
    </article>`;
  }).join('');
  const catalog=integrationTypes.map(t=>`<button class="catalog-card" data-act="add-integration" data-id="${t.id}">
      <span class="int-icon">${icon(t.icon)}</span><b>${t.name}</b><small>${t.auth}</small>
      <span class="pill ${t.statusClass}">${t.status}</span><span class="cat-note">${t.scopeHint} · ${t.cadence}</span>
    </button>`).join('');
  $('#content').innerHTML=`
    <div class="summary-grid">
      <div class="card summary-card"><strong>${integrations.length}</strong><span>Connections</span><small>${connected} active · ${integrations.length-connected} paused</small></div>
      <div class="card summary-card"><strong>${integrations.reduce((n,x)=>n+x.files,0)}</strong><span>Documents imported</span><small>Across all connections</small></div>
      <div class="card summary-card"><strong>${new Set(integrations.map(x=>x.type)).size}</strong><span>Integration types</span><small>of ${integrationTypes.length} supported</small></div>
      <div class="card summary-card"><strong>Gmail</strong><span>First supported type</span><small>Read-only, 3-minute polling</small></div>
    </div>
    <div class="row between int-toolbar"><h2>Connections</h2>${act('add-integration',icon('plus')+'Add integration','btn primary')}</div>
    <p class="muted">Add as many connections as needed — multiple accounts of the same type are allowed. Every connection has its own scope, sync schedule and history. All connections are simulated; no account is actually connected.</p>
    <div class="int-grid">${cards||'<div class="empty">No integrations yet. Add one to start collecting documents.</div>'}</div>
    <h2 class="section-title">Add by type</h2>
    <div class="catalog-grid">${catalog}</div>
    <div class="card int-note-card"><b>Manual upload is always available</b><p class="muted">Uploads from the header go through the same storage, classification and review path as integration files, and are labelled <b>Upload</b> in Documents.</p></div>`;
  $$('#content form[data-backfill]').forEach(f=>f.onsubmit=e=>{
    e.preventDefault();
    const x=integrations.find(v=>v.uid===+f.dataset.backfill);if(!x)return;
    const from=f.from.value,through=f.through.value;
    if(from>through)return toast('Choose an end date on or after the start date.');
    syncLog.unshift(`${x.name}: ${from} to ${through} · simulated, 0 new files`);renderIntegrations();toast(`${x.name}: simulated import finished. No new files.`);
  });
}
function integrationForm(existing=null,typeId=null){
  const t=typeById(existing?.type||typeId||'gmail');
  const opts=(list,v,first='')=>list.map(s=>`<option ${s===v?'selected':''}>${s}</option>`).join('');
  show(existing?'Edit integration':'Add integration',`
    <p>Configure one connection. You can add another connection of the same type any time. This prototype simulates the connection — no sign-in happens.</p>
    <label class="form-label">Integration type
      <select id="int-type" class="input">${integrationTypes.map(x=>`<option value="${x.id}" ${x.id===t.id?'selected':''}>${x.name} — ${x.status}</option>`).join('')}</select></label>
    <div class="note" id="int-type-note" style="margin-top:8px"></div>
    <label class="form-label">Connection name<input id="int-name" class="input" value="${esc(existing?.name||'')}"></label>
    <label class="form-label" id="int-account-label">${t.accountLabel}<input id="int-account" class="input" placeholder="${esc(t.placeholder)}" value="${esc(existing?.account||'')}"></label>
    <label class="form-label">Sync scope<select id="int-mode" class="input">${opts(['From first connection','Selected folders','Single folder','Historical import only','From a date range'],existing?.mode||t.scopeHint)}</select></label>
    <label class="form-label">Clients<select id="int-clients" class="input">${opts(['All clients','Selected clients only','One client only'],existing?.clients||'All clients')}</select></label>
    <label class="form-label">Document types<select id="int-doctypes" class="input">${opts(['All document types','GST forms only','Accounting only','Selected types only'],existing?.docTypes||'All document types')}</select></label>
    <label class="form-label">Sync frequency<select id="int-polling" class="input">${opts(['Every 3 minutes','Every 5 minutes','Every 15 minutes','Every hour','Manual only'],existing?.polling||t.cadence)}</select></label>
    <label class="row check-row"><input type="checkbox" id="int-enabled" ${existing?existing.enabled?'checked':'' : 'checked'}><span>Enabled — sync this connection automatically</span></label>
    <div class="row end">${act('close','Cancel','btn')}<button id="int-save" class="btn primary">${existing?'Save changes':'Connect (simulated)'}</button></div>`);
  const refreshType=()=>{
    const cur=typeById($('#int-type').value);
    $('#int-type-note').textContent=`${cur.name}: ${cur.auth} · ${cur.scopeHint} · ${cur.cadence}. Files: ${cur.fields}. Status: ${cur.status}.`;
    $('#int-account-label').firstChild.textContent=cur.accountLabel;
    $('#int-account').placeholder=cur.placeholder;
  };
  $('#int-type').onchange=refreshType;refreshType();
  $('#int-save').onclick=()=>{
    const name=$('#int-name').value.trim(),account=$('#int-account').value.trim();
    if(!name||!account)return toast('Enter a connection name and an account or source.');
    const values={type:$('#int-type').value,name,account,mode:$('#int-mode').value,clients:$('#int-clients').value,docTypes:$('#int-doctypes').value,polling:$('#int-polling').value,enabled:$('#int-enabled').checked};
    if(existing)Object.assign(existing,values,{status:values.enabled?'Connected':'Paused'});
    else integrations.push({uid:nextUid++,files:0,lastSync:'Never',status:values.enabled?'Connected':'Paused',...values});
    closeAll();if(page!=='integrations')go('integrations');else renderIntegrations();
    toast(`${name} ${existing?'updated':'added'} (simulated).`);
  };
}
function renderScope(){
  const items=scopeItems.filter(x=>scopeFilter==='all'||x.p===scopeFilter);
  const priorityLabel={p0:'P0 · Core workflow',p1:'P1 · Before v1 release',deferred:'Deferred'};
  $('#content').innerHTML=`
    <div class="summary-grid">
      <div class="card summary-card"><strong>One question</strong><span>What is in scope for v1?</span><small>Client → registration → FY → period → documents</small></div>
      <div class="card summary-card"><strong>0.80</strong><span>Confidence threshold</span><small>Below this, the local LLM suggests; below 0.50, unknown</small></div>
      <div class="card summary-card"><strong>Local-first</strong><span>Development &amp; v1</span><small>Splash / local model; Azure OpenAI only in production</small></div>
      <div class="card summary-card"><strong>Gmail first</strong><span>Integration types</span><small>Extensible — Outlook, Drive, OneDrive, folders, API</small></div>
    </div>
    <div class="row between int-toolbar"><h2>What’s included</h2>
      <div class="row scope-filters">${['all','p0','p1','deferred'].map(k=>act('scopefilter',k==='all'?'All':k==='p0'?'P0':k==='p1'?'P1':'Deferred','btn '+(scopeFilter===k?'primary':''),`data-id="${k}"`)).join('')}</div>
    </div>
    <div class="scope-list">${items.map(x=>`<div class="card scope-row"><span class="pill ${x.p==='p0'?'connected':x.p==='p1'?'prototype':'planned'}">${priorityLabel[x.p]}</span><b>${x.area}</b><p class="muted">${x.detail}</p></div>`).join('')}</div>
    <h2 class="section-title">Document taxonomy</h2>
    <div class="card tax-card"><div class="scroll">${'<table class="tax-table"><thead><tr><th>Category</th><th>Supported labels</th></tr></thead><tbody>'+taxonomy.map(([cat,labels])=>`<tr><td>${cat}</td><td>${labels.map(l=>`<span class="chip">${l}</span>`).join(' ')}</td></tr>`).join('')+'</tbody></table>'}</div>
    <p class="muted">Labels are classification targets only. V1 reads bounded excerpts for classification — no OCR, no line-item extraction, no reconciliation.</p></div>
    <h2 class="section-title">Integration types in scope</h2>
    <div class="card tax-card"><div class="scope-list">${integrationTypes.map(t=>`<div class="scope-row"><span class="pill ${t.statusClass}">${t.status}</span><b>${t.name}</b><p class="muted">${t.auth} · ${t.scopeHint} · ${t.cadence}</p></div>`).join('')}</div>
    <p class="muted">Prototype all types; build Gmail first, then add adapters behind the same ingestion interface. Multiple connections per type are allowed.</p></div>
    <div class="card int-note-card"><b>Rules for this scope</b><p class="muted">Checklist completion means “accepted documents received against the CA-defined list” — not statutory filing status or tax correctness. Reporting period comes from the document, never from its arrival date. Manual decisions are locked until explicitly unlocked.</p><a class="btn" href="../docs/plan.html">Read the full plan ↗</a></div>`;
}

function toggleSide(){
  if(innerWidth>1100)document.body.classList.toggle('compact');
  else $('#scrim').hidden=!document.body.classList.toggle('open');
}
const actions={
  close:closeAll,menu:toggleSide,global:globalSearch,client:clientSheet,doc:docSheet,
  mode(id){mode=id;render()},
  status(id){go(id==='q'?'review':'docs',id==='q'?'':id)},
  sort(){sort=sort===1?-1:1;renderTable()},
  chunk(id){chunk=id;renderTable();$('.list').scrollIntoView({block:'nearest'})},
  resetfilter(){go(query||filter?page:'home')},
  filter(_,btn){
    menu(btn,'<div class="eyebrow">Document status</div>'+['','r','q','m'].map(s=>act('choose',`${s?status(s):icon('files')}${statusText[s]||'All statuses'}${filter===s?icon('check'):''}`,`option ${filter===s?'selected':''}`,`data-id="${s}"`)).join(''));
  },
  choose(s){filter=s;chunk=1;render()},
  period(_,btn){
    menu(btn,'<div class="eyebrow">Reporting period</div>'+Array.from({length:12},(_,i)=>act('month',`${monthLabel(i)}${month===i?icon('check'):''}`,`option ${month===i?'selected':''}`,`data-id="${i}"`)).join(''));
    pop.querySelector('.selected').focus({preventScroll:true});
  },
  month(id){month=id;chunk=1;render()},
  upload(i){documentForm(null,i)},
  fill(id){const d=records()[id];documentForm(null,d.i,d.t)},
  edit(id){documentForm(records()[id])},
  accept(id){
    const d=records()[id];d.s='r';d.manual=true;
    closeAll();render();toast(`${names[d.i]} · ${types[d.t]} accepted. Checklist updated.`);
  },
  help(id,btn){
    menu(btn,`<div style="width:235px;padding:10px" class="note">${id==='activity'?'Documents received and in review for this period, grouped by arrival in two-day intervals. The change compares monthly totals.':'Each of the 32 clients has five expected documents. Only accepted documents count toward completion. Select a status to view those items.'}</div>`);
  },
  profile(_,btn){
    menu(btn,`<div class="row client" style="padding:10px"><span class="two"><b>Aarav Mehta</b><small>Mehta & Co. · Local demo</small></span></div>${act('settings',icon('settings')+'Workspace settings','option')}${navTo('integrations',icon('plug')+'Integrations','option')}${navTo('scope',icon('crosshair')+'Scope','option')}<a class="option" href="../docs/plan.html">${icon('book-open')}Project plan</a>${act('reset',icon('rotate-ccw')+'Reset demo','option')}`);
  },
  alerts(_,btn){
    $('.bell').classList.add('read');
    menu(btn,`<div class="eyebrow">Notifications · ${monthLabel(month)}</div>${navTo('review',icon('inbox')+`${count('q')} documents to review`,'option')}${act('status',icon('list-checks')+`${count('m')} missing documents`,'option','data-id="m"')}${navTo('integrations',icon('plug')+`${integrations.filter(x=>x.enabled).length} integrations active`,'option')}`);
  },
  settings(){
    show('Workspace settings',`<h3>Mehta & Co.</h3><p>This clickable prototype uses fictional data. Changes last until the page is refreshed.</p><div class="box">${detail('Operator','Aarav Mehta')}${detail('Time zone','Asia/Kolkata')}${detail('Classification','Simulated · Local model')}${detail('Data storage','In-memory demo')}</div>
    <h3>Activity chart</h3><div class="row">${['line','bar'].map(k=>act('preference',titleCase(k)+' chart','btn '+(k===mode?'primary':''),`data-id="${k}"`)).join('')}</div>
    <div class="row end">${act('reset',icon('rotate-ccw')+'Reset demo','btn')}${act('close','Done','btn primary')}</div>`);
  },
  preference(id){mode=id;render();actions.settings()},
  reset(){location.reload()},
  scopefilter(id){scopeFilter=id;renderScope()},
  sourcefilter(_,btn){
    menu(btn,'<div class="eyebrow">Ingestion source</div>'+['',...integrationSources()].map(s=>act('choose-source',`${s?icon('plug'):icon('files')}${s||'All sources'}${sourceFilter===s?icon('check'):''}`,`option ${sourceFilter===s?'selected':''}`,`data-id="${esc(s)}"`)).join(''));
  },
  'choose-source'(s){sourceFilter=s;chunk=1;render()},
  'add-integration'(id){integrationForm(null,id)},
  'edit-integration'(id){integrationForm(integrations.find(x=>x.uid===id))},
  'toggle-integration'(id){const x=integrations.find(v=>v.uid===id);if(x){x.enabled=!x.enabled;x.status=x.enabled?'Connected':'Paused';renderIntegrations();toast(`${x.name} ${x.enabled?'resumed':'paused'} (simulated).`)}},
  'sync-integration'(id){const x=integrations.find(v=>v.uid===id);if(x){x.lastSync='Just now';$('#sync-label').textContent='Synced just now';syncLog.unshift(`${x.name}: manual sync · simulated, 0 new files`);renderIntegrations();toast(`${x.name}: demo sync completed. No new files.`)}},
  'expand-integration'(id){expandedIntegration=expandedIntegration===id?null:id;renderIntegrations()},
  'remove-integration'(id){pendingRemove=integrations.find(x=>x.uid===id);if(pendingRemove)show('Remove integration?',`<p>Remove <b>${esc(pendingRemove.name)}</b> (${typeById(pendingRemove.type).name})? Documents already imported stay in the library with their source recorded. This is simulated.</p><div class="row end">${act('close','Keep it','btn')}${act('confirm-remove',icon('trash-2')+'Remove','btn primary')}</div>`)},
  'confirm-remove'(){if(pendingRemove){integrations=integrations.filter(x=>x.uid!==pendingRemove.uid);toast(`${pendingRemove.name} removed (simulated).`);pendingRemove=null;if(page!=='integrations')go('integrations');else renderIntegrations()}},
  'explorer-nav'(id){
    if(id==='root'){
      explorerFilters={source:'',type:'',status:'',client:''};explorerBrowse='';query='';
    }else if(id.startsWith('browse:')){
      explorerFilters={source:'',type:'',status:'',client:''};explorerBrowse=id.slice(7);query='';
    }else{
      const cut=id.indexOf(':'),kind=id.slice(0,cut),value=id.slice(cut+1);
      explorerFilters={source:'',type:'',status:'',client:''};explorerFilters[kind]=value;explorerBrowse=kind;
    }
    explorerChunk=1;renderDocsExplorer();
  },
  'explorer-layout'(id){explorerLayout=id;renderDocsExplorer()},
  'explorer-chunk'(id){explorerChunk=id;renderExplorerMain()},
  'explorer-remove-filter'(kind){explorerFilters[kind]='';explorerBrowse='';explorerChunk=1;renderDocsExplorer()},
  'explorer-clear'(){explorerFilters={source:'',type:'',status:'',client:''};explorerBrowse='';query='';explorerChunk=1;renderDocsExplorer()}
};
document.addEventListener('click',e=>{
  const target=e.target.closest('[data-act],[data-go]');
  if(e.target===$('#scrim'))return closeAll();
  if(e.target===modal){
    const r=modal.getBoundingClientRect();
    if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)closeAll();
  }
  const toggling=!pop.hidden&&pop.opener===target;
  pop.hidden=true;
  if(!target||toggling)return;
  if(target.dataset.go)return go(target.dataset.go);
  const {act:key,id}=target.dataset;
  actions[key]?.(id!=null&&/^\d+$/.test(id)?Number(id):id,target);
  if(!pop.hidden)pop.opener=target;
});
document.addEventListener('keydown',e=>{
  if(e.key==='Escape')closeAll();
  if((e.metaKey||e.ctrlKey)&&e.key.toLowerCase()==='k'){e.preventDefault();globalSearch()}
});
window.addEventListener('resize',()=>{
  pop.hidden=true;
  if(innerWidth>1100){$('#scrim').hidden=true;document.body.classList.remove('open')}
});
$('#waves').innerHTML=Array.from({length:20},(_,i)=>`<path opacity="${.48-i*.013}" d="M-10 ${18+i*3}C55 ${-20+i*4} 68 ${100-i*2} 151 ${43+i*1.6}S245 ${8+i*2} 265 ${i*3}"/>`).join('');
$$('[data-icon]').forEach(el=>el.outerHTML=icon(el.dataset.icon));
new ResizeObserver(drawPlot).observe($('#stats'));
render();
