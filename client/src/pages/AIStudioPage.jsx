import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { api, jsonBody } from '../lib/api.js';

export default function AIStudioPage() {
  const [notes, setNotes] = useState([]);
  const [noteId, setNoteId] = useState('');
  const [result, setResult] = useState(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    api('/notes')
      .then(({ notes: savedNotes }) => {
        setNotes(savedNotes);
        if (savedNotes[0]) setNoteId(savedNotes[0]._id);
      })
      .catch((requestError) => setError(requestError.message));
  }, []);

  const selectedNote = notes.find((note) => note._id === noteId);

  async function generate(type) {
    if (!noteId) return;
    setBusy(true);
    setError('');
    setResult(null);
    try {
      const data = await api(`/ai/${type}`, {
        method: 'POST',
        body: jsonBody({ noteId }),
      });
      setResult({ type, text: data.result, title: selectedNote?.title || 'Study material' });
    } catch (requestError) {
      setError(requestError.message);
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="dashboard-content subpage-content">
      <div className="page-heading">
        <div>
          <span className="eyebrow">STUDY TOOLS</span>
          <h1>Make a review set</h1>
          <p>Choose one of your notes to create a summary or practice questions.</p>
        </div>
      </div>
      {error && <div className="alert" role="alert">{error}<button onClick={() => setError('')}>Dismiss</button></div>}

      <section className="ai-studio-layout">
        <div className="ai-setup-card">
          <span className="eyebrow">1 / SELECT SOURCE</span>
          <h2>Choose a note</h2>
          <p>The selected note is sent to the configured AI provider to make study material. Don’t use sensitive information.</p>
          {notes.length ? (
            <>
              <label className="ai-select-label">
                Saved notes
                <select value={noteId} onChange={(event) => { setNoteId(event.target.value); setResult(null); }}>
                  {notes.map((note) => <option key={note._id} value={note._id}>{note.subject} · {note.title}</option>)}
                </select>
              </label>
              <div className="ai-actions">
                <button className="button" disabled={busy || !noteId} onClick={() => generate('summary')}>Summarize note</button>
                <button className="secondary-button" disabled={busy || !noteId} onClick={() => generate('questions')}>Generate 5 questions</button>
              </div>
              {busy && <p className="ai-working"><span className="spinner"/> Preparing your review material…</p>}
            </>
          ) : (
            <div className="no-notes-callout">Add a note first, then return here to make a review set. <Link to="/app/notes">Go to notes →</Link></div>
          )}
        </div>
        <aside className="ai-tip-card">
          <span className="eyebrow">A USEFUL WAY TO REVIEW</span>
          <h3>Try the questions before reading the answers.</h3>
          <p>Answer from memory, check what you missed, then update your note with anything important.</p>
          <div className="tip-rule"/>
          <Link to="/app/history">Open saved review sets →</Link>
        </aside>
      </section>

      {result && (
        <section className="ai-result-card">
          <div className="result-card-heading">
            <div><span className="eyebrow">{result.type === 'summary' ? 'SUMMARY' : 'PRACTICE QUESTIONS'}</span><h2>{result.title}</h2></div>
            <span className="result-type-chip">{result.type === 'summary' ? 'Summary' : '5 questions'}</span>
          </div>
          <div className="result-text">{result.text}</div>
          <Link className="text-button" to="/app/history">View saved result →</Link>
        </section>
      )}
    </div>
  );
}
