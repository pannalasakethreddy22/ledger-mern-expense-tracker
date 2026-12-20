import { useCallback, useEffect, useState } from 'react';
import { api } from './api.js';

const CATEGORIES = ['Food', 'Transport', 'Housing', 'Health', 'Leisure', 'Other'];
const today = () => new Date().toISOString().slice(0, 10);
const emptyForm = () => ({ title: '', amount: '', category: 'Food', date: today(), note: '' });
const money = (n) => n.toLocaleString(undefined, { style: 'currency', currency: 'INR' });

export default function App() {
  const [filters, setFilters] = useState({ month: today().slice(0, 7), category: '' });
  const [items, setItems] = useState([]);
  const [summary, setSummary] = useState({ total: 0, byCategory: [] });
  const [form, setForm] = useState(emptyForm());
  const [editingId, setEditingId] = useState(null);
  const [errors, setErrors] = useState([]);
  const [loading, setLoading] = useState(true);

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const [list, sum] = await Promise.all([api.list(filters), api.summary(filters)]);
      setItems(list);
      setSummary(sum);
      setErrors([]);
    } catch (e) {
      setErrors([e.message]);
    } finally {
      setLoading(false);
    }
  }, [filters]);

  useEffect(() => { load(); }, [load]);

  const set = (k) => (e) => setForm({ ...form, [k]: e.target.value });

  async function submit(e) {
    e.preventDefault();
    const problems = [];
    if (!form.title.trim()) problems.push('Enter a title.');
    if (!(Number(form.amount) > 0)) problems.push('Amount must be greater than 0.');
    if (problems.length) return setErrors(problems);
    try {
      const body = { ...form, amount: Number(form.amount) };
      editingId ? await api.update(editingId, body) : await api.create(body);
      setForm(emptyForm());
      setEditingId(null);
      load();
    } catch (err) {
      setErrors(err.details.length ? err.details : [err.message]);
    }
  }

  function edit(x) {
    setEditingId(x._id);
    setForm({ title: x.title, amount: x.amount, category: x.category, date: x.date.slice(0, 10), note: x.note });
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  async function remove(id) {
    if (!window.confirm('Delete this expense?')) return;
    try { await api.remove(id); load(); } catch (err) { setErrors([err.message]); }
  }

  const max = Math.max(1, ...summary.byCategory.map((c) => c.total));

  return (
    <main>
      <header>
        <h1>Ledger</h1>
        <p className="total">{money(summary.total)}<span> spent{filters.month ? ` in ${filters.month}` : ''}</span></p>
      </header>

      {errors.length > 0 && (
        <ul className="errors" role="alert">{errors.map((m) => <li key={m}>{m}</li>)}</ul>
      )}

      <form onSubmit={submit} className="entry">
        <input placeholder="What was it?" value={form.title} onChange={set('title')} maxLength={80} aria-label="Title" />
        <input type="number" step="0.01" placeholder="Amount" value={form.amount} onChange={set('amount')} aria-label="Amount" />
        <select value={form.category} onChange={set('category')} aria-label="Category">
          {CATEGORIES.map((c) => <option key={c}>{c}</option>)}
        </select>
        <input type="date" value={form.date} onChange={set('date')} aria-label="Date" />
        <input className="wide" placeholder="Note (optional)" value={form.note} onChange={set('note')} maxLength={300} aria-label="Note" />
        <button type="submit">{editingId ? 'Save changes' : 'Add expense'}</button>
        {editingId && <button type="button" className="ghost" onClick={() => { setEditingId(null); setForm(emptyForm()); }}>Cancel</button>}
      </form>

      <section className="filters">
        <input type="month" value={filters.month} onChange={(e) => setFilters({ ...filters, month: e.target.value })} aria-label="Month" />
        <select value={filters.category} onChange={(e) => setFilters({ ...filters, category: e.target.value })} aria-label="Filter by category">
          <option value="">All categories</option>
          {CATEGORIES.map((c) => <option key={c}>{c}</option>)}
        </select>
      </section>

      <div className="grid">
        <section>
          {loading ? <p className="empty">Loading…</p> : items.length === 0 ? (
            <p className="empty">No expenses for this filter. Add one above.</p>
          ) : (
            <ul className="rows">
              {items.map((x) => (
                <li key={x._id}>
                  <div>
                    <strong>{x.title}</strong>
                    <small>{x.category} · {x.date.slice(0, 10)}{x.note ? ` · ${x.note}` : ''}</small>
                  </div>
                  <span className="amt">{money(x.amount)}</span>
                  <button className="ghost" onClick={() => edit(x)}>Edit</button>
                  <button className="ghost danger" onClick={() => remove(x._id)}>Delete</button>
                </li>
              ))}
            </ul>
          )}
        </section>
        <aside>
          <h2>By category</h2>
          {summary.byCategory.map((c) => (
            <div key={c.category} className="bar">
              <span>{c.category}</span>
              <i style={{ width: `${(c.total / max) * 100}%` }} />
              <b>{money(c.total)}</b>
            </div>
          ))}
        </aside>
      </div>
    </main>
  );
}
