// Thin wrapper around fetch for the NSS Connect API.
// Adds the JWT, parses JSON, and turns error responses into Error objects with a readable message.

const TOKEN_KEY = 'nss.token';

/** Where the API lives. Empty = same origin (dev proxy / Nginx); set VITE_API_BASE when the backend is hosted elsewhere. */
export const API_BASE = (import.meta.env.VITE_API_BASE || '').replace(/\/$/, '');
/** True on the hosted demo: shows demo accounts and the cold-start hint. */
export const IS_DEMO = import.meta.env.DEV || import.meta.env.VITE_DEMO === 'true';
/** Turns a server path such as /files/certificates/x.pdf into a full URL. */
export const fileUrl = (path) => (!path || /^https?:/.test(path) ? path : API_BASE + path);
/** URL of a file in frontend/public, respecting the site's base path. */
export const asset = (path) => import.meta.env.BASE_URL + path.replace(/^\//, '');

export const tokenStore = {
  get: () => localStorage.getItem(TOKEN_KEY) || sessionStorage.getItem(TOKEN_KEY),
  set: (token, remember) => {
    tokenStore.clear();
    (remember ? localStorage : sessionStorage).setItem(TOKEN_KEY, token);
  },
  clear: () => {
    localStorage.removeItem(TOKEN_KEY);
    sessionStorage.removeItem(TOKEN_KEY);
  },
};

let onUnauthorized = () => {};
export function setUnauthorizedHandler(handler) {
  onUnauthorized = handler;
}

export async function api(path, { method = 'GET', body, auth = true } = {}) {
  const headers = {};
  if (body !== undefined) headers['Content-Type'] = 'application/json';
  const token = tokenStore.get();
  if (auth && token) headers.Authorization = `Bearer ${token}`;

  let response;
  try {
    response = await fetch(`${API_BASE}/api/v1${path}`, {
      method,
      headers,
      body: body !== undefined ? JSON.stringify(body) : undefined,
    });
  } catch {
    throw new Error('Cannot reach the server. Check your connection and try again.');
  }

  const text = await response.text();
  let data = null;
  if (text) {
    try {
      data = JSON.parse(text);
    } catch {
      data = text;
    }
  }

  if (!response.ok) {
    if (response.status === 401 && auth && token) onUnauthorized();
    let message = (data && (data.message || data.error)) || `Request failed (${response.status})`;
    if (response.status >= 500 && response.status !== 503) message = 'Something went wrong on the server. Please try again.';
    const error = new Error(message);
    error.status = response.status;
    error.code = data?.errorCode;
    throw error;
  }
  return data;
}

/* ---------- Domain constants ---------- */
export const STAFF_ROLES = ['SUPER_ADMIN', 'PROGRAM_OFFICER', 'STUDENT_HEAD'];
export const OFFICER_ROLES = ['SUPER_ADMIN', 'PROGRAM_OFFICER'];
export const ROLES = ['SUPER_ADMIN', 'PROGRAM_OFFICER', 'STUDENT_HEAD', 'VOLUNTEER', 'GUEST'];
export const ROLE_LABELS = {
  SUPER_ADMIN: 'Admin',
  PROGRAM_OFFICER: 'Program Officer',
  STUDENT_HEAD: 'Student Head',
  VOLUNTEER: 'Volunteer',
  GUEST: 'Guest',
};

/** Sign-in portals; `role` is what the portal admits. */
export const PORTALS = [
  {
    id: 'VOLUNTEER', role: 'VOLUNTEER', label: 'Volunteer', icon: 'heart', tone: 'tone-danger',
    blurb: 'Join events, track your service hours and download certificates.',
    forgot: 'Ask your Program Officer or NSS Admin to reset your password. They will give you a temporary password that you can change on your Profile page.',
  },
  {
    id: 'STUDENT_HEAD', role: 'STUDENT_HEAD', label: 'Student Head', icon: 'scan', tone: 'tone-warning',
    blurb: 'Run the attendance desk and help coordinate volunteers.',
    forgot: 'Ask your NSS Admin to reset your password from the Users page.',
  },
  {
    id: 'PROGRAM_OFFICER', role: 'PROGRAM_OFFICER', label: 'Program Officer', icon: 'clipboard', tone: 'tone-primary',
    blurb: 'Create events, approve volunteers and issue certificates.',
    forgot: 'Ask your NSS Admin to reset your password from the Users page.',
  },
  {
    id: 'ADMIN', role: 'SUPER_ADMIN', label: 'Admin', icon: 'shield', tone: 'tone-success',
    blurb: 'Manage staff accounts, roles and the whole NSS unit.',
    forgot: 'Another admin can reset your password. If you are the only admin, restart the server with ADMIN_EMAIL and ADMIN_PASSWORD set (see README).',
  },
];
export const portalById = (id) => PORTALS.find((p) => p.id === id);

export const EVENT_CATEGORIES = [
  'CAMPUS_CLEANLINESS', 'BLOOD_DONATION', 'RURAL_DEVELOPMENT', 'AWARENESS_RALLY', 'DISASTER_MANAGEMENT', 'OTHER',
];
export const CATEGORY_COLORS = {
  CAMPUS_CLEANLINESS: '#16a34a',
  BLOOD_DONATION: '#dc2626',
  RURAL_DEVELOPMENT: '#b45309',
  AWARENESS_RALLY: '#7c3aed',
  DISASTER_MANAGEMENT: '#0369a1',
  OTHER: '#475569',
};
export const EVENT_STATUSES = ['DRAFT', 'PUBLISHED', 'ONGOING', 'COMPLETED', 'CANCELLED'];
export const ACADEMIC_YEARS = [
  { value: 'FE', label: 'First Year (FE)' },
  { value: 'SE', label: 'Second Year (SE)' },
  { value: 'TE', label: 'Third Year (TE)' },
  { value: 'BE', label: 'Final Year (BE)' },
];
export const BLOOD_GROUPS = [
  ['A_POS', 'A+'], ['A_NEG', 'A−'], ['B_POS', 'B+'], ['B_NEG', 'B−'],
  ['O_POS', 'O+'], ['O_NEG', 'O−'], ['AB_POS', 'AB+'], ['AB_NEG', 'AB−'],
];
/** Hours a volunteer needs for the NSS completion certificate. */
export const HOURS_GOAL = 120;

/* ---------- Formatting helpers ---------- */
export const pretty = (value) =>
  value ? value.replaceAll('_', ' ').toLowerCase().replace(/^\w/, (c) => c.toUpperCase()) : '';

export const formatDate = (iso) =>
  iso ? new Date(iso).toLocaleDateString(undefined, { weekday: 'short', day: 'numeric', month: 'short', year: 'numeric' }) : '';
export const formatTime = (iso) =>
  iso ? new Date(iso).toLocaleTimeString(undefined, { hour: 'numeric', minute: '2-digit' }) : '';
export const formatDateTime = (iso) => (iso ? `${formatDate(iso)}, ${formatTime(iso)}` : '');
export const formatRange = (startIso, endIso) => {
  if (!startIso) return '';
  const s = new Date(startIso);
  const e = new Date(endIso);
  return s.toDateString() === e.toDateString()
    ? `${formatDate(startIso)} · ${formatTime(startIso)} – ${formatTime(endIso)}`
    : `${formatDateTime(startIso)} – ${formatDateTime(endIso)}`;
};
export const relativeDay = (iso) => {
  if (!iso) return '';
  const day = 24 * 3600 * 1000;
  const start = new Date(new Date().toDateString()).getTime();
  const target = new Date(new Date(iso).toDateString()).getTime();
  const diff = Math.round((target - start) / day);
  if (diff === 0) return 'Today';
  if (diff === 1) return 'Tomorrow';
  if (diff === -1) return 'Yesterday';
  return diff > 0 ? `In ${diff} days` : `${-diff} days ago`;
};

export const initials = (name = '') =>
  name.split(/[\s@.]+/).filter(Boolean).slice(0, 2).map((p) => p[0].toUpperCase()).join('') || '?';
const AVATAR_COLORS = ['#1f3c88', '#d32f2f', '#15803d', '#7c3aed', '#b45309', '#0369a1', '#be185d'];
export const avatarColor = (seed = '') =>
  AVATAR_COLORS[[...seed].reduce((n, c) => n + c.charCodeAt(0), 0) % AVATAR_COLORS.length];

export const passwordStrength = (pw = '') => {
  let score = 0;
  if (pw.length >= 8) score++;
  if (pw.length >= 12) score++;
  if (/[A-Z]/.test(pw) && /[a-z]/.test(pw)) score++;
  if (/\d/.test(pw) && /[^A-Za-z0-9]/.test(pw)) score++;
  return Math.min(score, 4);
};
