import React, { useEffect, useState } from 'react'
import { issueService } from '../services/userService'

export default function BorrowHistory() {
  const [history, setHistory] = useState([])
  const [loading, setLoading] = useState(true)
  const [filter, setFilter] = useState('ALL')

  useEffect(() => {
    issueService.getMyHistory()
      .then(r => setHistory(r.data))
      .catch(console.error)
      .finally(() => setLoading(false))
  }, [])

  const filtered = filter === 'ALL' ? history : history.filter(h => h.status === filter)

  const statusBadge = (record) => {
    if (record.status === 'RETURNED') return <span className="badge badge-success">Returned</span>
    const overdue = new Date(record.dueDate) < new Date()
    return <span className={`badge badge-${overdue ? 'danger' : 'info'}`}>{overdue ? 'Overdue' : 'Issued'}</span>
  }

  const totalFine = history.reduce((sum, r) => sum + (r.fineAmount || 0), 0)

  return (
    <div className="page-content">
      <h1 style={styles.pageTitle}>📋 My Borrow History</h1>

      {/* Summary cards */}
      <div className="grid-3 mb-2">
        {[
          { label: 'Total Borrowed', value: history.length, icon: '📚' },
          { label: 'Currently Issued', value: history.filter(h => h.status === 'ISSUED').length, icon: '📤' },
          { label: 'Total Fine', value: `₹${totalFine.toFixed(2)}`, icon: '💰' },
        ].map(s => (
          <div className="card" key={s.label} style={styles.summaryCard}>
            <span style={{ fontSize: '1.75rem' }}>{s.icon}</span>
            <div>
              <div style={styles.summaryVal}>{s.value}</div>
              <div style={styles.summaryLabel}>{s.label}</div>
            </div>
          </div>
        ))}
      </div>

      {/* Filter */}
      <div style={styles.filters}>
        {['ALL', 'ISSUED', 'RETURNED'].map(f => (
          <button key={f} onClick={() => setFilter(f)} style={{
            ...styles.filterBtn,
            background: filter === f ? '#2563eb' : '#f1f5f9',
            color: filter === f ? '#fff' : '#475569',
          }}>{f}</button>
        ))}
      </div>

      {loading ? (
        <div className="spinner" />
      ) : filtered.length === 0 ? (
        <div style={styles.empty}>
          <span style={{ fontSize: '3rem' }}>📭</span>
          <p>No borrow records found.</p>
        </div>
      ) : (
        <div className="card">
          <div className="table-wrapper">
            <table>
              <thead>
                <tr>
                  <th>#</th>
                  <th>Book Title</th>
                  <th>Author</th>
                  <th>Issue Date</th>
                  <th>Due Date</th>
                  <th>Return Date</th>
                  <th>Fine</th>
                  <th>Status</th>
                </tr>
              </thead>
              <tbody>
                {filtered.map((r, i) => (
                  <tr key={r.id}>
                    <td>{i + 1}</td>
                    <td style={{ fontWeight: 500 }}>{r.book?.title}</td>
                    <td style={{ color: '#64748b' }}>{r.book?.author}</td>
                    <td>{r.issueDate}</td>
                    <td style={{ color: r.status === 'ISSUED' && new Date(r.dueDate) < new Date() ? '#dc2626' : 'inherit' }}>
                      {r.dueDate}
                    </td>
                    <td>{r.returnDate || '—'}</td>
                    <td style={{ color: r.fineAmount > 0 ? '#dc2626' : 'inherit' }}>
                      {r.fineAmount > 0 ? `₹${Number(r.fineAmount).toFixed(2)}` : '—'}
                    </td>
                    <td>{statusBadge(r)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  )
}

const styles = {
  pageTitle: { fontSize: '1.75rem', fontWeight: 800, marginBottom: '1.25rem', color: '#1e293b' },
  summaryCard: { padding: '1.25rem', display: 'flex', alignItems: 'center', gap: '1rem' },
  summaryVal: { fontSize: '1.5rem', fontWeight: 800, color: '#1e293b' },
  summaryLabel: { fontSize: '0.8rem', color: '#64748b' },
  filters: { display: 'flex', gap: '0.5rem', marginBottom: '1.25rem' },
  filterBtn: { padding: '0.4rem 1rem', borderRadius: '999px', border: 'none', fontSize: '0.8rem', fontWeight: 600, cursor: 'pointer' },
  empty: { textAlign: 'center', padding: '4rem', color: '#64748b' },
}
