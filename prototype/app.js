// All records are fictional and live only for this browser session.
const $=s=>document.querySelector(s);
const $$=s=>[...document.querySelectorAll(s)];
const icon=k=>`<svg class="ico" viewBox="0 0 24 24" aria-hidden="true">${icons[k]||''}</svg>`;
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const act=(action,text,cls='',data='')=>`<button class="${cls}" data-act="${action}" ${data}>${text}</button>`;
const navTo=(id,text,cls='')=>`<button class="${cls}" data-go="${id}">${text}</button>`;
const detail=(a,b)=>`<div class="row between detail"><span>${a}</span><b>${b}</b></div>`;
const inr=n=>Number(n).toLocaleString('en-IN',{style:'currency',currency:'INR',maximumFractionDigits:0});
const monthLabel=m=>new Date(2026,m,1).toLocaleString('en-IN',{month:'long',year:'numeric'});
const shortMonth=m=>monthLabel(m).slice(0,3);
const gstOk=g=>/^[0-9]{2}[A-Z]{5}[0-9]{4}[A-Z][1-9A-Z]Z[0-9A-Z]$/.test(String(g||'').toUpperCase());
const pages={
  home:'Overview',merchants:'Merchants',docs:'Documents',match:'Matching',
  books:'Books',vouchers:'Vouchers',exports:'Tally export',email:'Email ingestion'
};
const types=['Sales invoice','Purchase invoice','Expense','Receipt','Credit note','Debit note','Bank statement'];
const typeIcon=t=>t.includes('Bank')||t==='Receipt'?'banknote':t.includes('invoice')||t.includes('note')?'receipt':'file-text';
const logos=[
  ['#f0ebff','#8052df','<path d="M2 24 15 3l13 21h-6L15 12 8 24zm9 0 4-7 4 7z"/>'],
  ['#fff1e5','#f48029',Array.from({length:10},(_,i)=>`<rect x="13" y="2" width="4" height="11" rx="2" transform="rotate(${36*i} 15 15)"/>`).join('')+'<circle cx="15" cy="15" r="4"/>'],
  ['#e9f2ff','#3777dc','<path d="M2 5h6l8 13-3 6zM13 5h6l1 2-3 6zm10 0h6L16 26l-2-4z"/>'],
  ['#e5f7ed','#17a572','<path d="M5 22Q-1 7 25 3q1 24-17 21L21 9z"/><path d="m3 27 14-13-13 14z"/>'],
  ['#eaeef5','#273853','<ellipse cx="15" cy="15" rx="6" ry="13" transform="rotate(45 15 15)" fill="none" stroke="currentColor" stroke-width="3"/><circle cx="15" cy="15" r="5"/>'],
  ['#ffebef','#e15173','<path d="M3 9 15 2l12 7-12 7zm0 3 11 7v10L3 21zm24 0-11 7v10l11-8z"/>']
];
function logo(m){
  const [bg,fg,paths]=logos[m.i%6];
  return `<span class="logo" style="--bg:${bg};--fg:${fg}">${m.i<6?`<svg viewBox="0 0 30 30" aria-hidden="true">${paths}</svg>`:`<b style="color:inherit">${m.name.split(' ').slice(0,2).map(w=>w[0]).join('')}</b>`}</span>`;
}
const identity=m=>`${logo(m)}<span><b>${esc(m.name)}</b><small>${esc(m.gstin)}</small></span>`;
const chip=(text,cls='')=>`<span class="tag ${cls}">${text}</span>`;
const statusChip=s=>{
  const map={
    held:['Held for ID','review'],extracted:['Extracted','received'],review:['Needs review','review'],
    duplicate:['Duplicate','missing'],validated:['Validated','received'],ignored:['Ignored','missing'],
    pending:['Pending approval','review'],approved:['Approved','received'],rejected:['Rejected','missing'],
    exported:['Exported','received'],matched:['Matched','received'],partial:['Partial','review'],
    unmatched:['Unmatched','missing'],active:['Active','received'],excluded:['Excluded','missing'],
    unknown:['Needs confirmation','review'],connected:['Connected','received'],error:['Reconnect','review']
  };
  const [label,cls]=map[s]||[s,''];
  return chip(label,cls);
};

