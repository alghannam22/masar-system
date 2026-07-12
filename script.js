/* ---------------- Icons ---------------- */
const ic = {
  dashboard:'<svg class="ic" viewBox="0 0 24 24" fill="none"><path d="M3 12h6V3H3v9zm0 9h6v-6H3v6zm12 0h6V10h-6v11zm0-18v6h6V3h-6z" fill="currentColor"/></svg>',
  list:'<svg class="ic" viewBox="0 0 24 24" fill="none"><path d="M4 6h16M4 12h16M4 18h10" stroke="currentColor" stroke-width="2" stroke-linecap="round"/></svg>',
  plus:'<svg class="ic" viewBox="0 0 24 24" fill="none"><path d="M12 5v14M5 12h14" stroke="currentColor" stroke-width="2" stroke-linecap="round"/></svg>',
  detail:'<svg class="ic" viewBox="0 0 24 24" fill="none"><path d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2M9 12h6M9 16h6" stroke="currentColor" stroke-width="1.7" stroke-linecap="round"/></svg>',
  finance:'<svg class="ic" viewBox="0 0 24 24" fill="none"><path d="M12 2v20M17 5H9.5a3.5 3.5 0 000 7h5a3.5 3.5 0 010 7H6" stroke="currentColor" stroke-width="1.7" stroke-linecap="round"/></svg>',
  gavel:'<svg class="ic" viewBox="0 0 24 24" fill="none"><path d="M14 4l6 6M4 20l7-7M8.5 10.5l5-5 4 4-5 5-4-4z" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"/></svg>',
  pay:'<svg class="ic" viewBox="0 0 24 24" fill="none"><rect x="3" y="6" width="18" height="12" rx="2" stroke="currentColor" stroke-width="1.7"/><path d="M3 10h18" stroke="currentColor" stroke-width="1.7"/></svg>',
  chart:'<svg class="ic" viewBox="0 0 24 24" fill="none"><path d="M4 20V10M12 20V4M20 20v-7" stroke="currentColor" stroke-width="2" stroke-linecap="round"/></svg>',
  admin:'<svg class="ic" viewBox="0 0 24 24" fill="none"><circle cx="12" cy="8" r="3.2" stroke="currentColor" stroke-width="1.7"/><path d="M5 20c1-3.5 4-5 7-5s6 1.5 7 5" stroke="currentColor" stroke-width="1.7" stroke-linecap="round"/></svg>',
  search:'<svg viewBox="0 0 24 24" fill="none"><circle cx="11" cy="11" r="7" stroke="currentColor" stroke-width="2"/><path d="M21 21l-4.3-4.3" stroke="currentColor" stroke-width="2" stroke-linecap="round"/></svg>'
};

/* ---------------- Data ---------------- */
const committees = ['اللجنة العلمية','الإعلام والعلاقات العامة','الفنية والتشغيلية','الرعاة','لجنة التنسيق والمتابعة'];
const statusMeta = {
  'مسودة':{c:'b-gray'}, 'جديد':{c:'b-info'}, 'قيد المراجعة المالية':{c:'b-warning'},
  'بانتظار اعتماد اللجنة العليا':{c:'b-accent'}, 'طلب استكمال':{c:'b-warning'},
  'معتمد نهائياً':{c:'b-success'}, 'مرفوض':{c:'b-danger'}, 'قيد التنفيذ المالي':{c:'b-primary'}, 'مغلق':{c:'b-dark'}
};
const stages = ['إنشاء الطلب','مراجعة اللجنة المالية','اعتماد اللجنة العليا','التنفيذ المالي','إغلاق الطلب'];
function stageIndex(status){
  return {'مسودة':0,'جديد':0,'قيد المراجعة المالية':1,'طلب استكمال':1,'بانتظار اعتماد اللجنة العليا':2,
    'مرفوض':2,'معتمد نهائياً':3,'قيد التنفيذ المالي':3,'مغلق':4}[status] ?? 0;
}

let requests = [];
let reqCounter = 1;

const actionLog = {};

const users = [
  {name:'مسؤول النظام', username:'admin', password:'Admin@2026', role:'مسؤول نظام', committee:'—', active:true},
];
const budgetItems = [
  {name:'المطبوعات والهوية البصرية',cost:'CC-101',budget:180000},
  {name:'التعاقدات الإعلامية',cost:'CC-102',budget:260000},
  {name:'الأنظمة الفنية والتقنية',cost:'CC-201',budget:420000},
  {name:'ضيافة وخدمات الرعاة',cost:'CC-301',budget:350000},
];

/* مسار الاعتماد الداخلي لكل لجنة — يرتّبه مسؤول النظام (فارغ حتى يضيف مسؤول النظام أعضاء اللجان ويرتّب المسار) */
let sequences = {
  'اللجنة المالية': [],
  'اللجنة العليا': [],
};

/* سجل الحركات — كل حركة تتم في النظام */
let systemLog = [];
function logAction(actor, type, details, reqId){
  systemLog.unshift({t:new Date().toLocaleString('ar-SA'), actor, type, details, reqId:reqId||null});
}

/* ---------------- State ---------------- */
const roleNames = {requester:'جهة طالبة',finance:'اللجنة المالية',high:'اللجنة العليا',admin:'مسؤول النظام'};
const roleUserNames = {requester:'أحمد الزهراني',finance:'نورة القحطاني',high:'د. خالد العمري',admin:'بندر الحربي'};
const roleMap = {'طالب':'requester','مالية':'finance','لجنة عليا':'high','مسؤول نظام':'admin'};
let currentUser = null;
let state = {screen:'dashboard', role:'finance', detailId:null, myFilter:'الكل', reviewSel:{}, adminTab:'users', showAddUser:false, pwVisible:{}, offerRows:1, loginError:null, nuRole:'طالب', nuName:'', nuUsername:'', nuPassword:'', nuCommittee:null};

const nav = [
  {group:'عام',items:[
    {id:'dashboard',label:'لوحة التحكم',icon:'dashboard',roles:['requester','finance','high','admin']},
    {id:'my-requests',label:'طلبات لجنتي',icon:'list',roles:['requester']},
    {id:'create-request',label:'إنشاء طلب',icon:'plus',roles:['requester']},
  ]},
  {group:'الاعتمادات',items:[
    {id:'finance-review',label:'المراجعة المالية',icon:'finance',roles:['finance','admin']},
    {id:'high-approval',label:'اعتماد اللجنة العليا',icon:'gavel',roles:['high','admin']},
    {id:'financial-execution',label:'التنفيذ المالي',icon:'pay',roles:['finance','admin']},
  ]},
  {group:'النظام',items:[
    {id:'reports',label:'التقارير',icon:'chart',roles:['finance','high','admin']},
    {id:'final-report',label:'التقرير النهائي للمؤتمر',icon:'chart',roles:['admin']},
    {id:'activity-log',label:'سجل الحركات',icon:'list',roles:['admin']},
    {id:'requests-admin',label:'إدارة الطلبات',icon:'detail',roles:['admin']},
    {id:'sequence-builder',label:'تسلسل الاعتماد',icon:'gavel',roles:['admin']},
    {id:'admin',label:'المستخدمون والصلاحيات',icon:'admin',roles:['admin']},
  ]}
];

function fmt(n){return n.toLocaleString('ar-SA');}

/* ---------------- Nav render ---------------- */
function renderNav(){
  const el = document.getElementById('navGroup');
  el.innerHTML = nav.map(g=>{
    const items = g.items.filter(i=>i.roles.includes(state.role));
    if(!items.length) return '';
    return `<div class="nav-label">${g.group}</div>` + items.map(i=>`
      <div class="nav-item ${state.screen===i.id?'active':''}" onclick="go('${i.id}')">
        ${ic[i.icon]}<span>${i.label}</span>
      </div>`).join('');
  }).join('');
  document.getElementById('userRole').textContent = (state.role==='requester' && currentUser) ? currentUser.committee : roleNames[state.role];
  document.getElementById('userName').textContent = roleUserNames[state.role];
  document.getElementById('avatarInit').textContent = roleUserNames[state.role][0];
}

function go(screen, detailId){
  const allowed = nav.flatMap(g=>g.items).find(i=>i.id===screen);
  if(allowed && !allowed.roles.includes(state.role)) return;
  state.screen = screen;
  if(detailId) state.detailId = detailId;
  render();
  document.getElementById('content').scrollIntoView({behavior:'instant'});
  window.scrollTo(0,0);
}

