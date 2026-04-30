const LAWYERS = [
  {
    id: 0,
    init: 'AK',
    grad: 'linear-gradient(135deg,#0f0f24,#8c1f1f)',
    name: 'Adv. Anika Kapoor',
    title: 'Senior Advocate | High Court',
    yrs: 14,
    court: 'Bombay High Court',
    area: 'property',
    fee: 'Rs 3,000',
    feeSub: '/hr',
    tags: ['Property Law', 'Tenant Rights', 'Civil Disputes'],
    rating: 4.9,
    reviews: 142,
    match: 96,
    about: 'Senior advocate focused on property, tenancy, and civil disputes with extensive courtroom experience.'
  },
  {
    id: 1,
    init: 'RS',
    grad: 'linear-gradient(135deg,#1a3a2e,#2d6a4f)',
    name: 'Adv. Rajan Sharma',
    title: 'Partner | 22 Years',
    yrs: 22,
    court: 'Supreme Court of India',
    area: 'labour',
    fee: 'Rs 5,000',
    feeSub: '/hr',
    tags: ['Labour Law', 'Employment', 'Corporate HR'],
    rating: 4.8,
    reviews: 213,
    match: 91,
    about: 'Labour and employment specialist with top-tier litigation experience across Supreme Court and High Courts.'
  },
  {
    id: 2,
    init: 'PM',
    grad: 'linear-gradient(135deg,#2a1a3a,#5a2d8a)',
    name: 'Adv. Priya Mehta',
    title: 'Advocate | 8 Years',
    yrs: 8,
    court: 'Mumbai District Court',
    area: 'family',
    fee: 'Rs 2,000',
    feeSub: '/hr',
    tags: ['Family Law', 'Divorce', 'Child Custody'],
    rating: 4.7,
    reviews: 96,
    match: 87,
    about: 'Family law advocate known for calm strategy in divorce, custody, and succession cases.'
  },
  {
    id: 3,
    init: 'VK',
    grad: 'linear-gradient(135deg,#2e2a1a,#8a6a1c)',
    name: 'Adv. Varun Kumar',
    title: 'Criminal Defence Specialist',
    yrs: 17,
    court: 'Delhi High Court',
    area: 'criminal',
    fee: 'Rs 4,500',
    feeSub: '/hr',
    tags: ['Criminal Law', 'Bail', 'FIR Defence'],
    rating: 4.9,
    reviews: 178,
    match: 89,
    about: 'Criminal defence advocate with strong record in bail, trial strategy, and white-collar matters.'
  },
  {
    id: 4,
    init: 'NR',
    grad: 'linear-gradient(135deg,#1a2e3a,#1c6a8b)',
    name: 'Adv. Neha Rao',
    title: 'Corporate Counsel | 11 Years',
    yrs: 11,
    court: 'NCLT and High Courts',
    area: 'corporate',
    fee: 'Rs 4,000',
    feeSub: '/hr',
    tags: ['Corporate Law', 'Contracts', 'M&A'],
    rating: 4.6,
    reviews: 84,
    match: 82,
    about: 'Corporate counsel advising startups and enterprises on contracts, compliance, and transactions.'
  },
  {
    id: 5,
    init: 'AR',
    grad: 'linear-gradient(135deg,#1a3a1a,#2d8a4a)',
    name: 'Adv. Amit Rastogi',
    title: 'Cyber and IT Law Expert',
    yrs: 9,
    court: 'Cyber Appellate Tribunal',
    area: 'cyber',
    fee: 'Rs 3,500',
    feeSub: '/hr',
    tags: ['Cyber Law', 'Online Fraud', 'Data Protection'],
    rating: 4.8,
    reviews: 67,
    match: 94,
    about: 'Cyber law specialist handling online fraud, data protection, and IT Act related disputes.'
  }
];

const STEPS = [
  {
    res: () => 'Thank you for sharing that. Please tell me when this started and what documents you have.',
    prog: 1,
    label: 'Q1 of 2 - Gathering details'
  },
  {
    res: () => 'Helpful. What outcome do you want, and which city are you in? I will now show matched lawyers.',
    prog: 2,
    label: 'Q2 of 2 - Clarifying goals',
    showLawyers: true
  },
  {
    res: () => 'Case analysis complete. Recommended first step: send a formal legal notice, then consult a matched lawyer.',
    prog: 3,
    label: 'Analysis complete'
  }
];

let chatStep = 0;
let lawyersLoaded = false;
let matchedLawyers = [];
let matchedIssueType = '';
let chatHistory = [];
// Node backend (auth, chat storage, lawyer management)
const API_BASE = window.NYAYA_API_BASE || 'http://localhost:5001/api';
// Python backend (AI queries, lawyer recommendations)
const AI_API_BASE = window.NYAYA_AI_API_BASE || 'http://localhost:3000';

// ── Chat persistence (silent, only when logged in) ────────────────────────────
let _activeChatId = null;

async function ensureChatSession() {
  const token = localStorage.getItem('authToken');
  if (!token) return null; // not logged in — skip silently
  if (_activeChatId) return _activeChatId;
  try {
    const res = await fetch(API_BASE + '/chat/start', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', 'Authorization': 'Bearer ' + token },
      body: JSON.stringify({ title: 'Chat ' + new Date().toLocaleDateString() })
    });
    if (!res.ok) return null;
    const data = await res.json();
    _activeChatId = data.chat?.chatId || null;
    return _activeChatId;
  } catch (e) {
    return null; // backend unavailable — chat still works, just not saved
  }
}

async function persistMessage(sender, text) {
  const token = localStorage.getItem('authToken');
  if (!token || !_activeChatId) return;
  try {
    await fetch(API_BASE + '/chat/message', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', 'Authorization': 'Bearer ' + token },
      body: JSON.stringify({ chatId: _activeChatId, sender, messageText: text })
    });
  } catch (e) { /* silent — don't break the chat UI */ }
}

// ── Check if current chat has an accepted lawyer and show banner ──────────────
async function checkAssignedLawyer() {
  const token = localStorage.getItem('authToken');
  if (!token || !_activeChatId) return;

  try {
    // Get user's cases and find one linked to this chat
    const res = await fetch(API_BASE + '/case', {
      headers: { 'Authorization': 'Bearer ' + token }
    });
    if (!res.ok) return;
    const data = await res.json();
    const cases = data.cases || [];

    // Find a case with an accepted/in_progress lawyer
    const activeCase = cases.find(c =>
      c.assignmentStatus === 'in_progress' || c.assignmentStatus === 'assigned'
    );

    if (!activeCase || !activeCase.lawyerName) return;

    showAssignedLawyerBanner(activeCase.lawyerName, activeCase.assignmentStatus);
  } catch (e) { /* silent */ }
}

