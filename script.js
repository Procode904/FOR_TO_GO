const state = {
  role: 'customer',
  screen: 0,
  user: 'زائر',
  status: 'لم يبدأ',
  branch: 'فرع الرياض - النرجس',
  log: ['اختر نوع الدخول وابدأ التفاعل.']
};

const roleData = {
  customer: {
    chip:'تجربة العميل',
    title:'تسجيل دخول العميل',
    desc:'سجّل كعميل وشاهد رحلة الطلب من المنيو إلى الدفع والتتبع.',
    tabs:['دخول العميل','الرئيسية','المنيو','السلة والدفع','تتبع الطلب','الدعم'],
    render:[customerLogin, customerHome, customerMenu, customerCheckout, customerTrack, customerSupport]
  },
  cashier: {
    chip:'تجربة الكاشير',
    title:'تطبيق الكاشير / الفرع',
    desc:'إدارة طلبات الفرع مع قبول الطلب والطباعة وتغيير حالة المطعم.',
    tabs:['دخول الكاشير','طلبات الفرع','تفاصيل وطباعة','إدارة الأصناف','حالة الفرع'],
    render:[cashierLogin, cashierOrders, cashierPrint, cashierItems, cashierStatus]
  },
  courier: {
    chip:'تجربة المندوب',
    title:'تطبيق المندوب',
    desc:'حساب مستقل لكل مندوب مع قبول الطلب والوصول لموقع العميل.',
    tabs:['دخول المندوب','طلب جديد','خريطة التوصيل','تأكيد التسليم'],
    render:[courierLogin, courierOrder, courierMap, courierConfirm]
  },
  admin: {
    chip:'لوحة الإدارة',
    title:'الإدارة تستخدم Dashboard Web',
    desc:'الإدارة ليست تطبيق موبايل فقط، بل لوحة ويب لمتابعة الفروع والطلبات والتقارير.',
    tabs:['تنبيه','افتح Dashboard'],
    render:[adminMobileNote, adminMobileNote]
  }
};

function qs(s){return document.querySelector(s)}
function qsa(s){return [...document.querySelectorAll(s)]}
function log(msg){
  state.log.unshift(msg);
  state.log = state.log.slice(0,4);
  qs('#activityLog').innerHTML = `<strong>سجل التجربة</strong>${state.log.map(x=>`<p>${x}</p>`).join('')}`;
}
function setStatus(s){state.status=s; qs('#orderStatus').textContent=s}
function setUser(u){state.user=u; qs('#currentUser').textContent=u}

function setRole(role, scroll=true){
  state.role = role; state.screen = 0;
  qsa('.role-card').forEach(b=>b.classList.toggle('active', b.dataset.role===role));
  qs('#activeRoleChip').textContent = roleData[role].chip;
  qs('#roleTitle').textContent = roleData[role].title;
  qs('#roleDesc').textContent = roleData[role].desc;
  qs('#screenTabs').innerHTML = roleData[role].tabs.map((t,i)=>`<button class="screen-tab ${i===0?'active':''}" data-screen="${i}"><span>${t}</span><span>›</span></button>`).join('');
  qsa('.screen-tab').forEach(b=>b.addEventListener('click',()=>setScreen(+b.dataset.screen)));
  renderPhone();
  if(role==='admin') renderDashboard('overview');
  if(scroll) qs(role==='admin' ? '#dashboard' : '#mobile').scrollIntoView({behavior:'smooth',block:'start'});
}

function setScreen(i){
  state.screen=i;
  qsa('.screen-tab').forEach((b,idx)=>b.classList.toggle('active', idx===i));
  renderPhone();
}

function renderPhone(){
  const fn = roleData[state.role].render[state.screen] || roleData[state.role].render[0];
  qs('#phoneScreen').innerHTML = fn();
  bindPhoneButtons();
}