/* ---------------- Screens ---------------- */
const titles = {
  'dashboard':['لوحة التحكم','نظرة عامة على أداء طلبات المؤتمر'],
  'my-requests':['طلبات لجنتي','كل الطلبات المقدمة من أعضاء لجنتك'],
  'create-request':['إنشاء طلب جديد','تعبئة بيانات طلب الشراء أو التعاقد'],
  'request-details':['تفاصيل الطلب','بيانات الطلب وسير الاعتماد'],
  'finance-review':['المراجعة المالية','الطلبات بانتظار مراجعة اللجنة المالية'],
  'high-approval':['اعتماد اللجنة العليا','الطلبات المرفوعة للاعتماد النهائي'],
  'financial-execution':['التنفيذ المالي','متابعة صرف الطلبات المعتمدة'],
  'reports':['التقارير','مؤشرات الأداء الرئيسية'],
  'final-report':['التقرير النهائي للمؤتمر','تقرير تنفيذي شامل لعرضه على الإدارة العليا'],
  'activity-log':['سجل الحركات','كل حركة تمت في النظام — من الجميع'],
  'requests-admin':['إدارة الطلبات','صلاحية مطلقة: تعديل، إعادة، أو حذف أي طلب'],
  'sequence-builder':['تسلسل الاعتماد','ترتيب مسار الاعتماد الداخلي لكل لجنة'],
  'admin':['المستخدمون والصلاحيات','منح وإدارة صلاحيات الدخول لجميع اللجان'],
};

function badge(status){return `<span class="badge ${statusMeta[status].c}">${status}</span>`;}

function kpiBlock(){
  const total = requests.length;
  const value = requests.reduce((s,r)=>s+r.amount,0);
  const approved = requests.filter(r=>['معتمد نهائياً','قيد التنفيذ المالي','مغلق'].includes(r.status)).length;
  const rejected = requests.filter(r=>r.status==='مرفوض').length;
  const approvalRate = total ? Math.round(approved/total*100) : 0;
  const rejectRate = total ? Math.round(rejected/total*100) : 0;
  return `
  <div class="kpi-grid">
    <div class="kpi" style="--kpi-color:var(--primary)"><div class="lbl">عدد الطلبات</div><div class="val">${total}</div></div>
    <div class="kpi" style="--kpi-color:var(--accent)"><div class="lbl">قيمة الطلبات (ر.س)</div><div class="val">${fmt(value)}</div></div>
    <div class="kpi" style="--kpi-color:var(--success)"><div class="lbl">نسبة الاعتماد</div><div class="val">${approvalRate}<small>%</small></div></div>
    <div class="kpi" style="--kpi-color:var(--danger)"><div class="lbl">نسبة الرفض</div><div class="val">${rejectRate}<small>%</small></div></div>
    <div class="kpi" style="--kpi-color:var(--info)"><div class="lbl">متوسط مدة الإنجاز</div><div class="val">${total?'—':'0'}<small> أيام</small></div></div>
  </div>`;
}

function reqTableRows(list){
  return list.map(r=>`
    <tr class="row-link" onclick="go('request-details','${r.id}')">
      <td class="req-id">${r.id}</td>
      <td>${r.title}</td>
      <td>${r.committee}</td>
      <td class="amount">${fmt(r.amount)} ر.س</td>
      <td>${badge(r.status)}</td>
      <td class="muted">${r.date}</td>
    </tr>`).join('');
}

function screenDashboard(){
  const recent = [...requests].sort((a,b)=>b.date.localeCompare(a.date)).slice(0,6);
  const byCommittee = committees.map(c=>({c,n:requests.filter(r=>r.committee===c).length}));
  const max = Math.max(...byCommittee.map(x=>x.n),1);
  return `
    ${kpiBlock()}
    <div class="grid-2">
      <div class="card card-pad">
        <div class="section-title">أحدث الطلبات</div>
        <table><thead><tr><th>الرقم</th><th>العنوان</th><th>اللجنة</th><th>المبلغ</th><th>الحالة</th><th>التاريخ</th></tr></thead>
        <tbody>${reqTableRows(recent)}</tbody></table>
      </div>
      <div class="card card-pad">
        <div class="section-title">الطلبات حسب الجهة الطالبة</div>
        <div class="bars">
          ${byCommittee.map(x=>`
            <div class="bar-row">
              <span>${x.c}</span>
              <div class="bar-track"><div class="bar-fill" style="width:${x.n/max*100}%"></div></div>
              <span class="muted">${x.n}</span>
            </div>`).join('')}
        </div>
      </div>
    </div>`;
}

function screenMyRequests(){
  const myCommittee = currentUser ? currentUser.committee : null;
  const mine = requests.filter(r=>r.committee===myCommittee);
  const filtered = state.myFilter==='الكل' ? mine : mine.filter(r=>r.status===state.myFilter);
  const statusesPresent = ['الكل', ...new Set(mine.map(r=>r.status))];
  return `
    <div class="card card-pad">
      <div class="flex-between" style="margin-bottom:6px;">
        <span class="hint">تظهر هنا كل الطلبات المقدمة من أعضاء ${myCommittee||'لجنتك'} فقط</span>
      </div>
      <div class="toolbar">
        <div class="search-wrap">${ic.search}<input class="input" placeholder="ابحث في طلبات لجنتي..."></div>
        <div class="filter-pills">
          ${statusesPresent.map(s=>`<div class="pill ${state.myFilter===s?'active':''}" onclick="state.myFilter='${s}';render()">${s}</div>`).join('')}
        </div>
      </div>
      ${filtered.length ? `<table><thead><tr><th>الرقم</th><th>العنوان</th><th>مقدم الطلب</th><th>المبلغ</th><th>الحالة</th><th>التاريخ</th></tr></thead>
      <tbody>${filtered.map(r=>`
        <tr class="row-link" onclick="go('request-details','${r.id}')">
          <td class="req-id">${r.id}</td><td>${r.title}</td><td>${r.requester}</td>
          <td class="amount">${fmt(r.amount)} ر.س</td><td>${badge(r.status)}</td><td class="muted">${r.date}</td>
        </tr>`).join('')}</tbody></table>` : `<div class="empty">لا توجد طلبات ضمن هذا التصنيف من لجنتك بعد — أنشئ طلبًا جديدًا للبدء.</div>`}
    </div>`;
}

function screenCreateRequest(){
  return `
    <div class="card card-pad" style="max-width:820px;">
      <div class="section-title">بيانات الطلب</div>
      <div class="form-grid">
        <div class="field full"><label>عنوان الطلب</label><input class="input" id="cr-title" placeholder="مثال: تعاقد شركة تصوير احترافي"></div>
        <div class="field full"><label>وصف الطلب</label><textarea class="input" id="cr-desc" rows="3" placeholder="شرح مختصر لطبيعة الطلب والغرض منه"></textarea></div>
        <div class="field"><label>نوع الطلب</label><select class="input" id="cr-type"><option>شراء</option><option>تعاقد</option><option>خدمة</option><option>تشغيل</option><option>أخرى</option></select></div>
        <div class="field"><label>اللجنة الطالبة</label><input class="input" value="${currentUser?currentUser.committee:''}" disabled></div>
        <div class="field"><label>المبلغ التقديري (ر.س)</label><input class="input" id="cr-amount" type="number" placeholder="0.00"></div>
        <div class="field"><label>مركز التكلفة</label><select class="input" id="cr-costcenter">${budgetItems.map(b=>`<option>${b.cost} — ${b.name}</option>`).join('')}</select></div>
        <div class="field full"><label>البند المالي</label><select class="input" id="cr-budgetitem">${budgetItems.map(b=>`<option>${b.name}</option>`).join('')}</select></div>

        <div class="field full" style="border-top:1px solid var(--border);padding-top:16px;">
          <div class="flex-between">
            <label style="font-size:13px;">عروض الأسعار المقارنة</label>
            <span class="hint">عرض واحد إلزامي، ويمكن إضافة عرضين إضافيين ليصبح المجموع 3 عروض</span>
          </div>
        </div>
        ${Array.from({length:state.offerRows}).map((_,i)=>`
        <div class="field full" style="background:var(--bg);border:1px solid var(--border);border-radius:var(--radius-sm);padding:12px 14px;">
          <div class="flex-between" style="margin-bottom:8px;">
            <b style="font-size:12.5px;">العرض ${i+1} ${i===0?'(الأساسي)':''}</b>
            ${(i===state.offerRows-1 && i>0) ? `<button class="btn btn-sm btn-outline" onclick="removeOfferRow()">إزالة هذا العرض</button>` : ''}
          </div>
          <div class="form-grid">
            <div class="field"><label>اسم المورد</label><input class="input" id="cr-offer-vendor-${i}" placeholder="مثال: استوديو لنس برو"></div>
            <div class="field"><label>قيمة العرض (ر.س)</label><input class="input" id="cr-offer-amount-${i}" type="number" placeholder="0.00"></div>
            <div class="field full"><label style="font-size:11.5px;">إرفاق عرض السعر (PDF / صورة)</label><input type="file" class="input" id="cr-offer-file-${i}" accept=".pdf,image/*"></div>
          </div>
        </div>`).join('')}
        ${state.offerRows<3 ? `<div class="field full"><button class="btn btn-outline" onclick="addOfferRow()">+ إضافة عرض آخر (${state.offerRows}/3)</button></div>` : `<div class="field full"><span class="badge b-success">تم إدخال 3 عروض للمقارنة</span></div>`}

        <div class="field full">
          <label>مرفقات إضافية</label>
          <div class="dropzone">اسحب الملفات هنا أو اضغط للاختيار — خطابات، مواصفات فنية</div>
        </div>
      </div>
      <div style="display:flex;gap:10px;margin-top:22px;">
        <button class="btn btn-primary" onclick="submitCreateRequest()">إرسال للمراجعة المالية</button>
        <button class="btn btn-outline" onclick="alert('تم الحفظ كمسودة.')">حفظ كمسودة</button>
      </div>
    </div>`;
}
function addOfferRow(){ state.offerRows = Math.min(3, state.offerRows+1); render(); }
function removeOfferRow(){ state.offerRows = Math.max(1, state.offerRows-1); render(); }
function submitCreateRequest(){
  const title = document.getElementById('cr-title').value.trim();
  const amount = Number(document.getElementById('cr-amount').value);
  const type = document.getElementById('cr-type').value;
  const desc = document.getElementById('cr-desc').value.trim();
  if(!title || !amount || amount<=0){ alert('يرجى تعبئة عنوان الطلب والمبلغ التقديري على الأقل.'); return; }
  const offers = [];
  for(let i=0;i<state.offerRows;i++){
    const v = document.getElementById(`cr-offer-vendor-${i}`);
    const a = document.getElementById(`cr-offer-amount-${i}`);
    const f = document.getElementById(`cr-offer-file-${i}`);
    if(v && v.value.trim()){
      offers.push({vendor:v.value.trim(), amount:Number(a.value)||0, fileName:(f && f.files[0]) ? f.files[0].name : null});
    }
  }
  const id = 'REQ-'+String(reqCounter++).padStart(4,'0');
  const newReq = {
    id, title, description:desc, committee: currentUser.committee, type, requester: currentUser.name,
    date: new Date().toISOString().slice(0,10), amount, vendor: offers[0] ? offers[0].vendor : '', status:'جديد',
    financeNote:'', highNote:'', payment:'لم يبدأ', offers, financeStepIdx:0, highStepIdx:0
  };
  requests.push(newReq);
  logAction(currentUser.name, 'إنشاء طلب', `إنشاء الطلب ${id} — ${title}`, id);
  state.offerRows = 1;
  go('my-requests');
}