function showAssignedLawyerBanner(lawyerName, status) {
  // Don't show if already shown
  if (qs('assigned-lawyer-banner')) return;

  const msgs = qs('msgs');
  if (!msgs) return;

  const statusText = status === 'in_progress' ? 'accepted your case' : 'has been assigned to your case';
  const banner = document.createElement('div');
  banner.id = 'assigned-lawyer-banner';
  banner.style.cssText = 'margin:12px 0;padding:13px 16px;background:rgba(45,106,79,.1);border:1px solid rgba(45,106,79,.25);border-radius:11px;display:flex;align-items:center;gap:11px;';
  banner.innerHTML =
    '<div style="width:36px;height:36px;border-radius:50%;background:linear-gradient(135deg,#1a3a2e,#2d6a4f);display:flex;align-items:center;justify-content:center;font-family:\'Libre Baskerville\',serif;font-weight:700;font-size:.75rem;color:#fff;flex-shrink:0;">' +
    lawyerName.replace(/^Adv\.\s*/i, '').trim().split(' ').map(p => p[0]).join('').slice(0, 2).toUpperCase() +
    '</div>' +
    '<div style="flex:1;">' +
    '<div style="font-size:.82rem;font-weight:600;color:#2d6a4f;">' + (lawyerName.startsWith('Adv.') ? lawyerName : 'Adv. ' + lawyerName) + ' ' + statusText + '</div>' +
    '<div style="font-size:.72rem;color:var(--muted);margin-top:2px;">Your case summary has been shared. They will contact you shortly.</div>' +
    '</div>' +
    '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="#2d6a4f" stroke-width="2"><path d="M22 11.08V12a10 10 0 11-5.93-9.14"/><polyline points="22 4 12 14.01 9 11.01"/></svg>';

  // Insert at top of messages
  msgs.insertBefore(banner, msgs.firstChild);
}

function qs(id) {
  return document.getElementById(id);
}

async function apiPost(path, payload) {
  const response = await fetch(API_BASE + path, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json'
    },
    body: JSON.stringify(payload)
  });

  let data = null;
  try {
    data = await response.json();
  } catch (error) {
    data = null;
  }

  if (!response.ok) {
    const detail = data?.detail;
    let message = 'Request failed. Please try again.';

    if (typeof detail === 'string' && detail.trim()) {
      message = detail;
    } else if (Array.isArray(detail) && detail.length) {
      const first = detail[0];
      if (typeof first === 'string' && first.trim()) {
        message = first;
      } else if (first && typeof first === 'object') {
        const loc = Array.isArray(first.loc) ? first.loc.join('.') : '';
        const msg = typeof first.msg === 'string' ? first.msg : '';
        message = [loc, msg].filter(Boolean).join(': ') || JSON.stringify(first);
      }
    } else if (detail && typeof detail === 'object') {
      message = detail.message || JSON.stringify(detail);
    }

    throw new Error(message);
  }

  return data;
}

// AI backend (Python/FastAPI) — /ask, /recommend-lawyers, /summarize
async function aiPost(path, payload) {
  const response = await fetch(AI_API_BASE + path, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload)
  });

  let data = null;
  try { data = await response.json(); } catch (e) { data = null; }

  if (!response.ok) {
    const detail = data?.detail;
    throw new Error(typeof detail === 'string' ? detail : 'AI request failed. Please try again.');
  }

  return data;
}

function getStoredUser() {
  try {
    return JSON.parse(localStorage.getItem('nyayaUser') || 'null');
  } catch (error) {
    return null;
  }
}

function updateStoredUser(patch) {
  const current = getStoredUser() || {};
  const next = { ...current, ...patch };
  localStorage.setItem('nyayaUser', JSON.stringify(next));
  return next;
}

function logOutUser() {
  localStorage.removeItem('nyayaUser');
  window.location.href = 'login.html';
}

function hydrateAuthNav() {
  const loginLink = qs('nl-login');
  if (!loginLink) return;

  const user = getStoredUser();
  const navLinks = document.querySelector('.nav-links');
  const existingLogout = qs('nl-logout');
  const existingDash = qs('nl-lawyer-dash');
  if (existingLogout) existingLogout.remove();
  if (existingDash) existingDash.remove();

  if (!user || !user.email) {
    loginLink.textContent = 'Login';
    loginLink.href = 'login.html';
    return;
  }

  const firstName = (user.name || user.email.split('@')[0]).trim().split(' ')[0];
  loginLink.textContent = 'Hi, ' + firstName;
  loginLink.href = 'profile.html';

  if (!navLinks) return;

  // Add "Dashboard" link for lawyers
  if (user.role === 'lawyer') {
    const dashLink = document.createElement('a');
    dashLink.id = 'nl-lawyer-dash';
    dashLink.href = 'lawyer/lawyer-dashboard.html';
    dashLink.textContent = 'Dashboard';
    navLinks.appendChild(dashLink);
  }

  const logoutLink = document.createElement('a');
  logoutLink.id = 'nl-logout';
  logoutLink.href = '#';
  logoutLink.textContent = 'Logout';
  logoutLink.addEventListener('click', (event) => {
    event.preventDefault();
    logOutUser();
  });
  navLinks.appendChild(logoutLink);
}

function setActiveNav() {
  const path = window.location.pathname.toLowerCase();
  const map = {
    'home.html': 'nl-home',
    'chat.html': 'nl-chat-page',
    'lawyers.html': 'nl-list-page',
    'login.html': 'nl-login'
  };
  const key = Object.keys(map).find((k) => path.endsWith(k));
  if (!key) return;
  const el = qs(map[key]);
  if (el) el.classList.add('on');
}

function go(pageId) {
  const route = {
    home: 'home.html',
    'chat-page': 'chat.html',
    'list-page': 'lawyers.html',
    'profile-page': 'profile.html',
    'auth-page': 'login.html'
  }[pageId] || 'home.html';
  window.location.href = route;
}

function switchAuth(mode) {
  const signInForm = qs('signin-form');
  const signUpForm = qs('signup-form');
  const message = qs('auth-message');

  if (!signInForm || !signUpForm) return;

  if (mode === 'signup') {
    signUpForm.classList.remove('hidden');
    signInForm.classList.add('hidden');
  } else {
    signInForm.classList.remove('hidden');
    signUpForm.classList.add('hidden');
  }

  if (message) {
    message.textContent = '';
    message.classList.remove('success');
  }
}