function bindPhoneButtons(){
  qsa('[data-next]').forEach(b=>b.addEventListener('click',()=>setScreen(+b.dataset.next)));
  qsa('[data-action]').forEach(b=>b.addEventListener('click',()=>{
    const a=b.dataset.action;
    if(a==='customerLogin'){setUser('عميل: سارة محمد'); setStatus('جاهز للطلب'); log('تم تسجيل الدخول كعميل.'); setScreen(1);}
    if(a==='addCart'){setStatus('تمت إضافة أصناف للسلة'); log('تمت إضافة الوجبة للسلة.');}
    if(a==='checkout'){setStatus('تم إرسال الطلب للكاشير'); log('تم تأكيد الطلب والدفع الإلكتروني.'); setScreen(4);}
    if(a==='cashierLogin'){setUser('كاشير: فرع الرياض'); setStatus('طلبات الفرع جاهزة'); log('تم تسجيل الدخول ككاشير فرع.'); setScreen(1);}
    if(a==='acceptOrder'){setStatus('قبله الكاشير وجاري التجهيز'); log('الكاشير قبل الطلب وسيتم طباعته.');}
    if(a==='print'){setStatus('تمت طباعة الطلب'); log('تمت الطباعة على طابعة الفرع.');}
    if(a==='saveBranch'){setStatus('تم تحديث حالة الفرع'); log('تم تغيير حالة الفرع في النظام.');}
    if(a==='courierLogin'){setUser('مندوب: عبدالله'); setStatus('بانتظار طلب توصيل'); log('تم تسجيل الدخول كمندوب بيوزر مستقل.'); setScreen(1);}
    if(a==='takeOrder'){setStatus('المندوب استلم الطلب'); log('المندوب عبدالله قبل الطلب.'); setScreen(2);}
    if(a==='delivered'){setStatus('تم تسليم الطلب بنجاح'); log('تم تأكيد التسليم للعميل.');}
  }));
}

function shell(title, body, footer=true){
  return `<div class="app-top"><div class="user-line"><small>FOR TO GO</small><b>${title}</b></div><div class="avatar">FT</div></div>${body}${footer?`<div class="bottom-bar"><span>الرئيسية</span><span>الطلبات</span><span>الحساب</span></div>`:''}`;
}

function loginShell(title, text, action, button){
  return `<div class="login-panel">
    <img src="assets/logo.svg" class="app-logo-small" alt="">
    <h2>${title}</h2>
    <p>${text}</p>
    <input class="input" value="" placeholder="رقم الجوال أو اسم المستخدم">
    <input class="input" value="" placeholder="كلمة المرور" type="password">
    <button class="phone-primary" data-action="${action}">${button}</button>
    <button class="phone-secondary">إنشاء حساب جديد</button>
  </div>`;
}