const seed=()=>({
  lookback:90,
  merchants:[
    {id:1,i:0,name:'Apex Textiles',gstin:'27AABCA1234A1Z5',state:'Maharashtra',status:'active',email:'accounts@apextextiles.example',emailStatus:'connected',docs:186,opening:true,masters:true},
    {id:2,i:1,name:'Sunrise Foods',gstin:'24AABCS2481B1Z2',state:'Gujarat',status:'active',email:'bills@sunrisefoods.example',emailStatus:'connected',docs:142,opening:true,masters:true},
    {id:3,i:2,name:'Vertex Technologies',gstin:'29AABCV3718C1Z8',state:'Karnataka',status:'active',email:'finance@vertextech.example',emailStatus:'connected',docs:98,opening:false,masters:false},
    {id:4,i:3,name:'Greenleaf Retail',gstin:'33AABCG4955D1Z1',state:'Tamil Nadu',status:'active',email:'gst@greenleaf.example',emailStatus:'error',docs:121,opening:true,masters:true},
    {id:5,i:4,name:'Orbit Logistics',gstin:'07AABCO5192E1Z4',state:'Delhi',status:'active',email:'ops@orbitlogistics.example',emailStatus:'connected',docs:77,opening:true,masters:true},
    {id:6,i:5,name:'Prism Industries',gstin:'21AABCP6429F1Z7',state:'Odisha',status:'active',email:'accounts@prismind.example',emailStatus:'connected',docs:64,opening:false,masters:true},
    {id:7,i:6,name:'Lotus Trading Co.',gstin:'27AABCL7666G1Z3',state:'Maharashtra',status:'active',email:'lotus.accounts@example.com',emailStatus:'connected',docs:53,opening:true,masters:false},
    {id:8,i:7,name:'Bluewave Exports',gstin:'24AABCB8903H1Z9',state:'Gujarat',status:'active',email:'export@bluewave.example',emailStatus:'connected',docs:41,opening:true,masters:true}
  ],
  unknown:[
    {id:'u1',name:'Narmada Spices',gstin:'23AABCN1044J1Z6',source:'narmada.bills@example.com',detected:'12 Nov 2026',docs:[
      {file:'Narmada_Sales_INV-441.pdf',type:'Sales invoice'},
      {file:'Narmada_Purchase_INV-118.pdf',type:'Purchase invoice'},
      {file:'Narmada_HDFC_Nov.pdf',type:'Bank statement'}
    ]},
    {id:'u2',name:'Kite Digital',gstin:'27AABCK2280K1Z1',source:'hello@kitedigital.example',detected:'18 Nov 2026',docs:[
      {file:'Kite_Invoice_KD-90.pdf',type:'Sales invoice'},
      {file:'Kite_Expense_AWS.pdf',type:'Expense'}
    ]}
  ],
  excluded:[
    {id:'x1',name:'Rapid Cartage',gstin:'27AABCR5510L1Z8',reason:'Not a firm client',on:'3 Oct 2026',ignored:11},
    {id:'x2',name:'Metro Scrap Traders',gstin:'09AABCM6733M1Z4',reason:'GSTIN belongs to a counterparty',on:'21 Oct 2026',ignored:4}
  ],
  held:[
    {id:'h1',unknownId:'u1',merchant:'Narmada Spices',gstin:'23AABCN1044J1Z6',type:'Sales invoice',file:'Narmada_Sales_INV-441.pdf',source:'Email',day:12},
    {id:'h2',unknownId:'u1',merchant:'Narmada Spices',gstin:'23AABCN1044J1Z6',type:'Purchase invoice',file:'Narmada_Purchase_INV-118.pdf',source:'Email',day:12},
    {id:'h3',unknownId:'u1',merchant:'Narmada Spices',gstin:'23AABCN1044J1Z6',type:'Bank statement',file:'Narmada_HDFC_Nov.pdf',source:'Email',day:13},
    {id:'h4',unknownId:'u2',merchant:'Kite Digital',gstin:'27AABCK2280K1Z1',type:'Sales invoice',file:'Kite_Invoice_KD-90.pdf',source:'Email',day:18},
    {id:'h5',unknownId:'u2',merchant:'Kite Digital',gstin:'27AABCK2280K1Z1',type:'Expense',file:'Kite_Expense_AWS.pdf',source:'Email',day:18}
  ],
  docs:[
    {id:1,mid:1,type:'Sales invoice',file:'Apex_INV-2041.pdf',source:'Email',day:4,status:'validated',party:'Meera Fabrics',gstin:'27AABCM1111A1Z2',taxable:84000,tax:15120,total:99120,period:'Nov 2026',issues:[]},
    {id:2,mid:1,type:'Purchase invoice',file:'Apex_Yarn_PUR-882.pdf',source:'Email',day:6,status:'validated',party:'Kohinoor Yarns',gstin:'24AABCK2222B1Z3',taxable:52000,tax:9360,total:61360,period:'Nov 2026',issues:[]},
    {id:3,mid:1,type:'Bank statement',file:'Apex_HDFC_Nov.xlsx',source:'Email',day:28,status:'extracted',party:'HDFC Bank',gstin:'',taxable:0,tax:0,total:0,period:'Nov 2026',issues:[]},
    {id:4,mid:2,type:'Sales invoice',file:'Sunrise_INV-771.pdf',source:'Email',day:8,status:'validated',party:'FreshMart',gstin:'24AABCF3333C1Z4',taxable:36000,tax:6480,total:42480,period:'Nov 2026',issues:[]},
    {id:5,mid:2,type:'Receipt',file:'Sunrise_UPI_receipt.pdf',source:'Upload',day:11,status:'review',party:'FreshMart',gstin:'24AABCF3333C1Z4',taxable:20000,tax:0,total:20000,period:'Nov 2026',issues:['Partial payment against INV-771']},
    {id:6,mid:3,type:'Sales invoice',file:'Vertex_INV-330.pdf',source:'Email',day:9,status:'validated',party:'Northstar Labs',gstin:'29AABCN4444D1Z5',taxable:125000,tax:22500,total:147500,period:'Nov 2026',issues:[]},
    {id:7,mid:3,type:'Bank statement',file:'Vertex_ICICI_Nov.csv',source:'Email',day:27,status:'extracted',party:'ICICI Bank',gstin:'',taxable:0,tax:0,total:0,period:'Nov 2026',issues:[]},
    {id:8,mid:4,type:'Purchase invoice',file:'Greenleaf_PUR-19.pdf',source:'Email',day:7,status:'review',party:'Saffron Organics',gstin:'33AABCS5555E1Z6',taxable:18000,tax:2160,total:21600,period:'Nov 2026',issues:['Invoice total does not equal taxable value plus GST']},
    {id:9,mid:4,type:'Expense',file:'Greenleaf_rent_Nov.pdf',source:'Upload',day:5,status:'validated',party:'Lakeview Estates',gstin:'33AABCL6666F1Z7',taxable:45000,tax:8100,total:53100,period:'Nov 2026',issues:[]},
    {id:10,mid:5,type:'Sales invoice',file:'Orbit_INV-512.pdf',source:'Email',day:3,status:'duplicate',party:'Cedar Healthcare',gstin:'07AABCC7777G1Z8',taxable:22000,tax:3960,total:25960,period:'Nov 2026',issues:['Same invoice number already processed on 3 Nov']},
    {id:11,mid:5,type:'Debit note',file:'Orbit_DN-14.pdf',source:'Email',day:16,status:'validated',party:'Cedar Healthcare',gstin:'07AABCC7777G1Z8',taxable:2000,tax:360,total:2360,period:'Nov 2026',issues:[]},
    {id:12,mid:6,type:'Credit note',file:'Prism_CN-08.pdf',source:'Email',day:14,status:'validated',party:'Riverstone Infra',gstin:'21AABCR8888H1Z9',taxable:7500,tax:1350,total:8850,period:'Nov 2026',issues:[]},
    {id:13,mid:7,type:'Purchase invoice',file:'Lotus_PUR-63.pdf',source:'Email',day:10,status:'review',party:'Unknown supplier',gstin:'',taxable:9800,tax:1764,total:11564,period:'Nov 2026',issues:['Supplier GSTIN missing']},
    {id:14,mid:8,type:'Sales invoice',file:'Bluewave_INV-901.pdf',source:'Email',day:2,status:'validated',party:'Harbour Retail',gstin:'27AABCH9999J1Z1',taxable:210000,tax:0,total:210000,period:'Nov 2026',issues:[]},
    {id:15,mid:1,type:'Sales invoice',file:'Apex_INV-2041_copy.pdf',source:'Email',day:5,status:'duplicate',party:'Meera Fabrics',gstin:'27AABCM1111A1Z2',taxable:84000,tax:15120,total:99120,period:'Nov 2026',issues:['Duplicate of INV-2041']}
  ],
  matches:[
    {id:1,mid:1,invoice:'INV-2041',party:'Meera Fabrics',amount:99120,paid:99120,bank:'HDFC · 6 Nov · NEFT MEERA FAB',status:'matched'},
    {id:2,mid:2,invoice:'INV-771',party:'FreshMart',amount:42480,paid:20000,bank:'UPI · 11 Nov · FRESHMART',status:'partial'},
    {id:3,mid:3,invoice:'INV-330',party:'Northstar Labs',amount:147500,paid:0,bank:'—',status:'unmatched'},
    {id:4,mid:3,invoice:'—',party:'Unidentified credit',amount:18000,paid:18000,bank:'ICICI · 19 Nov · IMPS 8821',status:'unmatched'},
    {id:5,mid:4,invoice:'PUR-19',party:'Saffron Organics',amount:21600,paid:21600,bank:'SBI · 8 Nov · NEFT SAFFRON',status:'matched'},
    {id:6,mid:5,invoice:'INV-512',party:'Cedar Healthcare',amount:25960,paid:25960,bank:'Axis · 4 Nov · RTGS CEDAR',status:'matched'},
    {id:7,mid:8,invoice:'INV-901',party:'Harbour Retail',amount:210000,paid:120000,bank:'HDFC · 15 Nov · consolidated receipt',status:'partial'}
  ],
  ledgers:{
    1:[
      {name:'Meera Fabrics',group:'Sundry Debtors',open:42000,close:42000},
      {name:'Kohinoor Yarns',group:'Sundry Creditors',open:18000,close:79360},
      {name:'HDFC Current',group:'Bank Accounts',open:310000,close:409120},
      {name:'Sales',group:'Sales Accounts',open:0,close:84000},
      {name:'Purchases',group:'Purchase Accounts',open:0,close:52000},
      {name:'Output CGST',group:'Duties & Taxes',open:0,close:7560},
      {name:'Output SGST',group:'Duties & Taxes',open:0,close:7560},
      {name:'Input CGST',group:'Duties & Taxes',open:0,close:4680},
      {name:'Input SGST',group:'Duties & Taxes',open:0,close:4680}
    ],
    2:[
      {name:'FreshMart',group:'Sundry Debtors',open:0,close:22480},
      {name:'HDFC Current',group:'Bank Accounts',open:88000,close:108000},
      {name:'Sales',group:'Sales Accounts',open:0,close:36000}
    ]
  },
  vouchers:[
    {id:1,mid:1,no:'SV-2041',type:'Sales',date:'4 Nov 2026',party:'Meera Fabrics',amount:99120,status:'approved',docId:1,lines:[['Meera Fabrics','Dr',99120],['Sales','Cr',84000],['Output CGST','Cr',7560],['Output SGST','Cr',7560]],bank:'Matched to HDFC NEFT'},
    {id:2,mid:1,no:'PV-882',type:'Purchase',date:'6 Nov 2026',party:'Kohinoor Yarns',amount:61360,status:'pending',docId:2,lines:[['Purchases','Dr',52000],['Input CGST','Dr',4680],['Input SGST','Dr',4680],['Kohinoor Yarns','Cr',61360]],bank:'Payment not yet seen'},
    {id:3,mid:1,no:'RV-1106',type:'Receipt',date:'6 Nov 2026',party:'Meera Fabrics',amount:99120,status:'pending',docId:3,lines:[['HDFC Current','Dr',99120],['Meera Fabrics','Cr',99120]],bank:'HDFC · 6 Nov · NEFT MEERA FAB'},
    {id:4,mid:2,no:'SV-771',type:'Sales',date:'8 Nov 2026',party:'FreshMart',amount:42480,status:'approved',docId:4,lines:[['FreshMart','Dr',42480],['Sales','Cr',36000],['Output CGST','Cr',3240],['Output SGST','Cr',3240]],bank:'Partial receipt ₹20,000'},
    {id:5,mid:2,no:'RV-1111',type:'Receipt',date:'11 Nov 2026',party:'FreshMart',amount:20000,status:'pending',docId:5,lines:[['HDFC Current','Dr',20000],['FreshMart','Cr',20000]],bank:'UPI · 11 Nov · FRESHMART'},
    {id:6,mid:3,no:'SV-330',type:'Sales',date:'9 Nov 2026',party:'Northstar Labs',amount:147500,status:'pending',docId:6,lines:[['Northstar Labs','Dr',147500],['Sales','Cr',125000],['Output IGST','Cr',22500]],bank:'No matching credit yet'},
    {id:7,mid:4,no:'PV-19',type:'Purchase',date:'7 Nov 2026',party:'Saffron Organics',amount:21600,status:'pending',docId:8,lines:[['Purchases','Dr',18000],['Input CGST','Dr',1080],['Input SGST','Dr',1080],['Saffron Organics','Cr',20160]],bank:'Matched, tax mismatch on invoice'},
    {id:8,mid:5,no:'SV-512',type:'Sales',date:'3 Nov 2026',party:'Cedar Healthcare',amount:25960,status:'exported',docId:10,lines:[['Cedar Healthcare','Dr',25960],['Sales','Cr',22000],['Output CGST','Cr',1980],['Output SGST','Cr',1980]],bank:'Matched to Axis RTGS'},
    {id:9,mid:8,no:'SV-901',type:'Sales',date:'2 Nov 2026',party:'Harbour Retail',amount:210000,status:'approved',docId:14,lines:[['Harbour Retail','Dr',210000],['Export sales','Cr',210000]],bank:'Partial consolidated receipt'}
  ],
  exports:[
    {id:1,mid:5,period:'November 2026',vouchers:6,masters:14,status:'Downloaded',on:'20 Nov 2026',file:'Orbit_Logistics_Nov2026_Tally.xml'}
  ],
  audit:[
    {on:'4 Nov 2026, 11:20',who:'Aarav Mehta',what:'Approved voucher SV-2041 for Apex Textiles'},
    {on:'8 Nov 2026, 16:02',who:'Aarav Mehta',what:'Approved voucher SV-771 for Sunrise Foods'},
    {on:'20 Nov 2026, 18:41',who:'Aarav Mehta',what:'Exported Orbit Logistics November XML bundle'},
    {on:'3 Oct 2026, 10:14',who:'Aarav Mehta',what:'Excluded Rapid Cartage · 27AABCR5510L1Z8'}
  ],
  mailLog:[
    {on:'Today, 19:16',what:'Inbox sync · 4 merchant accounts · 3 new attachments'},
    {on:'Today, 18:40',what:'Held 2 attachments from unknown GSTIN 27AABCK2280K1Z1'},
    {on:'Today, 17:05',what:'Ignored 1 attachment from excluded GSTIN 27AABCR5510L1Z8'}
  ]
});