async function handleSignIn(event) {
  event.preventDefault();
  const email = qs('signin-email')?.value.trim();
  const password = qs('signin-password')?.value;
  const message = qs('auth-message');
  const form = qs('signin-form');
  const submitBtn = form?.querySelector('button[type="submit"]');
  if (!message) return;

  if (!email || !password) {
    message.textContent = 'Please enter both email and password.';
    message.classList.remove('success');
    return;
  }

  if (submitBtn) {
    submitBtn.disabled = true;
    submitBtn.textContent = 'Signing in...';
  }

  try {
    const data = await apiPost('/auth/login', { email, password });
    console.log('🔐 Login response:', data);

    // Store JWT token (CRITICAL)
    if (data.token) {
      localStorage.setItem('authToken', data.token);
      console.log('✅ authToken stored:', data.token.substring(0, 20) + '...');
    }

    // Store user info
    if (data.user) {
      localStorage.setItem('nyayaUser', JSON.stringify(data.user));
      localStorage.setItem('nyayaRole', data.user.role || 'consumer');
      console.log('✅ User stored:', data.user.email, 'Role:', data.user.role);
    }

    message.textContent = 'Signed in successfully. Redirecting...';
    message.classList.add('success');

    // Redirect based on role
    const redirectUrl = (data.user?.role === 'lawyer')
      ? 'lawyer/lawyer-dashboard.html'
      : 'chat.html';
    console.log('🔄 Redirecting to:', redirectUrl);

    setTimeout(() => {
      window.location.href = redirectUrl;
    }, 900);
  } catch (error) {
    console.error('❌ Login error:', error);
    message.textContent = error.message || 'Unable to sign in right now.';
    message.classList.remove('success');
  } finally {
    if (submitBtn) {
      submitBtn.disabled = false;
      submitBtn.textContent = 'Sign In';
    }
  }
}

async function handleSignUp(event) {
  event.preventDefault();
  const name = qs('signup-name')?.value.trim();
  const email = qs('signup-email')?.value.trim();
  const password = qs('signup-password')?.value;
  const message = qs('auth-message');
  const form = qs('signup-form');
  const submitBtn = form?.querySelector('button[type="submit"]');
  if (!message) return;

  if (!name || !email || !password) {
    message.textContent = 'Please fill all fields to create your account.';
    message.classList.remove('success');
    return;
  }

  if (submitBtn) {
    submitBtn.disabled = true;
    submitBtn.textContent = 'Creating...';
  }

  try {
    const data = await apiPost('/auth/register', { name, email, password });
    console.log('🔐 Registration response:', data);

    // Store JWT token (CRITICAL)
    if (data.token) {
      localStorage.setItem('authToken', data.token);
      console.log('✅ authToken stored:', data.token.substring(0, 20) + '...');
    }

    // Store user info
    if (data.user) {
      localStorage.setItem('nyayaUser', JSON.stringify(data.user));
      localStorage.setItem('nyayaRole', data.user.role || 'consumer');
      console.log('✅ User stored:', data.user.email, 'Role:', data.user.role);
    }

    message.textContent = 'Account created. Redirecting...';
    message.classList.add('success');

    // Redirect based on role
    const redirectUrl = (data.user?.role === 'lawyer')
      ? 'lawyer/lawyer-dashboard.html'
      : 'chat.html';
    console.log('🔄 Redirecting to:', redirectUrl);

    setTimeout(() => {
      window.location.href = redirectUrl;
    }, 900);
  } catch (error) {
    console.error('❌ Registration error:', error);
    message.textContent = error.message || 'Unable to create account right now.';
    message.classList.remove('success');
  } finally {
    if (submitBtn) {
      submitBtn.disabled = false;
      submitBtn.textContent = 'Create Account';
    }
  }
}

function goChat(prefill) {
  window.location.href = 'chat.html?prefill=' + encodeURIComponent(prefill || '');
}

async function sendMsg() {
  const inp = qs('inp');
  const chips = qs('chips');
  if (!inp) return;

  const txt = inp.value.trim();
  if (!txt) return;

  if (txt.length < 3) {
    addMsg('u', txt);
    addMsg('ai', 'Please enter at least 3 characters so I can understand your legal issue.');
    inp.value = '';
    inp.focus();
    return;
  }

  const sendButton = document.querySelector('.send-btn');
  inp.value = '';
  inp.disabled = true;
  if (sendButton) sendButton.disabled = true;
  if (chips) chips.style.display = 'none';

  addMsg('u', txt);
  const history = chatHistory.slice();
  chatHistory.push(txt);

  // Ensure a chat session exists (silent, only when logged in)
  await ensureChatSession();
  persistMessage('user', txt);
  // Check if a lawyer has accepted and show banner
  checkAssignedLawyer();

  addTyping();
  try {
    const data = await aiPost('/ask', { query: txt, history });
    removeTyping();
    const aiAnswer = data?.answer || 'I could not generate a response right now.';
    addMsg('ai', aiAnswer);

    // Save AI reply too
    persistMessage('ai', aiAnswer);

    matchedIssueType = data?.issue_type || '';
    matchedLawyers = Array.isArray(data?.lawyers) ? data.lawyers : [];

    updateLawyers(txt).catch(() => { });

    if (Array.isArray(data?.sources) && data.sources.length) {
      addMsg('ai', 'Sources: ' + data.sources.join(', '));
    }

    const s = STEPS[Math.min(chatStep, STEPS.length - 1)];
    setProgress(s.prog, s.label);
    if (s.showLawyers && !lawyersLoaded) {
      lawyersLoaded = true;
      setTimeout(loadLawyers, 350);
    }
    chatStep += 1;
  } catch (error) {
    removeTyping();
    addMsg('ai', 'Unable to reach backend: ' + (error.message || 'Please try again in a moment.'));
  } finally {
    inp.disabled = false;
    if (sendButton) sendButton.disabled = false;
    inp.focus();
  }
}

function addMsg(role, text) {
  const area = qs('msgs');
  if (!area) return;
  const node = document.createElement('div');
  node.className = 'msg ' + role;
  const html = text.replace(/\n/g, '<br>');
  node.innerHTML = '<div class="m-av">' + (role === 'ai' ? 'N' : 'U') + '</div><div class="bubble">' + html + '</div>';
  area.appendChild(node);
  area.scrollTop = area.scrollHeight;
}

function addTyping() {
  const area = qs('msgs');
  if (!area) return;
  const node = document.createElement('div');
  node.className = 'msg ai';
  node.id = 'typing';
  node.innerHTML = '<div class="m-av">N</div><div class="bubble"><div class="typing-dots"><span></span><span></span><span></span></div></div>';
  area.appendChild(node);
  area.scrollTop = area.scrollHeight;
}

function removeTyping() {
  const typing = qs('typing');
  if (typing) typing.remove();
}

function setProgress(step, label) {
  const lab = qs('spLabel');
  if (lab) lab.textContent = label;
  ['sp1', 'sp2', 'sp3'].forEach((id, i) => {
    const el = qs(id);
    if (!el) return;
    el.className = 'sp-dot' + (i + 1 < step ? ' done' : i + 1 === step ? ' active' : '');
  });
}

function getLawyerContainer() {
  return qs('lawyer-list') || qs('panelBody');
}

