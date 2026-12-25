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
const pages={home:'Document overview',clients:'Clients',docs:'Documents',review:'Review queue',sync:'Gmail sync'};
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
    return {id,i,t,s,source:'Gmail',file:`${names[i].split(' ')[0]}_${types[t].replaceAll(' ','_')}_${shortMonth(m)}_2026.${[0,1].includes(t)?'xlsx':'pdf'}`};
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
    <div class="eyebrow">Integration</div>${node('sync','Gmail sync','mail')}`;
}
function render(){
  renderNav();
  $('#title').textContent=pages[page];
  document.title=`TaxGenie · ${pages[page]}`;
  $('#period').innerHTML=icon('calendar-days')+monthLabel(month)+icon('chevron-down');
  $('#period').hidden=page==='sync';
  $('#stats').innerHTML=page==='home'?stats():'';
  if(page==='home'){drawPlot();bindLegend()}
  if(page==='sync')return renderSync();
  const title={home:'Client checklist',clients:'Client directory',docs:'Document library',review:'Needs review'}[page];
  const clientView=['home','clients'].includes(page);
  $('#content').innerHTML=`<section class="card list">
   <div class="row between list-toolbar"><h2 class="row">${title}<span class="count" id="count"></span></h2>
     <div class="row"><label class="row searchbox">${icon('search')}<input type="search" id="search" aria-label="Search ${clientView?'clients':'documents'}" placeholder="Search ${clientView?'clients':'documents'}..." value="${esc(query)}"></label>
     ${page==='review'?'':act('filter',icon('sliders-horizontal')+(filter?statusText[filter]:'Filter'),'btn '+(filter?'filtered':''))}</div>
   </div><div id="results"></div></section>`;
  renderTable();
  $('#search').oninput=e=>{query=e.target.value;chunk=1;renderTable()};
}
function go(k,f=''){
  closeAll();page=k;query='';filter=f;sort=0;chunk=1;render();window.scrollTo(0,0);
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
const matchesDoc=(d,q)=>matches(clients[d.i],q)||`${types[d.t]} ${d.s==='m'?'':d.file}`.toLowerCase().includes(q);
function renderTable(){
  const q=query.trim().toLowerCase(),byClient=['home','clients'].includes(page);
  let data=byClient?clients.filter(c=>matches(c,q)&&(!filter||items(c.i).some(d=>d.s===filter))):
    records().filter(d=>(page==='review'?d.s==='q':filter?d.s===filter:d.s!=='m')&&matchesDoc(d,q));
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
    ${detail('Source',review?'Local model suggestion':d.manual?'Manual review':'Classification rules')}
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
function renderSync(){
  $('#content').innerHTML=`<section class="card sync-panel"><h2 class="row">${icon('mail-check')} Mehta & Co. inbox</h2>
    <p class="muted">This prototype simulates a read-only Gmail connection. No mailbox is connected.</p>
    <div class="box">${detail('Account','documents@example.com')}${detail('Last sync',$('#sync-label').textContent.replace('Synced ',''))}${detail('Polling interval','3 minutes')}</div>
    ${act('sync',icon('refresh-cw')+'Sync now','btn primary')}
    <h3>Historical import</h3><p class="muted">Choose an inclusive date range in Indian Standard Time to preview a backfill.</p>
    <form id="backfill"><div class="row"><label class="form-label">From<input class="input" type="date" id="from" value="2026-04-01" required></label>
    <label class="form-label">Through<input class="input" type="date" id="through" value="2026-04-30" required></label></div>
    <button class="btn">${icon('calendar-check')}Simulate import</button></form>
    <h3>Recent activity</h3>${syncLog.map(t=>detail(t,'Completed · 0 new files')).join('')}${detail('Inbox sync','Completed · 3 files')}</section>`;
  $('#backfill').onsubmit=e=>{
    e.preventDefault();
    if($('#from').value>$('#through').value)return toast('Choose an end date on or after the start date.');
    syncLog.unshift(`${esc($('#from').value)} to ${esc($('#through').value)}`);renderSync();toast('Simulated import finished. No new files.');
  };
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
    menu(btn,`<div class="row client" style="padding:10px"><span class="two"><b>Aarav Mehta</b><small>Mehta & Co. · Local demo</small></span></div>${act('settings',icon('settings')+'Workspace settings','option')}<a class="option" href="plan.html">${icon('book-open')}Project plan</a>${act('reset',icon('rotate-ccw')+'Reset demo','option')}`);
  },
  alerts(_,btn){
    $('.bell').classList.add('read');
    menu(btn,`<div class="eyebrow">Notifications · ${monthLabel(month)}</div>${navTo('review',icon('inbox')+`${count('q')} documents to review`,'option')}${act('status',icon('list-checks')+`${count('m')} missing documents`,'option','data-id="m"')}${navTo('sync',icon('mail-check')+'Gmail sync completed','option')}`);
  },
  settings(){
    show('Workspace settings',`<h3>Mehta & Co.</h3><p>This clickable prototype uses fictional data. Changes last until the page is refreshed.</p><div class="box">${detail('Operator','Aarav Mehta')}${detail('Time zone','Asia/Kolkata')}${detail('Classification','Simulated · Local model')}${detail('Data storage','In-memory demo')}</div>
    <h3>Activity chart</h3><div class="row">${['line','bar'].map(k=>act('preference',titleCase(k)+' chart','btn '+(k===mode?'primary':''),`data-id="${k}"`)).join('')}</div>
    <div class="row end">${act('reset',icon('rotate-ccw')+'Reset demo','btn')}${act('close','Done','btn primary')}</div>`);
  },
  preference(id){mode=id;render();actions.settings()},
  reset(){location.reload()},
  sync(){syncLog.unshift('Manual inbox sync');$('#sync-label').textContent='Synced just now';renderSync();toast('Demo sync completed. No new files.')}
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
