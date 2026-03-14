import api from "./api";

/* ================= USER SERVICE ================= */

export const userService = {

  // FIX: login now accepts a single object (was: login(email, password))
  login: (credentials) => {
    return api.post("/auth/login", credentials);
  },

  register: (data) => {
    return api.post("/auth/register", data);
  },

  getAllMembers: () => {
    return api.get("/members");
  },

  getMemberById: (id) => {
    return api.get(`/members/${id}`);
  },

  // FIX: Added missing deleteMember (used in AdminDashboard)
  deleteMember: (id) => {
    return api.delete(`/members/${id}`);
  },

};


/* ================= ISSUE SERVICE ================= */

export const issueService = {

  // FIX: Added missing getAll (used in AdminDashboard)
  getAll: () => {
    return api.get("/issues");
  },

  getActive: () => {
    return api.get("/issues/active");
  },

  // FIX: Added missing getOverdue (used in AdminDashboard)
  getOverdue: () => {
    return api.get("/issues/overdue");
  },

  // FIX: Added missing getMyHistory (used in BorrowHistory)
  getMyHistory: () => {
    return api.get("/issues/my-history");
  },

  issueBook: (data) => {
    return api.post("/issues/issue", data);
  },

  returnBook: (issueId) => {
    return api.put(`/issues/return/${issueId}`);
  }

};