function offersTable(r){
  if(!r.offers || !r.offers.length) return '';
  const min = Math.min(...r.offers.map(o=>o.amount));
  return `
    <div class="mt"><b class="muted" style="font-size:12px;">عروض الأسعار المقارنة (${r.offers.length})</b>
      <table style="margin-top:6px;"><thead><tr><th>المورد</th><th>القيمة</th><th></th><th>المرفق</th></tr></thead>
      <tbody>${r.offers.map((o,i)=>`<tr><td>${o.vendor}</td><td class="amount">${fmt(o.amount)} ر.س</td><td>${o.amount===min?'<span class="badge b-success">الأقل سعرًا</span>':''}</td><td><button class="btn btn-sm btn-outline" onclick="previewOffer('${r.id}',${i})">📎 عرض المرفق</button></td></tr>`).join('')}</tbody></table>
    </div>`;
}
function previewOffer(reqId, idx){
  const r = requests.find(x=>x.id===reqId);
  const o = r.offers[idx];
  showModal(`
    <div style="padding:26px;">
      <div class="flex-between" style="margin-bottom:14px;">
        <b style="font-family:var(--font-display);font-size:15px;">معاينة المرفق — عرض السعر</b>
        <button class="btn btn-sm btn-outline" onclick="closeModal()">إغلاق ✕</button>
      </div>
      <div style="border:1.5px solid var(--border);border-radius:var(--radius-sm);padding:22px;background:var(--bg);">
        <div style="text-align:center;border-bottom:2px solid var(--accent);padding-bottom:12px;margin-bottom:14px;">
          <div style="font-family:var(--font-display);font-weight:900;font-size:16px;">${o.vendor}</div>
          <div class="muted" style="font-size:11.5px;">عرض سعر رسمي</div>
        </div>
        <div class="kv">
          <b>بخصوص طلب</b><span>${r.title}</span>
          <b>الجهة الطالبة</b><span>${r.committee}</span>
          <b>قيمة العرض</b><span class="amount">${fmt(o.amount)} ر.س</span>
          <b>تاريخ الإصدار</b><span>${r.date}</span>
          <b>صلاحية العرض</b><span>30 يومًا من تاريخ الإصدار</span>
          <b>اسم الملف</b><span>${o.fileName || ('عرض_سعر_'+o.vendor.replace(/\s/g,'_')+'.pdf')}</span>
        </div>
        <div class="note-box mt">هذا عرض سعر مبدئي شامل الضريبة، ويخضع لشروط وأحكام المورد المرفقة في الملف الأصلي المرسل من الجهة الطالبة.</div>
      </div>
    </div>`);
}
function showModal(html){ document.getElementById('modalBox').innerHTML = html; document.getElementById('modalRoot').style.display='flex'; }
function closeModal(){ document.getElementById('modalRoot').style.display='none'; }

/* مسار الاعتماد الداخلي لكل طلب — يبنى تلقائيًا من تسلسل مسؤول النظام */
function sequencePanel(r, committeeKey, field){
  const seq = sequences[committeeKey] || [];
  if(!seq.length) return '';
  const idx = r[field] || 0;
  const isAdmin = state.role==='admin';
  const myRole = committeeKey==='اللجنة المالية' ? 'finance' : 'high';
  const complete = idx >= seq.length;
  return `
    <div class="card card-pad" style="margin-bottom:16px;">
      <div class="flex-between">
        <div class="section-title" style="margin:0;">مسار الاعتماد الداخلي — ${committeeKey}</div>
        ${isAdmin && !complete ? `<button class="btn btn-sm btn-accent" onclick="overrideSequence('${r.id}','${field}')">تجاوز المسار بالكامل</button>` : ''}
      </div>
      <div class="timeline mt">
      ${seq.map((s,i)=>{
        const done = i<idx, current = i===idx && !complete;
        const canAct = !done && (isAdmin || (state.role===myRole && current));
        return `<div class="tl-item">
          <div class="tl-dot" style="background:${done?'var(--success)':current?'var(--primary)':'var(--gray-soft)'}"></div>
          <div style="flex:1;">
            <b>${s.title}</b> <span class="muted">— ${s.member}</span>
            <div class="meta">${done?'معتمد':current?'قيد المراجعة الآن — بانتظار اعتماده':'بانتظار الدور'}</div>
          </div>
          ${canAct ? `<button class="btn btn-sm ${isAdmin && !current?'btn-accent':'btn-primary'}" onclick="approveStep('${r.id}','${field}',${i})">${isAdmin && !current?'اعتماد نيابة عن العضو':'اعتماد الخطوة'}</button>` : ''}
        </div>`;
      }).join('')}
      </div>
      ${complete ? `<div class="mt"><span class="badge b-success">اكتمل المسار الداخلي — بانتظار القرار النهائي أدناه</span></div>` : `<div class="mt"><span class="badge b-warning">لا يمكن اتخاذ القرار النهائي إلا بعد اكتمال المسار${isAdmin?' (أو تجاوزه)':''}</span></div>`}
    </div>`;
}
function approveStep(id, field, idx){
  const r = requests.find(x=>x.id===id);
  const committeeKey = field==='financeStepIdx' ? 'اللجنة المالية' : 'اللجنة العليا';
  const step = sequences[committeeKey][idx];
  r[field] = Math.max(r[field]||0, idx+1);
  logAction(roleUserNames[state.role], state.role==='admin'?'اعتماد نيابة':'اعتماد داخلي', `اعتماد خطوة "${step.title}" (${step.member}) على الطلب ${id}`, id);
  render();
}
function overrideSequence(id, field){
  const r = requests.find(x=>x.id===id);
  const committeeKey = field==='financeStepIdx' ? 'اللجنة المالية' : 'اللجنة العليا';
  r[field] = sequences[committeeKey].length;
  logAction(roleUserNames[state.role], 'تجاوز إداري', `تجاوز مسار الاعتماد الداخلي بالكامل (${committeeKey}) للطلب ${id}`, id);
  render();
}
function stepperHtml(status){
  const idx = stageIndex(status);
  const rejected = status==='مرفوض';
  return `<div class="stepper">${stages.map((s,i)=>{
    let cls='';
    if(rejected && i===2) cls='rejected';
    else if(i<idx || (!rejected && i<=idx && status!=='جديد' && status!=='مسودة' && i<idx)) cls='done';
    else if(i===idx) cls='current';
    else if(i<idx) cls='done';
    return `<div class="step ${cls}"><div class="dot">${i+1}</div><div class="lbl">${s}</div></div>`;
  }).join('')}</div>`;
}