let db=seed();
let page='home',month=10,query='',filter='',tab='active',chunk=1,timer,merchantFocus=0,bookMid=1,voucherFilter='pending';
const merchant=id=>db.merchants.find(m=>m.id===id);
const pendingUnknown=()=>db.unknown.length;
const pendingVouchers=()=>db.vouchers.filter(v=>v.status==='pending').length;
const matchExceptions=()=>db.matches.filter(m=>m.status!=='matched').length;
const reviewDocs=()=>db.docs.filter(d=>d.status==='review'||d.status==='duplicate').length;
const periodDocs=()=>db.docs.filter(d=>d.status!=='ignored');
const chosen=(k,v)=>k===v?'active':'';

function renderNav(){
  const badge=n=>n?`<span class="badge">${n}</span>`:'';
  const node=(k,label,sym,n)=>navTo(k,icon(sym)+label+badge(n),`navitem ${chosen(k,page)}`);
  $('#nav').innerHTML=act('profile',`<span class="logo">${icon('building-2')}</span><span><b>Mehta & Co.</b><small>CA workspace</small></span>${icon('chevrons-up-down')}`,'firm')+
    `<div class="eyebrow">Workspace</div>${node('home','Overview','layout-dashboard')}${node('merchants','Merchants','users',pendingUnknown())}${node('docs','Documents','files',reviewDocs())}${node('match','Matching','git-compare',matchExceptions())}${node('vouchers','Vouchers','receipt',pendingVouchers())}${node('books','Books','book')}${node('exports','Tally export','package')}
    <div class="eyebrow">Intake</div>${node('email','Email','mail')}`;
}
function render(){
  renderNav();
  $('#title').textContent=pages[page];
  document.title=`TaxGenie · ${pages[page]}`;
  $('#period').innerHTML=icon('calendar-days')+monthLabel(month)+icon('chevron-down');
  $('#period').hidden=['email','books'].includes(page);
  $('#stats').innerHTML=page==='home'?stats():'';
  const views={home:renderHome,merchants:renderMerchants,docs:renderDocs,match:renderMatch,books:renderBooks,vouchers:renderVouchers,exports:renderExports,email:renderEmail};
  views[page]();
}
function go(k,nextTab){
  closeAll();page=k;query='';filter='';chunk=1;if(nextTab)tab=nextTab;render();window.scrollTo(0,0);
}
function stats(){
  const cards=[
    ['Unknown merchants',pendingUnknown(),'Need confirmation before processing','merchants','unknown','user-plus'],
    ['Documents in review',reviewDocs(),'Validation, duplicates or missing fields','docs','review','files'],
    ['Matching exceptions',matchExceptions(),'Partial, unpaid or unidentified bank lines','match','','git-compare'],
    ['Vouchers to approve',pendingVouchers(),'Nothing exports until an accountant approves','vouchers','pending','clipboard-check']
  ];
  return `<div class="kpis">${cards.map(([label,n,help,goTo,next,sym])=>`<button class="card kpi" data-go="${goTo}" ${next?`data-tab="${next}"`:''}><span class="row muted">${icon(sym)}${label}</span><strong>${n}</strong><small>${help}</small></button>`).join('')}</div>
  <section class="card pipeline-card"><div class="row between card-title"><h2>Phase 1 pipeline</h2><span class="muted">${monthLabel(month)}</span></div>
    <div class="pipeline">${[
      ['Collect',periodDocs().length+' documents'],
      ['Identify',db.merchants.length+' active · '+pendingUnknown()+' unknown'],
      ['Extract',db.docs.filter(d=>d.status!=='held').length+' structured'],
      ['Match',db.matches.filter(m=>m.status==='matched').length+' matched'],
      ['Approve',db.vouchers.filter(v=>v.status==='approved'||v.status==='exported').length+' approved'],
      ['Export',db.exports.length+' XML batches']
    ].map(([b,s],i)=>`<div><b>${String(i+1).padStart(2,'0')} ${b}</b>${s}</div>`).join('')}</div>
  </section>`;
}
function toolbar(title,placeholder,extra=''){
  return `<div class="row between list-toolbar"><h2 class="row">${title}<span class="count" id="count"></span></h2>
    <div class="row"><label class="row searchbox">${icon('search')}<input type="search" id="search" aria-label="${placeholder}" placeholder="${placeholder}" value="${esc(query)}"></label>${extra}</div></div>`;
}
function pager(total,label){
  const limit=8,pagesN=Math.max(1,Math.ceil(total/limit));
  chunk=Math.min(chunk,pagesN);
  const start=(chunk-1)*limit;
  const pg=(i,lab,cls='')=>act('chunk',lab,`icon ${cls} ${chosen(i,chunk)}`,`data-id="${i}" ${i<1||i>pagesN?'disabled':''} aria-label="Page ${i}"`);
  return {start,limit,html:`<div class="row between foot"><span>${total?start+1:0}–${Math.min(start+limit,total)} of ${total} ${label}</span>
    <div class="row">${pg(chunk-1,icon('chevron-left'))}${Array.from({length:pagesN},(_,i)=>i+1).filter(i=>Math.abs(i-chunk)<3||pagesN<=5).map(i=>pg(i,i,'num')).join('')}${pg(chunk+1,icon('chevron-right'))}</div></div>`};
}
function empty(text){return `<div class="empty">${icon('folder-open')}<strong>${text}</strong></div>`}
function bindSearch(){
  const s=$('#search');
  if(!s)return;
  s.oninput=e=>{
    query=e.target.value;chunk=1;
    const pos=e.target.selectionStart;
    render();
    const next=$('#search');
    if(next){next.focus();next.setSelectionRange(pos,pos)}
  };
}
function setCount(n){if($('#count'))$('#count').textContent=n}

