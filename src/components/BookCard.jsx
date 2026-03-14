import React from "react";

export default function BookCard({ book, onSelect }) {

  if (!book) return null;

  const available = book.availableCopies > 0;

  return (
    <div
      style={styles.card}
      onClick={() => onSelect && onSelect(book)}
    >
      <div style={styles.cover}>
        {book.coverImageUrl ? (
          <img
            src={book.coverImageUrl}
            alt={book.title}
            style={styles.img}
          />
        ) : (
          <div style={styles.placeholder}>
            <span style={styles.emoji}>📖</span>
          </div>
        )}

        <span
          style={{
            ...styles.badge,
            background: available ? "#dcfce7" : "#fee2e2",
            color: available ? "#166534" : "#991b1b",
          }}
        >
          {available
            ? `${book.availableCopies} available`
            : "Unavailable"}
        </span>
      </div>

      <div style={styles.body}>
        <div style={styles.category}>
          {book.category || "General"}
        </div>

        <h3 style={styles.title} title={book.title}>
          {book.title}
        </h3>

        <p style={styles.author}>
          by {book.author}
        </p>

        {book.publicationYear && (
          <p style={styles.meta}>
            📅 {book.publicationYear} · {book.publisher || ""}
          </p>
        )}

        {book.description && (
          <p style={styles.desc}>
            {book.description.substring(0, 80)}...
          </p>
        )}

        <div style={styles.footer}>
          <span style={styles.isbn}>
            ISBN: {book.isbn}
          </span>

          <span style={styles.copies}>
            {book.totalCopies} total
          </span>
        </div>
      </div>
    </div>
  );
}

const styles = {
  card: {
    background: "#fff",
    borderRadius: "10px",
    boxShadow: "0 1px 4px rgba(0,0,0,0.1)",
    border: "1px solid #e2e8f0",
    overflow: "hidden",
    cursor: "pointer",
    transition: "transform 0.15s, box-shadow 0.15s",
    display: "flex",
    flexDirection: "column",
  },

  cover: {
    height: "160px",
    position: "relative",
    background: "linear-gradient(135deg, #667eea, #764ba2)",
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
  },

  img: {
    width: "100%",
    height: "100%",
    objectFit: "cover",
  },

  placeholder: {
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    width: "100%",
    height: "100%",
  },

  emoji: {
    fontSize: "3.5rem",
  },

  badge: {
    position: "absolute",
    top: "8px",
    right: "8px",
    padding: "0.2rem 0.5rem",
    borderRadius: "999px",
    fontSize: "0.7rem",
    fontWeight: 600,
  },

  body: {
    padding: "1rem",
    flex: 1,
    display: "flex",
    flexDirection: "column",
    gap: "0.3rem",
  },

  category: {
    fontSize: "0.7rem",
    fontWeight: 600,
    textTransform: "uppercase",
    color: "#2563eb",
    letterSpacing: "0.05em",
  },

  title: {
    fontSize: "0.95rem",
    fontWeight: 700,
    color: "#1e293b",
    lineHeight: 1.3,
    overflow: "hidden",
    display: "-webkit-box",
    WebkitLineClamp: 2,
    WebkitBoxOrient: "vertical",
  },

  author: {
    fontSize: "0.8rem",
    color: "#64748b",
  },

  meta: {
    fontSize: "0.75rem",
    color: "#94a3b8",
  },

  desc: {
    fontSize: "0.78rem",
    color: "#64748b",
    lineHeight: 1.4,
    flex: 1,
  },

  footer: {
    display: "flex",
    justifyContent: "space-between",
    marginTop: "0.5rem",
    paddingTop: "0.5rem",
    borderTop: "1px solid #f1f5f9",
  },

  isbn: {
    fontSize: "0.7rem",
    color: "#94a3b8",
  },

  copies: {
    fontSize: "0.7rem",
    color: "#94a3b8",
  },
};