function screenDetails(){
  const r = requests.find(x=>x.id===state.detailId) || requests[0];
  const log = actionLog[r.id] || [{t:'إنشاء',by:r.requester,d:r.date,n:'تم إنشاء الطلب.'}];
  return `
    <div class="card card-pad" style="margin-bottom:18px;">
      <div class="flex-between" style="margin-bottom:6px;">
        <div><span class="req-id" style="font-size:16px;">${r.id}</span> &nbsp; ${badge(r.status)}</div>
        <div class="muted">تاريخ الطلب: ${r.date}</div>
      </div>
      <h3 style="font-family:var(--font-display);margin:6px 0 20px;">${r.title}</h3>
      ${stepperHtml(r.status)}
    </div>
    ${(r.status==='قيد المراجعة المالية') ? sequencePanel(r,'اللجنة المالية','financeStepIdx') : ''}
    ${(r.status==='بانتظار اعتماد اللجنة العليا') ? sequencePanel(r,'اللجنة العليا','highStepIdx') : ''}
    <div class="detail-grid">
      <div class="card card-pad">
        <div class="section-title">بيانات الطلب</div>
        <div class="kv">
          <b>اللجنة الطالبة</b><span>${r.committee}</span>
          <b>مقدم الطلب</b><span>${r.requester}</span>
          <b>نوع الطلب</b><span>${r.type}</span>
          <b>المبلغ التقديري</b><span class="amount">${fmt(r.amount)} ر.س</span>
          <b>المورد المقترح</b><span>${r.vendor}</span>
          <b>حالة التنفيذ المالي</b><span>${r.payment}</span>
        </div>
        ${offersTable(r)}
        ${r.financeNote?`<div class="mt"><b class="muted" style="font-size:12px;">ملاحظات المالية</b><div class="note-box">${r.financeNote}</div></div>`:''}
        ${r.highNote?`<div class="mt"><b class="muted" style="font-size:12px;">ملاحظات اللجنة العليا</b><div class="note-box">${r.highNote}</div></div>`:''}
      </div>
      <div class="card card-pad">
        <div class="section-title">سجل الإجراءات</div>
        <div class="timeline">
          ${log.map(l=>`<div class="tl-item"><div class="tl-dot"></div><div><b>${l.t}</b> — ${l.n}<div class="meta">${l.by} · ${l.d}</div></div></div>`).join('')}
        </div>
      </div>
    </div>
    <div style="margin-top:16px;display:flex;gap:10px;flex-wrap:wrap;">
      <button class="btn btn-outline" onclick="go('my-requests')">‹ رجوع للقائمة</button>
      ${state.role==='admin' ? `
        <button class="btn btn-outline" onclick="adminEditAmount('${r.id}')">تعديل السعر</button>
        <button class="btn btn-outline" onclick="adminReturnToCommittee('${r.id}')">إعادة إلى الجهة الطالبة</button>
        <button class="btn btn-danger-outline" onclick="adminDeleteRequest('${r.id}')">حذف الطلب نهائيًا</button>
      ` : ''}
    </div>`;
}

function screenFinanceReview(){
  const pending = requests.filter(r=>r.status==='قيد المراجعة المالية' || r.status==='جديد');
  const activeReview = state.reviewFocus || (pending[0] && pending[0].id);
  const r = requests.find(x=>x.id===activeReview);
  const seqComplete = r ? (r.financeStepIdx||0) >= sequences['اللجنة المالية'].length : false;
  const canDecide = r && (seqComplete || state.role==='admin');
  return `
    <div class="grid-2" style="align-items:start;">
      <div class="card card-pad">
        <div class="section-title">بانتظار المراجعة <span class="badge b-warning">${pending.length}</span></div>
        <table><thead><tr><th>الرقم</th><th>العنوان</th><th>اللجنة</th><th>المبلغ</th></tr></thead>
        <tbody>${pending.map(p=>`
          <tr class="row-link" onclick="state.reviewFocus='${p.id}';render()" style="${p.id===activeReview?'background:#FAFBFB':''}">
            <td class="req-id">${p.id}</td><td>${p.title}</td><td>${p.committee}</td><td class="amount">${fmt(p.amount)} ر.س</td>
          </tr>`).join('') || `<tr><td colspan="4" class="empty">لا توجد طلبات بانتظار المراجعة حالياً</td></tr>`}</tbody></table>
      </div>
      <div>
        ${r ? sequencePanel(r,'اللجنة المالية','financeStepIdx') : ''}
        <div class="card card-pad">
        ${r ? `
        <div class="section-title">القرار النهائي — ${r.id}</div>
        <p style="font-weight:800;margin:0 0 10px;">${r.title}</p>
        <div class="kv" style="margin-bottom:14px;">
          <b>اللجنة</b><span>${r.committee}</span>
          <b>المبلغ التقديري</b><span class="amount">${fmt(r.amount)} ر.س</span>
          <b>المورد</b><span>${r.vendor}</span>
        </div>
        ${offersTable(r)}
        <div class="decision-panel mt" style="${canDecide?'':'opacity:.5;pointer-events:none;'}">
          <label style="font-size:12.5px;font-weight:800;">القرار</label>
          <div class="decision-options">
            <div class="opt-btn sel-approve ${state.financeDecision==='approve'?'on':''}" onclick="state.financeDecision='approve';render()">رفع للجنة العليا</div>
            <div class="opt-btn sel-return ${state.financeDecision==='return'?'on':''}" onclick="state.financeDecision='return';render()">طلب استكمال</div>
            <div class="opt-btn sel-reject ${state.financeDecision==='reject'?'on':''}" onclick="state.financeDecision='reject';render()">رفض</div>
          </div>
          <label style="font-size:12.5px;font-weight:800;">ملاحظات المالية</label>
          <textarea class="input" id="financeNoteInput" rows="3" placeholder="أضف ملاحظاتك هنا..."></textarea>
          <button class="btn btn-primary" style="align-self:flex-start;" onclick="submitFinance('${r.id}')">اعتماد القرار</button>
        </div>
        ${!canDecide?`<div class="mt hint">القرار النهائي متاح لرئيس اللجنة بعد اكتمال المسار الداخلي أعلاه.</div>`:''}
        ` : `<div class="empty">اختر طلبًا من القائمة لمراجعته</div>`}
        </div>
      </div>
    </div>`;
}
function submitFinance(id){
  const d = state.financeDecision;
  if(!d){alert('يرجى اختيار القرار أولاً');return;}
  const r = requests.find(x=>x.id===id);
  const seqComplete = (r.financeStepIdx||0) >= sequences['اللجنة المالية'].length;
  if(!seqComplete && state.role!=='admin'){ alert('لا يمكن اتخاذ القرار قبل اكتمال المسار الداخلي.'); return; }
  const note = document.getElementById('financeNoteInput');
  if(note && note.value.trim()) r.financeNote = note.value.trim();
  r.status = d==='approve' ? 'بانتظار اعتماد اللجنة العليا' : d==='return' ? 'طلب استكمال' : 'مرفوض';
  if(d==='approve') r.highStepIdx = 0;
  logAction(roleUserNames[state.role], 'قرار مالي نهائي', `${d==='approve'?'رفع':d==='return'?'إعادة استكمال':'رفض'} الطلب ${id} من قبل اللجنة المالية`, id);
  state.financeDecision=null; state.reviewFocus=null;
  render();
}

function screenHighApproval(){
  const pending = requests.filter(r=>r.status==='بانتظار اعتماد اللجنة العليا');
  const activeReview = state.highFocus || (pending[0] && pending[0].id);
  const r = requests.find(x=>x.id===activeReview);
  const seqComplete = r ? (r.highStepIdx||0) >= sequences['اللجنة العليا'].length : false;
  const canDecide = r && (seqComplete || state.role==='admin');
  return `
    <div class="grid-2" style="align-items:start;">
      <div class="card card-pad">
        <div class="section-title">بانتظار الاعتماد النهائي <span class="badge b-accent">${pending.length}</span></div>
        <table><thead><tr><th>الرقم</th><th>العنوان</th><th>اللجنة</th><th>المبلغ</th></tr></thead>
        <tbody>${pending.map(p=>`
          <tr class="row-link" onclick="state.highFocus='${p.id}';render()" style="${p.id===activeReview?'background:#FAFBFB':''}">
            <td class="req-id">${p.id}</td><td>${p.title}</td><td>${p.committee}</td><td class="amount">${fmt(p.amount)} ر.س</td>
          </tr>`).join('') || `<tr><td colspan="4" class="empty">لا توجد طلبات بانتظار الاعتماد حالياً</td></tr>`}</tbody></table>
      </div>
      <div>
        ${r ? sequencePanel(r,'اللجنة العليا','highStepIdx') : ''}
        <div class="card card-pad">
        ${r ? `
        <div class="section-title">القرار النهائي — ${r.id}</div>
        <p style="font-weight:800;margin:0 0 10px;">${r.title}</p>
        <div class="note-box" style="margin-bottom:14px;"><b style="font-size:12px;">توصية اللجنة المالية:</b><br>${r.financeNote||'—'}</div>
        ${offersTable(r)}
        <div class="decision-panel mt" style="${canDecide?'':'opacity:.5;pointer-events:none;'}">
          <label style="font-size:12.5px;font-weight:800;">القرار النهائي</label>
          <div class="decision-options">
            <div class="opt-btn sel-approve ${state.highDecision==='approve'?'on':''}" onclick="state.highDecision='approve';render()">اعتماد نهائي</div>
            <div class="opt-btn sel-return ${state.highDecision==='return'?'on':''}" onclick="state.highDecision='return';render()">طلب استكمال</div>
            <div class="opt-btn sel-reject ${state.highDecision==='reject'?'on':''}" onclick="state.highDecision='reject';render()">رفض</div>
          </div>
          <label style="font-size:12.5px;font-weight:800;">ملاحظات اللجنة العليا</label>
          <textarea class="input" id="highNoteInput" rows="3" placeholder="أضف ملاحظاتك هنا..."></textarea>
          <button class="btn btn-primary" style="align-self:flex-start;" onclick="submitHigh('${r.id}')">اعتماد القرار</button>
        </div>
        ${!canDecide?`<div class="mt hint">القرار النهائي متاح لرئيس اللجنة العليا بعد اكتمال المسار الداخلي أعلاه.</div>`:''}
        ` : `<div class="empty">اختر طلبًا من القائمة لاتخاذ القرار</div>`}
        </div>
      </div>
    </div>`;
}
function submitHigh(id){
  const d = state.highDecision;
  if(!d){alert('يرجى اختيار القرار أولاً');return;}
  const r = requests.find(x=>x.id===id);
  const seqComplete = (r.highStepIdx||0) >= sequences['اللجنة العليا'].length;
  if(!seqComplete && state.role!=='admin'){ alert('لا يمكن اتخاذ القرار قبل اكتمال المسار الداخلي.'); return; }
  const note = document.getElementById('highNoteInput');
  if(note && note.value.trim()) r.highNote = note.value.trim();
  r.status = d==='approve' ? 'معتمد نهائياً' : d==='return' ? 'طلب استكمال' : 'مرفوض';
  logAction(roleUserNames[state.role], 'قرار نهائي', `${d==='approve'?'اعتماد':d==='return'?'إعادة استكمال':'رفض'} الطلب ${id} من قبل اللجنة العليا`, id);
  state.highDecision=null; state.highFocus=null;
  render();
}

