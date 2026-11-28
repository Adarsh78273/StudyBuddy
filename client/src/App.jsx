import { useCallback, useEffect, useMemo, useState } from 'react';
import { Link, Navigate, Outlet, Route, Routes, useLocation, useNavigate } from 'react-router-dom';
import { AuthProvider, useAuth } from './context/AuthContext.jsx';
import { api, jsonBody } from './lib/api.js';
import NotesPage from './pages/NotesPage.jsx';
import AIStudioPage from './pages/AIStudioPage.jsx';
import HistoryPage from './pages/HistoryPage.jsx';
import ProgressPage from './pages/ProgressPage.jsx';

function Brand() { return <Link className="brand" to="/"><span className="brand-mark">s</span><span>studybuddy<span className="brand-period">.</span></span></Link>; }

function LoadingPage() { return <div className="loading-page"><span className="spinner"/><span>Getting your study space ready…</span></div>; }

function ProtectedRoute() {
  const { user, loading } = useAuth();
  const location = useLocation();
  if (loading) return <LoadingPage/>;
  return user ? <Outlet/> : <Navigate to="/login" replace state={{ from: location.pathname }}/>;
}

function AdminRoute() {
  const { user } = useAuth();
  return user?.role === 'admin' ? <Outlet/> : <Navigate to="/app" replace/>;
}

function AuthPage({ mode }) {
  const isRegister = mode === 'register';
  const { user, authenticate } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const [form, setForm] = useState({ name: '', email: '', password: '' });
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);
  if (user) return <Navigate to={user.role === 'admin' ? '/admin' : '/app'} replace/>;

  async function submit(event) {
    event.preventDefault(); setError(''); setBusy(true);
    try {
      const signedInUser = await authenticate(mode, form);
      navigate(location.state?.from || (signedInUser.role === 'admin' ? '/admin' : '/app'), { replace: true });
    } catch (requestError) { setError(requestError.message); }
    finally { setBusy(false); }
  }

  return <div className="auth-page"><div className="auth-visual"><Brand/><div className="auth-message"><span className="auth-overline">A BETTER WAY TO LEARN</span><h1>Make space<br/>for <em>understanding.</em></h1><p>Your notes, your pace, your personal AI study companion.</p><div className="auth-proof"><span>✦</span> Learn from what you already know</div></div><span className="auth-visual-footer">STUDY WITH INTENTION · GROW EVERY DAY</span></div><main className="auth-main"><div className="auth-mobile-brand"><Brand/></div><div className="auth-card"><span className="auth-overline">{isRegister ? 'START YOUR STUDY SPACE' : 'WELCOME BACK'}</span><h2>{isRegister ? 'Create your account' : 'Good to see you.'}</h2><p className="auth-subtitle">{isRegister ? 'A few details, then you’re ready to learn.' : 'Sign in to pick up where you left off.'}</p><form onSubmit={submit} className="auth-form">{isRegister && <label>Your name<input autoComplete="name" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} minLength="2" maxLength="60" required placeholder="e.g. Aisha Khan"/></label>}<label>Email address<input type="email" autoComplete="email" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} required placeholder="you@example.com"/></label><label>Password<input type="password" autoComplete={isRegister ? 'new-password' : 'current-password'} value={form.password} onChange={(e) => setForm({ ...form, password: e.target.value })} minLength={isRegister ? 8 : undefined} maxLength="72" required placeholder={isRegister ? 'At least 8 characters' : 'Your password'}/></label>{error && <div className="form-error" role="alert">{error}</div>}<button className="button button-full" disabled={busy}>{busy ? 'Please wait…' : isRegister ? 'Create account  →' : 'Sign in  →'}</button></form><p className="auth-switch">{isRegister ? 'Already have an account?' : 'New to StudyBuddy?'} <Link to={isRegister ? '/login' : '/register'}>{isRegister ? 'Sign in' : 'Create an account'}</Link></p><p className="privacy-note">Your study space is private to your account.</p></div></main></div>;
}