function renderHome(){
  const q=query.trim().toLowerCase();
  const rows=db.merchants.filter(m=>!q||`${m.name} ${m.gstin}`.toLowerCase().includes(q));
  const {start,limit,html}=pager(rows.length,'merchants');
  $('#content').innerHTML=`<section class="card list">${toolbar('Merchant books','Search merchants...')}
    <div class="table-wrap"><table><thead><tr><th>Merchant</th><th>Email</th><th>Docs / 500</th><th>Unmatched</th><th>Pending vouchers</th><th>Export</th><th></th></tr></thead>
    <tbody>${rows.slice(start,start+limit).map(m=>{
      const unmatched=db.matches.filter(x=>x.mid===m.id&&x.status!=='matched').length;
      const pending=db.vouchers.filter(v=>v.mid===m.id&&v.status==='pending').length;
      const exported=db.exports.some(x=>x.mid===m.id);
      return `<tr data-act="merchant" data-id="${m.id}"><td>${act('merchant',identity(m),'row client',`data-id="${m.id}"`)}</td><td>${statusChip(m.emailStatus)}</td><td>${m.docs} / 500</td><td>${unmatched}</td><td>${pending}</td><td>${exported?statusChip('exported'):pending?statusChip('pending'):chip('Ready','received')}</td><td>${icon('chevron-right')}</td></tr>`;
    }).join('')||`<tr><td colspan="7">${empty('No matching merchants')}</td></tr>`}</tbody></table></div>${html}</section>
    <section class="card attention"><div class="list-toolbar"><h2>Needs attention</h2></div>
      ${db.unknown.map(u=>`<button class="attention-row" data-act="unknown" data-id="${u.id}">${icon('user-plus')}<span class="two"><b>${esc(u.name)}</b><small>Unknown GSTIN ${esc(u.gstin)} · ${u.docs.length} held attachments</small></span>${statusChip('unknown')}${icon('chevron-right')}</button>`).join('')}
      ${db.docs.filter(d=>d.status==='review'||d.status==='duplicate').slice(0,3).map(d=>`<button class="attention-row" data-act="doc" data-id="${d.id}">${icon(typeIcon(d.type))}<span class="two"><b>${esc(d.file)}</b><small>${esc(merchant(d.mid).name)} · ${esc(d.issues[0]||d.status)}</small></span>${statusChip(d.status)}${icon('chevron-right')}</button>`).join('')}
    </section>`;
  setCount(rows.length);
  bindSearch();
}
function renderMerchants(){
  const tabs=[['active','Active'],['unknown','Needs confirmation'],['excluded','Excluded']];
  const extra=`<div class="tabs">${tabs.map(([k,l])=>act('tab',l+(k==='unknown'&&pendingUnknown()?` ${pendingUnknown()}`:''),`tab ${chosen(k,tab)}`,`data-id="${k}"`)).join('')}</div>`;
  let body='';
  if(tab==='unknown'){
    body=db.unknown.length?db.unknown.map(u=>`<article class="unknown-card"><div class="row between"><div><b>${esc(u.name)}</b><small>${esc(u.gstin)}</small></div>${statusChip('unknown')}</div>
      <p>Detected from ${esc(u.source)} on ${esc(u.detected)}. Attachments stay in a restricted identification state until you confirm.</p>
      <ul>${u.docs.map(d=>`<li>${esc(d.file)} · ${esc(d.type)}</li>`).join('')}</ul>
      <div class="row end">${act('reject-unknown','Exclude merchant','btn',`data-id="${u.id}"`)}${act('confirm-unknown','Create merchant','btn primary',`data-id="${u.id}"`)}</div></article>`).join(''):empty('No unknown merchants waiting');
  }else if(tab==='excluded'){
    body=`<div class="table-wrap"><table><thead><tr><th>Merchant</th><th>Reason</th><th>Excluded</th><th>Ignored docs</th><th></th></tr></thead><tbody>
      ${db.excluded.map(x=>`<tr><td><b>${esc(x.name)}</b><small class="block">${esc(x.gstin)}</small></td><td>${esc(x.reason)}</td><td>${esc(x.on)}</td><td>${x.ignored}</td><td>${act('reonboard','Add and backfill','btn',`data-id="${x.id}"`)}</td></tr>`).join('')||`<tr><td colspan="5">${empty('Exclusion list is empty')}</td></tr>`}
    </tbody></table></div>`;
  }else{
    const q=query.trim().toLowerCase();
    const rows=db.merchants.filter(m=>!q||`${m.name} ${m.gstin} ${m.state}`.toLowerCase().includes(q));
    const {start,limit,html}=pager(rows.length,'merchants');
    body=`<div class="table-wrap"><table><thead><tr><th>Merchant</th><th>State</th><th>Email account</th><th>Masters</th><th>Status</th><th></th></tr></thead><tbody>
      ${rows.slice(start,start+limit).map(m=>`<tr data-act="merchant" data-id="${m.id}"><td>${act('merchant',identity(m),'row client',`data-id="${m.id}"`)}</td><td>${esc(m.state)}</td><td>${esc(m.email)}<small class="block">${m.emailStatus==='connected'?'Connected':'Needs reconnect'}</small></td><td>${m.masters?'Imported':'TaxGenie only'}</td><td>${statusChip(m.status)}</td><td>${icon('chevron-right')}</td></tr>`).join('')}
    </tbody></table></div>${html}`;
  }
  $('#content').innerHTML=`<section class="card list">${toolbar('Merchant directory','Search merchants...',extra)}${body}</section>`;
  setCount(tab==='unknown'?db.unknown.length:tab==='excluded'?db.excluded.length:db.merchants.filter(m=>!query.trim()||`${m.name} ${m.gstin} ${m.state}`.toLowerCase().includes(query.trim().toLowerCase())).length);
  bindSearch();
}
function renderDocs(){
  const q=query.trim().toLowerCase();
  const held=db.held.filter(d=>!q||`${d.file} ${d.merchant} ${d.gstin}`.toLowerCase().includes(q));
  const rows=db.docs.filter(d=>(!filter||d.status===filter)&&(!q||`${d.file} ${d.type} ${merchant(d.mid).name} ${d.party}`.toLowerCase().includes(q)));
  const extra=act('filter',icon('sliders-horizontal')+(filter?filter:'Filter'),'btn '+(filter?'filtered':''));
  const {start,limit,html}=pager(rows.length,'documents');
  $('#content').innerHTML=`${held.length?`<section class="card banner-card"><div class="banner">${icon('shield-off')}<div><b>Restricted identification state</b><p>${held.length} attachments belong to unknown merchants. They are stored for confirmation only and have not entered extraction, matching or books.</p></div></div>
    <div class="table-wrap"><table><thead><tr><th>Held document</th><th>Detected merchant</th><th>GSTIN</th><th>Status</th></tr></thead><tbody>
    ${held.map(d=>`<tr data-act="unknown" data-id="${d.unknownId}"><td>${esc(d.file)}<small class="block">${esc(d.type)}</small></td><td>${esc(d.merchant)}</td><td>${esc(d.gstin)}</td><td>${statusChip('held')}</td></tr>`).join('')}
    </tbody></table></div></section>`:''}
    <section class="card list">${toolbar('Document repository','Search documents...',extra)}
    <div class="table-wrap"><table><thead><tr><th>Document</th><th>Merchant</th><th>Party</th><th>Amount</th><th>Source</th><th>Status</th><th></th></tr></thead><tbody>
    ${rows.slice(start,start+limit).map(d=>`<tr data-act="doc" data-id="${d.id}"><td>${act('doc',`${icon(typeIcon(d.type))}<span class="two"><b>${esc(d.type)}</b><small>${esc(d.file)}</small></span>`,'row',`data-id="${d.id}" style="text-align:left"`)}</td><td>${esc(merchant(d.mid).name)}</td><td>${esc(d.party||'—')}</td><td>${d.total?inr(d.total):'—'}</td><td>${esc(d.source)}</td><td>${statusChip(d.status)}</td><td>${icon('chevron-right')}</td></tr>`).join('')||`<tr><td colspan="7">${empty('No matching documents')}</td></tr>`}
    </tbody></table></div>${html}</section>`;
  setCount(rows.length);
  bindSearch();
}
function renderMatch(){
  const q=query.trim().toLowerCase();
  const rows=db.matches.filter(m=>(!filter||m.status===filter)&&(!q||`${m.invoice} ${m.party} ${merchant(m.mid).name}`.toLowerCase().includes(q)));
  const extra=act('filter',icon('sliders-horizontal')+(filter?filter:'Filter'),'btn '+(filter?'filtered':''));
  const outstanding=db.matches.filter(m=>m.status!=='matched').reduce((s,m)=>s+Math.max(0,m.amount-m.paid),0);
  $('#content').innerHTML=`<div class="kpis slim"><div class="card kpi"><span class="muted">Open exceptions</span><strong>${matchExceptions()}</strong></div><div class="card kpi"><span class="muted">Outstanding</span><strong>${inr(outstanding)}</strong></div><div class="card kpi"><span class="muted">Partial payments</span><strong>${db.matches.filter(m=>m.status==='partial').length}</strong></div></div>
    <section class="card list">${toolbar('Invoice and bank matching','Search invoices or parties...',extra)}
    <div class="table-wrap"><table><thead><tr><th>Merchant</th><th>Invoice</th><th>Party</th><th>Invoice amount</th><th>Bank / receipt</th><th>Status</th><th></th></tr></thead><tbody>
    ${rows.map(m=>`<tr data-act="match" data-id="${m.id}"><td>${esc(merchant(m.mid).name)}</td><td>${esc(m.invoice)}</td><td>${esc(m.party)}</td><td>${inr(m.amount)}</td><td>${esc(m.bank)}<small class="block">${m.paid?inr(m.paid)+' received':'No receipt'}</small></td><td>${statusChip(m.status)}</td><td>${icon('chevron-right')}</td></tr>`).join('')||`<tr><td colspan="7">${empty('No matching records')}</td></tr>`}
    </tbody></table></div></section>`;
  setCount(rows.length);
  bindSearch();
}
function renderBooks(){
  const m=merchant(bookMid)||db.merchants[0];
  const rows=db.ledgers[m.id]||[
    {name:m.name+' Sales',group:'Sales Accounts',open:0,close:0},
    {name:'Primary bank',group:'Bank Accounts',open:0,close:0}
  ];
  $('#content').innerHTML=`<section class="card list">${toolbar('Accounting masters', 'Search ledgers...', act('pick-merchant',esc(m.name)+icon('chevron-down'),'btn'))}
    <div class="book-meta">${detail('GSTIN',m.gstin)}${detail('Opening balances',m.opening?'Maintained':'Not imported')}${detail('Tally masters',m.masters?'Imported':'Create in TaxGenie')}${detail('Independent books','TaxGenie database')}</div>
    <div class="row pad">${act('import-masters',icon('download')+'Import Tally masters','btn',`data-id="${m.id}"`)}${act('openings',icon('calculator')+'Opening balances','btn',`data-id="${m.id}"`)}</div>
    <div class="table-wrap"><table><thead><tr><th>Ledger</th><th>Group</th><th>Opening</th><th>Closing</th></tr></thead><tbody>
    ${rows.filter(r=>!query||`${r.name} ${r.group}`.toLowerCase().includes(query.toLowerCase())).map(r=>`<tr><td>${esc(r.name)}</td><td>${esc(r.group)}</td><td>${inr(r.open)}</td><td>${inr(r.close)}</td></tr>`).join('')}
    </tbody></table></div></section>`;
  setCount(rows.filter(r=>!query||`${r.name} ${r.group}`.toLowerCase().includes(query.toLowerCase())).length);
  bindSearch();
}
function renderVouchers(){
  const q=query.trim().toLowerCase();
  const rows=db.vouchers.filter(v=>(voucherFilter==='all'||v.status===voucherFilter)&&(!q||`${v.no} ${v.party} ${merchant(v.mid).name}`.toLowerCase().includes(q)));
  const extra=`<div class="tabs">${[['pending','Pending'],['approved','Approved'],['exported','Exported'],['all','All']].map(([k,l])=>act('vfilter',l,`tab ${chosen(k,voucherFilter)}`,`data-id="${k}"`)).join('')}</div>
    ${voucherFilter==='pending'?act('batch-approve','Approve selected','btn primary'):''}`;
  $('#content').innerHTML=`<section class="card list">${toolbar('Accountant review','Search vouchers...',extra)}
    <p class="note pad">Every voucher needs accountant approval before it can enter a Tally XML bundle.</p>
    <div class="table-wrap"><table><thead><tr>${voucherFilter==='pending'?'<th></th>':''}<th>Voucher</th><th>Merchant</th><th>Party</th><th>Amount</th><th>Bank</th><th>Status</th><th></th></tr></thead><tbody>
    ${rows.map(v=>`<tr data-act="voucher" data-id="${v.id}">${voucherFilter==='pending'?`<td><input type="checkbox" class="pick" data-id="${v.id}" ${v.status==='pending'?'':'disabled'}></td>`:''}<td><b>${esc(v.no)}</b><small class="block">${esc(v.type)} · ${esc(v.date)}</small></td><td>${esc(merchant(v.mid).name)}</td><td>${esc(v.party)}</td><td>${inr(v.amount)}</td><td>${esc(v.bank)}</td><td>${statusChip(v.status)}</td><td>${icon('chevron-right')}</td></tr>`).join('')||`<tr><td colspan="8">${empty('No vouchers in this view')}</td></tr>`}
    </tbody></table></div></section>`;
  setCount(rows.length);
  bindSearch();
}
function renderExports(){
  const ready=db.merchants.filter(m=>db.vouchers.some(v=>v.mid===m.id&&v.status==='approved')&&!db.vouchers.some(v=>v.mid===m.id&&v.status==='pending'));
  const blocked=db.merchants.filter(m=>db.vouchers.some(v=>v.mid===m.id&&v.status==='pending'));
  $('#content').innerHTML=`<section class="card list"><div class="list-toolbar"><h2>Generate Tally XML</h2></div>
    <p class="note pad">Bundles are merchant-wise and period-wise. Only approved vouchers and required masters are included. Duplicate batches are blocked unless you explicitly re-export.</p>
    <div class="export-grid">${db.merchants.map(m=>{
      const pending=db.vouchers.filter(v=>v.mid===m.id&&v.status==='pending').length;
      const approved=db.vouchers.filter(v=>v.mid===m.id&&v.status==='approved').length;
      const prior=db.exports.find(x=>x.mid===m.id&&x.period===monthLabel(month));
      return `<article class="export-card"><div class="row">${identity(m)}</div>${detail('Approved vouchers',approved)}${detail('Pending approval',pending)}${detail('Last batch',prior?prior.on:'None')}
        ${pending?`<p class="warn">Approve remaining vouchers before export.</p>`:approved?act('export',prior?'Re-export XML':'Generate XML','btn primary',`data-id="${m.id}"`):`<p class="muted">No approved vouchers for this period.</p>`}</article>`;
    }).join('')}</div></section>
    <section class="card list"><div class="list-toolbar"><h2>Export history</h2></div>
    <div class="table-wrap"><table><thead><tr><th>Merchant</th><th>Period</th><th>Vouchers</th><th>Masters</th><th>File</th><th>Status</th></tr></thead><tbody>
    ${db.exports.map(x=>`<tr><td>${esc(merchant(x.mid).name)}</td><td>${esc(x.period)}</td><td>${x.vouchers}</td><td>${x.masters}</td><td>${esc(x.file)}</td><td>${statusChip('exported')}</td></tr>`).join('')}
    </tbody></table></div></section>
    <p class="note">${ready.length} merchants are ready to export. ${blocked.length} are blocked by pending approval.</p>`;
}
function renderEmail(){
  $('#content').innerHTML=`<section class="card sync-panel"><h2 class="row">${icon('mail-check')} Merchant email accounts</h2>
    <p class="muted">Phase 1 collects documents from connected merchant mailboxes and manual uploads. WhatsApp is out of scope.</p>
    <div class="table-wrap"><table><thead><tr><th>Merchant</th><th>Mailbox</th><th>Status</th><th>Lookback</th><th></th></tr></thead><tbody>
    ${db.merchants.map(m=>`<tr><td>${esc(m.name)}</td><td>${esc(m.email)}</td><td>${statusChip(m.emailStatus)}</td><td>${db.lookback} days</td><td>${m.emailStatus==='connected'?act('sync','Sync','btn',`data-id="${m.id}"`):act('reconnect','Reconnect','btn primary',`data-id="${m.id}"`)}</td></tr>`).join('')}
    </tbody></table></div>
    ${act('sync','Sync all accounts','btn primary')}
    <h3>Historical backfill</h3>
    <p class="muted">When a previously excluded merchant is added, TaxGenie searches historical mail for that GSTIN, retrieves attachments and skips duplicates.</p>
    <form id="backfill"><div class="row"><label class="form-label">Merchant<select class="input" id="bf-merchant">${db.merchants.map(m=>`<option value="${m.id}">${esc(m.name)}</option>`).join('')}</select></label>
    <label class="form-label">Lookback<select class="input" id="bf-lookback">${[30,90,180,365].map(n=>`<option ${n===db.lookback?'selected':''} value="${n}">${n} days</option>`).join('')}</select></label></div>
    <button class="btn">${icon('history')}Run backfill</button></form>
    <h3>Recent activity</h3>${db.mailLog.map(t=>detail(t.on,t.what)).join('')}</section>`;
  $('#backfill').onsubmit=e=>{
    e.preventDefault();
    const m=merchant(+$('#bf-merchant').value),days=+$('#bf-lookback').value;
    db.mailLog.unshift({on:'Just now',what:`Backfill ${m.name} · ${days} days · 0 duplicates`});
    audit(`Ran ${days}-day historical backfill for ${m.name}`);
    renderEmail();toast(`Backfill finished for ${m.name}. Duplicate attachments were skipped.`);
  };
}