function renderLawyers(list, issueType) {
  const body = getLawyerContainer();
  const sub = qs('panelSub');
  const empty = qs('emptyState');
  if (!body) return;
  if (empty) empty.remove();
  if (sub) {
    const label = issueType ? issueType.replace(/\b\w/g, (m) => m.toUpperCase()) : 'Your case';
    sub.textContent = list.length ? list.length + ' lawyers matched to ' + label : 'No lawyers found';
  }

  body.innerHTML = '';

  if (!list.length) {
    body.innerHTML = '<div class="empty-state" style="padding:18px;">No lawyers found for this case yet.</div>';
    return;
  }

  list.forEach((l, i) => {
    const id = typeof l.id === 'number' ? l.id : i;
    const title = l.title || l.specialization || 'Lawyer';
    const grad = l.grad || 'linear-gradient(135deg,#1a1a2a,#4b2a6a)';
    const init = l.init || (l.name ? l.name.split(' ').map((part) => part[0]).join('').slice(0, 2) : 'LA');
    const match = l.match || l.rating || 90;
    const tags = Array.isArray(l.tags) && l.tags.length ? l.tags : [l.specialization || 'Legal Advice'];
    const court = l.court || l.location || 'Online Consultation';

    // Determine correct profile link
    let profileHref;
    if (l.isFromDb && l.dbId) {
      profileHref = 'db:' + l.dbId;
    } else if (typeof id === 'number' && !isNaN(id)) {
      profileHref = String(id);
    } else {
      profileHref = '0';
    }
    const viewButton = '<button class="pl-cta" data-href="' + profileHref + '">View</button>';
    // "Send to Lawyer" — only show when user is logged in and has an active chat
    const lawyerKey = l.isFromDb && l.dbId ? 'db:' + l.dbId : 'static:' + id;
    const sendBtn = '<button class="pl-send" data-lawyerkey="' + lawyerKey + '" title="Send your case summary to this lawyer" style="margin-left:6px;padding:5px 11px;background:var(--gold);color:var(--navy);border:none;border-radius:6px;font-size:.69rem;font-weight:700;cursor:pointer;font-family:\'Sora\',sans-serif;transition:all .2s;">Send Case</button>';
    const card = document.createElement('div');
    card.className = 'p-lawyer';
    card.style.animationDelay = i * 200 + 'ms';
    card.innerHTML =
      '<div class="pl-top">' +
      '<div class="pl-av" style="background:' + grad + '">' + init + '</div>' +
      '<div><div class="pl-name">' + (l.name || 'Recommended Lawyer') + '</div><div class="pl-spec">' + title + '</div></div>' +
      '<div class="pl-pct">' + match + '%</div>' +
      '</div>' +
      '<div class="pl-tags">' + tags.slice(0, 3).map((t) => '<span class="pl-tag">' + t + '</span>').join('') + '</div>' +
      '<div class="pl-footer"><span class="pl-court">' + court + '</span><div style="display:flex;gap:4px;">' + viewButton + sendBtn + '</div></div>';
    body.appendChild(card);
  });
}

async function updateLawyers(query) {
  const body = getLawyerContainer();
  const sub = qs('panelSub');
  const empty = qs('emptyState');
  if (!body) return;

  if (empty) empty.remove();
  body.innerHTML = '<div class="empty-state" style="padding:18px;">Finding the best-matched lawyers...</div>';
  if (sub) sub.textContent = 'Matching lawyers to your case...';

  try {
    // Get AI recommendations from Python backend
    const aiData = await aiPost('/recommend-lawyers', { query });
    const aiLawyers = Array.isArray(aiData) ? aiData : [];

    // Also fetch DB lawyers and filter by matching specialization
    const dbLawyers = await fetchDbLawyers();
    const queryLower = query.toLowerCase();
    const matchingDb = dbLawyers.filter(l => {
      const spec = (l.tags?.[0] || l.area || '').toLowerCase();
      const specWords = spec.split(/\s+/);
      return specWords.some(w => w.length > 3 && queryLower.includes(w)) ||
        queryLower.includes(l.area) ||
        l.tags?.some(t => queryLower.includes(t.toLowerCase().split(' ')[0]));
    });

    // Merge: DB matches first (real lawyers), then AI suggestions
    matchedLawyers = [...matchingDb.slice(0, 3), ...aiLawyers].slice(0, 5);
  } catch (e) {
    matchedLawyers = [];
  }

  const issue = matchedLawyers.length
    ? (matchedLawyers[0].specialization || matchedLawyers[0].tags?.[0] || matchedIssueType || 'Your case')
    : matchedIssueType;
  renderLawyers(matchedLawyers, issue);
}

function useChip(el) {
  const inp = qs('inp');
  if (!inp || !el) return;
  inp.value = el.textContent;
  sendMsg();
}

// ── Lawyers grid (lawyers.html) — fetches from DB, falls back to hardcoded ──
let _dbLawyers = null; // cache

async function fetchDbLawyers() {
  if (_dbLawyers) return _dbLawyers;
  try {
    const res = await fetch(API_BASE + '/lawyer?limit=50');
    if (!res.ok) throw new Error('fetch failed');
    const data = await res.json();
    // Normalise DB lawyers to match the shape buildGrid expects
    _dbLawyers = (data.lawyers || []).map((l, i) => {
      const gradients = [
        'linear-gradient(135deg,#0f0f24,#8c1f1f)',
        'linear-gradient(135deg,#1a3a2e,#2d6a4f)',
        'linear-gradient(135deg,#2a1a3a,#5a2d8a)',
        'linear-gradient(135deg,#2e2a1a,#8a6a1c)',
        'linear-gradient(135deg,#1a2e3a,#1c6a8b)',
        'linear-gradient(135deg,#1a3a1a,#2d8a4a)',
      ];
      const name = l.user?.name || 'Advocate';
      const init = name.split(' ').map(p => p[0]).join('').slice(0, 2).toUpperCase();
      const spec = l.specialization || 'General';
      const areaMap = {
        'Property Law': 'property', 'Employment Law': 'labour', 'Family Law': 'family',
        'Criminal Law': 'criminal', 'Corporate Law': 'corporate', 'Cyber Law': 'cyber',
        'Labour Law': 'labour', 'Civil Law': 'property',
      };
      return {
        id: 'db-' + l.id,
        dbId: l.id,
        init,
        grad: gradients[i % gradients.length],
        name: name.startsWith('Adv.') ? name : 'Adv. ' + name,
        title: spec + (l.experienceYears ? ' | ' + l.experienceYears + ' Years' : ''),
        yrs: l.experienceYears || 0,
        court: l.user?.address || 'Online Consultation',
        area: areaMap[spec] || 'general',
        fee: l.hourlyRate ? '₹' + Number(l.hourlyRate).toLocaleString('en-IN') : 'On Request',
        feeSub: '/hr',
        tags: [spec],
        rating: parseFloat(l.avgRating) || 5.0,
        reviews: l.totalCases || 0,
        match: 90,
        about: l.bio || spec + ' specialist with ' + (l.experienceYears || 0) + ' years of experience.',
        isFromDb: true,
      };
    });
    return _dbLawyers;
  } catch (e) {
    _dbLawyers = [];
    return [];
  }
}

