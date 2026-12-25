/* ==========================================================================
   Deodar Crest Academy — Interactive Demo Engine (Style #2)
   Vanilla ES6+ | LocalStorage persistence | XSS-safe | Fee Estimator
   ========================================================================== */
(function () {
  'use strict';

  const KEY = 'dca_demo_v1';
  const MAX_IMG_BYTES = 750 * 1024;

  const DEFAULTS = {
    branding: {
      schoolName: 'Deodar Crest Academy',
      city: 'Almora, Uttarakhand',
      affiliation: '3530819',
      schoolCode: '81904',
      phone: '+91 75792 37515',
      email: 'admissions@deodarcrest.edu.in',
      bannerText: 'Admissions Open 2027–28',
      logoDataUrl: ''
    },
    notices: [
      {
        id: 'd1',
        ref: 'DCA/BUL/26-27/42',
        title: 'Admissions Open 2027–28 — Campus Tours Every Tuesday & Saturday',
        category: 'Admission',
        date: '2026-12-21',
        desc: 'Registration is open for Nursery to Class IX and Class XI (Science, Commerce & Humanities). Parents are warmly invited to book a guided campus tour.',
        isNew: true
      },
      {
        id: 'd2',
        ref: 'DCA/BUL/26-27/39',
        title: 'Pre-Board Schedule & Revision Clinics for Classes X & XII',
        category: 'Exam',
        date: '2026-12-15',
        desc: 'First Pre-Board exams begin on 12 January 2027. Optional afternoon doubt-clearing clinics are available for Mathematics, Physics, and Accountancy.',
        isNew: true
      },
      {
        id: 'd3',
        ref: 'DCA/BUL/26-27/35',
        title: 'Winter Vacation Dates & School Reopening Timings',
        category: 'Holiday',
        date: '2026-12-09',
        desc: 'Winter break runs from 29 December 2026 to 06 January 2027. Classes resume on Thursday, 07 January 2027 at 8:30 AM winter timing.',
        isNew: false
      },
      {
        id: 'd4',
        ref: 'DCA/BUL/26-27/31',
        title: 'Annual Robotics, Eco-Design & Literature Festival',
        category: 'General',
        date: '2026-12-02',
        desc: 'Students from Classes IV to XI are invited to submit project ideas to their house mentors before 18 January 2027.',
        isNew: false
      }
    ],
    gallery: [
      { id: 'dg1', title: 'Graduation & Annual Day Pride', category: 'Campus', src: './assets/images/campus-hero.jpg' },
      { id: 'dg2', title: 'Collaborative Study Studios', category: 'Academics', src: './assets/images/classroom.jpg' },
      { id: 'dg3', title: 'Hands-On Chemistry & STEM Lab', category: 'Labs', src: './assets/images/science-lab.jpg' },
      { id: 'dg4', title: 'Quiet Reading Library Hall', category: 'Academics', src: './assets/images/library.jpg' },
      { id: 'dg5', title: 'Inter-House Football & Athletics', category: 'Sports', src: './assets/images/sports.jpg' },
      { id: 'dg6', title: 'Academic Leadership & Mentorship', category: 'Campus', src: './assets/images/principal.jpg' }
    ],
    inquiries: [
      { id: 'dq1', studentName: 'Anvi Rawat', parentName: 'Suresh Rawat', phone: '9837112233', className: 'Classes I – V', note: 'Fee estimate noted with bus transport.', date: '2026-12-22', status: 'New' },
      { id: 'dq2', studentName: 'Vivaan Pant', parentName: 'Meera Pant', phone: '9412004455', className: 'Nursery – UKG', note: 'Looking for Saturday campus tour.', date: '2026-12-18', status: 'Contacted' }
    ]
  };

  const DOCS = {
    affiliation: { title: 'CBSE Affiliation / Upgradation Letter', ref: 'CBSE/AFF/3530819', body: 'Sample preview of the CBSE Senior Secondary Affiliation Letter valid up to 31 March 2031. Original PDFs are uploaded via the school Admin Panel.' },
    noc: { title: 'State Govt. NOC & RTE Recognition', ref: 'UK/EDU/NOC/819', body: 'Sample preview of State Government No Objection Certificate and Recognition under the RTE Act, 2009.' },
    safety: { title: 'Building & Fire Safety Certificates', ref: 'PWD-FSO/2025/412', body: 'Sample preview certifying structural integrity and annual fire safety clearance across all academic blocks.' },
    water: { title: 'Safe Drinking Water & Sanitation Certificate', ref: 'HLTH/WSC/2026/08', body: 'Sample preview confirming RO-purified drinking water testing and hygienic campus sanitation standards.' }
  };

  let state = loadState();
  let noticeFilter = 'All';
  let galFilter = 'All';
  let galCache = [];
  let lbIdx = 0;
  let loggedIn = false;

  // Fee estimator state
  let estWing = 'Nursery – UKG';
  let estBase = 2200;

  const clone = (o) => JSON.parse(JSON.stringify(o));
  const esc = (s) => String(s ?? '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;').replace(/'/g, '&#39;');
  const fmtDate = (iso) => {
    const d = new Date(iso + 'T00:00:00');
    if (isNaN(d.getTime())) return iso || '';
    return d.toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric' });
  };
  const inr = (n) => '₹' + Math.round(n).toLocaleString('en-IN');

  function loadState() {
    try {
      const raw = localStorage.getItem(KEY);
      if (!raw) return clone(DEFAULTS);
      const p = JSON.parse(raw);
      return {
        branding: Object.assign({}, DEFAULTS.branding, p.branding || {}),
        notices: Array.isArray(p.notices) ? p.notices : clone(DEFAULTS.notices),
        gallery: Array.isArray(p.gallery) ? p.gallery : clone(DEFAULTS.gallery),
        inquiries: Array.isArray(p.inquiries) ? p.inquiries : clone(DEFAULTS.inquiries)
      };
    } catch { return clone(DEFAULTS); }
  }

  function saveState() {
    try { localStorage.setItem(KEY, JSON.stringify(state)); return true; }
    catch { toast('Storage full — choose a smaller image.'); return false; }
  }

  let toastT = null;
  function toast(msg) {
    const el = document.getElementById('toast');
    el.textContent = msg;
    el.classList.add('show');
    clearTimeout(toastT);
    toastT = setTimeout(() => el.classList.remove('show'), 3000);
  }

  function pillClass(cat) {
    if (cat === 'Admission') return 'pill-admission';
    if (cat === 'Exam') return 'pill-exam';
    if (cat === 'Holiday') return 'pill-holiday';
    return 'pill-general';
  }

  function renderBranding() {
    const b = state.branding;
    document.title = `${b.schoolName} | Modern CBSE School (Editorial Demo)`;
    document.querySelectorAll('[data-bind]').forEach((el) => {
      const k = el.getAttribute('data-bind');
      if (k && b[k] !== undefined) el.textContent = b[k];
    });
    const mark = document.getElementById('brandMark');
    if (b.logoDataUrl) {
      mark.innerHTML = `<img src="${esc(b.logoDataUrl)}" alt="${esc(b.schoolName)}" />`;
    } else {
      mark.innerHTML = `<svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M12 3L3 9l9 6 9-6-9-6z"/><path d="M6 12v5c0 2 3 4 6 4s6-2 6-4v-5"/></svg>`;
    }
    const waDigits = String(b.phone || '').replace(/\D/g, '') || '917579237515';
    document.getElementById('waBtn').href = `https://wa.me/${waDigits}?text=${encodeURIComponent(`Hello ${b.schoolName}, I would like admission details.`)}`;

    document.getElementById('abName').value = b.schoolName;
    document.getElementById('abCity').value = b.city;
    document.getElementById('abAffl').value = b.affiliation;
    document.getElementById('abCode').value = b.schoolCode;
    document.getElementById('abPhone').value = b.phone;
    document.getElementById('abEmail').value = b.email;
    document.getElementById('abBanner').value = b.bannerText;
  }

  function renderRibbon() {
    const track = document.getElementById('ribbonTrack');
    const items = state.notices.slice(0, 4);
    const html = items.map((n) => `<button type="button" class="ribbon-item" data-notice="${esc(n.id)}">${esc(n.title)}</button>`).join('<span style="opacity:0.45;">•</span>');
    track.innerHTML = html + '<span style="opacity:0.45;">•</span>' + html;
  }

  function renderNotices() {
    const grid = document.getElementById('noticesGrid');
    const sorted = [...state.notices].sort((a, b) => (b.date || '').localeCompare(a.date || ''));
    const list = noticeFilter === 'All' ? sorted : sorted.filter((n) => n.category === noticeFilter);
    grid.innerHTML = list.length
      ? list.map((n) => `<article class="notice-card">
          <div class="notice-top">
            <div style="display:flex; gap:6px; flex-wrap:wrap;">
              <span class="pill ${pillClass(n.category)}">${esc(n.category)}</span>
              ${n.isNew ? '<span class="pill pill-new">New</span>' : ''}
            </div>
            <span class="notice-date">${esc(fmtDate(n.date))}</span>
          </div>
          <h3>${esc(n.title)}</h3>
          <p>${esc(n.desc)}</p>
          <button type="button" class="text-link" data-notice="${esc(n.id)}">Read Circular →</button>
        </article>`).join('')
      : `<p style="color:var(--ink-muted);">No bulletins in ${esc(noticeFilter)}.</p>`;
  }

  function renderGallery() {
    const grid = document.getElementById('galleryGrid');
    galCache = galFilter === 'All' ? [...state.gallery] : state.gallery.filter((g) => g.category === galFilter);
    grid.innerHTML = galCache.length
      ? galCache.map((g, i) => `<div class="gal-tile" role="button" tabindex="0" data-lb="${i}">
          <img src="${esc(g.src)}" alt="${esc(g.title)}" loading="lazy" />
          <div class="gal-meta">
            <span class="gal-cat">${esc(g.category)}</span>
            <span class="gal-title">${esc(g.title)}</span>
          </div>
        </div>`).join('')
      : `<p style="color:var(--ink-muted);">No photos found.</p>`;
    grid.classList.add('in-view');
  }

  function renderAdmin() {
    document.getElementById('kNotices').textContent = state.notices.length;
    document.getElementById('kInq').textContent = state.inquiries.length;
    document.getElementById('kGal').textContent = state.gallery.length;

    document.getElementById('aNoticeList').innerHTML = state.notices.map((n) => `
      <div class="a-row">
        <div>
          <span class="pill ${pillClass(n.category)}">${esc(n.category)}</span>
          <strong style="display:block; font-size:0.86rem; margin-top:4px;">${esc(n.title)}</strong>
          <span style="font-size:0.74rem; color:var(--ink-muted);">${esc(fmtDate(n.date))}</span>
        </div>
        <button type="button" class="btn btn-danger-soft btn-sm" data-del-n="${esc(n.id)}">Del</button>
      </div>`).join('') || '<p style="font-size:0.84rem; color:var(--ink-muted);">No notices.</p>';

    document.getElementById('aInqList').innerHTML = state.inquiries.map((q) => `
      <div class="a-row">
        <div>
          <strong style="font-size:0.88rem; color:var(--emerald-900);">${esc(q.studentName)}</strong>
          <div style="font-size:0.78rem; color:var(--ink-muted);">${esc(q.parentName)} • ${esc(q.phone)} • ${esc(q.className)}</div>
          ${q.note ? `<div style="font-size:0.76rem; color:var(--ink-light); margin-top:2px;">${esc(q.note)}</div>` : ''}
        </div>
        <button type="button" class="btn btn-danger-soft btn-sm" data-del-q="${esc(q.id)}">Del</button>
      </div>`).join('') || '<p style="font-size:0.84rem; color:var(--ink-muted);">No inquiries yet.</p>';

    document.getElementById('aGalList').innerHTML = state.gallery.map((g) => `
      <div class="a-gal-item">
        <img src="${esc(g.src)}" alt="${esc(g.title)}" />
        <div>
          <span style="font-size:0.74rem; font-weight:600; overflow:hidden; text-overflow:ellipsis; white-space:nowrap;">${esc(g.title)}</span>
          <button type="button" class="btn btn-danger-soft btn-sm" style="padding:3px 8px; font-size:0.7rem;" data-del-g="${esc(g.id)}">Del</button>
        </div>
      </div>`).join('');
  }

  function refreshAll() {
    renderBranding();
    renderRibbon();
    renderNotices();
    renderGallery();
    renderAdmin();
  }

  // Fee Estimator
  function updateEstimate() {
    const bus = document.getElementById('optTransport').checked ? 1100 : 0;
    const club = document.getElementById('optClub').checked ? 600 : 0;
    const disc = document.getElementById('optSibling').checked ? Math.round(estBase * 0.15) : 0;
    const total = estBase + bus + club - disc;

    document.getElementById('calcWingLabel').textContent = estWing;
    document.getElementById('calcBase').textContent = inr(estBase);
    document.getElementById('calcBus').textContent = inr(bus);
    document.getElementById('calcClub').textContent = inr(club);
    document.getElementById('calcDisc').textContent = '−' + inr(disc);
    document.getElementById('calcMonthlyTotal').textContent = inr(total);
    document.getElementById('calcQuarter').textContent = inr(total * 3);
  }

  function openDoc(title, ref, dateStr, body) {
    const b = state.branding;
    document.getElementById('docTitle').textContent = title;
    document.getElementById('docBody').innerHTML = `
      <div class="circular-doc-head">
        <h4>${esc(b.schoolName)}</h4>
        <p>CBSE Affiliation No. ${esc(b.affiliation)} • Code ${esc(b.schoolCode)} • ${esc(b.city)}</p>
      </div>
      <div style="display:flex; justify-content:space-between; font-size:0.82rem; font-weight:600; margin-bottom:12px;">
        <span>Ref: ${esc(ref)}</span><span>${esc(dateStr)}</span>
      </div>
      <h5 style="font-family:var(--font-display); font-size:1.06rem; color:var(--emerald-900); margin-bottom:10px;">${esc(title)}</h5>
      <p style="font-size:0.92rem; line-height:1.7;">${esc(body)}</p>
      <div style="text-align:right; margin-top:24px; font-size:0.86rem;">
        <strong>Dr. Meenakshi Pant</strong><br/><span style="color:var(--ink-muted);">Principal</span>
      </div>`;
    document.getElementById('docModal').classList.add('open');
  }

  function showLb(i) {
    if (!galCache.length) return;
    lbIdx = (i + galCache.length) % galCache.length;
    const item = galCache[lbIdx];
    document.getElementById('lbImg').src = item.src;
    document.getElementById('lbCaption').textContent = `${item.title} — ${item.category}`;
    document.getElementById('lbModal').classList.add('open');
  }

  function setAdminOpen(open) {
    document.getElementById('adminDrawer').classList.toggle('open', open);
    document.getElementById('adminBackdrop').classList.toggle('open', open);
    document.getElementById('aLogin').style.display = loggedIn ? 'none' : 'block';
    document.getElementById('aDash').style.display = loggedIn ? 'block' : 'none';
    document.getElementById('aLogout').style.display = loggedIn ? 'inline-flex' : 'none';
    if (open) renderAdmin();
  }

  function readImg(file, cb) {
    if (!file || !file.type.startsWith('image/')) return cb(null);
    if (file.size > MAX_IMG_BYTES) { toast('Image max 750 KB allowed.'); return cb(null); }
    const r = new FileReader();
    r.onload = () => cb(typeof r.result === 'string' ? r.result : null);
    r.readAsDataURL(file);
  }

  function initObservers() {
    const line = document.getElementById('scrollLine');
    const nav = document.getElementById('pillNav');
    const revealTargets = Array.from(document.querySelectorAll('.reveal, .reveal-scale, .stagger'));

    function revealVisible() {
      const limit = window.innerHeight + 160;
      revealTargets.forEach((el) => {
        if (el.classList.contains('in-view')) return;
        if (el.getBoundingClientRect().top <= limit) {
          el.classList.add('in-view');
        }
      });
    }

    document.documentElement.classList.add('js-reveal');
    revealVisible();

    const ro = new IntersectionObserver((entries, obs) => {
      entries.forEach((en) => {
        if (en.isIntersecting) { en.target.classList.add('in-view'); obs.unobserve(en.target); }
      });
    }, { threshold: 0.01, rootMargin: '0px 0px 180px 0px' });
    revealTargets.forEach((el) => {
      if (!el.classList.contains('in-view')) ro.observe(el);
    });

    window.addEventListener('scroll', () => {
      const y = window.scrollY;
      const max = document.documentElement.scrollHeight - window.innerHeight;
      line.style.width = max > 0 ? `${(y / max) * 100}%` : '0%';
      nav.classList.toggle('scrolled', y > 30);
      revealVisible();
    }, { passive: true });

    const co = new IntersectionObserver((entries, obs) => {
      entries.forEach((en) => {
        if (!en.isIntersecting) return;
        const el = en.target;
        const target = parseInt(el.dataset.count, 10);
        const suf = el.dataset.suffix || '';
        const t0 = performance.now();
        const step = (now) => {
          const p = Math.min(1, (now - t0) / 1000);
          el.textContent = Math.round((1 - Math.pow(1 - p, 3)) * target) + suf;
          if (p < 1) requestAnimationFrame(step);
        };
        requestAnimationFrame(step);
        obs.unobserve(el);
      });
    }, { threshold: 0.4 });
    document.querySelectorAll('[data-count]').forEach((el) => co.observe(el));
  }

  function initEvents() {
    document.getElementById('anDate').value = new Date().toISOString().slice(0, 10);

    // Mobile menu
    const mMenu = document.getElementById('mobileMenu');
    const mBack = document.getElementById('mobileBackdrop');
    const toggleMobile = (o) => { mMenu.classList.toggle('open', o); mBack.classList.toggle('open', o); };
    document.getElementById('burgerBtn').addEventListener('click', () => toggleMobile(true));
    document.getElementById('mobileClose').addEventListener('click', () => toggleMobile(false));
    mBack.addEventListener('click', () => toggleMobile(false));
    mMenu.querySelectorAll('a, button[data-open-admin]').forEach((el) => el.addEventListener('click', () => toggleMobile(false)));

    // Fee estimator
    document.getElementById('wingSelector').addEventListener('click', (e) => {
      const btn = e.target.closest('.calc-choice');
      if (!btn) return;
      document.querySelectorAll('.calc-choice').forEach((b) => b.classList.toggle('active', b === btn));
      estWing = btn.dataset.wing;
      estBase = parseInt(btn.dataset.fee, 10);
      updateEstimate();
    });
    ['optTransport', 'optSibling', 'optClub'].forEach((id) => document.getElementById(id).addEventListener('change', updateEstimate));
    document.getElementById('applyEstimateBtn').addEventListener('click', () => {
      document.getElementById('fClass').value = estWing;
      const total = document.getElementById('calcMonthlyTotal').textContent;
      document.getElementById('fNote').value = `Fee Estimator selection: ${estWing} (${total}/month estimated). Please share campus tour slots.`;
      document.getElementById('admissions').scrollIntoView({ behavior: 'smooth' });
      toast('Estimate added to inquiry form!');
    });

    // Accordion
    document.getElementById('disclosureAccordion').addEventListener('click', (e) => {
      const trg = e.target.closest('.acc-trigger');
      if (!trg) return;
      const item = trg.parentElement;
      const isOpen = item.classList.contains('open');
      document.querySelectorAll('#disclosureAccordion .acc-item').forEach((i) => i.classList.remove('open'));
      if (!isOpen) item.classList.add('open');
    });

    // Filters
    document.getElementById('noticeFilters').addEventListener('click', (e) => {
      const b = e.target.closest('[data-filter]');
      if (!b) return;
      noticeFilter = b.dataset.filter;
      document.querySelectorAll('#noticeFilters .filter-btn').forEach((x) => x.classList.toggle('active', x === b));
      renderNotices();
    });
    document.getElementById('galleryFilters').addEventListener('click', (e) => {
      const b = e.target.closest('[data-gfilter]');
      if (!b) return;
      galFilter = b.dataset.gfilter;
      document.querySelectorAll('#galleryFilters .filter-btn').forEach((x) => x.classList.toggle('active', x === b));
      renderGallery();
    });

    // Admission form
    document.getElementById('admissionForm').addEventListener('submit', (e) => {
      e.preventDefault();
      const s = document.getElementById('fStudent').value.trim();
      const p = document.getElementById('fParent').value.trim();
      const ph = document.getElementById('fPhone').value.replace(/\D/g, '');
      const cl = document.getElementById('fClass').value;
      const note = document.getElementById('fNote').value.trim();
      ['eStudent', 'eParent', 'ePhone', 'eClass'].forEach((id) => { document.getElementById(id).textContent = ''; });
      let ok = true;
      if (s.length < 2) { document.getElementById('eStudent').textContent = 'Enter student name.'; ok = false; }
      if (p.length < 2) { document.getElementById('eParent').textContent = 'Enter parent name.'; ok = false; }
      if (ph.length !== 10) { document.getElementById('ePhone').textContent = 'Enter 10-digit mobile.'; ok = false; }
      if (!cl) { document.getElementById('eClass').textContent = 'Select a class wing.'; ok = false; }
      if (!ok) return;
      state.inquiries.unshift({ id: 'dq' + Date.now(), studentName: s, parentName: p, phone: ph, className: cl, note, date: new Date().toISOString().slice(0, 10), status: 'New' });
      saveState();
      renderAdmin();
      e.target.reset();
      const msg = document.getElementById('fStatus');
      msg.className = 'f-msg ok';
      msg.textContent = `Thank you, ${p}! Inquiry saved — open Staff Admin to view it live.`;
      toast('Admission inquiry submitted!');
    });

    // Admin drawer
    document.getElementById('adminClose').addEventListener('click', () => setAdminOpen(false));
    document.getElementById('adminBackdrop').addEventListener('click', () => setAdminOpen(false));
    document.getElementById('aSignIn').addEventListener('click', () => { loggedIn = true; setAdminOpen(true); toast('Signed into Staff Admin.'); });
    document.getElementById('aLogout').addEventListener('click', () => { loggedIn = false; setAdminOpen(true); });
    document.querySelectorAll('[data-atab]').forEach((b) => b.addEventListener('click', () => {
      document.querySelectorAll('[data-atab]').forEach((x) => x.classList.toggle('active', x === b));
      document.querySelectorAll('.a-pane').forEach((p) => p.classList.toggle('active', p.id === 'pane-' + b.dataset.atab));
    }));
    document.querySelectorAll('[data-ajump]').forEach((b) => b.addEventListener('click', () => {
      document.querySelector(`[data-atab="${b.dataset.ajump}"]`).click();
    }));

    document.getElementById('aNoticeForm').addEventListener('submit', (e) => {
      e.preventDefault();
      state.notices.unshift({
        id: 'd' + Date.now(),
        ref: 'DCA/BUL/26-27/' + Math.floor(50 + Math.random() * 900),
        title: document.getElementById('anTitle').value.trim(),
        category: document.getElementById('anCat').value,
        date: document.getElementById('anDate').value,
        desc: document.getElementById('anDesc').value.trim(),
        isNew: true
      });
      saveState(); refreshAll(); e.target.reset();
      document.getElementById('anDate').value = new Date().toISOString().slice(0, 10);
      toast('Notice published live!');
    });

    document.getElementById('aGalForm').addEventListener('submit', (e) => {
      e.preventDefault();
      const title = document.getElementById('agTitle').value.trim();
      const category = document.getElementById('agCat').value;
      const preset = document.getElementById('agPreset').value;
      const file = document.getElementById('agFile').files[0];
      const done = (src) => { state.gallery.unshift({ id: 'dg' + Date.now(), title, category, src }); saveState(); refreshAll(); e.target.reset(); toast('Photo added!'); };
      file ? readImg(file, (u) => done(u || preset)) : done(preset);
    });

    document.getElementById('aBrandForm').addEventListener('submit', (e) => {
      e.preventDefault();
      const file = document.getElementById('abLogo').files[0];
      const done = (logo) => {
        state.branding.schoolName = document.getElementById('abName').value.trim();
        state.branding.city = document.getElementById('abCity').value.trim();
        state.branding.affiliation = document.getElementById('abAffl').value.trim();
        state.branding.schoolCode = document.getElementById('abCode').value.trim();
        state.branding.phone = document.getElementById('abPhone').value.trim();
        state.branding.email = document.getElementById('abEmail').value.trim();
        state.branding.bannerText = document.getElementById('abBanner').value.trim();
        if (logo) state.branding.logoDataUrl = logo;
        saveState(); refreshAll(); document.getElementById('abLogo').value = '';
        toast('School branding updated!');
      };
      file ? readImg(file, done) : done(null);
    });

    document.getElementById('resetBtn').addEventListener('click', () => {
      if (!confirm('Reset demo data to defaults?')) return;
      state = clone(DEFAULTS); localStorage.removeItem(KEY); refreshAll(); toast('Demo reset.');
    });

    document.getElementById('csvBtn').addEventListener('click', () => {
      const rows = [['Student', 'Parent', 'Phone', 'Class', 'Date', 'Note'], ...state.inquiries.map((q) => [q.studentName, q.parentName, q.phone, q.className, q.date, q.note || ''])];
      const csv = rows.map((r) => r.map((c) => `"${String(c).replace(/"/g, '""')}"`).join(',')).join('\r\n');
      const a = document.createElement('a');
      a.href = URL.createObjectURL(new Blob([csv], { type: 'text/csv;charset=utf-8;' }));
      a.download = 'academy-inquiries.csv'; a.click();
      toast('CSV exported!');
    });

    document.getElementById('printBtn').addEventListener('click', () => window.print());
    document.getElementById('lbPrev').addEventListener('click', () => showLb(lbIdx - 1));
    document.getElementById('lbNext').addEventListener('click', () => showLb(lbIdx + 1));

    document.addEventListener('click', (e) => {
      if (e.target.closest('[data-open-admin]')) { setAdminOpen(true); return; }
      const c = e.target.closest('[data-close]'); if (c) { document.getElementById(c.dataset.close).classList.remove('open'); return; }
      const n = e.target.closest('[data-notice]');
      if (n) { const f = state.notices.find((x) => x.id === n.dataset.notice); if (f) openDoc(f.title, f.ref, fmtDate(f.date), f.desc); return; }
      const d = e.target.closest('[data-doc]');
      if (d && DOCS[d.dataset.doc]) { const t = DOCS[d.dataset.doc]; openDoc(t.title, t.ref, fmtDate(new Date().toISOString().slice(0, 10)), t.body); return; }
      const l = e.target.closest('[data-lb]'); if (l) { showLb(parseInt(l.dataset.lb, 10)); return; }
      const dn = e.target.closest('[data-del-n]'); if (dn) { state.notices = state.notices.filter((x) => x.id !== dn.dataset.delN); saveState(); refreshAll(); return; }
      const dq = e.target.closest('[data-del-q]'); if (dq) { state.inquiries = state.inquiries.filter((x) => x.id !== dq.dataset.delQ); saveState(); renderAdmin(); return; }
      const dg = e.target.closest('[data-del-g]'); if (dg) { state.gallery = state.gallery.filter((x) => x.id !== dg.dataset.delG); saveState(); refreshAll(); return; }
      if (e.target.classList.contains('backdrop')) e.target.classList.remove('open');
    });

    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape') {
        document.querySelectorAll('.backdrop.open').forEach((m) => m.classList.remove('open'));
        setAdminOpen(false);
      }
    });
  }

  refreshAll();
  updateEstimate();
  initObservers();
  initEvents();
})();
