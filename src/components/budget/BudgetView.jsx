import { useState } from 'react';
import { useToast } from '../common/Toast';
import { summarizeExpenses, CATEGORIES } from '../../utils/budgetCalc';
import { todayLocal } from '../../utils/dateHelpers';
import MoneyInput from '../common/MoneyInput';

const emptyForm = () => ({
  category: 'food',
  amount: '',
  description: '',
  spent_on: todayLocal(),
});

export default function BudgetView({ trip, expenses, expensesTable, rates }) {
  const [form, setForm] = useState(emptyForm);
  const { notify } = useToast();

  if (!rates) return <p className="muted">Memuat kurs...</p>;

  const summary = summarizeExpenses(expenses, trip, rates);
  const fmt = (n) => `${trip.currency} ${Math.round(Number(n)).toLocaleString('id-ID')}`;

  const handleChange = (e) => setForm((f) => ({ ...f, [e.target.name]: e.target.value }));

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!form.amount || Number(form.amount) <= 0) return;
    expensesTable.create({
      trip_id: trip.id,
      ...form,
      amount: Number(form.amount),
      currency: trip.currency,
    });
    setForm(emptyForm());
  };

  const sortedExpenses = [...expenses].sort((a, b) =>
    (b.spent_on || '').localeCompare(a.spent_on || '')
  );

  return (
    <div className="budget">
      <section className="budget__summary">
        <div>
          <span>Total pengeluaran</span>
          <strong>{fmt(summary.total)}</strong>
        </div>
        {summary.budget > 0 && (
          <>
            <div>
              <span>Estimasi anggaran</span>
              <strong>{fmt(summary.budget)}</strong>
            </div>
            <div className={summary.overBudget ? 'danger-text' : ''}>
              <span>{summary.overBudget ? 'Melebihi anggaran' : 'Sisa'}</span>
              <strong>{fmt(Math.abs(summary.remaining))}</strong>
            </div>
            <div className="budget__bar">
              <div
                className={summary.overBudget ? 'bar bar--over' : 'bar'}
                style={{ width: `${Math.min(100, summary.percent)}%` }}
              />
            </div>
          </>
        )}
      </section>

      <section className="budget__categories">
        {summary.byCategory.map((c) => (
          <div key={c.key} className="budget__category">
            <span>{c.label}</span>
            <strong>{fmt(c.amount)}</strong>
          </div>
        ))}
      </section>

      {summary.unconverted > 0 && (
        <p className="muted">{summary.unconverted} pengeluaran tidak punya kurs dan dilewati.</p>
      )}

      <form className="expense-form" onSubmit={handleSubmit}>
        <select name="category" value={form.category} onChange={handleChange}>
          {CATEGORIES.map((c) => <option key={c.key} value={c.key}>{c.label}</option>)}
        </select>
        <MoneyInput
          name="amount"
          placeholder={`Jumlah (${trip.currency})`}
          value={form.amount}
          onChange={(digits) => setForm((f) => ({ ...f, amount: digits }))}
        />
        <input name="description" placeholder="Keterangan" value={form.description} onChange={handleChange} />
        <input type="date" name="spent_on" value={form.spent_on} onChange={handleChange} />
        <button type="submit">Catat pengeluaran</button>
      </form>

      <ul className="expense-list">
        {sortedExpenses.map((e) => (
          <li key={e.id}>
            <div>
              <strong>{e.description || CATEGORIES.find((c) => c.key === e.category)?.label}</strong>
              <span className="muted"> · {e.spent_on}</span>
            </div>
            <div>
              {e.currency} {Number(e.amount).toLocaleString('id-ID')}
              <button className="icon-btn" title="Hapus" onClick={() => {
                expensesTable.remove(e.id);
                notify('Pengeluaran dihapus', { actionLabel: 'Batalkan', onAction: () => expensesTable.restore([e]) });
              }}>×</button>
            </div>
          </li>
        ))}
      </ul>
    </div>
  );
}