async function buildGrid(area) {
  const grid = qs('lawyersGrid');
  if (!grid) return;

  grid.innerHTML = '<div style="padding:40px;text-align:center;color:var(--muted);font-size:.85rem;">Loading lawyers...</div>';

  const dbLawyers = await fetchDbLawyers();
  // Merge: DB lawyers first, then hardcoded ones not already covered
  const combined = dbLawyers.length > 0
    ? [...dbLawyers, ...LAWYERS]
    : LAWYERS;

  const selected = area || 'all';
  const list = selected === 'all'
    ? combined
    : combined.filter((l) => l.area === selected || l.area === 'general');

  grid.innerHTML = '';

  if (list.length === 0) {
    grid.innerHTML = '<div style="padding:40px;text-align:center;color:var(--muted);">No lawyers found in this category yet.</div>';
    return;
  }

  list.forEach((l) => {
    const stars = '★'.repeat(Math.floor(l.rating)) + '☆'.repeat(5 - Math.floor(l.rating));
    const card = document.createElement('div');
    card.className = 'l-card';
    const profileHref = l.isFromDb
      ? 'db:' + l.dbId
      : String(l.id);
    card.innerHTML =
      '<div class="lc-top">' +
      '<div class="lc-head">' +
      '<div class="lc-av" style="background:' + l.grad + '">' + l.init + '</div>' +
      '<div><div class="lc-name">' + l.name + '</div><div class="lc-ttl">' + l.title + '</div></div>' +
      '<div class="lc-right"><div class="lc-stars">' + stars + '</div><div class="lc-cnt">' + l.reviews + ' cases</div></div>' +
      '</div>' +
      '<div class="lc-tags">' + l.tags.map((t) => '<span class="lc-tag">' + t + '</span>').join('') + '</div>' +
      '</div>' +
      '<div class="lc-bottom">' +
      '<div class="lc-meta">' + l.court + '</div>' +
      '<div style="display:flex;align-items:center;gap:14px">' +
      '<div class="lc-fee">' + l.fee + '<span>' + l.feeSub + '</span></div>' +
      '<button class="lc-view" data-href="' + profileHref + '">View Profile</button>' +
      '</div>' +
      '</div>';
    grid.appendChild(card);
  });
}

function filter(el, area) {
  document.querySelectorAll('.f-chip').forEach((chip) => chip.classList.remove('on'));
  if (el) el.classList.add('on');
  buildGrid(area);
}

async function loadLawyers() {
  if (matchedLawyers.length) {
    renderLawyers(matchedLawyers, matchedIssueType || 'Your case');
    return;
  }
  // No AI match yet — show DB lawyers first, then hardcoded fallback
  const dbLawyers = await fetchDbLawyers();
  const suggestions = dbLawyers.length > 0
    ? [...dbLawyers.slice(0, 3), ...LAWYERS.slice(0, Math.max(0, 3 - dbLawyers.length))]
    : LAWYERS.slice(0, 3);
  renderLawyers(suggestions, 'Suggested Lawyers');
}

// ── Send case summary to a lawyer ────────────────────────────────────────────
async function sendToLawyer(lawyerKey, btnEl) {
  const token = localStorage.getItem('authToken');

  if (!token) {
    showChatToast('Please log in to send your case to a lawyer.', 'error');
    return;
  }

  if (!_activeChatId) {
    showChatToast('Start chatting first — your conversation will be summarised and sent.', 'error');
    return;
  }

  // Disable button while working
  const origText = btnEl.textContent;
  btnEl.disabled = true;
  btnEl.textContent = 'Sending...';
  btnEl.style.opacity = '0.7';

  try {
    // Step 1 — generate case summary from the active chat
    const summaryRes = await fetch(API_BASE + '/case/generate-summary', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', 'Authorization': 'Bearer ' + token },
      body: JSON.stringify({ chatId: _activeChatId })
    });

    if (!summaryRes.ok) {
      const err = await summaryRes.json().catch(() => ({}));
      throw new Error(err.error || 'Could not generate case summary');
    }

    const summaryData = await summaryRes.json();
    const caseId = summaryData.caseSummary.caseId;

    // Step 2 — resolve DB lawyer id
    let dbLawyerId = null;
    if (lawyerKey.startsWith('db:')) {
      dbLawyerId = Number(lawyerKey.slice(3));
    } else {
      // Static/demo lawyer — can't assign without a real DB record
      showChatToast('This is a demo lawyer profile. Register a real lawyer account to receive cases.', 'error');
      btnEl.disabled = false;
      btnEl.textContent = origText;
      btnEl.style.opacity = '1';
      return;
    }

    // Step 3 — assign lawyer to the case
    const assignRes = await fetch(API_BASE + '/case/assign-lawyer', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', 'Authorization': 'Bearer ' + token },
      body: JSON.stringify({ caseId, lawyerId: dbLawyerId, notes: 'Sent from AI chat' })
    });

    if (!assignRes.ok) {
      const err = await assignRes.json().catch(() => ({}));
      throw new Error(err.error || 'Could not assign lawyer');
    }

    // Success
    btnEl.textContent = '✓ Sent';
    btnEl.style.background = 'var(--green, #2d6a4f)';
    btnEl.style.color = '#fff';
    btnEl.style.opacity = '1';
    showChatToast('Your case summary has been sent to the lawyer. They will review and accept it shortly.', 'success');

  } catch (e) {
    btnEl.disabled = false;
    btnEl.textContent = origText;
    btnEl.style.opacity = '1';
    showChatToast('Failed: ' + e.message, 'error');
  }
}

function showChatToast(msg, type) {
  // Remove existing toast
  const existing = document.getElementById('chat-toast');
  if (existing) existing.remove();

  const toast = document.createElement('div');
  toast.id = 'chat-toast';
  const bg = type === 'success' ? '#2d6a4f' : type === 'error' ? '#8c1f1f' : '#0f0f24';
  toast.style.cssText = 'position:fixed;bottom:28px;right:28px;background:' + bg + ';color:#fff;padding:13px 20px;border-radius:10px;font-family:\'Sora\',sans-serif;font-size:.82rem;font-weight:500;z-index:9999;box-shadow:0 8px 28px rgba(15,15,36,.3);max-width:340px;line-height:1.5;animation:slideUp .3s ease;';
  toast.textContent = msg;
  document.body.appendChild(toast);
  setTimeout(() => { if (toast.parentNode) toast.remove(); }, 5000);
}

function showListPage() {
  const listPage = qs('list-page');
  const profilePage = qs('profile-page');
  if (listPage) { listPage.classList.add('active'); }
  if (profilePage) { profilePage.classList.remove('active'); }
  window.scrollTo(0, 0);
}

function showProfilePage() {
  const listPage = qs('list-page');
  const profilePage = qs('profile-page');
  if (listPage) { listPage.classList.remove('active'); }
  if (profilePage) { profilePage.classList.add('active'); }
  window.scrollTo(0, 0);
}