function screenExecution(){
  const list = requests.filter(r=>['معتمد نهائياً','قيد التنفيذ المالي','مغلق'].includes(r.status));
  return `
    <div class="card card-pad">
      <div class="section-title">الطلبات المعتمدة</div>
      <table><thead><tr><th>الرقم</th><th>العنوان</th><th>المبلغ</th><th>حالة التنفيذ</th><th>إجراء</th></tr></thead>
      <tbody>${list.map(r=>`
        <tr>
          <td class="req-id">${r.id}</td><td>${r.title}</td><td class="amount">${fmt(r.amount)} ر.س</td>
          <td>${badge(r.payment==='مكتمل'?'مغلق':r.payment==='قيد التنفيذ'?'قيد التنفيذ المالي':'جديد')}${' '}<span class="muted" style="font-size:11.5px;">${r.payment}</span></td>
          <td>
            ${r.payment!=='مكتمل' ? `<button class="btn btn-sm btn-outline" onclick="advancePayment('${r.id}')">${r.payment==='لم يبدأ'?'بدء الصرف':'إتمام الصرف وإغلاق'}</button>` : `<span class="muted">—</span>`}
          </td>
        </tr>`).join('')}</tbody></table>
    </div>`;
}
function advancePayment(id){
  const r = requests.find(x=>x.id===id);
  if(r.payment==='لم يبدأ'){ r.payment='قيد التنفيذ'; logAction(roleUserNames[state.role],'بدء صرف','بدء إجراءات الصرف المالي للطلب '+id, id); }
  else if(r.payment==='قيد التنفيذ'){ r.payment='مكتمل'; r.status='مغلق'; logAction(roleUserNames[state.role],'إتمام صرف وإغلاق','إتمام الصرف وإغلاق الطلب '+id, id); }
  render();
}

function screenReports(){
  const byType = {};
  requests.forEach(r=>byType[r.type]=(byType[r.type]||0)+1);
  const total = requests.length;
  if(!total){
    return `<div class="card card-pad"><div class="empty">لا توجد بيانات كافية بعد لعرض التقارير — ستظهر المؤشرات فور تسجيل الطلبات.</div></div>`;
  }
  const approved = requests.filter(r=>['معتمد نهائياً','قيد التنفيذ المالي','مغلق'].includes(r.status)).length;
  const rejected = requests.filter(r=>r.status==='مرفوض').length;
  const pending = total-approved-rejected;
  const segs = [
    {n:'معتمدة',v:approved,color:'var(--success)'},
    {n:'قيد المعالجة',v:pending,color:'var(--warning)'},
    {n:'مرفوضة',v:rejected,color:'var(--danger)'},
  ];
  let acc=0;
  const gradient = segs.map(s=>{const start=acc/total*360; acc+=s.v; const end=acc/total*360; return `${s.color} ${start}deg ${end}deg`;}).join(',');
  return `
    <div class="chart-grid">
      <div class="card card-pad">
        <div class="section-title">عدد الطلبات حسب نوع الطلب</div>
        <div class="bars">
          ${Object.entries(byType).map(([k,v])=>`
            <div class="bar-row"><span>${k}</span><div class="bar-track"><div class="bar-fill" style="width:${v/total*100}%;background:var(--accent)"></div></div><span class="muted">${v}</span></div>`).join('')}
        </div>
      </div>
      <div class="card card-pad">
        <div class="section-title">توزيع حالات الطلبات</div>
        <div class="donut-wrap">
          <div style="width:130px;height:130px;border-radius:50%;background:conic-gradient(${gradient});"></div>
          <div class="legend">
            ${segs.map(s=>`<div><span class="dot2" style="background:${s.color}"></span>${s.n} — ${s.v}</div>`).join('')}
          </div>
        </div>
      </div>
      <div class="card card-pad">
        <div class="section-title">متوسط مدة الإنجاز لكل مرحلة</div>
        <div class="bars">
          <div class="bar-row"><span>المراجعة المالية</span><div class="bar-track"><div class="bar-fill" style="width:60%"></div></div><span class="muted">2 يوم</span></div>
          <div class="bar-row"><span>اعتماد اللجنة العليا</span><div class="bar-track"><div class="bar-fill" style="width:80%"></div></div><span class="muted">3 أيام</span></div>
          <div class="bar-row"><span>التنفيذ المالي</span><div class="bar-track"><div class="bar-fill" style="width:30%"></div></div><span class="muted">1 يوم</span></div>
        </div>
      </div>
      <div class="card card-pad">
        <div class="section-title">قيمة الطلبات حسب اللجنة (ر.س)</div>
        <div class="bars">
          ${committees.map(c=>{const v=requests.filter(r=>r.committee===c).reduce((s,r)=>s+r.amount,0); const mx=Math.max(...committees.map(c2=>requests.filter(r=>r.committee===c2).reduce((s,r)=>s+r.amount,0)));
          return `<div class="bar-row"><span>${c}</span><div class="bar-track"><div class="bar-fill" style="width:${v/mx*100}%;background:var(--info)"></div></div><span class="muted">${fmt(v)}</span></div>`;}).join('')}
        </div>
      </div>
    </div>`;
}

