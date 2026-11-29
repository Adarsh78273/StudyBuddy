import { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { api } from '../lib/api.js';

export default function ProgressPage() {
  const [notes, setNotes] = useState([]);
  const [history, setHistory] = useState([]);
  const [error, setError] = useState('');
  useEffect(() => { Promise.all([api('/notes'), api('/ai/history?limit=100')]).then(([n, h]) => { setNotes(n.notes); setHistory(h.history); }).catch((e) => setError(e.message)); }, []);
  const subjects = useMemo(() => Object.entries(notes.reduce((counts, note) => ({ ...counts, [note.subject]: (counts[note.subject] || 0) + 1 }), {})).sort((a, b) => b[1] - a[1]), [notes]);
  const completed = history.filter((item) => item.status === 'success').length;
  const days = useMemo(() => Array.from({ length: 7 }, (_, index) => {
    const date = new Date(); date.setDate(date.getDate() - (6 - index));
    const key = date.toLocaleDateString();
    return { key, label: date.toLocaleDateString(undefined, { weekday: 'short' }), count: history.filter((item) => new Date(item.createdAt).toLocaleDateString() === key).length };
  }), [history]);
  const max = Math.max(...days.map((day) => day.count), 1);
  return <div className="dashboard-content subpage-content"><div className="page-heading"><div><span className="eyebrow">SMALL STEPS ADD UP</span><h1>My progress</h1><p>A snapshot of your notes and study activity.</p></div></div>{error && <div className="alert" role="alert">{error}</div>}<section className="stat-row progress-stats"><article className="stat-box"><span className="stat-icon">▤</span><small>SAVED NOTES</small><strong>{notes.length}</strong><span className="stat-hint">Your personal library</span></article><article className="stat-box"><span className="stat-icon green-icon">◉</span><small>SUBJECTS</small><strong>{subjects.length}</strong><span className="stat-hint">Topics in your notes</span></article><article className="stat-box"><span className="stat-icon gold-icon">AI</span><small>AI STUDY SESSIONS</small><strong>{completed}</strong><span className="stat-hint">Completed summaries and practice sets</span></article></section><section className="progress-panel"><div className="section-title"><div><span className="eyebrow">LAST 7 DAYS</span><h2>AI study activity</h2></div><Link className="text-button" to="/app/history">View history →</Link></div><div className="activity-chart">{days.map((day) => <div className="chart-day" key={day.key}><strong>{day.count || ''}</strong><div className="chart-track"><span style={{ height: `${Math.max(day.count ? (day.count / max) * 100 : 4, 4)}%` }}/></div><small>{day.label}</small></div>)}</div><p className="chart-caption">Requests saved in your account, grouped by day.</p></section><section className="progress-panel subject-progress"><div className="section-title"><div><span className="eyebrow">YOUR LEARNING MIX</span><h2>Notes by subject</h2></div><Link className="text-button" to="/app/notes">Manage notes →</Link></div>{subjects.length ? subjects.map(([name, count]) => <div className="subject-progress-row" key={name}><span>{name}</span><div><i style={{ width: `${(count / notes.length) * 100}%` }}/></div><strong>{count}</strong></div>) : <div className="empty-state"><strong>No notes yet</strong><p>Add your first note to start building your learning space.</p><Link className="button" to="/app/notes">Go to notes →</Link></div>}</section></div>;
}
