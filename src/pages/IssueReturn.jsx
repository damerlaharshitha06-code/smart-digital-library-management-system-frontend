import React, { useState, useEffect } from 'react'
import { issueService } from '../services/userService'
import { bookService } from '../services/bookService'
import { userService } from '../services/userService'

export default function IssueReturn() {
  const [tab, setTab] = useState('issue')
  const [books, setBooks] = useState([])
  const [members, setMembers] = useState([])
  const [activeIssues, setActiveIssues] = useState([])
  const [form, setForm] = useState({ memberId: '', bookId: '', dueDate: '' })
  const [msg, setMsg] = useState({ type: '', text: '' })
  const [loading, setLoading] = useState(false)

  useEffect(() => {
    bookService.getAvailable().then(r => setBooks(r.data)).catch(console.error)
    userService.getAllMembers().then(r => setMembers(r.data)).catch(console.error)
    loadActiveIssues()
  }, [])

  const loadActiveIssues = () => {
    issueService.getActive().then(r => setActiveIssues(r.data)).catch(console.error)
  }

  const defaultDueDate = () => {
    const d = new Date()
    d.setDate(d.getDate() + 14)
    return d.toISOString().split('T')[0]
  }

  const handleIssue = async (e) => {
    e.preventDefault()
    setMsg({})
    setLoading(true)
    try {
      await issueService.issueBook({
        memberId: Number(form.memberId),
        bookId: Number(form.bookId),
        dueDate: form.dueDate || defaultDueDate(),
      })
      setMsg({ type: 'success', text: 'Book issued successfully!' })
      setForm({ memberId: '', bookId: '', dueDate: '' })
      bookService.getAvailable().then(r => setBooks(r.data))
      loadActiveIssues()
    } catch (err) {
      setMsg({ type: 'error', text: err.response?.data?.message || 'Failed to issue book.' })
    } finally {
      setLoading(false)
    }
  }

  const handleReturn = async (issueId) => {
    if (!window.confirm('Confirm book return?')) return
    try {
      const res = await issueService.returnBook(issueId)
      const fine = res.data.fineAmount
      setMsg({ type: 'success', text: `Book returned!${fine > 0 ? ` Fine: ₹${fine}` : ''}` })
      loadActiveIssues()
      bookService.getAvailable().then(r => setBooks(r.data))
    } catch (err) {
      setMsg({ type: 'error', text: err.response?.data?.message || 'Return failed.' })
    }
  }

  return (
    <div className="page-content">
      <h1 style={styles.pageTitle}>📋 Issue / Return Books</h1>

      {/* Tabs */}
      <div style={styles.tabs}>
        {['issue', 'return'].map(t => (
          <button key={t} onClick={() => setTab(t)} style={{
            ...styles.tab, background: tab === t ? '#2563eb' : '#f1f5f9',
            color: tab === t ? '#fff' : '#475569',
          }}>
            {t === 'issue' ? '📤 Issue Book' : '📥 Return Book'}
          </button>
        ))}
      </div>

      {msg.text && (
        <div className={`alert alert-${msg.type === 'success' ? 'success' : 'error'}`}>{msg.text}</div>
      )}

      {/* Issue Form */}
      {tab === 'issue' && (
        <div className="card" style={{ maxWidth: '540px' }}>
          <div className="card-header">Issue a Book to Member</div>
          <div className="card-body">
            <form onSubmit={handleIssue}>
              <div className="form-group">
                <label className="form-label">Select Member *</label>
                <select className="form-control" value={form.memberId}
                  onChange={e => setForm({ ...form, memberId: e.target.value })} required>
                  <option value="">-- Choose member --</option>
                  {members.map(m => (
                    <option key={m.id} value={m.id}>{m.name} ({m.email})</option>
                  ))}
                </select>
              </div>
              <div className="form-group">
                <label className="form-label">Select Book *</label>
                <select className="form-control" value={form.bookId}
                  onChange={e => setForm({ ...form, bookId: e.target.value })} required>
                  <option value="">-- Choose book --</option>
                  {books.map(b => (
                    <option key={b.id} value={b.id}>{b.title} by {b.author} ({b.availableCopies} left)</option>
                  ))}
                </select>
              </div>
              <div className="form-group">
                <label className="form-label">Due Date (default: 14 days)</label>
                <input type="date" className="form-control" value={form.dueDate}
                  onChange={e => setForm({ ...form, dueDate: e.target.value })}
                  min={new Date().toISOString().split('T')[0]} />
              </div>
              <button type="submit" className="btn btn-primary" disabled={loading} style={{ width: '100%' }}>
                {loading ? 'Issuing...' : '📤 Issue Book'}
              </button>
            </form>
          </div>
        </div>
      )}

      {/* Return — active issues table */}
      {tab === 'return' && (
        <div className="card">
          <div className="card-header flex-between">
            <span>Active Issued Books ({activeIssues.length})</span>
          </div>
          <div className="table-wrapper">
            {activeIssues.length === 0 ? (
              <p style={{ padding: '2rem', textAlign: 'center', color: '#64748b' }}>No active issues.</p>
            ) : (
              <table>
                <thead>
                  <tr>
                    <th>#</th>
                    <th>Member</th>
                    <th>Book</th>
                    <th>Issue Date</th>
                    <th>Due Date</th>
                    <th>Status</th>
                    <th>Action</th>
                  </tr>
                </thead>
                <tbody>
                  {activeIssues.map((ir, i) => {
                    const overdue = new Date(ir.dueDate) < new Date()
                    return (
                      <tr key={ir.id}>
                        <td>{i + 1}</td>
                        <td>{ir.member?.name}</td>
                        <td style={{ maxWidth: '180px' }}>{ir.book?.title}</td>
                        <td>{ir.issueDate}</td>
                        <td style={{ color: overdue ? '#dc2626' : 'inherit' }}>{ir.dueDate}</td>
                        <td>
                          <span className={`badge badge-${overdue ? 'danger' : 'info'}`}>
                            {overdue ? 'Overdue' : 'Issued'}
                          </span>
                        </td>
                        <td>
                          <button className="btn btn-success btn-sm" onClick={() => handleReturn(ir.id)}>
                            Return
                          </button>
                        </td>
                      </tr>
                    )
                  })}
                </tbody>
              </table>
            )}
          </div>
        </div>
      )}
    </div>
  )
}

const styles = {
  pageTitle: { fontSize: '1.75rem', fontWeight: 800, marginBottom: '1.25rem', color: '#1e293b' },
  tabs: { display: 'flex', gap: '0.5rem', marginBottom: '1.5rem' },
  tab: { padding: '0.55rem 1.4rem', borderRadius: '8px', border: 'none', fontSize: '0.9rem', fontWeight: 600, cursor: 'pointer', transition: 'all 0.15s' },
}