function AppLayout() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const adminPage = location.pathname.startsWith('/admin');
  const activePath = location.pathname;
  function signOut() { logout(); navigate('/login'); }
  return <div className="workspace"><aside className="sidebar"><Brand/><div className="side-label">WORKSPACE</div><Link to="/app" className={`side-link ${activePath === '/app' ? 'active' : ''}`}><span className="side-icon">◫</span>Overview</Link><Link to="/app/notes" className={`side-link ${activePath.startsWith('/app/notes') ? 'active' : ''}`}><span className="side-icon">▤</span>My notes</Link><Link to="/app/ai" className={`side-link ${activePath.startsWith('/app/ai') ? 'active' : ''}`}><span className="side-icon">✧</span>AI Study</Link><Link to="/app/history" className={`side-link ${activePath.startsWith('/app/history') ? 'active' : ''}`}><span className="side-icon">◷</span>AI history</Link><Link to="/app/progress" className={`side-link ${activePath.startsWith('/app/progress') ? 'active' : ''}`}><span className="side-icon">▥</span>My progress</Link>{user.role === 'admin' && <><div className="side-label side-label-spaced">ADMIN</div><Link to="/admin" className={`side-link ${adminPage ? 'active' : ''}`}><span className="side-icon">▦</span>Usage statistics</Link></>}<div className="sidebar-bottom"><div className="sidebar-note"><span className="note-spark">✧</span><strong>Learn at your pace.</strong><p>Save what matters. Review when you’re ready.</p></div><button className="side-link" onClick={signOut}><span className="side-icon">↪</span>Sign out</button><div className="user-profile"><span className="user-avatar">{user.name.slice(0,1).toUpperCase()}</span><span className="user-meta"><strong>{user.name}</strong><small>{user.role === 'admin' ? 'Administrator' : 'Student'}</small></span><button className="signout-icon" title="Sign out" onClick={signOut}>···</button></div></div></aside><main className="workspace-main"><header className="mobile-top"><Brand/><button onClick={signOut}>Sign out</button></header><nav className="mobile-nav" aria-label="Main navigation"><Link to="/app">Overview</Link><Link to="/app/notes">Notes</Link><Link to="/app/ai">AI Study</Link><Link to="/app/history">History</Link><Link to="/app/progress">Progress</Link>{user.role === 'admin' && <Link to="/admin">Admin</Link>}</nav><Outlet/></main></div>;
}