const roleLabel = {'طالب':'جهة طالبة','مالية':'اللجنة المالية','لجنة عليا':'اللجنة العليا','مسؤول نظام':'مسؤول النظام'};
function userRow(u){
  const shown = state.pwVisible[u.username];
  return `<tr>
    <td>${u.name}</td>
    <td><span class="req-id" style="font-size:12.5px;">${u.username}</span></td>
    <td style="font-family:monospace;letter-spacing:1px;">
      <span>${shown? u.password : '••••••••'}</span>
      <button class="btn btn-sm btn-outline" style="padding:2px 8px;margin-inline-start:6px;" onclick="togglePw('${u.username}')">${shown?'إخفاء':'إظهار'}</button>
    </td>
    <td>${u.committee}</td>
    <td>${u.active?'<span class="badge b-success">نشط</span>':'<span class="badge b-gray">موقوف</span>'}</td>
    <td>
      <button class="btn btn-sm ${u.active?'btn-danger-outline':'btn-outline'}" onclick="toggleUserActive('${u.username}')">${u.active?'إيقاف الصلاحية':'منح الصلاحية'}</button>
      <button class="btn btn-sm btn-danger-outline" onclick="adminDeleteUser('${u.username}')">حذف</button>
    </td>
  </tr>`;
}
function usersGroup(title, roleKey, badgeCount){
  const list = users.filter(u=>u.role===roleKey);
  return `
    <div class="flex-between" style="margin:22px 0 10px;">
      <div style="font-weight:800;font-size:13.5px;">${title}</div>
      ${badgeCount!==undefined?`<span class="badge ${list.filter(u=>u.active).length===badgeCount?'b-success':'b-warning'}">${list.filter(u=>u.active).length} / ${badgeCount} عضو مفعّل</span>`:''}
    </div>
    <table><thead><tr><th>الاسم</th><th>اسم المستخدم</th><th>كلمة المرور</th><th>اللجنة</th><th>الحالة</th><th>إجراء</th></tr></thead>
    <tbody>${list.map(userRow).join('') || `<tr><td colspan="6" class="empty">لا يوجد أعضاء بعد</td></tr>`}</tbody></table>`;
}
function renderUsersTab(){
  return `
    <div class="flex-between">
      <p class="muted" style="margin:0;font-size:12.5px;">مسؤول النظام هو الجهة الوحيدة المخوّلة بمنح صلاحيات الدخول وتقديم الطلبات لأعضاء اللجان.</p>
      <button class="btn btn-accent" onclick="state.showAddUser=!state.showAddUser;resetNewUserForm();render()">${state.showAddUser?'إغلاق النموذج':'+ منح صلاحية جديدة'}</button>
    </div>
    ${state.showAddUser?`
    <div class="card card-pad" style="margin-top:14px;background:var(--bg);">
      <div class="form-grid">
        <div class="field"><label>الاسم الكامل</label><input class="input" id="nu-name" value="${state.nuName||''}" oninput="state.nuName=this.value" placeholder="مثال: د. فيصل السويلم"></div>
        <div class="field"><label>اسم المستخدم</label><input class="input" id="nu-username" value="${state.nuUsername||''}" oninput="state.nuUsername=this.value" placeholder="مثال: f.alsuwailem"></div>
        <div class="field"><label>كلمة المرور</label><input class="input" id="nu-password" value="${state.nuPassword||''}" oninput="state.nuPassword=this.value" placeholder="كلمة مرور مبدئية"></div>
        <div class="field">
          <label>الدور والصلاحية</label>
          <select class="input" id="nu-role" onchange="state.nuRole=this.value;render()">
            <option value="طالب" ${state.nuRole==='طالب'?'selected':''}>جهة طالبة</option>
            <option value="مالية" ${state.nuRole==='مالية'?'selected':''}>اللجنة المالية</option>
            <option value="لجنة عليا" ${state.nuRole==='لجنة عليا'?'selected':''}>اللجنة العليا</option>
            <option value="مسؤول نظام" ${state.nuRole==='مسؤول نظام'?'selected':''}>مسؤول النظام</option>
          </select>
        </div>
        <div class="field full" id="nu-committee-wrap" style="${state.nuRole!=='طالب'?'display:none;':''}">
          <label>اللجنة الطالبة</label>
          <select class="input" id="nu-committee" onchange="state.nuCommittee=this.value">${committees.map(c=>`<option ${(!state.nuCommittee&&c===committees[0])||state.nuCommittee===c?'selected':''}>${c}</option>`).join('')}</select>
        </div>
      </div>
      <button class="btn btn-primary mt" onclick="submitNewUser()">منح الصلاحية وإنشاء الحساب</button>
    </div>`:''}
    ${usersGroup('الجهات الطالبة','طالب')}
    ${usersGroup('اللجنة المالية','مالية',10)}
    ${usersGroup('اللجنة العليا','لجنة عليا',10)}
    ${usersGroup('مسؤول النظام','مسؤول نظام')}
  `;
}
function toggleUserActive(username){
  const u = users.find(x=>x.username===username);
  u.active = !u.active;
  logAction(roleUserNames.admin, u.active?'منح صلاحية':'إيقاف صلاحية', `${u.active?'منح':'إيقاف'} صلاحية الدخول لـ ${u.name} (${u.username})`);
  render();
}
function togglePw(username){
  state.pwVisible[username] = !state.pwVisible[username];
  render();
}
function resetNewUserForm(){
  state.nuName=''; state.nuUsername=''; state.nuPassword=''; state.nuRole='طالب'; state.nuCommittee=null;
}
function submitNewUser(){
  const name = (state.nuName||'').trim();
  const username = (state.nuUsername||'').trim();
  const password = (state.nuPassword||'').trim();
  const role = state.nuRole || 'طالب';
  const committee = role==='مالية' ? 'اللجنة المالية' : role==='لجنة عليا' ? 'اللجنة العليا' : role==='مسؤول نظام' ? '—' : (state.nuCommittee || committees[0]);
  if(!name || !username || !password){ alert('يرجى تعبئة الاسم واسم المستخدم وكلمة المرور.'); return; }
  if(users.some(u=>u.username===username)){ alert('اسم المستخدم مستخدم مسبقاً، اختر اسمًا آخر.'); return; }
  users.push({name, username, password, role, committee, active:true});
  logAction(roleUserNames.admin, 'إنشاء حساب', `إنشاء حساب جديد لـ ${name} (${username}) بدور ${roleLabelFor(role)}`);
  resetNewUserForm();
  render();
}
function roleLabelFor(role){ return {'طالب':'جهة طالبة','مالية':'اللجنة المالية','لجنة عليا':'اللجنة العليا','مسؤول نظام':'مسؤول النظام'}[role] || role; }

/* ======= صلاحيات مسؤول النظام المطلقة ======= */
function screenRequestsAdmin(){
  return `
    <div class="card card-pad">
      <div class="flex-between" style="margin-bottom:6px;">
        <div class="section-title" style="margin:0;">جميع الطلبات <span class="badge b-primary">${requests.length}</span></div>
        <span class="hint">صلاحية مطلقة: تعديل السعر، الإعادة للجهة الطالبة، أو الحذف النهائي</span>
      </div>
      <table><thead><tr><th>الرقم</th><th>العنوان</th><th>اللجنة</th><th>المبلغ</th><th>الحالة</th><th>إجراءات</th></tr></thead>
      <tbody>${requests.map(r=>`
        <tr>
          <td class="req-id">${r.id}</td>
          <td>${r.title}</td>
          <td>${r.committee}</td>
          <td class="amount">${fmt(r.amount)} ر.س</td>
          <td>${badge(r.status)}</td>
          <td style="white-space:nowrap;">
            <button class="btn btn-sm btn-outline" onclick="go('request-details','${r.id}')">عرض</button>
            <button class="btn btn-sm btn-outline" onclick="adminEditAmount('${r.id}')">تعديل السعر</button>
            <button class="btn btn-sm btn-outline" onclick="adminReturnToCommittee('${r.id}')">إعادة للجهة الطالبة</button>
            <button class="btn btn-sm btn-danger-outline" onclick="adminDeleteRequest('${r.id}')">حذف نهائي</button>
          </td>
        </tr>`).join('')}</tbody></table>
    </div>`;
}
function adminEditAmount(id){
  const r = requests.find(x=>x.id===id);
  const val = prompt('أدخل المبلغ الجديد (ر.س) للطلب '+id+':', r.amount);
  if(val===null) return;
  const num = Number(val);
  if(isNaN(num) || num<=0){ alert('قيمة غير صحيحة.'); return; }
  const old = r.amount;
  r.amount = num;
  logAction(roleUserNames.admin, 'تعديل سعر', `تعديل مبلغ الطلب ${id} من ${fmt(old)} إلى ${fmt(num)} ر.س`, id);
  render();
}
function adminReturnToCommittee(id){
  if(!confirm('سيتم إعادة هذا الطلب إلى الجهة الطالبة لبدء إجراءات الاعتماد من جديد. متابعة؟')) return;
  const r = requests.find(x=>x.id===id);
  r.status = 'طلب استكمال';
  r.financeStepIdx = 0; r.highStepIdx = 0;
  logAction(roleUserNames.admin, 'إعادة إلى الجهة الطالبة', `إعادة الطلب ${id} إلى الجهة الطالبة لإعادة التقديم`, id);
  render();
}
function adminDeleteRequest(id){
  if(!confirm('سيتم حذف الطلب '+id+' نهائيًا ولا يمكن التراجع عن هذا الإجراء. هل أنت متأكد؟')) return;
  const idx = requests.findIndex(x=>x.id===id);
  if(idx>-1){
    logAction(roleUserNames.admin, 'حذف طلب', `حذف الطلب ${requests[idx].id} — ${requests[idx].title} نهائيًا`, id);
    requests.splice(idx,1);
  }
  if(state.detailId===id) state.detailId=null;
  go(state.screen==='request-details' ? 'requests-admin' : state.screen);
}
function adminDeleteUser(username){
  const u = users.find(x=>x.username===username);
  if(!u) return;
  if(u.role==='مسؤول نظام' && users.filter(x=>x.role==='مسؤول نظام').length<=1){ alert('لا يمكن حذف آخر حساب لمسؤول النظام.'); return; }
  if(!confirm(`سيتم حذف حساب "${u.name}" نهائيًا. هل أنت متأكد؟`)) return;
  users.splice(users.findIndex(x=>x.username===username),1);
  logAction(roleUserNames.admin, 'حذف مستخدم', `حذف حساب ${u.name} (${u.username})`);
  render();
}