function showProfile(id) {
  const l = LAWYERS.find((x) => x.id === Number(id)) || LAWYERS[0];
  const stars = '★'.repeat(Math.floor(l.rating)) + '☆'.repeat(5 - Math.floor(l.rating));

  qs('profHeader').innerHTML =
    '<button class="back-btn" onclick="showListPage()">← Back</button>' +
    '<div class="prof-av" style="background:' + l.grad + '">' + l.init + '</div>' +
    '<div><div class="prof-name">' + l.name + '</div><div class="prof-title">' + l.title + '</div>' +
    '<div class="prof-badges"><span class="pbadge pb-gold">Verified Advocate</span><span class="pbadge pb-green">' + l.yrs + '+ Years</span><span class="pbadge pb-gold">' + l.court + '</span></div></div>' +
    '<div class="prof-fee-block"><div class="prof-fee">' + l.fee + '</div><div class="prof-fee-lbl">per hour consultation</div><div class="prof-stars">' + stars + '</div><div class="prof-reviews">' + l.reviews + ' verified reviews</div></div>';

  qs('profMain').innerHTML =
    '<div class="prof-card"><div class="prof-section-title">About</div><p class="prof-about">' + l.about + '</p></div>' +
    '<div class="prof-card"><div class="prof-section-title">Specialisations</div><div class="spec-tags">' + l.tags.map((t) => '<span class="spec-tag">' + t + '</span>').join('') + '</div></div>' +
    '<div class="prof-card"><div class="prof-section-title">Client Reviews</div><div class="reviews">' +
    '<div class="review"><div class="rev-stars">★★★★★</div><p class="rev-text">"Clear advice and strong courtroom strategy."</p><div class="rev-author">- Verified Client</div></div>' +
    '<div class="review"><div class="rev-stars">★★★★☆</div><p class="rev-text">"Professional and responsive throughout the case."</p><div class="rev-author">- Verified Client</div></div>' +
    '</div></div>';

  qs('profSide').innerHTML =
    '<div class="side-card"><div class="side-card-title">Book a Consultation</div>' +
    '<button class="book-btn">Video Call - ' + l.fee + l.feeSub + '</button>' +
    '<button class="book-btn-out">Send a Message</button>' +
    '<div class="prof-stats">' +
    '<div class="ps"><div class="ps-num">' + l.yrs + '+</div><div class="ps-lbl">Yrs Experience</div></div>' +
    '<div class="ps"><div class="ps-num">' + l.reviews + '</div><div class="ps-lbl">Reviews</div></div>' +
    '<div class="ps"><div class="ps-num">' + l.rating + '</div><div class="ps-lbl">Rating</div></div>' +
    '<div class="ps"><div class="ps-num">48h</div><div class="ps-lbl">Response Time</div></div>' +
    '</div></div>' +
    '<div class="side-card"><div class="side-card-title">Need clarity first?</div><p style="font-size:.8rem;color:var(--muted);line-height:1.68;margin-bottom:14px">Use the AI consultation before booking to summarize your case.</p><button class="book-btn" onclick="window.location.href=\'chat.html\'">Start AI Consult</button></div>';

  showProfilePage();
}

async function showDbProfile(dbId) {
  const header = qs('profHeader');
  const main = qs('profMain');
  const side = qs('profSide');
  if (!header) return;

  header.innerHTML = '<div style="padding:40px;color:rgba(255,255,255,.5);font-size:.9rem;">Loading...</div>';
  main.innerHTML = '';
  side.innerHTML = '';
  showProfilePage();

  try {
    const res = await fetch(API_BASE + '/lawyer/profile/' + dbId);
    if (!res.ok) throw new Error('Lawyer not found');
    const data = await res.json();
    const l = data.lawyer;
    const user = l.User || {};

    const name = user.name ? (user.name.startsWith('Adv.') ? user.name : 'Adv. ' + user.name) : 'Advocate';
    const init = name.replace(/^Adv\.\s*/i, '').trim().split(' ').map(p => p[0]).join('').slice(0, 2).toUpperCase();
    const spec = l.specialization || 'Legal Consultant';
    const exp = l.experienceYears || 0;
    const rate = l.hourlyRate ? '₹' + Number(l.hourlyRate).toLocaleString('en-IN') : 'On Request';
    const rating = parseFloat(l.avgRating) || 5.0;
    const stars = '★'.repeat(Math.floor(rating)) + '☆'.repeat(5 - Math.floor(rating));
    const cases = l.totalCases || 0;
    const bio = l.bio || (spec + ' specialist with ' + exp + ' years of experience.');

    header.innerHTML =
      '<button class="back-btn" onclick="showListPage()">← Back</button>' +
      '<div class="prof-av" style="background:linear-gradient(135deg,#0f0f24,#8c1f1f)">' + init + '</div>' +
      '<div>' +
      '<div class="prof-name">' + name + '</div>' +
      '<div class="prof-title">' + spec + (exp ? ' | ' + exp + ' Years' : '') + '</div>' +
      '<div class="prof-badges">' +
      '<span class="pbadge pb-gold">Verified Advocate</span>' +
      (exp ? '<span class="pbadge pb-green">' + exp + '+ Years</span>' : '') +
      (l.barLicense ? '<span class="pbadge pb-gold">Bar: ' + l.barLicense + '</span>' : '') +
      '</div>' +
      '</div>' +
      '<div class="prof-fee-block">' +
      '<div class="prof-fee">' + rate + '</div>' +
      '<div class="prof-fee-lbl">per hour consultation</div>' +
      '<div class="prof-stars">' + stars + '</div>' +
      '<div class="prof-reviews">' + cases + ' cases handled</div>' +
      '</div>';

    main.innerHTML =
      '<div class="prof-card"><div class="prof-section-title">About</div><p class="prof-about">' + bio + '</p></div>' +
      '<div class="prof-card"><div class="prof-section-title">Specialisation</div><div class="spec-tags"><span class="spec-tag">' + spec + '</span></div></div>' +
      (user.email || user.phone || user.address ?
        '<div class="prof-card"><div class="prof-section-title">Contact</div>' +
        (user.email ? '<p class="prof-about"><strong>Email:</strong> ' + user.email + '</p>' : '') +
        (user.phone ? '<p class="prof-about"><strong>Phone:</strong> ' + user.phone + '</p>' : '') +
        (user.address ? '<p class="prof-about"><strong>Location:</strong> ' + user.address + '</p>' : '') +
        '</div>' : '') +
      '<div class="prof-card"><div class="prof-section-title">Client Reviews</div><div class="reviews">' +
      '<div class="review"><div class="rev-stars">★★★★★</div><p class="rev-text">"Professional and knowledgeable. Highly recommended."</p><div class="rev-author">— Verified Client</div></div>' +
      '</div></div>';

    side.innerHTML =
      '<div class="side-card"><div class="side-card-title">Book a Consultation</div>' +
      '<button class="book-btn">Video Call — ' + rate + '/hr</button>' +
      '<button class="book-btn-out">Send a Message</button>' +
      '<div class="prof-stats">' +
      '<div class="ps"><div class="ps-num">' + exp + '+</div><div class="ps-lbl">Yrs Experience</div></div>' +
      '<div class="ps"><div class="ps-num">' + cases + '</div><div class="ps-lbl">Cases</div></div>' +
      '<div class="ps"><div class="ps-num">' + rating.toFixed(1) + '</div><div class="ps-lbl">Rating</div></div>' +
      '<div class="ps"><div class="ps-num">48h</div><div class="ps-lbl">Response</div></div>' +
      '</div>' +
      '</div>' +
      '<div class="side-card"><div class="side-card-title">Need clarity first?</div>' +
      '<p style="font-size:.8rem;color:var(--muted);line-height:1.68;margin-bottom:14px">Use the AI consultation before booking to summarize your case.</p>' +
      '<button class="book-btn" onclick="window.location.href=\'chat.html\'">Start AI Consult</button>' +
      '</div>';

  } catch (e) {
    header.innerHTML =
      '<button class="back-btn" onclick="showListPage()">← Back</button>' +
      '<div style="padding:20px;color:rgba(255,150,150,.9);font-size:.85rem;">Could not load profile: ' + e.message + '</div>';
  }
}