const modal=$('#modal'),pop=$('#pop');
function closeAll(){modal.close();pop.hidden=true;document.body.classList.remove('open');$('#scrim').hidden=true}
function toast(text){clearTimeout(timer);$('#toast').innerHTML=icon('circle-check')+esc(text);$('#toast').hidden=false;timer=setTimeout(()=>$('#toast').hidden=true,3200)}
function show(title,body,drawer=false){
  closeAll();modal.className=drawer?'drawer':'';
  modal.innerHTML=`<div class="row between modal-head"><h2 id="modal-title">${title}</h2>${act('close',icon('x'),'icon','aria-label="Close"')}</div><div class="body">${body}</div>`;
  modal.showModal();modal.scrollTop=0;
}
function menu(btn,html){
  const rect=btn.getBoundingClientRect();
  pop.innerHTML=html;pop.hidden=false;
  pop.style.left=Math.max(10,Math.min(innerWidth-pop.offsetWidth-10,rect.right-pop.offsetWidth))+'px';
  pop.style.top=Math.max(10,Math.min(innerHeight-pop.offsetHeight-10,rect.bottom+8))+'px';
}
function audit(what){db.audit.unshift({on:'Just now',who:'Aarav Mehta',what})}
function merchantSheet(id){
  const m=merchant(id);merchantFocus=id;
  const docs=db.docs.filter(d=>d.mid===id),pending=db.vouchers.filter(v=>v.mid===id&&v.status==='pending').length;
  show(m.name,`<div class="row client">${identity(m)}</div>
    <div class="box">${detail('GSTIN',m.gstin)}${detail('Email',m.email)}${detail('Documents this month',m.docs+' / 500')}${detail('Pending vouchers',pending)}${detail('Books',m.masters?'Tally masters imported':'Independent TaxGenie masters')}</div>
    <h3>Recent documents</h3>${docs.slice(0,5).map(d=>act('doc',`${icon(typeIcon(d.type))}<span class="two"><b>${esc(d.type)}</b><small>${esc(d.file)}</small></span>${statusChip(d.status)}`,'result',`data-id="${d.id}"`)).join('')||'<p class="note">No documents yet.</p>'}
    <div class="row end">${act('exclude-merchant','Exclude','btn',`data-id="${id}"`)}${act('open-books','Open books','btn primary',`data-id="${id}"`)}</div>`,true);
}
function unknownSheet(id){
  const u=db.unknown.find(x=>x.id===id);if(!u)return;
  show('Confirm unknown merchant',`<div class="banner">${icon('shield-off')}<div><b>Restricted identification state</b><p>These attachments are not in the accounting pipeline. Confirm the merchant to process them, or exclude the GSTIN to ignore this and later mail.</p></div></div>
    <div class="box">${detail('Business / trade name',esc(u.name))}${detail('GSTIN',esc(u.gstin))}${detail('Source mailbox',esc(u.source))}${detail('Detected',esc(u.detected))}</div>
    <h3>Held attachments</h3>${u.docs.map(d=>`<div class="result">${icon('file-text')}<span class="two"><b>${esc(d.file)}</b><small>${esc(d.type)}</small></span>${statusChip('held')}</div>`).join('')}
    <div class="row end">${act('reject-unknown','No, exclude','btn',`data-id="${id}"`)}${act('confirm-unknown','Yes, create merchant','btn primary',`data-id="${id}"`)}</div>`);
}
function docSheet(id){
  const d=db.docs.find(x=>x.id===id),m=merchant(d.mid);
  show(d.type,`<div class="row between">${act('merchant',identity(m),'row client',`data-id="${m.id}"`)}${statusChip(d.status)}</div>
    <div class="preview"><div class="paper"><span class="eyebrow">Original document</span><b>${esc(d.file)}</b><p>${esc(d.source)} · ${d.day} ${shortMonth(month)} 2026 · retained in original form</p></div>
    <div class="box"><div class="eyebrow">Extracted details</div>${detail('Party',esc(d.party||'—'))}${detail('GSTIN',esc(d.gstin||'Missing'))}${detail('Taxable value',d.taxable?inr(d.taxable):'—')}${detail('Tax',d.tax?inr(d.tax):'—')}${detail('Invoice total',d.total?inr(d.total):'—')}${detail('Period',d.period)}</div></div>
    <h3>Validation</h3>${d.issues.length?d.issues.map(i=>`<div class="warn">${icon('triangle-alert')} ${esc(i)}</div>`).join(''):`<div class="ok">${icon('circle-check')} GSTIN format and invoice totals look consistent.</div>`}
    <div class="row end">${act('correct-doc','Correct details','btn',`data-id="${id}"`)}${d.status==='review'||d.status==='duplicate'?act('accept-doc','Mark validated','btn primary',`data-id="${id}"`):act('open-voucher','Open voucher','btn primary',`data-id="${id}"`)}</div>`,true);
}
function matchSheet(id){
  const m=db.matches.find(x=>x.id===id);
  show('Match invoice and bank',`<div class="box">${detail('Merchant',merchant(m.mid).name)}${detail('Invoice',m.invoice)}${detail('Party',m.party)}${detail('Invoice amount',inr(m.amount))}${detail('Received',inr(m.paid))}${detail('Outstanding',inr(Math.max(0,m.amount-m.paid)))}${detail('Bank line',m.bank)}</div>
    <p class="note">${m.status==='partial'?'Partial payment is supported. The remaining balance stays outstanding.':m.status==='unmatched'?'This exception is routed for accountant review.':'Invoice and bank transaction are matched.'}</p>
    ${m.status!=='matched'?act('resolve-match','Mark matched','btn primary full',`data-id="${id}"`):''}`,true);
}
function voucherSheet(id){
  const v=db.vouchers.find(x=>x.id===id),d=db.docs.find(x=>x.id===v.docId),m=merchant(v.mid);
  const debit=v.lines.filter(l=>l[1]==='Dr').reduce((s,l)=>s+l[2],0),credit=v.lines.filter(l=>l[1]==='Cr').reduce((s,l)=>s+l[2],0);
  show(v.no,`<div class="row between"><div class="row client">${identity(m)}</div>${statusChip(v.status)}</div>
    <div class="preview"><div class="paper"><span class="eyebrow">Original document</span><b>${esc(d?.file||'Manual voucher')}</b><p>${esc(d?.type||v.type)} · ${esc(v.date)}</p></div>
    <div class="box"><div class="eyebrow">Extracted details</div>${detail('Party',esc(v.party))}${detail('Amount',inr(v.amount))}${detail('Bank',esc(v.bank))}</div></div>
    <h3>Proposed ledger mapping</h3>
    <table class="lines"><thead><tr><th>Ledger</th><th>Dr / Cr</th><th>Amount</th></tr></thead><tbody>${v.lines.map(l=>`<tr><td>${esc(l[0])}</td><td>${l[1]}</td><td>${inr(l[2])}</td></tr>`).join('')}</tbody></table>
    <p class="${debit===credit?'ok':'warn'}">${debit===credit?'Voucher is balanced.':'Voucher is out of balance and cannot be approved.'}</p>
    <h3>Audit history</h3>${db.audit.filter(a=>a.what.includes(v.no)||a.what.includes(m.name)).slice(0,4).map(a=>detail(a.on,a.what)).join('')||'<p class="note">No earlier decisions.</p>'}
    <div class="row end">${v.status==='pending'?`${act('reject-voucher','Reject','btn',`data-id="${id}"`)}${act('edit-voucher','Correct mapping','btn',`data-id="${id}"`)}${act('approve-voucher','Approve voucher','btn primary',`data-id="${id}" ${debit!==credit?'disabled':''}`)}`:act('close','Close','btn')}</div>`,true);
}
function createMerchantForm(prefill={}){
  show('Add merchant',`<p>Create a merchant with business or trade name and GSTIN. GSTIN is the primary identifier.</p>
    <label class="form-label">Business / trade name<input class="input" id="m-name" value="${esc(prefill.name||'')}" required></label>
    <label class="form-label">GSTIN<input class="input" id="m-gstin" value="${esc(prefill.gstin||'')}" maxlength="15" required></label>
    <label class="form-label">Email account<input class="input" id="m-email" value="${esc(prefill.email||'')}" placeholder="accounts@merchant.example"></label>
    <div class="note" id="m-warn"></div>
    <div class="row end">${act('close','Cancel','btn')}<button class="btn primary" id="m-save">Create merchant</button></div>`);
  $('#m-save').onclick=()=>{
    const name=$('#m-name').value.trim(),gstin=$('#m-gstin').value.trim().toUpperCase(),email=$('#m-email').value.trim();
    if(!name||!gstOk(gstin)){$('#m-warn').textContent='Enter a business name and a valid 15-character GSTIN.';return}
    if(db.merchants.some(m=>m.gstin===gstin)){$('#m-warn').textContent='This GSTIN is already an active merchant.';return}
    if(db.excluded.some(m=>m.gstin===gstin)){$('#m-warn').textContent='This GSTIN is excluded. Re-add it from the exclusion list to backfill historical mail.';return}
    const id=Math.max(0,...db.merchants.map(m=>m.id))+1;
    db.merchants.push({id,i:db.merchants.length,name,gstin,state:'—',status:'active',email:email||'Not connected',emailStatus:email?'connected':'error',docs:0,opening:false,masters:false});
    audit(`Created merchant ${name} · ${gstin}`);
    closeAll();go('merchants','active');toast(`${name} added.`);
  };
}
function uploadForm(){
  show('Upload documents',`<p>Manual and bulk upload are supported. Files stay in this prototype as names only.</p>
    <input type="file" id="file" hidden multiple><button class="upload-zone" id="pick">${icon('cloud-upload')}<b>Choose files</b><small>PDF, scanned PDF, JPG, PNG, XLSX or CSV</small></button>
    <label class="form-label">Merchant<select class="input" id="u-merchant">${db.merchants.map(m=>`<option value="${m.id}">${esc(m.name)}</option>`).join('')}</select></label>
    <label class="form-label">Document type<select class="input" id="u-type">${types.map(t=>`<option>${t}</option>`).join('')}</select></label>
    <div class="row end">${act('close','Cancel','btn')}<button class="btn primary" id="u-save">Add to repository</button></div>`);
  $('#pick').onclick=()=>$('#file').click();
  $('#file').onchange=()=>{$('#pick b').textContent=[...$('#file').files].map(f=>f.name).join(', ')||'Choose files'};
  $('#u-save').onclick=()=>{
    const mid=+$('#u-merchant').value,type=$('#u-type').value,files=[...($('#file').files||[])];
    const names=files.length?files.map(f=>f.name):[`Sample_${type.replaceAll(' ','_')}.pdf`];
    names.forEach(file=>{
      const id=Math.max(0,...db.docs.map(d=>d.id))+1;
      db.docs.unshift({id,mid,type,file,source:'Upload',day:24,status:'review',party:'Pending extraction',gstin:merchant(mid).gstin,taxable:0,tax:0,total:0,period:monthLabel(month),issues:['Awaiting accountant confirmation of extracted fields']});
      merchant(mid).docs+=1;
    });
    audit(`Uploaded ${names.length} document(s) for ${merchant(mid).name}`);
    closeAll();go('docs');toast(`${names.length} document(s) added for review.`);
  };
}
function globalSearch(){
  show('Search workspace',`<label class="row searchbox">${icon('search')}<input id="lookup" type="search" placeholder="Merchant, GSTIN, document or voucher" aria-label="Search workspace"></label><div id="matches"></div>`);
  const input=$('#lookup');
  input.oninput=()=>{
    const q=input.value.trim().toLowerCase();
    const ms=db.merchants.filter(m=>`${m.name} ${m.gstin}`.toLowerCase().includes(q)).slice(0,4);
    const ds=db.docs.filter(d=>`${d.file} ${d.type}`.toLowerCase().includes(q)).slice(0,4);
    const vs=db.vouchers.filter(v=>`${v.no} ${v.party}`.toLowerCase().includes(q)).slice(0,4);
    $('#matches').innerHTML=(ms.length?`<h3>Merchants</h3>${ms.map(m=>act('merchant',identity(m),'result client',`data-id="${m.id}"`)).join('')}`:'')+
      (ds.length?`<h3>Documents</h3>${ds.map(d=>act('doc',`<span class="two"><b>${esc(d.file)}</b><small>${esc(d.type)}</small></span>`,'result',`data-id="${d.id}"`)).join('')}`:'')+
      (vs.length?`<h3>Vouchers</h3>${vs.map(v=>act('voucher',`<span class="two"><b>${esc(v.no)}</b><small>${esc(v.party)}</small></span>`,'result',`data-id="${v.id}"`)).join('')}`:'')||'<div class="empty">No matching records.</div>';
  };
  input.oninput();input.focus();
}
function toggleSide(){
  if(innerWidth>1100)document.body.classList.toggle('compact');
  else $('#scrim').hidden=!document.body.classList.toggle('open');
}
function confirmUnknown(id){
  const u=db.unknown.find(x=>x.id===id);if(!u)return;
  const nid=Math.max(0,...db.merchants.map(m=>m.id))+1;
  db.merchants.push({id:nid,i:db.merchants.length,name:u.name,gstin:u.gstin,state:'—',status:'active',email:u.source,emailStatus:'connected',docs:u.docs.length,opening:false,masters:false});
  u.docs.forEach(doc=>{
    const did=Math.max(0,...db.docs.map(d=>d.id))+1;
    db.docs.unshift({id:did,mid:nid,type:doc.type,file:doc.file,source:'Email',day:24,status:'review',party:u.name,gstin:u.gstin,taxable:0,tax:0,total:0,period:monthLabel(month),issues:['Released from identification hold']});
  });
  db.held=db.held.filter(h=>h.unknownId!==id);
  db.unknown=db.unknown.filter(x=>x.id!==id);
  db.mailLog.unshift({on:'Just now',what:`Backfill started for newly confirmed ${u.name}`});
  audit(`Confirmed unknown merchant ${u.name} · ${u.gstin}`);
  closeAll();go('merchants','active');toast(`${u.name} created. Held documents entered processing.`);
}
function rejectUnknown(id){
  const u=db.unknown.find(x=>x.id===id);if(!u)return;
  db.excluded.unshift({id:'x'+Date.now(),name:u.name,gstin:u.gstin,reason:'Rejected during confirmation',on:'24 Nov 2026',ignored:u.docs.length});
  db.held=db.held.filter(h=>h.unknownId!==id);
  db.unknown=db.unknown.filter(x=>x.id!==id);
  audit(`Excluded merchant ${u.name} · ${u.gstin}`);
  closeAll();go('merchants','excluded');toast(`${u.name} excluded. Later documents with this GSTIN will be ignored.`);
}