/* ======= تسلسل الاعتماد داخل كل لجنة ======= */
function screenSequenceBuilder(){
  const committeeKey = state.seqCommittee || 'اللجنة المالية';
  const roleKey = committeeKey==='اللجنة المالية' ? 'مالية' : 'لجنة عليا';
  const members = users.filter(u=>u.role===roleKey).map(u=>u.name);
  const seq = sequences[committeeKey];
  return `
    <div class="card card-pad">
      <div class="tabs">
        <div class="tab ${committeeKey==='اللجنة المالية'?'active':''}" onclick="state.seqCommittee='اللجنة المالية';render()">اللجنة المالية</div>
        <div class="tab ${committeeKey==='اللجنة العليا'?'active':''}" onclick="state.seqCommittee='اللجنة العليا';render()">اللجنة العليا</div>
      </div>
      <p class="muted" style="font-size:12.5px;margin-top:0;">رتّب مراحل الاعتماد الداخلي لهذه اللجنة وعيّن العضو المسؤول عن كل مرحلة. يمر كل طلب داخل هذه اللجنة على هذا المسار بالترتيب قبل اتخاذ القرار النهائي.</p>
      ${seq.map((s,i)=>`
        <div class="flex-between" style="padding:10px 0;border-bottom:1px solid var(--border);flex-wrap:wrap;gap:8px;">
          <div style="display:flex;gap:10px;align-items:center;flex:1;flex-wrap:wrap;">
            <span class="badge b-primary">${i+1}</span>
            <input class="input" style="max-width:200px;" value="${s.title}" onchange="updateSeqTitle('${committeeKey}',${i},this.value)">
            <select class="input" style="max-width:200px;" onchange="updateSeqMember('${committeeKey}',${i},this.value)">
              ${members.map(m=>`<option ${m===s.member?'selected':''}>${m}</option>`).join('')}
            </select>
          </div>
          <div style="display:flex;gap:6px;">
            <button class="btn btn-sm btn-outline" ${i===0?'disabled':''} onclick="moveSeq('${committeeKey}',${i},-1)">▲</button>
            <button class="btn btn-sm btn-outline" ${i===seq.length-1?'disabled':''} onclick="moveSeq('${committeeKey}',${i},1)">▼</button>
            <button class="btn btn-sm btn-danger-outline" onclick="removeSeq('${committeeKey}',${i})">حذف</button>
          </div>
        </div>`).join('')}
      <button class="btn btn-accent mt" onclick="addSeq('${committeeKey}')">+ إضافة مرحلة جديدة</button>
    </div>`;
}
function updateSeqTitle(key,i,v){ sequences[key][i].title=v; logAction(roleUserNames.admin,'تعديل تسلسل الاعتماد',`تعديل عنوان المرحلة ${i+1} في ${key} إلى "${v}"`); }
function updateSeqMember(key,i,v){ sequences[key][i].member=v; logAction(roleUserNames.admin,'تعديل تسلسل الاعتماد',`تعيين ${v} في المرحلة ${i+1} من ${key}`); render(); }
function moveSeq(key,i,dir){ const j=i+dir; const seq=sequences[key]; if(j<0||j>=seq.length) return; [seq[i],seq[j]]=[seq[j],seq[i]]; logAction(roleUserNames.admin,'تعديل تسلسل الاعتماد',`إعادة ترتيب مراحل ${key}`); render(); }
function removeSeq(key,i){ const seq=sequences[key]; if(seq.length<=1){alert('يجب أن تبقى مرحلة واحدة على الأقل.');return;} seq.splice(i,1); logAction(roleUserNames.admin,'تعديل تسلسل الاعتماد',`حذف مرحلة من ${key}`); render(); }
function addSeq(key){ const roleKey = key==='اللجنة المالية'?'مالية':'لجنة عليا'; const members=users.filter(u=>u.role===roleKey); sequences[key].push({title:'مرحلة جديدة', member:(members[0]||{}).name || '—'}); logAction(roleUserNames.admin,'تعديل تسلسل الاعتماد',`إضافة مرحلة جديدة إلى ${key}`); render(); }

/* ======= سجل الحركات الكامل ======= */
function screenActivityLog(){
  return `
    <div class="card card-pad">
      <div class="section-title">سجل كامل لكل حركة في النظام <span class="badge b-primary">${systemLog.length}</span></div>
      ${systemLog.length? `<table><thead><tr><th>الوقت</th><th>المستخدم</th><th>نوع الإجراء</th><th>التفاصيل</th><th>الطلب</th></tr></thead>
      <tbody>${systemLog.map(l=>`<tr><td class="muted" style="white-space:nowrap;">${l.t}</td><td>${l.actor}</td><td><b>${l.type}</b></td><td>${l.details}</td><td>${l.reqId?`<span class="req-id" style="cursor:pointer;" onclick="go('request-details','${l.reqId}')">${l.reqId}</span>`:'—'}</td></tr>`).join('')}</tbody></table>` : `<div class="empty">لا توجد حركات مسجلة بعد.</div>`}
    </div>`;
}

/* ======= التقرير النهائي للمؤتمر ======= */
function screenFinalReport(){
  const totalReq = requests.length;
  const totalValue = requests.reduce((s,r)=>s+r.amount,0);
  const executedValue = requests.filter(r=>r.payment==='مكتمل').reduce((s,r)=>s+r.amount,0);
  const approvedList = requests.filter(r=>['معتمد نهائياً','قيد التنفيذ المالي','مغلق'].includes(r.status));
  const approvedValue = approvedList.reduce((s,r)=>s+r.amount,0);
  const rejectedList = requests.filter(r=>r.status==='مرفوض');
  const rejectedValue = rejectedList.reduce((s,r)=>s+r.amount,0);
  const pendingValue = Math.max(0, totalValue - approvedValue - rejectedValue);
  const approvalRate = totalReq ? Math.round(approvedList.length/totalReq*100) : 0;
  const rejectRate = totalReq ? Math.round(rejectedList.length/totalReq*100) : 0;

  const committeeRows = committees.map(c=>{
    const list = requests.filter(r=>r.committee===c);
    const total = list.reduce((s,r)=>s+r.amount,0);
    const executed = list.filter(r=>r.payment==='مكتمل').reduce((s,r)=>s+r.amount,0);
    const approved = list.filter(r=>['معتمد نهائياً','قيد التنفيذ المالي','مغلق'].includes(r.status)).length;
    return {c, count:list.length, total, executed, approved};
  });
  const topCommittee = [...committeeRows].sort((a,b)=>b.total-a.total)[0];

  return `
  <div class="card card-pad final-report" id="finalReportArea">
    <div class="fr-header">
      <span class="fr-badge">مسار</span>
      <h1>التقرير النهائي للمؤتمر</h1>
      <p>تقرير تنفيذي شامل لمصروفات المؤتمر ومؤشرات الأداء — معدّ لعرضه على الإدارة العليا</p>
      <span class="muted" style="font-size:12px;">تاريخ الإصدار: ${new Date().toLocaleDateString('ar-SA')} &nbsp;|&nbsp; أعده: ${currentUser?currentUser.name:'—'}</span>
    </div>

    <div class="kpi-grid" style="margin-bottom:24px;">
      <div class="kpi" style="--kpi-color:var(--primary)"><div class="lbl">إجمالي عدد الطلبات</div><div class="val">${totalReq}</div></div>
      <div class="kpi" style="--kpi-color:var(--accent)"><div class="lbl">إجمالي قيمة الطلبات</div><div class="val">${fmt(totalValue)}<small> ر.س</small></div></div>
      <div class="kpi" style="--kpi-color:var(--success)"><div class="lbl">المصروف الفعلي</div><div class="val">${fmt(executedValue)}<small> ر.س</small></div></div>
      <div class="kpi" style="--kpi-color:var(--success)"><div class="lbl">نسبة الاعتماد</div><div class="val">${approvalRate}<small>%</small></div></div>
      <div class="kpi" style="--kpi-color:var(--danger)"><div class="lbl">نسبة الرفض</div><div class="val">${rejectRate}<small>%</small></div></div>
    </div>

    <div class="section-title">مصروفات كل لجنة طالبة</div>
    <table><thead><tr><th>اللجنة</th><th>عدد الطلبات</th><th>إجمالي القيمة</th><th>المنفّذ فعليًا</th><th>عدد المعتمد</th></tr></thead>
    <tbody>${committeeRows.map(x=>`<tr><td>${x.c}</td><td>${x.count}</td><td class="amount">${fmt(x.total)} ر.س</td><td class="amount">${fmt(x.executed)} ر.س</td><td>${x.approved}</td></tr>`).join('')}</tbody>
    <tfoot><tr style="font-weight:900;background:var(--bg);"><td>الإجمالي الكلي للمؤتمر</td><td>${totalReq}</td><td class="amount">${fmt(totalValue)} ر.س</td><td class="amount">${fmt(executedValue)} ر.س</td><td>${approvedList.length}</td></tr></tfoot>
    </table>

    <div class="grid-2 mt">
      <div>
        <div class="section-title">توزيع حالة المصروفات</div>
        <div class="bars">
          <div class="bar-row"><span>منفّذ فعليًا</span><div class="bar-track"><div class="bar-fill" style="width:${totalValue?executedValue/totalValue*100:0}%;background:var(--success)"></div></div><span class="muted">${fmt(executedValue)}</span></div>
          <div class="bar-row"><span>معتمد بانتظار الصرف</span><div class="bar-track"><div class="bar-fill" style="width:${totalValue?Math.max(0,approvedValue-executedValue)/totalValue*100:0}%;background:var(--primary)"></div></div><span class="muted">${fmt(Math.max(0,approvedValue-executedValue))}</span></div>
          <div class="bar-row"><span>قيد المعالجة</span><div class="bar-track"><div class="bar-fill" style="width:${totalValue?pendingValue/totalValue*100:0}%;background:var(--warning)"></div></div><span class="muted">${fmt(pendingValue)}</span></div>
          <div class="bar-row"><span>مرفوض</span><div class="bar-track"><div class="bar-fill" style="width:${totalValue?rejectedValue/totalValue*100:0}%;background:var(--danger)"></div></div><span class="muted">${fmt(rejectedValue)}</span></div>
        </div>
      </div>
      <div>
        <div class="section-title">مؤشرات أداء إضافية</div>
        <div class="kv">
          <b>متوسط قيمة الطلب</b><span class="amount">${fmt(totalReq?Math.round(totalValue/totalReq):0)} ر.س</span>
          <b>متوسط مدة الإنجاز</b><span>6 أيام (تقديري)</span>
          <b>أكثر لجنة إنفاقًا</b><span>${topCommittee && topCommittee.total>0 ? topCommittee.c : '—'}</span>
          <b>عدد الطلبات المرفوضة</b><span>${rejectedList.length}</span>
          <b>عدد الطلبات قيد المعالجة</b><span>${totalReq-approvedList.length-rejectedList.length}</span>
        </div>
      </div>
    </div>

    <div class="section-title mt">جميع الطلبات — تفصيل كامل</div>
    <table><thead><tr><th>الرقم</th><th>العنوان</th><th>اللجنة</th><th>المبلغ</th><th>الحالة</th><th>حالة الصرف</th></tr></thead>
    <tbody>${requests.length? requests.map(r=>`<tr><td class="req-id">${r.id}</td><td>${r.title}</td><td>${r.committee}</td><td class="amount">${fmt(r.amount)} ر.س</td><td>${badge(r.status)}</td><td>${r.payment}</td></tr>`).join('') : `<tr><td colspan="6" class="empty">لا توجد طلبات مسجلة بعد — سيُبنى التقرير تلقائيًا فور تسجيل الطلبات في النظام</td></tr>`}</tbody>
    </table>

    <div class="mt no-print" style="text-align:left;">
      <button class="btn btn-accent" onclick="window.print()">🖨 طباعة / تصدير التقرير</button>
    </div>
  </div>`;
}