function customerLogin(){return loginShell('دخول العميل','جرّب تسجيل الدخول ثم اطلب من أقرب فرع.', 'customerLogin','دخول كتجربة عميل')}
function customerHome(){return shell('أهلاً سارة',`
  <div class="branch-banner"><small>أقرب فرع حسب موقعك</small><b>${state.branch}</b></div>
  <div class="search-row">ابحث عن وجبة أو مشروب...</div>
  <div class="photo-card"><img src="assets/burger.svg" alt=""><div class="overlay"><h3>عرض اليوم</h3><p>خصم 20% على أول طلب</p></div></div>
  <div class="cat-row"><span class="cat-pill active">الأكثر طلباً</span><span class="cat-pill">برجر</span><span class="cat-pill">وجبات</span><span class="cat-pill">مشروبات</span></div>
  <button class="phone-primary" data-next="2">تصفح المنيو</button>
`)}
function customerMenu(){return shell('المنيو',`
  <div class="segment"><button class="active">توصيل</button><button>استلام شخصي</button></div>
  <div class="menu-list">
    <div class="menu-item"><img src="assets/burger.svg"><div><h4>برجر فور تو جو</h4><p>لحم، جبن، صوص خاص</p><b>32 ر.س</b></div><button class="add-btn" data-action="addCart">+</button></div>
    <div class="menu-item"><img src="assets/meal.svg"><div><h4>وجبة دجاج</h4><p>دجاج مقرمش مع بطاطس</p><b>36 ر.س</b></div><button class="add-btn" data-action="addCart">+</button></div>
    <div class="menu-item"><img src="assets/drink.svg"><div><h4>مشروب بارد</h4><p>اختيار الحجم والنكهة</p><b>9 ر.س</b></div><button class="add-btn" data-action="addCart">+</button></div>
  </div>
  <button class="phone-primary" data-next="3" style="position:absolute;bottom:76px;right:22px;left:22px;width:auto">اذهب للسلة</button>
`)}
function customerCheckout(){return shell('السلة والدفع',`
  <div class="cart-card"><div class="row"><b>برجر فور تو جو × 2</b><span class="price">64 ر.س</span></div></div>
  <div class="cart-card"><div class="row"><b>رسوم التوصيل</b><span>10 ر.س</span></div></div>
  <div class="segment"><button class="active">دفع إلكتروني</button><button>استلام شخصي</button></div>
  <input class="input" placeholder="بطاقة الدفع **** 4211">
  <div class="cart-card"><div class="row"><b>الإجمالي</b><span class="price">74 ر.س</span></div></div>
  <button class="phone-primary" data-action="checkout">تأكيد الطلب والدفع</button>
`)}
function customerTrack(){return shell('تتبع الطلب',`
  <div class="map-view"><div class="pin a">فرع</div><div class="route"></div><div class="pin b">أنت</div></div>
  <div class="status-list">
    <div class="status-item done">تم إرسال الطلب</div>
    <div class="status-item done">قبله الكاشير</div>
    <div class="status-item">المندوب في الطريق</div>
    <div class="status-item">تم التسليم</div>
  </div>
`)}
function customerSupport(){return shell('الدعم',`
  <div class="cart-card"><b>تواصل مع الدعم</b><p class="muted">اكتب مشكلتك أو استفسارك وسيتم الرد عليك.</p></div>
  <input class="input" placeholder="اكتب الرسالة هنا">
  <button class="phone-primary">إرسال</button>
  <div class="cart-card"><div class="row"><b>إشعار</b><span class="badge blue">جديد</span></div><p class="muted">طلبك الآن قيد التجهيز.</p></div>
`)}

function cashierLogin(){return loginShell('دخول الكاشير','كل فرع له حساب خاص ويرى طلباته فقط.', 'cashierLogin','دخول ككاشير')}
function cashierOrders(){return shell('طلبات الفرع',`
  <div class="branch-banner"><small>الفرع الحالي</small><b>${state.branch}</b></div>
  <div class="cashier-list">
    <div class="order-card"><div class="row"><b>#FT-2190</b><span class="badge orange">طلب جديد</span></div><p class="muted">برجر ×2 — توصيل — 74 ر.س</p><div class="actions"><button class="accept" data-action="acceptOrder">قبول</button><button class="reject">رفض</button></div></div>
    <div class="order-card"><div class="row"><b>#FT-2191</b><span class="badge blue">استلام شخصي</span></div><p class="muted">وجبة دجاج — جاهز خلال 15 دقيقة</p></div>
  </div>
`, false)}
function cashierPrint(){return shell('تفاصيل وطباعة',`
  <div class="receipt">
    <b>FOR TO GO RECEIPT</b><br><br>
    Order: #FT-2190<br>
    Branch: ${state.branch}<br>
    Items: Burger x2<br>
    Total: 74 SAR<br>
    Courier: Not assigned
  </div>
  <button class="phone-primary" data-action="print" style="margin-top:14px">طباعة الطلب</button>
  <button class="phone-secondary">تسليم للمندوب</button>
`, false)}
function cashierItems(){return shell('إدارة الأصناف',`
  <div class="order-card"><div class="row"><b>برجر فور تو جو</b><span class="badge green">ظاهر</span></div></div>
  <div class="order-card"><div class="row"><b>وجبة دجاج</b><span class="badge green">ظاهر</span></div></div>
  <div class="order-card"><div class="row"><b>مشروب خاص</b><span class="badge red">مخفي</span></div></div>
  <button class="phone-primary">حفظ التغييرات</button>
`, false)}
function cashierStatus(){return shell('حالة الفرع',`
  <div class="status-cards"><button class="active">متاح</button><button>مشغول</button><button>مغلق</button></div>
  <div class="cart-card"><b>وقت التحضير</b><p class="muted">20 دقيقة حالياً</p></div>
  <button class="phone-primary" data-action="saveBranch">تحديث الحالة</button>
`, false)}

