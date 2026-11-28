import { useEffect, useMemo, useState } from 'react';
import { api, jsonBody } from '../lib/api.js';

export default function NotesPage() {
  const [notes, setNotes] = useState([]);
  const [query, setQuery] = useState('');
  const [subject, setSubject] = useState('All notes');
  const [draft, setDraft] = useState(null);
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);
  useEffect(() => { api('/notes').then(({ notes: data }) => setNotes(data)).catch((e) => setError(e.message)); }, []);
  const subjects = useMemo(() => ['All notes', ...new Set(notes.map((note) => note.subject))], [notes]);
  const visible = useMemo(() => notes.filter((note) => (subject === 'All notes' || note.subject === subject) && `${note.title} ${note.subject} ${note.content}`.toLowerCase().includes(query.toLowerCase().trim())), [notes, query, subject]);

  async function save(event) {
    event.preventDefault(); setBusy(true); setError('');
    try {
      const editing = Boolean(draft._id);
      const path = editing ? `/notes/${draft._id}` : '/notes';
      const { note } = await api(path, { method: editing ? 'PATCH' : 'POST', body: jsonBody({ title: draft.title, subject: draft.subject, content: draft.content }) });
      setNotes((current) => editing ? current.map((item) => item._id === note._id ? note : item) : [note, ...current]);
      setDraft(null);
    } catch (e) { setError(e.message); }
    finally { setBusy(false); }
  }

  async function remove(note) {
    if (!window.confirm(`Delete “${note.title}”? This cannot be undone.`)) return;
    try { await api(`/notes/${note._id}`, { method: 'DELETE' }); setNotes((current) => current.filter((item) => item._id !== note._id)); }
    catch (e) { setError(e.message); }
  }

  return <div className="dashboard-content subpage-content"><div className="page-heading"><div><span className="eyebrow">YOUR KNOWLEDGE BASE</span><h1>My notes</h1><p>Capture, organize, and revisit what you’re learning.</p></div><button className="button" onClick={() => setDraft({ title: '', subject: 'Web Development', content: '' })}>＋ New note</button></div>
    {error && <div className="alert" role="alert">{error}<button onClick={() => setError('')}>Dismiss</button></div>}
    <div className="notes-page-toolbar"><div className="subject-tabs">{subjects.map((item) => <button key={item} className={subject === item ? 'tab-active' : ''} onClick={() => setSubject(item)}>{item}</button>)}</div><label className="search-input"><span>⌕</span><input value={query} onChange={(e) => setQuery(e.target.value)} placeholder="Search title, subject, or note"/></label></div>
    {visible.length ? <div className="notes-grid notes-page-grid">{visible.map((note) => <article className="note-card note-page-card" key={note._id}><span className="subject-chip">{note.subject}</span><h3>{note.title}</h3><p>{note.content}</p><footer><time>Updated {new Date(note.updatedAt).toLocaleDateString()}</time><span className="card-actions"><button onClick={() => setDraft({ _id: note._id, title: note.title, subject: note.subject, content: note.content })}>Edit</button><button onClick={() => remove(note)}>Delete</button></span></footer></article>)}</div> : <div className="empty-state"><span>▤</span><strong>{notes.length ? 'No notes match those filters' : 'Your study space starts here'}</strong><p>{notes.length ? 'Try another subject or search.' : 'Create your first note, then use AI Study to make a summary or practice questions.'}</p>{!notes.length && <button className="button" onClick={() => setDraft({ title: '', subject: 'Web Development', content: '' })}>＋ Create a note</button>}</div>}
    {draft && <div className="overlay" onMouseDown={(e) => e.target === e.currentTarget && setDraft(null)}><form className="note-form" onSubmit={save}><div className="form-heading"><div><span className="eyebrow">YOUR KNOWLEDGE BASE</span><h2>{draft._id ? 'Edit note' : 'Create a note'}</h2></div><button type="button" className="close-button" onClick={() => setDraft(null)}>×</button></div><label>Title<input required maxLength="120" autoFocus value={draft.title} onChange={(e) => setDraft({ ...draft, title: e.target.value })} placeholder="What are you learning?"/></label><label>Subject<input required maxLength="60" value={draft.subject} onChange={(e) => setDraft({ ...draft, subject: e.target.value })} placeholder="e.g. JavaScript"/></label><label>Note content<textarea required maxLength="20000" rows="9" value={draft.content} onChange={(e) => setDraft({ ...draft, content: e.target.value })} placeholder="Write your key ideas…"/></label><div className="modal-actions"><span>Private to your account</span><button className="button" disabled={busy}>{busy ? 'Saving…' : 'Save note →'}</button></div></form></div>}
  </div>;
}