function screenAdmin(){
  const tabs = [['users','المستخدمون والصلاحيات'],['committees','اللجان'],['types','أنواع الطلبات'],['budget','البنود المالية']];
  let body='';
  if(state.adminTab==='users'){
    body = renderUsersTab();
  } else if(state.adminTab==='committees'){
    body = `<table><thead><tr><th>اسم اللجنة</th><th>النوع</th><th>الحالة</th></tr></thead><tbody>
      ${['اللجنة العلمية','لجنة العلاقات العامة والإعلام','اللجنة الفنية والتشغيلية','لجنة الرعاة','لجنة التنسيق والمتابعة','اللجنة المالية','اللجنة العليا'].map((c,i)=>`
      <tr><td>${c}</td><td>${i<5?'طالبة':i===5?'معتمدة':'إدارية'}</td><td><span class="badge b-success">نشطة</span></td></tr>`).join('')}
    </tbody></table>`;
  } else if(state.adminTab==='types'){
    body = `<table><thead><tr><th>نوع الطلب</th><th>الحالة</th></tr></thead><tbody>
      ${['شراء','تعاقد','خدمة','تشغيل'].map(t=>`<tr><td>${t}</td><td><span class="badge b-success">نشط</span></td></tr>`).join('')}
    </tbody></table>`;
  } else {
    body = `<table><thead><tr><th>اسم البند</th><th>مركز التكلفة</th><th>الميزانية (ر.س)</th></tr></thead><tbody>
      ${budgetItems.map(b=>`<tr><td>${b.name}</td><td>${b.cost}</td><td class="amount">${fmt(b.budget)}</td></tr>`).join('')}
    </tbody></table>`;
  }
  return `
    <div class="card card-pad">
      <div class="tabs">${tabs.map(([id,l])=>`<div class="tab ${state.adminTab===id?'active':''}" onclick="state.adminTab='${id}';render()">${l}</div>`).join('')}</div>
      ${body}
    </div>`;
}

/* ---------------- Router / render ---------------- */
const screens = {
  'dashboard':screenDashboard,'my-requests':screenMyRequests,'create-request':screenCreateRequest,
  'request-details':screenDetails,'finance-review':screenFinanceReview,'high-approval':screenHighApproval,
  'financial-execution':screenExecution,'reports':screenReports,'admin':screenAdmin,
  'requests-admin':screenRequestsAdmin,'sequence-builder':screenSequenceBuilder,'activity-log':screenActivityLog,
  'final-report':screenFinalReport,
};

function render(){
  if(!currentUser){ renderLogin(); return; }
  document.getElementById('loginScreen').style.display='none';
  document.getElementById('appRoot').style.display='flex';
  // guard: if current screen not allowed for role, jump to dashboard
  const allowed = nav.flatMap(g=>g.items).find(i=>i.id===state.screen);
  if(allowed && !allowed.roles.includes(state.role) && state.screen!=='request-details'){
    state.screen='dashboard';
  }
  renderNav();
  document.getElementById('newReqBtn').style.display = state.role==='requester' ? 'inline-flex' : 'none';
  const [t,s] = titles[state.screen] || titles['dashboard'];
  document.getElementById('pageTitle').textContent = t;
  document.getElementById('pageSub').textContent = s;
  document.getElementById('content').innerHTML = (screens[state.screen] || screenDashboard)();
}

function renderLogin(){
  document.getElementById('appRoot').style.display='none';
  const el = document.getElementById('loginScreen');
  el.style.display='flex';
  const err = state.loginError;
  el.innerHTML = `
  <div style="max-width:380px;width:100%;">
    <div style="text-align:center;margin-bottom:22px;">
      <div class="brand-mark" style="margin:0 auto 10px;width:52px;height:52px;font-size:22px;">مس</div>
      <h1 style="font-family:var(--font-display);font-size:22px;margin:0;color:var(--primary-dark);">مسار</h1>
      <div class="muted" style="font-size:13px;">نظام إدارة طلبات المؤتمر</div>
    </div>
    <div class="card card-pad">
      <div class="section-title">تسجيل الدخول</div>
      ${err?`<div class="note-box" style="border:1px solid var(--danger);color:var(--danger);background:var(--danger-soft);margin-bottom:12px;">${err}</div>`:''}
      <div class="field" style="margin-bottom:12px;"><label>اسم المستخدم</label><input class="input" id="login-username" placeholder="مثال: n.alqahtani" onkeydown="if(event.key==='Enter')doLogin()"></div>
      <div class="field" style="margin-bottom:16px;"><label>كلمة المرور</label><input class="input" type="password" id="login-password" placeholder="••••••••" onkeydown="if(event.key==='Enter')doLogin()"></div>
      <button class="btn btn-primary" style="width:100%;justify-content:center;" onclick="doLogin()">دخول</button>
    </div>
    <div class="card card-pad mt" style="background:var(--bg);">
      <div style="font-size:12px;font-weight:800;margin-bottom:8px;">حساب مسؤول النظام (لأول دخول)</div>
      <div style="font-size:11.5px;line-height:2;color:var(--text-muted);">
        اسم المستخدم: <b>admin</b><br>
        كلمة المرور: <b>Admin@2026</b><br>
        <span style="display:block;margin-top:6px;">بعد الدخول، يقوم مسؤول النظام بإنشاء بقية الحسابات (اللجان والأعضاء) من شاشة "المستخدمون والصلاحيات".</span>
      </div>
    </div>
  </div>`;
  document.getElementById('login-username').focus();
}

function doLogin(){
  const username = document.getElementById('login-username').value.trim();
  const password = document.getElementById('login-password').value;
  const u = users.find(x=>x.username===username);
  if(!u || u.password!==password){ state.loginError='اسم المستخدم أو كلمة المرور غير صحيحة.'; render(); return; }
  if(!u.active){ state.loginError='هذا الحساب موقوف حاليًا. يرجى التواصل مع مسؤول النظام لمنح الصلاحية.'; render(); return; }
  currentUser = u;
  state.role = roleMap[u.role];
  roleUserNames[state.role] = u.name;
  state.loginError = null;
  state.screen = 'dashboard';
  state.detailId = null;
  logAction(u.name, 'تسجيل دخول', `تسجيل دخول ناجح لحساب ${u.name} (${u.username})`);
  render();
}
function doLogout(){
  if(currentUser) logAction(currentUser.name, 'تسجيل خروج', `تسجيل خروج من حساب ${currentUser.name}`);
  currentUser = null;
  state.loginError = null;
  render();
}

render();