function renderUserProfile(noticeText, noticeType) {
  const header = qs('profHeader');
  const main = qs('profMain');
  const side = qs('profSide');
  if (!header || !main || !side) return;

  const user = getStoredUser();
  const email = user?.email || 'guest@nyaya.ai';
  const phone = user?.phone || '';
  const city = user?.city || '';
  const state = user?.state || '';
  const address = user?.address || '';
  const nameSource = (user?.name || email.split('@')[0] || 'Nyaya User').trim();
  const name = nameSource
    .split(' ')
    .map((part) => part.charAt(0).toUpperCase() + part.slice(1))
    .join(' ');
  const init = name
    .split(' ')
    .map((part) => part[0])
    .join('')
    .slice(0, 2)
    .toUpperCase();

  header.innerHTML =
    '<div class="prof-av" style="background:linear-gradient(135deg,#0f0f24,#8c1f1f)">' + init + '</div>' +
    '<div><div class="prof-name">' + name + '</div><div class="prof-title">NyayaAI Member</div>' +
    '<div class="prof-badges"><span class="pbadge pb-gold">User Profile</span><span class="pbadge pb-green">Account Active</span></div></div>' +
    '<div class="prof-fee-block"><div class="prof-fee" style="font-size:1.1rem">Member</div><div class="prof-fee-lbl">Secure account</div></div>';

  const noticeClass = noticeType === 'error' ? '#8c1f1f' : '#2d6a4f';
  const noticeHtml = noticeText
    ? '<p id="user-profile-msg" style="margin-top:10px;font-size:.78rem;color:' + noticeClass + ';">' + noticeText + '</p>'
    : '<p id="user-profile-msg" style="margin-top:10px;font-size:.78rem;color:var(--muted);"></p>';

  main.innerHTML =
    '<div class="prof-card"><div class="prof-section-title">Account Details</div>' +
    '<form id="user-profile-form" onsubmit="saveUserProfileDetails(event)">' +
    '<div style="display:grid;grid-template-columns:1fr 1fr;gap:10px;">' +
    '<input id="profile-name" type="text" value="' + name.replace(/"/g, '&quot;') + '" placeholder="Full name" style="border:1px solid #ddd7cc;border-radius:9px;padding:10px 12px;font-size:.85rem;font-family:Sora,sans-serif;">' +
    '<input id="profile-phone" type="text" value="' + String(phone).replace(/"/g, '&quot;') + '" placeholder="Phone number" style="border:1px solid #ddd7cc;border-radius:9px;padding:10px 12px;font-size:.85rem;font-family:Sora,sans-serif;">' +
    '<input id="profile-city" type="text" value="' + String(city).replace(/"/g, '&quot;') + '" placeholder="City" style="border:1px solid #ddd7cc;border-radius:9px;padding:10px 12px;font-size:.85rem;font-family:Sora,sans-serif;">' +
    '<input id="profile-state" type="text" value="' + String(state).replace(/"/g, '&quot;') + '" placeholder="State" style="border:1px solid #ddd7cc;border-radius:9px;padding:10px 12px;font-size:.85rem;font-family:Sora,sans-serif;">' +
    '</div>' +
    '<textarea id="profile-address" rows="3" placeholder="Address" style="margin-top:10px;width:100%;border:1px solid #ddd7cc;border-radius:9px;padding:10px 12px;font-size:.85rem;font-family:Sora,sans-serif;resize:vertical;">' + String(address) + '</textarea>' +
    '<p class="prof-about" style="margin-top:10px;"><strong>Email:</strong> ' + email + '</p>' +
    '<button class="book-btn" type="submit" style="margin-top:10px;margin-bottom:0;">Save Profile</button>' +
    noticeHtml +
    '</form></div>' +
    '<div class="prof-card"><div class="prof-section-title">Quick Actions</div>' +
    '<div class="spec-tags"><span class="spec-tag">AI Consultation</span><span class="spec-tag">Lawyer Matching</span><span class="spec-tag">Case Guidance</span></div></div>';

  side.innerHTML =
    '<div class="side-card"><div class="side-card-title">Get Legal Help</div>' +
    '<button class="book-btn" onclick="window.location.href=\'chat.html\'">Start AI Consult</button>' +
    '<button class="book-btn-out" onclick="window.location.href=\'lawyers.html\'">Browse Lawyers</button></div>' +
    '<div class="side-card"><div class="side-card-title">Session</div>' +
    '<p style="font-size:.8rem;color:var(--muted);line-height:1.68;margin-bottom:14px">You are signed in as ' + email + '.</p>' +
    '<button class="book-btn-out" onclick="logOutUser()">Logout</button></div>';

  // Load user's cases asynchronously and inject into main
  loadUserCasesIntoProfile();
}

async function loadUserCasesIntoProfile() {
  const token = localStorage.getItem('authToken');
  const main = qs('profMain');
  if (!token || !main) return;

  // Add a cases card placeholder
  const casesCard = document.createElement('div');
  casesCard.className = 'prof-card';
  casesCard.id = 'prof-cases-card';
  casesCard.innerHTML = '<div class="prof-section-title">My Cases</div><p style="font-size:.8rem;color:var(--muted);">Loading your cases...</p>';
  main.appendChild(casesCard);

  try {
    const res = await fetch(API_BASE + '/case', {
      headers: { 'Authorization': 'Bearer ' + token }
    });
    if (!res.ok) throw new Error('Could not load cases');
    const data = await res.json();
    const cases = data.cases || [];

    if (cases.length === 0) {
      casesCard.innerHTML =
        '<div class="prof-section-title">My Cases</div>' +
        '<p style="font-size:.8rem;color:var(--muted);line-height:1.6;">No cases yet. Start an AI consultation and send your case to a lawyer.</p>' +
        '<button class="book-btn" style="margin-top:10px;" onclick="window.location.href=\'chat.html\'">Start Consultation</button>';
      return;
    }

    const urgencyColor = { low: '#2d6a4f', medium: '#c4973f', high: '#8c1f1f', critical: '#6b21a8' };
    const statusColor = { assigned: '#c4973f', in_progress: '#2d6a4f', closed: '#706a5e' };

    casesCard.innerHTML =
      '<div class="prof-section-title">My Cases</div>' +
      cases.map(c => {
        const urgency = c.urgencyLevel || 'medium';
        const status = c.assignmentStatus || 'assigned';
        const lawyerName = c.lawyerName ? 'Assigned to: <strong>' + c.lawyerName + '</strong>' : '';
        const msgBtn = c.chatId && c.lawyerName
          ? '<button onclick="openLawyerChat(\'' + c.chatId + '\',\'' + (c.lawyerName.startsWith('Adv.') ? c.lawyerName : 'Adv. ' + c.lawyerName).replace(/'/g, "\\'") + '\')" style="display:inline-block;margin-top:8px;padding:5px 13px;background:var(--navy);color:var(--gold2);border:none;border-radius:7px;font-size:.72rem;font-weight:600;cursor:pointer;font-family:\'Sora\',sans-serif;">💬 Message Lawyer</button>'
          : '';
        return '<div style="padding:12px 14px;background:var(--bg);border-radius:10px;border:1px solid var(--border);margin-bottom:8px;">' +
          '<div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:6px;">' +
          '<span style="font-size:.84rem;font-weight:600;color:var(--navy);">' + (c.caseType || 'Legal Case') + '</span>' +
          '<span style="font-size:.68rem;font-weight:700;padding:2px 9px;border-radius:20px;background:rgba(196,151,63,.12);color:' + (statusColor[status] || '#c4973f') + ';">' + status.replace('_', ' ').toUpperCase() + '</span>' +
          '</div>' +
          '<div style="font-size:.74rem;color:var(--muted);">Urgency: <span style="font-weight:600;color:' + (urgencyColor[urgency] || '#c4973f') + ';">' + urgency.toUpperCase() + '</span></div>' +
          (lawyerName ? '<div style="font-size:.74rem;color:var(--muted);margin-top:3px;">' + lawyerName + '</div>' : '') +
          msgBtn +
          '</div>';
      }).join('');

  } catch (e) {
    const card = qs('prof-cases-card');
    if (card) card.innerHTML = '<div class="prof-section-title">My Cases</div><p style="font-size:.8rem;color:var(--muted);">Could not load cases.</p>';
  }
}

function saveUserProfileDetails(event) {
  event.preventDefault();

  const name = (qs('profile-name')?.value || '').trim();
  const phoneRaw = (qs('profile-phone')?.value || '').trim();
  const city = (qs('profile-city')?.value || '').trim();
  const state = (qs('profile-state')?.value || '').trim();
  const address = (qs('profile-address')?.value || '').trim();

  const phoneDigits = phoneRaw.replace(/[^0-9+]/g, '');
  if (phoneDigits && !/^\+?[0-9]{8,15}$/.test(phoneDigits)) {
    renderUserProfile('Please enter a valid phone number.', 'error');
    return;
  }

  const currentUser = getStoredUser() || {};
  const safeName = name || currentUser.name || (currentUser.email ? currentUser.email.split('@')[0] : 'Nyaya User');

  updateStoredUser({
    name: safeName,
    phone: phoneDigits,
    city,
    state,
    address
  });

  hydrateAuthNav();
  renderUserProfile('Profile updated successfully.', 'success');
}

function hydrateChatPrefill() {
  const inp = qs('inp');
  if (!inp) return;
  const params = new URLSearchParams(window.location.search);
  const prefill = params.get('prefill');
  if (!prefill) return;
  inp.value = prefill;
  sendMsg();
}

function hydrateProfilePage() {
  if (!qs('profHeader')) return;
  // lawyer-profile.html handles its own rendering — don't interfere
  if (window.location.pathname.includes('lawyer-profile.html')) return;
  // profile.html is only for the logged-in user's own profile
  // Lawyer profiles are on lawyer-profile.html
  renderUserProfile();
}

window.addEventListener('DOMContentLoaded', () => {
  hydrateAuthNav();
  setActiveNav();
  if (qs('lawyersGrid')) {
    buildGrid('all');
    qs('lawyersGrid').addEventListener('click', (e) => {
      const btn = e.target.closest('[data-href]');
      if (!btn) return;
      const href = btn.dataset.href;
      if (href.startsWith('db:')) showDbProfile(Number(href.slice(3)));
      else showProfile(Number(href));
    });
  }
  hydrateProfilePage();
  hydrateChatPrefill();
  if (qs('signin-form')) switchAuth('signin');

  const panel = qs('lawyer-list') || qs('panelBody');
  if (panel) {
    loadLawyers();
    panel.addEventListener('click', (e) => {
      const viewBtn = e.target.closest('[data-href]');
      if (viewBtn) {
        const href = viewBtn.dataset.href;
        if (href.startsWith('db:')) showDbProfile(Number(href.slice(3)));
        else showProfile(Number(href));
        return;
      }
      const sendBtn = e.target.closest('[data-lawyerkey]');
      if (sendBtn) sendToLawyer(sendBtn.dataset.lawyerkey, sendBtn);
    });
  }

  // On chat page — check if a lawyer has already accepted
  if (qs('msgs')) {
    // Small delay so ensureChatSession can run first
    setTimeout(async () => {
      await ensureChatSession();
      checkAssignedLawyer();
    }, 1500);
  }
});

// Authentication Debug Helper - call from console with: window.debugAuth()
window.debugAuth = function () {
  const authToken = localStorage.getItem('authToken');
  const user = JSON.parse(localStorage.getItem('nyayaUser') || 'null');
  const role = localStorage.getItem('nyayaRole');
  const lawyerData = JSON.parse(localStorage.getItem('nyayaLawyer') || 'null');

  console.group('🔐 Authentication Debug Info');
  console.log('📋 authToken:', authToken ? '✅ Stored (' + authToken.substring(0, 20) + '...)' : '❌ Missing');
  console.log('👤 User:', user ? '✅ ' + JSON.stringify(user) : '❌ Missing');
  console.log('🎭 Role:', role ? '✅ ' + role : '❌ Missing');
  console.log('⚖️ Lawyer Data:', lawyerData ? '✅ ' + JSON.stringify(lawyerData) : '❌ Missing');
  console.log('API_BASE:', API_BASE);
  console.groupEnd();

  return {
    authToken: authToken ? authToken.substring(0, 20) + '...' : null,
    user,
    role,
    lawyerData,
    apiBase: API_BASE,
    isAuthenticated: !!authToken,
    timestamp: new Date().toISOString()
  };
};
