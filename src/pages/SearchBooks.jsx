import React, { useState, useEffect } from 'react'
import { bookService } from '../services/bookService'
import BookCard from '../components/BookCard'

const CATEGORIES = [
  'All',
  'Fiction',
  'Technology',
  'Computer Science',
  'History',
  'Self-Help',
  'Dystopian',
  'Science'
]

export default function SearchBooks() {

  const [books, setBooks] = useState([])
  const [keyword, setKeyword] = useState('')
  const [category, setCategory] = useState('All')
  const [loading, setLoading] = useState(false)
  const [selectedBook, setSelectedBook] = useState(null)

  useEffect(() => {
    fetchAllBooks()
  }, [])

  const fetchAllBooks = async () => {
    setLoading(true)
    try {
      const res = await bookService.getAll()
      setBooks(res.data || [])
    } catch (err) {
      console.error(err)
      setBooks([])
    } finally {
      setLoading(false)
    }
  }

  const handleSearch = async (e) => {
    e.preventDefault()

    if (!keyword.trim() && category === 'All') {
      fetchAllBooks()
      return
    }

    setLoading(true)

    try {

      let res

      if (keyword.trim()) {
        res = await bookService.search(keyword)
      } else {
        res = await bookService.getByCategory(category)
      }

      setBooks(res.data || [])

    } catch (err) {
      console.error(err)
      setBooks([])
    } finally {
      setLoading(false)
    }
  }

  const handleCategoryChange = async (cat) => {

    setCategory(cat)
    setKeyword('')
    setLoading(true)

    try {

      const res =
        cat === 'All'
          ? await bookService.getAll()
          : await bookService.getByCategory(cat)

      setBooks(res.data || [])

    } catch (err) {
      console.error(err)
      setBooks([])
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="page-content">

      <h1 style={styles.pageTitle}>Search Books</h1>

      {/* Search Form */}
      <form onSubmit={handleSearch} style={styles.searchForm}>

        <input
          type="text"
          value={keyword}
          onChange={(e) => setKeyword(e.target.value)}
          placeholder="Search by title, author, ISBN, category..."
          style={styles.searchInput}
        />

        <button type="submit" style={styles.searchBtn}>
          🔍 Search
        </button>

        <button
          type="button"
          style={styles.clearBtn}
          onClick={fetchAllBooks}
        >
          Clear
        </button>

      </form>

      {/* Categories */}
      <div style={styles.categories}>

        {CATEGORIES.map((cat) => (
          <button
            key={cat}
            onClick={() => handleCategoryChange(cat)}
            style={{
              ...styles.catBtn,
              background: category === cat ? '#2563eb' : '#f1f5f9',
              color: category === cat ? '#fff' : '#475569'
            }}
          >
            {cat}
          </button>
        ))}

      </div>

      {/* Result count */}
      <div style={styles.resultsMeta}>
        {loading
          ? 'Searching...'
          : `${books.length} book${books.length !== 1 ? 's' : ''} found`}
      </div>

      {/* Loading */}
      {loading ? (

        <div style={styles.loading}>Loading books...</div>

      ) : books.length === 0 ? (

        <div style={styles.empty}>
          <span style={{ fontSize: '3rem' }}>📭</span>
          <p>No books found. Try another keyword.</p>
        </div>

      ) : (

        <div style={styles.grid}>
          {books.map((book) => (
            <BookCard
              key={book.id || book.bookId}
              book={book}
              onSelect={setSelectedBook}
            />
          ))}
        </div>

      )}

      {/* Book Modal */}
      {selectedBook && (

        <div
          style={styles.overlay}
          onClick={() => setSelectedBook(null)}
        >

          <div
            style={styles.modal}
            onClick={(e) => e.stopPropagation()}
          >

            <button
              style={styles.closeBtn}
              onClick={() => setSelectedBook(null)}
            >
              ✕
            </button>

            <div style={styles.modalHeader}>

              <div style={styles.modalCover}>📖</div>

              <div style={styles.modalInfo}>

                <span style={styles.modalCategory}>
                  {selectedBook.category}
                </span>

                <h2 style={styles.modalTitle}>
                  {selectedBook.title}
                </h2>

                <p style={styles.modalAuthor}>
                  by {selectedBook.author}
                </p>

                <div style={styles.modalMeta}>
                  <span>📅 {selectedBook.publicationYear}</span>
                  <span>🏢 {selectedBook.publisher}</span>
                  <span>🔖 {selectedBook.isbn}</span>
                </div>

              </div>

            </div>

            <p style={styles.modalDesc}>
              {selectedBook.description}
            </p>

            <div style={styles.modalFooter}>

              <span
                style={{
                  ...styles.availBadge,
                  background:
                    selectedBook.availableCopies > 0
                      ? '#dcfce7'
                      : '#fee2e2',
                  color:
                    selectedBook.availableCopies > 0
                      ? '#166534'
                      : '#991b1b'
                }}
              >

                {selectedBook.availableCopies > 0
                  ? `✅ ${selectedBook.availableCopies} of ${selectedBook.totalCopies} copies available`
                  : '❌ No copies available'}

              </span>

            </div>

          </div>

        </div>

      )}

    </div>
  )
}

const styles = {

  pageTitle: {
    fontSize: '1.7rem',
    fontWeight: 800,
    marginBottom: '1rem'
  },

  searchForm: {
    display: 'flex',
    gap: '10px',
    marginBottom: '15px',
    flexWrap: 'wrap'
  },

  searchInput: {
    flex: 1,
    padding: '10px',
    borderRadius: '6px',
    border: '1px solid #ccc'
  },

  searchBtn: {
    padding: '10px 18px',
    background: '#2563eb',
    color: '#fff',
    border: 'none',
    borderRadius: '6px',
    cursor: 'pointer'
  },

  clearBtn: {
    padding: '10px 15px',
    background: '#64748b',
    color: '#fff',
    border: 'none',
    borderRadius: '6px',
    cursor: 'pointer'
  },

  categories: {
    display: 'flex',
    gap: '8px',
    flexWrap: 'wrap',
    marginBottom: '15px'
  },

  catBtn: {
    padding: '6px 14px',
    borderRadius: '20px',
    border: 'none',
    cursor: 'pointer',
    fontSize: '13px'
  },

  resultsMeta: {
    marginBottom: '10px',
    color: '#64748b'
  },

  grid: {
    display: 'grid',
    gridTemplateColumns: 'repeat(auto-fill,minmax(220px,1fr))',
    gap: '18px'
  },

  loading: {
    textAlign: 'center',
    padding: '40px'
  },

  empty: {
    textAlign: 'center',
    padding: '40px'
  },

  overlay: {
    position: 'fixed',
    inset: 0,
    background: 'rgba(0,0,0,0.5)',
    display: 'flex',
    justifyContent: 'center',
    alignItems: 'center'
  },

  modal: {
    background: '#fff',
    padding: '25px',
    borderRadius: '10px',
    maxWidth: '500px',
    width: '90%',
    position: 'relative'
  },

  closeBtn: {
    position: 'absolute',
    right: '10px',
    top: '10px',
    border: 'none',
    background: '#eee',
    borderRadius: '50%',
    width: '30px',
    height: '30px',
    cursor: 'pointer'
  },

  modalHeader: {
    display: 'flex',
    gap: '15px',
    marginBottom: '10px'
  },

  modalCover: {
    fontSize: '40px'
  },

  modalInfo: {
    flex: 1
  },

  modalCategory: {
    color: '#2563eb',
    fontSize: '12px',
    fontWeight: 'bold'
  },

  modalTitle: {
    margin: '4px 0'
  },

  modalAuthor: {
    color: '#64748b'
  },

  modalMeta: {
    display: 'flex',
    gap: '10px',
    fontSize: '12px',
    color: '#94a3b8'
  },

  modalDesc: {
    marginTop: '10px',
    color: '#475569'
  },

  modalFooter: {
    marginTop: '15px'
  },

  availBadge: {
    padding: '6px 14px',
    borderRadius: '20px',
    fontWeight: 'bold'
  }
}