function courierLogin(){return loginShell('دخول المندوب','كل مندوب له يوزر مستقل لمعرفة المسؤول عن كل طلب.', 'courierLogin','دخول كمندوب')}
function courierOrder(){return shell('طلب جديد',`
  <div class="courier-photo"></div>
  <div class="order-card"><div class="row"><b>#FT-2190</b><span class="badge orange">4.8 كم</span></div><p class="muted">من ${state.branch} إلى العميل</p><div class="actions"><button class="accept" data-action="takeOrder">قبول</button><button class="reject">رفض</button></div></div>
`, false)}
function courierMap(){return shell('خريطة التوصيل',`
  <div class="map-view"><div class="pin a">فرع</div><div class="route"></div><div class="pin b">عميل</div></div>
  <div class="cart-card"><b>بيانات العميل</b><p class="muted">سارة محمد — 0500000000</p></div>
  <button class="phone-primary" data-next="3">وصلت للموقع</button>
`, false)}
function courierConfirm(){return shell('تأكيد التسليم',`
  <div class="cart-card"><div class="row"><b>طلب #FT-2190</b><span class="badge green">جاهز</span></div><p class="muted">اضغط تأكيد بعد تسليم الطلب للعميل.</p></div>
  <button class="phone-primary" data-action="delivered">تم التسليم</button>
  <button class="phone-secondary">تواصل مع العميل</button>
`, false)}
function adminMobileNote(){return shell('لوحة الإدارة',`
  <div class="web-note">لوحة الإدارة في هذا النموذج مصممة كـ Web Dashboard وليس شاشة موبايل فقط. استخدم القسم التالي لمتابعة الطلبات، الفروع، التقارير، والمالية.</div>
  <button class="phone-primary" onclick="document.querySelector('#dashboard').scrollIntoView({behavior:'smooth'})" style="margin-top:14px">فتح لوحة الإدارة</button>
`, false)}

