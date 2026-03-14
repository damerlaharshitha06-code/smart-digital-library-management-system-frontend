import React, { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { bookService } from '../services/bookService'
import { useAuth } from '../context/AuthContext'
import BookCard from '../components/BookCard'

export default function Home() {
  const { user, isAdmin } = useAuth()
  const [books, setBooks] = useState([])
  const [stats, setStats] = useState({ total: 0, available: 0, categories: 0 })
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    bookService.getAll()
      .then(res => {
        const data = res.data
        setBooks(data.slice(0, 8))
        const categories = new Set(data.map(b => b.category).filter(Boolean))
        setStats({
          total: data.length,
          available: data.filter(b => b.availableCopies > 0).length,
          categories: categories.size,
        })
      })
      .catch(console.error)
      .finally(() => setLoading(false))
  }, [])

  return (
    <div className="page-content">
      {/* Hero */}
      <div style={styles.hero}>
        <div style={styles.heroContent}>
          <h1 style={styles.heroTitle}>📚 Smart Digital Library</h1>
          <p style={styles.heroSub}>Discover, borrow, and manage books effortlessly.</p>
          <div style={styles.heroActions}>
            <Link to="/search" className="btn btn-primary" style={{ padding: '0.7rem 1.8rem', fontSize: '1rem' }}>
              🔍 Browse Books
            </Link>
            {!user && (
              <Link to="/register" className="btn btn-secondary" style={{ padding: '0.7rem 1.8rem', fontSize: '1rem' }}>
                Join Now
              </Link>
            )}
          </div>
        </div>
      </div>

      {/* Stats */}
      <div className="grid-3 mt-3 mb-2">
        {[
          { label: 'Total Books', value: stats.total, icon: '📚' },
          { label: 'Available Now', value: stats.available, icon: '✅' },
          { label: 'Categories', value: stats.categories, icon: '🏷️' },
        ].map(s => (
          <div className="card" key={s.label} style={styles.statCard}>
            <span style={styles.statIcon}>{s.icon}</span>
            <div>
              <div style={styles.statValue}>{s.value}</div>
              <div style={styles.statLabel}>{s.label}</div>
            </div>
          </div>
        ))}
      </div>

      {/* Quick Links */}
      {user && (
        <div style={styles.quickLinks}>
          <Link to="/borrow-history" style={styles.ql}>📋 My Borrow History</Link>
          {isAdmin() && <Link to="/issue-return" style={styles.ql}>🔄 Issue / Return</Link>}
          {isAdmin() && <Link to="/admin" style={styles.ql}>⚙️ Admin Dashboard</Link>}
        </div>
      )}

      {/* Latest Books */}
      <div style={styles.sectionHeader}>
        <h2>Latest Books</h2>
        <Link to="/search" style={{ color: '#2563eb', fontSize: '0.9rem' }}>View all →</Link>
      </div>

      {loading ? (
        <div className="spinner" />
      ) : (
        <div style={styles.booksGrid}>
          {books.map(book => <BookCard key={book.id} book={book} />)}
        </div>
      )}
    </div>
  )
}

const styles = {
  hero: {
    background: 'linear-gradient(135deg, #1e293b 0%, #2563eb 100%)',
    borderRadius: '12px',
    padding: '3rem 2rem',
    marginBottom: '2rem',
    color: '#fff',
    textAlign: 'center',
  },
  heroContent: { maxWidth: '600px', margin: '0 auto' },
  heroTitle: { fontSize: '2.2rem', fontWeight: 800, marginBottom: '0.75rem' },
  heroSub: { fontSize: '1.1rem', opacity: 0.85, marginBottom: '1.5rem' },
  heroActions: { display: 'flex', gap: '1rem', justifyContent: 'center', flexWrap: 'wrap' },
  statCard: {
    padding: '1.25rem',
    display: 'flex',
    alignItems: 'center',
    gap: '1rem',
  },
  statIcon: { fontSize: '2rem' },
  statValue: { fontSize: '1.75rem', fontWeight: 800, color: '#1e293b' },
  statLabel: { fontSize: '0.8rem', color: '#64748b', fontWeight: 500 },
  quickLinks: {
    display: 'flex',
    gap: '1rem',
    marginBottom: '2rem',
    flexWrap: 'wrap',
  },
  ql: {
    background: '#fff',
    border: '1px solid #e2e8f0',
    borderRadius: '8px',
    padding: '0.6rem 1.2rem',
    fontSize: '0.875rem',
    fontWeight: 500,
    color: '#1e293b',
    textDecoration: 'none',
    boxShadow: '0 1px 3px rgba(0,0,0,0.07)',
  },
  sectionHeader: {
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: '1rem',
  },
  booksGrid: {
    display: 'grid',
    gridTemplateColumns: 'repeat(auto-fill, minmax(220px, 1fr))',
    gap: '1.25rem',
  },
}
