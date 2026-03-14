import API from "./api";

/* ================= BOOK SERVICE ================= */

export const bookService = {

  // Get all books
  getAll: () => {
    return API.get("/books");
  },

  // Get book by ID
  getById: (id) => {
    return API.get(`/books/${id}`);
  },

  // Search books
  search: (keyword) => {
    return API.get(`/books/search?keyword=${encodeURIComponent(keyword)}`);
  },

  // Get books by category
  getByCategory: (category) => {
    return API.get(`/books/category/${encodeURIComponent(category)}`);
  },

  // Get available books
  getAvailable: () => {
    return API.get("/books/available");
  },

  // Add new book (Admin)
  add: (book) => {
    return API.post("/books", book);
  },

  // Update book (Admin)
  update: (id, book) => {
    return API.put(`/books/${id}`, book);
  },

  // Delete book (Admin)
  delete: (id) => {
    return API.delete(`/books/${id}`);
  }

};