(() => {
  const DEMO_USER = 'admin@saintyhostel.in';
  const DEMO_PASS = 'Sainty@2026';
  const adminPages = ['adminoverview.html','roommanagement.html','editroom.html','gallerymanagement.html','enquirymanagement.html','businesssettings.html'];
  const page = location.pathname.split('/').pop().toLowerCase();
  const loggedIn = sessionStorage.getItem('sainty_admin_demo') === 'yes';
  if (adminPages.includes(page) && !loggedIn) { location.replace('ladmin.html'); return; }

  const loginForm = document.getElementById('admin-login-form');
  if (loginForm) loginForm.addEventListener('submit', event => {
    event.preventDefault();
    const username = (document.getElementById('admin-username')?.value || '').trim().toLowerCase();
    const password = document.getElementById('admin-password')?.value || '';
    const message = document.getElementById('login-message');
    if (username === DEMO_USER && password === DEMO_PASS) { sessionStorage.setItem('sainty_admin_demo','yes'); location.href = 'adminoverview.html'; }
    else if (message) message.textContent = 'Incorrect demo username or password. Please try again.';
  });
  document.querySelectorAll('a[href="ladmin.html"]').forEach(link => {
    if (adminPages.includes(page)) link.addEventListener('click', () => sessionStorage.removeItem('sainty_admin_demo'));
  });

  // Every page receives a small, locally hosted photo showcase.
  const photoSets = {
    'homepage.html': [['hostel-exterior.jpg','Welcome to Sainty'],['room-double.jpg','Comfortable rooms'],['common-lounge.jpg','Shared spaces']],
    'about.html': [['hostel-exterior.jpg','Our hostel'],['common-lounge.jpg','Community spaces'],['dining-area.jpg','Dining area']],
    'roomslisting.html': [['room-single.jpg','Single room'],['room-double.jpg','Double sharing'],['room-triple.jpg','Triple sharing']],
    'roomdt.html': [['room-double.jpg','Room view'],['room-triple.jpg','Room options'],['dining-area.jpg','Dining area']],
    'facilities.html': [['common-lounge.jpg','Common lounge'],['dining-area.jpg','Dining facilities'],['hostel-exterior.jpg','Hostel exterior']],
    'gallery.html': [['room-four.jpg','Four sharing'],['common-lounge.jpg','Common lounge'],['hostel-exterior.jpg','Exterior']],
    'contact.html': [['hostel-exterior.jpg','Find your stay'],['common-lounge.jpg','Common spaces'],['dining-area.jpg','Dining area']],
    'adminoverview.html': [['hostel-exterior.jpg','Hostel overview'],['room-double.jpg','Room inventory'],['dining-area.jpg','Facilities']],
    'roommanagement.html': [['room-single.jpg','Single rooms'],['room-double.jpg','Double rooms'],['room-four.jpg','Four sharing']],
    'editroom.html': [['room-double.jpg','Room preview'],['room-triple.jpg','Sharing options'],['room-single.jpg','Single room']],
    'gallerymanagement.html': [['hostel-exterior.jpg','Exterior photo'],['common-lounge.jpg','Common area'],['dining-area.jpg','Dining area']],
    'enquirymanagement.html': [['common-lounge.jpg','Guest spaces'],['room-double.jpg','Room options'],['hostel-exterior.jpg','Property']],
    'businesssettings.html': [['hostel-exterior.jpg','Property profile'],['dining-area.jpg','Dining setup'],['common-lounge.jpg','Guest facilities']],
    'ladmin.html': [['hostel-exterior.jpg','Sainty Men’s Hostel'],['room-double.jpg','Room management'],['common-lounge.jpg','Guest spaces']]
  };
  const photos = photoSets[page];
  if (photos) {
    const host = document.querySelector('main') || document.querySelector('body');
    const strip = document.createElement('div'); strip.className = 'sainty-visual-strip'; strip.setAttribute('aria-label','Hostel photo highlights');
    photos.forEach(([file,label]) => {
      const card = document.createElement('div'); card.className = 'sainty-visual-card'; card.tabIndex = 0; card.setAttribute('role','button'); card.setAttribute('aria-label',`View ${label} photo`);
      const img = document.createElement('img'); img.src = `assets/gallery/${file}`; img.alt = `${label} — illustrative hostel photograph`; img.loading = 'lazy';
      const caption = document.createElement('span'); caption.textContent = label; card.append(img,caption); card.addEventListener('click',()=>openLightbox(img.src,img.alt)); card.addEventListener('keydown',e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();card.click();}}); strip.append(card);
    });
    if (host) host.insertBefore(strip, host.firstChild);
  }

  // Click any photograph to enlarge it; works on all pages and gallery thumbnails.
  const overlay = document.createElement('div'); overlay.className = 'sainty-lightbox'; overlay.setAttribute('role','dialog'); overlay.setAttribute('aria-modal','true'); overlay.setAttribute('aria-label','Image preview');
  const large = document.createElement('img'); const close = document.createElement('button'); close.type='button'; close.setAttribute('aria-label','Close image preview'); close.innerHTML='&times;'; overlay.append(large,close); document.body.append(overlay);
  function openLightbox(src,alt){large.src=src;large.alt=alt||'Hostel photograph';overlay.classList.add('open');document.body.style.overflow='hidden';close.focus();}
  function closeLightbox(){overlay.classList.remove('open');document.body.style.overflow='';large.src='';}
  close.addEventListener('click',closeLightbox); overlay.addEventListener('click',e=>{if(e.target===overlay)closeLightbox();}); document.addEventListener('keydown',e=>{if(e.key==='Escape')closeLightbox();});
  document.querySelectorAll('main img, article img').forEach(img=>{if(img.closest('.sainty-visual-strip'))return;img.style.cursor='zoom-in';});
  document.addEventListener('click',e=>{const img=e.target.closest('main img, article img');if(img&&!img.closest('.sainty-visual-strip')&&!img.closest('button'))openLightbox(img.currentSrc||img.src,img.alt);});

  // Searchable admin lists and tables (search is added only where a list/table exists).
  if (adminPages.includes(page)) {
    const main = document.querySelector('main');
    const candidates = [...(main?.querySelectorAll('table, main article, main [class*="grid"]') || [])];
    if (main && candidates.length && !main.querySelector('.sainty-search')) {
      const search = document.createElement('input'); search.className='sainty-search'; search.type='search'; search.placeholder='Search this page…'; search.setAttribute('aria-label','Search items on this page');
      main.insertBefore(search,main.firstChild);
      search.addEventListener('input',()=>{const q=search.value.toLowerCase(); candidates.forEach(el=>{if(el===search)return;el.style.display=el.textContent.toLowerCase().includes(q)?'':'none';});});
    }
  }

  // Add a consistent accessible mobile menu to every public page.
  const publicHeader = document.querySelector('body > header');
  const primaryNav = publicHeader?.querySelector('nav[aria-label="Primary"]');
  if (publicHeader && primaryNav && !publicHeader.querySelector('.sainty-mobile-toggle') && !publicHeader.querySelector('#mobile-menu-btn')) {
    const headerRow = primaryNav.parentElement;
    const toggle = document.createElement('button');
    toggle.type = 'button'; toggle.className = 'sainty-mobile-toggle';
    toggle.setAttribute('aria-label', 'Open navigation menu');
    toggle.setAttribute('aria-expanded', 'false'); toggle.textContent = '☰';
    const mobileNav = document.createElement('nav');
    mobileNav.className = 'sainty-mobile-nav'; mobileNav.setAttribute('aria-label', 'Mobile navigation');
    mobileNav.hidden = true;
    primaryNav.querySelectorAll('a[href]').forEach(link => {
      const copy = link.cloneNode(true); copy.className = ''; mobileNav.append(copy);
    });
    // Preserve any existing enquiry link in the mobile header/menu.
    const enquiry = [...headerRow.querySelectorAll('a[href]')].find(a => /whatsapp|enquir/i.test(a.textContent));
    if (enquiry && ![...mobileNav.querySelectorAll('a')].some(a => a.href === enquiry.href)) mobileNav.append(enquiry.cloneNode(true));
    headerRow.append(toggle); publicHeader.append(mobileNav);
    toggle.addEventListener('click', () => {
      mobileNav.hidden = !mobileNav.hidden;
      toggle.setAttribute('aria-expanded', String(!mobileNav.hidden));
      toggle.setAttribute('aria-label', mobileNav.hidden ? 'Open navigation menu' : 'Close navigation menu');
      toggle.textContent = mobileNav.hidden ? '☰' : '×';
    });
    mobileNav.addEventListener('click', event => {
      if (event.target.closest('a')) { mobileNav.hidden = true; toggle.setAttribute('aria-expanded','false'); toggle.textContent='☰'; }
    });
  }

  // Add a compact mobile drawer for the admin sidebar on smaller screens.
  const adminAside = document.querySelector('body > aside');
  const adminHeader = document.querySelector('body > div > header');
  if (adminAside && adminHeader && !adminHeader.querySelector('.sainty-admin-toggle')) {
    const adminToggle = document.createElement('button');
    adminToggle.type = 'button'; adminToggle.className = 'sainty-admin-toggle';
    adminToggle.setAttribute('aria-label','Open admin navigation'); adminToggle.setAttribute('aria-expanded','false');
    adminToggle.textContent = '☰';
    const adminNav = document.createElement('nav'); adminNav.className='sainty-admin-nav';
    adminNav.setAttribute('aria-label','Admin navigation'); adminNav.hidden=true;
    adminAside.querySelectorAll('a[href]').forEach(link => adminNav.append(link.cloneNode(true)));
    adminHeader.append(adminToggle);
    adminHeader.parentElement.insertBefore(adminNav, adminHeader.nextSibling);
    adminToggle.addEventListener('click',()=>{
      adminNav.hidden=!adminNav.hidden;
      adminToggle.setAttribute('aria-expanded',String(!adminNav.hidden));
      adminToggle.setAttribute('aria-label',adminNav.hidden?'Open admin navigation':'Close admin navigation');
      adminToggle.textContent=adminNav.hidden?'☰':'×';
    });
    adminNav.addEventListener('click',event=>{if(event.target.closest('a')){adminNav.hidden=true;adminToggle.setAttribute('aria-expanded','false');adminToggle.textContent='☰';}});
  }

  // Improve mobile navigation, delete confirmation and visible feedback for demo forms.
  const drawer=document.getElementById('mobile-menu');
  if(drawer){const trigger=document.getElementById('mobile-menu-btn')||[...document.querySelectorAll('button')].find(b=>/menu|navigation/i.test((b.getAttribute('aria-label')||'')+' '+b.textContent));if(trigger){trigger.setAttribute('aria-expanded','false');trigger.addEventListener('click',()=>{drawer.classList.toggle('hidden');trigger.setAttribute('aria-expanded',String(!drawer.classList.contains('hidden')));});}}
  document.querySelectorAll('button').forEach(button=>{if(/^delete$/i.test(button.textContent.trim()))button.addEventListener('click',()=>{const card=button.closest('article, tr, li');if(card&&confirm('Remove this item from the current preview?'))card.remove();});});
  const toast=document.createElement('div');toast.className='sainty-toast';toast.setAttribute('role','status');document.body.append(toast);
  document.querySelectorAll('form:not(#admin-login-form)').forEach(form=>{form.addEventListener('submit',()=>{if(!form.checkValidity())return;setTimeout(()=>{const note=form.querySelector('.hidden[id$="success"],.hidden[id$="saved"],.hidden[id$="banner"]');if(note){toast.textContent=note.textContent.trim()||'Changes updated in this preview.';toast.classList.add('show');setTimeout(()=>toast.classList.remove('show'),3000);}},50);});});
  document.querySelectorAll('a[href^="#"]').forEach(a=>a.addEventListener('click',()=>{const target=document.querySelector(a.getAttribute('href'));if(target)target.scrollIntoView({behavior:'smooth',block:'start'});}));
})();