function Dashboard() {
  const { user } = useAuth();
  const [notes, setNotes] = useState([]);
  const [history, setHistory] = useState([]);
  const [selected, setSelected] = useState(null);
  const [query, setQuery] = useState('');
  const [subject, setSubject] = useState('All notes');
  const [editor, setEditor] = useState(false);
  const [draft, setDraft] = useState({ title: '', subject: 'Web Development', content: '' });
  const [result, setResult] = useState(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');

  const load = useCallback(async () => {
    try {
      const [noteData, historyData] = await Promise.all([api('/notes'), api('/ai/history?limit=5')]);
      setNotes(noteData.notes); setHistory(historyData.history);
    } catch (requestError) { setError(requestError.message); }
  }, []);
  useEffect(() => { load(); }, [load]);

  const filtered = useMemo(() => notes.filter((note) => {
    const matchesSubject = subject === 'All notes' || note.subject === subject;
    return matchesSubject && `${note.title} ${note.subject} ${note.content}`.toLowerCase().includes(query.trim().toLowerCase());
  }), [notes, subject, query]);
  const subjects = useMemo(() => ['All notes', ...new Set(notes.map((note) => note.subject))], [notes]);

  async function saveNote(event) {
    event.preventDefault(); setBusy(true); setError('');
    try {
      const editing = Boolean(draft.id);
      const { note } = await api(editing ? `/notes/${draft.id}` : '/notes', { method: editing ? 'PATCH' : 'POST', body: jsonBody({ title: draft.title, subject: draft.subject, content: draft.content }) });
      setNotes((current) => editing ? current.map((item) => item._id === note._id ? note : item) : [note, ...current]);
      setSelected(note); setDraft({ title: '', subject: 'Web Development', content: '' }); setEditor(false);
    } catch (requestError) { setError(requestError.message); }
    finally { setBusy(false); }
  }

  function editNote(note) {
    setDraft({ id: note._id, title: note.title, subject: note.subject, content: note.content });
    setSelected(null); setEditor(true);
  }

  async function deleteNote(note) {
    if (!window.confirm(`Delete “${note.title}”? This cannot be undone.`)) return;
    try { await api(`/notes/${note._id}`, { method: 'DELETE' }); setNotes((current) => current.filter((item) => item._id !== note._id)); setSelected(null); }
    catch (requestError) { setError(requestError.message); }
  }

  async function generate(type, note = selected) {
    if (!note) return;
    setBusy(true); setError(''); setResult(null);
    try {
      const data = await api(`/ai/${type}`, { method: 'POST', body: jsonBody({ noteId: note._id }) });
      setResult({ type, title: note.title, text: data.result });
      const recent = await api('/ai/history?limit=5'); setHistory(recent.history);
    } catch (requestError) { setError(requestError.message); }
    finally { setBusy(false); }
  }

  return <div className="dashboard-content"><div className="page-heading"><div><div className="eyebrow"><span className="live-dot"/> YOUR LEARNING SPACE</div><h1>Good to see you, {user.name.split(' ')[0]}.</h1><p>Keep your ideas close. Build understanding at your own pace.</p></div><button className="button" onClick={() => { setDraft({ title: '', subject: 'Web Development', content: '' }); setEditor(true); }}>＋ <span>New note</span></button></div>
    {error && <div className="alert" role="alert">{error}<button onClick={() => setError('')}>Dismiss</button></div>}
    <section className="stat-row"><article className="stat-box"><span className="stat-icon">▤</span><small>YOUR LIBRARY</small><strong>{notes.length}<i> notes</i></strong><span className="stat-hint">Ideas worth coming back to</span></article><article className="stat-box"><span className="stat-icon green-icon">◉</span><small>SUBJECTS</small><strong>{Math.max(subjects.length - 1, 0)}<i> topics</i></strong><span className="stat-hint">Your learning, all in one place</span></article><article className="stat-box stat-next"><span className="stat-icon gold-icon">✧</span><small>YOUR AI STUDY COMPANION</small><strong>{history.length ? 'Keep your momentum' : 'Ready when you are'}</strong><span className="stat-hint">Turn notes into summaries and practice</span></article></section>
    <section className="hero-banner" id="assistant"><div className="banner-info"><span className="banner-label">✧ &nbsp; YOUR AI STUDY COMPANION</span><h2>Understand more.<br/><em>Memorize less.</em></h2><p>Turn your own notes into clear summaries and practice questions.</p><button onClick={() => selected ? generate('summary') : document.querySelector('#notes')?.scrollIntoView({ behavior: 'smooth' })}>Explore AI study tools <span>→</span></button></div><div className="banner-art"><div className="banner-ring ring-one"/><div className="banner-ring ring-two"/><div className="banner-gem">✧</div><span className="banner-pill pill-one">✦ &nbsp; Summaries</span><span className="banner-pill pill-two">? &nbsp; Practice questions</span></div></section>
    <section className="notes-section" id="notes"><div className="section-title"><div><span className="eyebrow">YOUR KNOWLEDGE BASE</span><h2>My notes <span className="count-pill">{notes.length}</span></h2></div><button className="text-button" onClick={() => { setSubject('All notes'); setQuery(''); }}>View all →</button></div><div className="notes-controls"><div className="subject-tabs">{subjects.map((item) => <button key={item} onClick={() => setSubject(item)} className={subject === item ? 'tab-active' : ''}>{item}</button>)}</div><label className="search-input"><span>⌕</span><input value={query} onChange={(event) => setQuery(event.target.value)} placeholder="Search your notes"/></label></div>{filtered.length ? <div className="notes-grid">{filtered.map((note) => <button key={note._id} className="note-card" onClick={() => setSelected(note)}><span className="subject-chip">{note.subject}</span><h3>{note.title}</h3><p>{note.content}</p><footer><span><i>{user.name.slice(0,1).toUpperCase()}</i> {user.name.split(' ')[0]}</span><time>{new Date(note.updatedAt).toLocaleDateString(undefined, { month: 'short', day: 'numeric' })}</time></footer></button>)}</div> : <div className="empty-state"><span>▤</span><strong>{query || notes.length ? 'No notes match your search' : 'Your study space starts here'}</strong><p>{notes.length ? 'Try a different subject or search term.' : 'Add a note to get started. You can then ask AI to summarize it or create practice questions.'}</p>{!notes.length && <button className="button" onClick={() => setEditor(true)}>＋ Create your first note</button>}</div>}</section>
    <section className="history-section"><div className="section-title"><div><span className="eyebrow">KEEP YOUR MOMENTUM</span><h2>Recent AI activity</h2></div></div>{history.length ? <div className="history-list">{history.map((item) => <button key={item._id} className="history-item" disabled={item.status !== 'success'} onClick={() => setResult({ type: item.type, title: item.note?.title || 'Study result', text: item.result })}><span className="history-mark">{item.type === 'summary' ? '✧' : '?'}</span><span className="history-main"><strong>{item.type === 'summary' ? 'Summary' : 'Practice questions'}</strong><small>{item.note?.title || 'Deleted note'} · {new Date(item.createdAt).toLocaleString()}</small></span><span className={`status-chip ${item.status}`}>{item.status}</span></button>)}</div> : <p className="history-empty">Your summaries and practice sessions will appear here.</p>}</section>
    <footer className="dashboard-footer"><span>StudyBuddy · Your private learning space</span><span>Learn a little, every day <b>✳</b></span></footer>

    {selected && <div className="overlay" onMouseDown={(e) => e.target === e.currentTarget && setSelected(null)}><aside className="note-panel"><div className="panel-top"><span className="subject-chip">{selected.subject}</span><button className="close-button" onClick={() => setSelected(null)}>×</button></div><h2>{selected.title}</h2><p className="panel-date">Updated {new Date(selected.updatedAt).toLocaleString()}</p><div className="panel-rule"/><p className="panel-content">{selected.content}</p><div className="ai-callout"><span>✧</span><div><strong>Learn this note</strong><p>Generate a study summary or practice questions from your note.</p></div></div><div className="panel-actions"><button disabled={busy} className="secondary-button" onClick={() => generate('summary')}>✧ Summary</button><button disabled={busy} className="button" onClick={() => generate('questions')}>Practice questions →</button></div><div className="note-manage-actions"><button className="delete-button" onClick={() => deleteNote(selected)}>Delete note</button><button className="text-button" onClick={() => editNote(selected)}>Edit note</button></div></aside></div>}
    {editor && <div className="overlay" onMouseDown={(e) => { if (e.target === e.currentTarget) { setEditor(false); setDraft({ title: '', subject: 'Web Development', content: '' }); } }}><form className="note-form" onSubmit={saveNote}><div className="form-heading"><div><span className="eyebrow">GROW YOUR KNOWLEDGE BASE</span><h2>{draft.id ? 'Edit your note' : 'Save a new note'}</h2></div><button type="button" className="close-button" onClick={() => { setEditor(false); setDraft({ title: '', subject: 'Web Development', content: '' }); }}>×</button></div><label>Note title<input autoFocus required maxLength="120" value={draft.title} onChange={(e) => setDraft({ ...draft, title: e.target.value })} placeholder="What are you learning?"/></label><label>Subject<input required maxLength="60" value={draft.subject} onChange={(e) => setDraft({ ...draft, subject: e.target.value })} placeholder="e.g. Backend Development"/></label><label>Your notes<textarea required maxLength="20000" rows="8" value={draft.content} onChange={(e) => setDraft({ ...draft, content: e.target.value })} placeholder="Write the key ideas in your own words…"/></label><div className="modal-actions"><span>Saved securely to your account.</span><button className="button" disabled={busy}>{busy ? 'Saving…' : draft.id ? 'Save changes →' : 'Save note →'}</button></div></form></div>}
    {result && <div className="overlay result-overlay" onMouseDown={(e) => e.target === e.currentTarget && setResult(null)}><article className="result-panel"><div className="panel-top"><span className="eyebrow">AI {result.type === 'summary' ? 'SUMMARY' : 'PRACTICE QUESTIONS'}</span><button className="close-button" onClick={() => setResult(null)}>×</button></div><h2>{result.title}</h2><div className="result-text">{result.text}</div><button className="secondary-button" onClick={() => setResult(null)}>Back to my notes</button></article></div>}
  </div>;
}

function AdminPage() {
  const [stats, setStats] = useState(null);
  const [users, setUsers] = useState([]);
  const [error, setError] = useState('');
  useEffect(() => {
    Promise.all([api('/admin/stats'), api('/admin/users')]).then(([statData, userData]) => { setStats(statData); setUsers(userData.users); }).catch((e) => setError(e.message));
  }, []);
  return <div className="dashboard-content admin-content"><div className="page-heading"><div><span className="eyebrow">ADMIN CONSOLE</span><h1>Usage overview</h1><p>AI activity across StudyBuddy for the last 30 days.</p></div></div>{error && <div className="alert" role="alert">{error}</div>}{stats ? <><section className="stat-row admin-stats"><article className="stat-box"><small>TOTAL AI REQUESTS</small><strong>{stats.totalRequests}</strong><span className="stat-hint">Past 30 days</span></article><article className="stat-box"><small>SUCCESSFUL</small><strong>{stats.successes}</strong><span className="stat-hint">Completed AI requests</span></article><article className="stat-box"><small>FAILED</small><strong>{stats.failures}</strong><span className="stat-hint">Requests with provider errors</span></article><article className="stat-box"><small>STUDENT ACCOUNTS</small><strong>{stats.activeUsers}</strong><span className="stat-hint">Registered students</span></article></section><section className="admin-table-wrap"><div className="section-title"><div><span className="eyebrow">AGGREGATED ACTIVITY</span><h2>Requests per user per day</h2></div></div>{stats.perUserPerDay.length ? <div className="table-scroll"><table><thead><tr><th>Date (UTC)</th><th>Student</th><th>Email</th><th>Requests</th><th>Success</th><th>Failures</th></tr></thead><tbody>{stats.perUserPerDay.map((row, index) => <tr key={`${row.userId}-${row.date}-${index}`}><td>{row.date}</td><td>{row.name || 'Unknown'}</td><td>{row.email || '—'}</td><td>{row.requests}</td><td>{row.successes}</td><td>{row.failures}</td></tr>)}</tbody></table></div> : <div className="empty-state"><strong>No AI requests yet</strong><p>Once students use AI study tools, the daily breakdown will appear here.</p></div>}</section><section className="admin-table-wrap users-table"><div className="section-title"><div><span className="eyebrow">ACCOUNTS</span><h2>Students</h2></div></div><div className="table-scroll"><table><thead><tr><th>Name</th><th>Email</th><th>Joined</th><th>AI requests</th></tr></thead><tbody>{users.map((item) => <tr key={item._id}><td>{item.name}</td><td>{item.email}</td><td>{new Date(item.createdAt).toLocaleDateString()}</td><td>{item.requestCount}</td></tr>)}</tbody></table></div></section></> : !error && <LoadingPage/>}</div>;
}

export default function App() {
  return <AuthProvider><Routes><Route path="/" element={<Navigate to="/app" replace/>}/><Route path="/login" element={<AuthPage mode="login"/>}/><Route path="/register" element={<AuthPage mode="register"/>}/><Route element={<ProtectedRoute/>}><Route element={<AppLayout/>}><Route path="/app" element={<Dashboard/>}/><Route path="/app/notes" element={<NotesPage/>}/><Route path="/app/ai" element={<AIStudioPage/>}/><Route path="/app/history" element={<HistoryPage/>}/><Route path="/app/progress" element={<ProgressPage/>}/><Route element={<AdminRoute/>}><Route path="/admin" element={<AdminPage/>}/></Route></Route></Route><Route path="*" element={<Navigate to="/app" replace/>}/></Routes></AuthProvider>;
}