const actions={
  close:closeAll,menu:toggleSide,global:globalSearch,merchant:merchantSheet,unknown:unknownSheet,doc:docSheet,match:matchSheet,voucher:voucherSheet,
  tab(id){tab=id;chunk=1;render()},
  vfilter(id){voucherFilter=id;render()},
  chunk(id){chunk=id;render();$('.list')?.scrollIntoView({block:'nearest'})},
  filter(_,btn){
    const opts=page==='match'?['','matched','partial','unmatched']:['','validated','review','duplicate','extracted'];
    menu(btn,'<div class="eyebrow">Status</div>'+opts.map(s=>act('choose',`${s||'All statuses'}${filter===s?icon('check'):''}`,`option ${filter===s?'selected':''}`,`data-id="${s}"`)).join(''));
  },
  choose(s){filter=s;chunk=1;render()},
  period(_,btn){
    menu(btn,'<div class="eyebrow">Accounting period</div>'+Array.from({length:12},(_,i)=>act('month',`${monthLabel(i)}${month===i?icon('check'):''}`,`option ${month===i?'selected':''}`,`data-id="${i}"`)).join(''));
  },
  month(id){month=id;chunk=1;render()},
  upload:uploadForm,
  'create-merchant':()=>createMerchantForm(),
  'confirm-unknown':confirmUnknown,
  'reject-unknown':rejectUnknown,
  reonboard(id){
    const x=db.excluded.find(e=>e.id===id);if(!x)return;
    show('Add excluded merchant',`<p>${esc(x.name)} (${esc(x.gstin)}) was excluded on ${esc(x.on)}. Adding the merchant will search historical email for this GSTIN and retrieve matching attachments.</p>
      <label class="form-label">Lookback<select class="input" id="re-lookback">${[30,90,180,365].map(n=>`<option ${n===db.lookback?'selected':''}>${n} days</option>`).join('')}</select></label>
      <div class="row end">${act('close','Cancel','btn')}${act('confirm-reonboard','Add and backfill','btn primary',`data-id="${id}"`)}</div>`);
  },
  'confirm-reonboard'(id){
    const x=db.excluded.find(e=>e.id===id);if(!x)return;
    const days=$('#re-lookback')?.value||db.lookback;
    const nid=Math.max(0,...db.merchants.map(m=>m.id))+1;
    db.merchants.push({id:nid,i:db.merchants.length,name:x.name,gstin:x.gstin,state:'—',status:'active',email:'Backfill pending',emailStatus:'connected',docs:0,opening:false,masters:false});
    db.excluded=db.excluded.filter(e=>e.id!==id);
    db.mailLog.unshift({on:'Just now',what:`Historical backfill for ${x.name} · ${days} days`});
    audit(`Re-onboarded ${x.name} and started ${days}-day backfill`);
    closeAll();go('email');toast(`${x.name} added. Historical emails are being searched.`);
  },
  'exclude-merchant'(id){
    const m=merchant(id);
    db.excluded.unshift({id:'x'+Date.now(),name:m.name,gstin:m.gstin,reason:'Excluded by accountant',on:'24 Nov 2026',ignored:0});
    db.merchants=db.merchants.filter(x=>x.id!==id);
    audit(`Excluded merchant ${m.name} · ${m.gstin}`);
    closeAll();go('merchants','excluded');toast(`${m.name} moved to the exclusion list.`);
  },
  'open-books'(id){bookMid=id;closeAll();go('books')},
  'pick-merchant'(_,btn){menu(btn,db.merchants.map(m=>act('book-mid',`${esc(m.name)}${bookMid===m.id?icon('check'):''}`,`option ${bookMid===m.id?'selected':''}`,`data-id="${m.id}"`)).join(''))},
  'book-mid'(id){bookMid=id;render()},
  'import-masters'(id){merchant(id).masters=true;audit(`Imported Tally masters for ${merchant(id).name}`);render();toast('Tally masters imported into TaxGenie books.')},
  openings(id){merchant(id).opening=true;audit(`Updated opening balances for ${merchant(id).name}`);render();toast('Opening balances saved.')},
  'accept-doc'(id){const d=db.docs.find(x=>x.id===id);d.status='validated';d.issues=[];audit(`Validated ${d.file}`);closeAll();render();toast('Document marked validated.')},
  'correct-doc'(id){const d=db.docs.find(x=>x.id===id);d.issues=['Corrected by accountant'];d.status='validated';audit(`Corrected extracted fields on ${d.file}`);closeAll();render();toast('Corrections saved.')},
  'open-voucher'(id){const v=db.vouchers.find(x=>x.docId===id);if(v)voucherSheet(v.id);else toast('No voucher generated yet.')},
  'resolve-match'(id){const m=db.matches.find(x=>x.id===id);m.status='matched';m.paid=m.amount;audit(`Matched ${m.invoice} for ${merchant(m.mid).name}`);closeAll();render();toast('Invoice and bank transaction matched.')},
  'approve-voucher'(id){const v=db.vouchers.find(x=>x.id===id);v.status='approved';audit(`Approved voucher ${v.no}`);closeAll();render();toast(`${v.no} approved.`)},
  'reject-voucher'(id){const v=db.vouchers.find(x=>x.id===id);v.status='rejected';audit(`Rejected voucher ${v.no}`);closeAll();render();toast(`${v.no} rejected.`)},
  'edit-voucher'(id){toast('Mapping correction is available in this prototype as a review note.');const v=db.vouchers.find(x=>x.id===id);audit(`Opened mapping correction for ${v.no}`)},
  'batch-approve'(){
    const ids=$$('.pick:checked').map(n=>+n.dataset.id);
    if(!ids.length)return toast('Select at least one pending voucher.');
    ids.forEach(id=>{const v=db.vouchers.find(x=>x.id===id);if(v?.status==='pending'){v.status='approved';audit(`Approved voucher ${v.no}`)}});
    render();toast(`${ids.length} voucher(s) approved.`);
  },
  export(id){
    const m=merchant(id),pending=db.vouchers.filter(v=>v.mid===id&&v.status==='pending').length;
    if(pending)return toast('Approve all vouchers before export.');
    const approved=db.vouchers.filter(v=>v.mid===id&&v.status==='approved');
    if(!approved.length)return toast('No approved vouchers to export.');
    const prior=db.exports.find(x=>x.mid===id&&x.period===monthLabel(month));
    if(prior&&!confirm(`A bundle for ${m.name} ${monthLabel(month)} already exists. Re-export?`))return;
    approved.forEach(v=>v.status='exported');
    const file=`${m.name.replaceAll(' ','_')}_${shortMonth(month)}2026_Tally.xml`;
    db.exports.unshift({id:Date.now(),mid:id,period:monthLabel(month),vouchers:approved.length,masters:(db.ledgers[id]||[]).length||6,status:'Downloaded',on:'24 Nov 2026',file});
    audit(`Exported ${m.name} ${monthLabel(month)} XML bundle`);
    show('Tally XML bundle',`<p>Validated structure and voucher balancing. Download is simulated in this prototype.</p>
      <pre class="xml">&lt;ENVELOPE&gt;
  &lt;HEADER&gt;TaxGenie ${esc(m.name)} ${esc(monthLabel(month))}&lt;/HEADER&gt;
  &lt;BODY&gt;${approved.length} approved vouchers · masters included&lt;/BODY&gt;
&lt;/ENVELOPE&gt;</pre>
      <div class="row end">${act('close','Close','btn')}${act('download-xml','Download XML','btn primary',`data-id="${id}"`)}</div>`);
  },
  'download-xml'(){closeAll();render();toast('XML bundle downloaded.')},
  sync(){$('#sync-label').textContent='Synced just now';db.mailLog.unshift({on:'Just now',what:'Manual sync · no new files'});if(page==='email')renderEmail();toast('Demo sync completed.')},
  reconnect(id){merchant(id).emailStatus='connected';audit(`Reconnected mailbox for ${merchant(id).name}`);render();toast('Mailbox reconnected.')},
  profile(_,btn){
    menu(btn,`<div class="row client" style="padding:10px"><span class="two"><b>Aarav Mehta</b><small>Mehta & Co. · Local demo</small></span></div>${act('settings',icon('settings')+'Workspace settings','option')}<a class="option" href="../docs/plan.html">${icon('book-open')}Project plan</a>${act('reset',icon('rotate-ccw')+'Reset demo','option')}`);
  },
  alerts(_,btn){
    $('.bell').classList.add('read');
    menu(btn,`<div class="eyebrow">Notifications · ${monthLabel(month)}</div>${navTo('merchants',icon('user-plus')+`${pendingUnknown()} unknown merchants`,'option')}${navTo('vouchers',icon('receipt')+`${pendingVouchers()} vouchers to approve`,'option')}${navTo('match',icon('git-compare')+`${matchExceptions()} matching exceptions`,'option')}${navTo('email',icon('mail-check')+'Email sync status','option')}`);
  },
  settings(){
    show('Workspace settings',`<h3>Mehta & Co.</h3><p>This clickable prototype uses fictional data. Changes last until the page is refreshed.</p>
      <div class="box">${detail('Operator','Aarav Mehta')}${detail('Time zone','Asia/Kolkata')}${detail('Collection','Merchant email + upload')}${detail('Accounting','Independent TaxGenie books')}${detail('Export','Tally-compatible XML')}${detail('Volume cap','500 documents / merchant / month')}</div>
      <label class="form-label">Default historical lookback<select class="input" id="lookback">${[30,90,180,365].map(n=>`<option value="${n}" ${n===db.lookback?'selected':''}>${n} days</option>`).join('')}</select></label>
      <h3>Audit history</h3>${db.audit.slice(0,6).map(a=>detail(a.on,a.what)).join('')}
      <div class="row end">${act('reset',icon('rotate-ccw')+'Reset demo','btn')}${act('save-settings','Save','btn primary')}</div>`);
  },
  'save-settings'(){db.lookback=+$('#lookback').value;closeAll();toast('Lookback period saved.')},
  reset(){location.reload()}
};
document.addEventListener('click',e=>{
  const tabBtn=e.target.closest('[data-go][data-tab]');
  if(tabBtn){tab=tabBtn.dataset.tab}
  const target=e.target.closest('[data-act],[data-go]');
  if(e.target===$('#scrim'))return closeAll();
  if(e.target===modal){
    const r=modal.getBoundingClientRect();
    if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)closeAll();
  }
  if(e.target.classList?.contains('pick'))return;
  const toggling=!pop.hidden&&pop.opener===target;
  pop.hidden=true;
  if(!target||toggling)return;
  if(target.dataset.go)return go(target.dataset.go,target.dataset.tab);
  const {act:key,id}=target.dataset;
  actions[key]?.(id!=null&&/^[\w-]+$/.test(id)&&!Number.isNaN(Number(id))?Number(id):id,target);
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
render();
