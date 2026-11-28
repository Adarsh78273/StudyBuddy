import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { api, jsonBody } from '../lib/api.js';

export default function AIStudioPage() {
  const [notes, setNotes] = useState([]);
  const [noteId, setNoteId] = useState('');
  const [result, setResult] = useState(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  useEffect(() => { api('/notes').then(({ notes: data }) => { setNotes(data); if (data[0]) setNoteId(data[0]._id); }).catch((e) => setError(e.message)); }, []);
  const selected = notes.find((note) => note._id === noteId);

  async function generate(type) {
    if (!noteId) return;
    setBusy(true); setError(''); setResult(null);
    try {
      const data = await api(`/ai/${type}`, { method: 'POST', body: jsonBody({ noteId }) });
      setResult({ type, text: data.result, title: selected?.title || 'Study material' });
    } catch (e) { setError(e.message); }
    finally { setBusy(false); }
  }

  return <div className="dashboard-content subpage-content"><div className="page-heading"><div><span className="eyebrow">YOUR PERSONAL STUDY COMPANION</span><h1>AI Study Studio</h1><p>Use your own notes to make review time more active and focused.</p></div></div>{error && <div className="alert" role="alert">{error}<button onClick={() => setError('')}>Dismiss</button></div>}
    <section className="ai-studio-layout"><div className="ai-setup-card"><span className="ai-big-icon">✧</span><span className="eyebrow">START WITH A NOTE</span><h2>What are you studying?</h2><p>Choose one of your saved notes. StudyBuddy sends its content securely from the server to the configured AI service.</p>{notes.length ? <><label className="ai-select-label">Select a note<select value={noteId} onChange={(e) => { setNoteId(e.target.value); setResult(null); }}>{notes.map((note) => <option key={note._id} value={note._id}>{note.subject} · {note.title}</option>)}</select></label><div className="ai-actions"><button className="button" disabled={busy || !noteId} onClick={() => generate('summary')}>✧ &nbsp; Create summary</button><button className="secondary-button" disabled={busy || !noteId} onClick={() => generate('questions')}>? &nbsp; Make practice questions</button></div>{busy && <p className="ai-working"><span className="spinner"/> Your study material is being prepared…</p>}</> : <div className="no-notes-callout">You need a saved note before generating study material. <Link to="/app/notes">Create a note →</Link></div>}</div><aside className="ai-tip-card"><span className="eyebrow">MAKE IT STICK</span><h3>Active recall beats rereading.</h3><p>Try answering the questions from memory first, then check the answer key and revisit the parts you missed.</p><div className="tip-rule"/><Link to="/app/history">See your previous AI sessions →</Link></aside></section>
    {result && <section className="ai-result-card"><div className="result-card-heading"><div><span className="eyebrow">{result.type === 'summary' ? 'YOUR SUMMARY' : 'PRACTICE SET'}</span><h2>{result.title}</h2></div><span className="result-type-chip">{result.type === 'summary' ? '✧ Summary' : '? Practice questions'}</span></div><div className="result-text">{result.text}</div><Link className="text-button" to="/app/history">Saved in AI history →</Link></section>}
    <div className="ai-privacy"><span>♢</span> Your AI key stays on the server. Only the selected note is sent for this request.</div>
  </div>;
}
