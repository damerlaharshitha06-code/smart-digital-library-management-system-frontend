import React, { useState, useEffect } from 'react'
import { bookService } from '../services/bookService'
import { userService, issueService } from '../services/userService'

const TABS = ['Overview', 'Books', 'Members', 'Issues']

export default function AdminDashboard() {
  const [tab, setTab] = useState('Overview')
  const [books, setBooks] = useState([])
  const [members, setMembers] = useState([])
  const [issues, setIssues] = useState([])
  const [overdue, setOverdue] = useState([])
  const [loading, setLoading] = useState(true)
  const [msg, setMsg] = useState({ type: '', text: '' })

  // Book form state
  const emptyBook = { title: '', author: '', isbn: '', category: '', publisher: '', publicationYear: '', totalCopies: 1, availableCopies: 1, description: '', coverImageUrl: '' }
  const [bookForm, setBookForm] = useState(emptyBook)
  const [editingBook, setEditingBook] = useState(null)
  const [showBookForm, setShowBookForm] = useState(false)

  useEffect(() => {
    loadAll()
  }, [])

  const loadAll = async () => {
    setLoading(true)
    try {
      const [b, m, i, o] = await Promise.all([
        bookService.getAll(),
        userService.getAllMembers(),
        issueService.getAll(),
        issueService.getOverdue(),
      ])
      setBooks(b.data)
      setMembers(m.data)
      setIssues(i.data)
      setOverdue(o.data)
    } catch (e) { console.error(e) }
    finally { setLoading(false) }
  }

  const notify = (type, text) => {
    setMsg({ type, text })
    setTimeout(() => setMsg({}), 3000)
  }

  // Book CRUD
  const handleBookSubmit = async (e) => {
    e.preventDefault()
    try {
      if (editingBook) {
        await bookService.update(editingBook.id, bookForm)
        notify('success', 'Book updated successfully!')
      } else {
        await bookService.add(bookForm)
        notify('success', 'Book added successfully!')
      }
      setShowBookForm(false)
      setBookForm(emptyBook)
      setEditingBook(null)
      bookService.getAll().then(r => setBooks(r.data))
    } catch (err) {
      notify('error', err.response?.data?.message || 'Operation failed.')
    }
  }

  const handleEditBook = (book) => {
    setBookForm({ ...book })
    setEditingBook(book)
    setShowBookForm(true)
    setTab('Books')
  }

  const handleDeleteBook = async (id) => {
    if (!window.confirm('Delete this book?')) return
    try {
      await bookService.delete(id)
      notify('success', 'Book deleted.')
      setBooks(books.filter(b => b.id !== id))
    } catch (err) {
      notify('error', err.response?.data?.message || 'Delete failed.')
    }
  }

  const handleDeleteMember = async (id) => {
    if (!window.confirm('Delete this member?')) return
    try {
      await userService.deleteMember(id)
      notify('success', 'Member deleted.')
      setMembers(members.filter(m => m.id !== id))
    } catch (err) {
      notify('error', 'Delete failed.')
    }
  }

  const handleReturn = async (issueId) => {
    try {
      await issueService.returnBook(issueId)
      notify('success', 'Book returned!')
      issueService.getAll().then(r => setIssues(r.data))
      issueService.getOverdue().then(r => setOverdue(r.data))
    } catch (err) { notify('error', 'Return failed.') }
  }

  const activeIssues = issues.filter(i => i.status === 'ISSUED')

  return (
    <div className="page-content">
      <h1 style={styles.pageTitle}>⚙️ Admin Dashboard</h1>

      {msg.text && (
        <div className={`alert alert-${msg.type === 'success' ? 'success' : 'error'}`}>{msg.text}</div>
      )}

      {/* Tabs */}
      <div style={styles.tabs}>
        {TABS.map(t => (
          <button key={t} onClick={() => setTab(t)} style={{
            ...styles.tab,
            background: tab === t ? '#2563eb' : '#f1f5f9',
            color: tab === t ? '#fff' : '#475569',
          }}>{t}</button>
        ))}
      </div>

      {loading ? <div className="spinner" /> : (
        <>
          {/* OVERVIEW */}
          {tab === 'Overview' && (
            <>
              <div className="grid-4 mb-2">
                {[
                  { label: 'Total Books', value: books.length, icon: '📚', color: '#2563eb' },
                  { label: 'Members', value: members.length, icon: '👥', color: '#7c3aed' },
                  { label: 'Active Issues', value: activeIssues.length, icon: '📤', color: '#059669' },
                  { label: 'Overdue', value: overdue.length, icon: '⚠️', color: '#dc2626' },
                ].map(s => (
                  <div key={s.label} className="card" style={styles.statCard}>
                    <div style={{ ...styles.statIcon, background: s.color + '18', color: s.color }}>{s.icon}</div>
                    <div style={styles.statNum}>{s.value}</div>
                    <div style={styles.statLabel}>{s.label}</div>
                  </div>
                ))}
              </div>

              {overdue.length > 0 && (
                <div className="card">
                  <div className="card-header" style={{ color: '#dc2626' }}>⚠️ Overdue Books ({overdue.length})</div>
                  <div className="table-wrapper">
                    <table>
                      <thead><tr><th>Member</th><th>Book</th><th>Due Date</th><th>Action</th></tr></thead>
                      <tbody>
                        {overdue.map(r => (
                          <tr key={r.id}>
                            <td>{r.member?.name}</td>
                            <td>{r.book?.title}</td>
                            <td style={{ color: '#dc2626', fontWeight: 600 }}>{r.dueDate}</td>
                            <td><button className="btn btn-success btn-sm" onClick={() => handleReturn(r.id)}>Return</button></td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </div>
              )}
            </>
          )}

          {/* BOOKS */}
          {tab === 'Books' && (
            <>
              <div style={{ marginBottom: '1rem', display: 'flex', justifyContent: 'flex-end' }}>
                <button className="btn btn-primary" onClick={() => { setBookForm(emptyBook); setEditingBook(null); setShowBookForm(!showBookForm) }}>
                  {showBookForm ? '✕ Cancel' : '+ Add Book'}
                </button>
              </div>

              {showBookForm && (
                <div className="card mb-2">
                  <div className="card-header">{editingBook ? 'Edit Book' : 'Add New Book'}</div>
                  <div className="card-body">
                    <form onSubmit={handleBookSubmit}>
                      <div style={styles.formGrid}>
                        {[
                          { name: 'title', label: 'Title *', required: true },
                          { name: 'author', label: 'Author *', required: true },
                          { name: 'isbn', label: 'ISBN *', required: true },
                          { name: 'category', label: 'Category' },
                          { name: 'publisher', label: 'Publisher' },
                          { name: 'publicationYear', label: 'Year', type: 'number' },
                          { name: 'totalCopies', label: 'Total Copies *', type: 'number', required: true },
                          { name: 'availableCopies', label: 'Available Copies *', type: 'number', required: true },
                        ].map(f => (
                          <div className="form-group" key={f.name}>
                            <label className="form-label">{f.label}</label>
                            <input
                              type={f.type || 'text'}
                              className="form-control"
                              value={bookForm[f.name]}
                              onChange={e => setBookForm({ ...bookForm, [f.name]: e.target.value })}
                              required={f.required}
                            />
                          </div>
                        ))}
                      </div>
                      <div className="form-group">
                        <label className="form-label">Description</label>
                        <textarea className="form-control" rows={3} value={bookForm.description}
                          onChange={e => setBookForm({ ...bookForm, description: e.target.value })} style={{ resize: 'vertical' }} />
                      </div>
                      <button type="submit" className="btn btn-primary">{editingBook ? 'Update Book' : 'Add Book'}</button>
                    </form>
                  </div>
                </div>
              )}

              <div className="card">
                <div className="card-header">All Books ({books.length})</div>
                <div className="table-wrapper">
                  <table>
                    <thead><tr><th>#</th><th>Title</th><th>Author</th><th>Category</th><th>ISBN</th><th>Available</th><th>Actions</th></tr></thead>
                    <tbody>
                      {books.map((b, i) => (
                        <tr key={b.id}>
                          <td>{i + 1}</td>
                          <td style={{ fontWeight: 500, maxWidth: '180px' }}>{b.title}</td>
                          <td style={{ color: '#64748b' }}>{b.author}</td>
                          <td>{b.category}</td>
                          <td style={{ fontSize: '0.78rem', color: '#94a3b8' }}>{b.isbn}</td>
                          <td>
                            <span className={`badge badge-${b.availableCopies > 0 ? 'success' : 'danger'}`}>
                              {b.availableCopies}/{b.totalCopies}
                            </span>
                          </td>
                          <td style={{ display: 'flex', gap: '0.4rem' }}>
                            <button className="btn btn-secondary btn-sm" onClick={() => handleEditBook(b)}>Edit</button>
                            <button className="btn btn-danger btn-sm" onClick={() => handleDeleteBook(b.id)}>Del</button>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            </>
          )}

          {/* MEMBERS */}
          {tab === 'Members' && (
            <div className="card">
              <div className="card-header">All Members ({members.length})</div>
              <div className="table-wrapper">
                <table>
                  <thead><tr><th>#</th><th>Name</th><th>Email</th><th>Phone</th><th>Role</th><th>Joined</th><th>Status</th><th>Action</th></tr></thead>
                  <tbody>
                    {members.map((m, i) => (
                      <tr key={m.id}>
                        <td>{i + 1}</td>
                        <td style={{ fontWeight: 500 }}>{m.name}</td>
                        <td style={{ color: '#64748b', fontSize: '0.85rem' }}>{m.email}</td>
                        <td>{m.phone || '—'}</td>
                        <td><span className={`badge badge-${m.role === 'ADMIN' ? 'danger' : 'info'}`}>{m.role}</span></td>
                        <td style={{ fontSize: '0.8rem', color: '#94a3b8' }}>{m.membershipDate}</td>
                        <td><span className={`badge badge-${m.active ? 'success' : 'danger'}`}>{m.active ? 'Active' : 'Inactive'}</span></td>
                        <td>
                          {m.role !== 'ADMIN' && (
                            <button className="btn btn-danger btn-sm" onClick={() => handleDeleteMember(m.id)}>Del</button>
                          )}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {/* ISSUES */}
          {tab === 'Issues' && (
            <div className="card">
              <div className="card-header">All Issue Records ({issues.length})</div>
              <div className="table-wrapper">
                <table>
                  <thead><tr><th>#</th><th>Member</th><th>Book</th><th>Issued</th><th>Due</th><th>Returned</th><th>Fine</th><th>Status</th><th>Action</th></tr></thead>
                  <tbody>
                    {issues.map((r, i) => {
                      const overdue = r.status === 'ISSUED' && new Date(r.dueDate) < new Date()
                      return (
                        <tr key={r.id}>
                          <td>{i + 1}</td>
                          <td>{r.member?.name}</td>
                          <td style={{ maxWidth: '160px', fontSize: '0.85rem' }}>{r.book?.title}</td>
                          <td>{r.issueDate}</td>
                          <td style={{ color: overdue ? '#dc2626' : 'inherit' }}>{r.dueDate}</td>
                          <td>{r.returnDate || '—'}</td>
                          <td style={{ color: r.fineAmount > 0 ? '#dc2626' : 'inherit' }}>
                            {r.fineAmount > 0 ? `₹${Number(r.fineAmount).toFixed(2)}` : '—'}
                          </td>
                          <td>
                            <span className={`badge badge-${r.status === 'RETURNED' ? 'success' : overdue ? 'danger' : 'info'}`}>
                              {r.status === 'RETURNED' ? 'Returned' : overdue ? 'Overdue' : 'Issued'}
                            </span>
                          </td>
                          <td>
                            {r.status === 'ISSUED' && (
                              <button className="btn btn-success btn-sm" onClick={() => handleReturn(r.id)}>Return</button>
                            )}
                          </td>
                        </tr>
                      )
                    })}
                  </tbody>
                </table>
              </div>
            </div>
          )}
        </>
      )}
    </div>
  )
}

const styles = {
  pageTitle: { fontSize: '1.75rem', fontWeight: 800, marginBottom: '1.25rem', color: '#1e293b' },
  tabs: { display: 'flex', gap: '0.5rem', marginBottom: '1.5rem', flexWrap: 'wrap' },
  tab: { padding: '0.55rem 1.3rem', borderRadius: '8px', border: 'none', fontSize: '0.875rem', fontWeight: 600, cursor: 'pointer', transition: 'all 0.15s' },
  statCard: { padding: '1.5rem', textAlign: 'center' },
  statIcon: { width: '48px', height: '48px', borderRadius: '12px', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '1.4rem', margin: '0 auto 0.75rem' },
  statNum: { fontSize: '2rem', fontWeight: 800, color: '#1e293b' },
  statLabel: { fontSize: '0.8rem', color: '#64748b', fontWeight: 500 },
  formGrid: { display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(200px, 1fr))', gap: '0 1rem' },
}