const dashTemplates = {
  overview: () => `<div class="dash-head"><div><h3>نظرة عامة</h3><p>متابعة الأداء اليومي لكل الفروع.</p></div><span class="badge green">النظام يعمل</span></div>
    <div class="kpi-grid"><div class="kpi"><span>طلبات اليوم</span><b>146</b></div><div class="kpi"><span>الإيرادات</span><b>18,420 ر.س</b></div><div class="kpi"><span>مندوبين نشطين</span><b>12</b></div><div class="kpi"><span>طلبات ملغاة</span><b>7</b></div></div>
    <div class="dash-grid"><div class="panel"><h3>مبيعات الأسبوع</h3><div class="chart-bars">${[46,72,58,86,68,94,78].map(h=>`<i class="bar" style="--h:${h}%"></i>`).join('')}</div></div><div class="panel"><h3>أعلى فرع</h3><p class="muted">فرع الرياض - النرجس</p><img src="assets/restaurant.svg" style="width:100%;border-radius:20px"></div></div>`,
  orders: () => `<div class="dash-head"><div><h3>الطلبات</h3><p>بيانات العميل والمندوب والفرع لكل طلب.</p></div><button class="phone-primary" style="width:auto">تصدير</button></div>
    <div class="table"><div class="table-row header"><span>رقم الطلب</span><span>العميل</span><span>المندوب</span><span>الحالة</span></div>
    <div class="table-row"><span>#FT-2190</span><span>سارة محمد</span><span>عبدالله</span><span class="badge green">قيد التوصيل</span></div>
    <div class="table-row"><span>#FT-2191</span><span>خالد</span><span>غير محدد</span><span class="badge orange">قيد التجهيز</span></div>
    <div class="table-row"><span>#FT-2192</span><span>نورة</span><span>سالم</span><span class="badge blue">استلام شخصي</span></div></div>`,
  branches: () => `<div class="dash-head"><div><h3>الفروع</h3><p>نظام Multi-Branch لإدارة أكثر من فرع داخل نفس التطبيق.</p></div></div>
    <div class="branch-grid"><div class="branch-card"><img src="assets/restaurant.svg"><h3>فرع الرياض - النرجس</h3><p class="muted">متاح — 92 طلب اليوم</p><span class="badge green">متاح</span></div><div class="branch-card"><img src="assets/restaurant.svg"><h3>فرع جدة - السلامة</h3><p class="muted">مشغول — 54 طلب اليوم</p><span class="badge orange">مشغول</span></div></div>`,
  reports: () => `<div class="dash-head"><div><h3>التقارير</h3><p>طلبات، مالية، مندوبين، خصومات، وإلغاءات.</p></div></div>
    <div class="kpi-grid"><div class="kpi"><span>طلبات الشهر</span><b>1,284</b></div><div class="kpi"><span>الخصومات</span><b>4,320</b></div><div class="kpi"><span>أعلى مندوب</span><b>عبدالله</b></div><div class="kpi"><span>معدل الإلغاء</span><b>3.2%</b></div></div>
    <div class="panel"><h3>أداء المندوبين</h3><div class="chart-bars">${[80,66,91,55,72].map(h=>`<i class="bar" style="--h:${h}%"></i>`).join('')}</div></div>`,
  finance: () => `<div class="dash-head"><div><h3>المالية</h3><p>التحويلات اليومية، رسوم التوصيل، والاسترجاع المالي.</p></div></div>
    <div class="kpi-grid"><div class="kpi"><span>تحويل اليوم</span><b>12,600 ر.س</b></div><div class="kpi"><span>رسوم التوصيل</span><b>1,430 ر.س</b></div><div class="kpi"><span>استرجاع</span><b>340 ر.س</b></div><div class="kpi"><span>صافي</span><b>10,830 ر.س</b></div></div>
    <div class="panel"><h3>إعدادات مالية</h3><div class="table"><div class="table-row"><span>رسوم التوصيل</span><span>10 ر.س</span><span>قابل للتعديل</span><span class="badge blue">نشط</span></div><div class="table-row"><span>تحويل المبالغ</span><span>يومي</span><span>23:59</span><span class="badge green">مفعل</span></div></div></div>`
};

function renderDashboard(tab){
  qsa('.dash-tab').forEach(b=>b.classList.toggle('active', b.dataset.dash===tab));
  qs('#dashContent').innerHTML = dashTemplates[tab]();
}

qsa('.role-card').forEach(b=>b.addEventListener('click',()=>setRole(b.dataset.role)));
qsa('[data-role]').forEach(b=>b.addEventListener('click',()=>setRole(b.dataset.role)));
qsa('[data-scroll]').forEach(b=>b.addEventListener('click',()=>qs('#'+b.dataset.scroll).scrollIntoView({behavior:'smooth'})));
qsa('.dash-tab').forEach(b=>b.addEventListener('click',()=>renderDashboard(b.dataset.dash)));
qs('#branchSelect').addEventListener('change',e=>{state.branch=e.target.value; log('تم تغيير الفرع إلى: '+state.branch); renderPhone();});
setRole('customer', false);
renderDashboard('overview');
