// ============================================================
// SmartWaste System – Simulated Backend (localStorage)
// Real-time sync via storage events + custom event bus
// ============================================================
const SWS = (() => {

  function broadcastChange(type, data) {
    localStorage.setItem('sws_last_event', JSON.stringify({ type, data, ts: Date.now() }));
    window.dispatchEvent(new CustomEvent('sws_update', { detail: { type, data } }));
  }

  window.addEventListener('storage', (e) => {
    if (e.key === 'sws_last_event' && e.newValue) {
      try {
        const ev = JSON.parse(e.newValue);
        window.dispatchEvent(new CustomEvent('sws_update', { detail: ev }));
      } catch(_) {}
    }
  });

  function getUsers() { return JSON.parse(localStorage.getItem('sws_users') || '[]'); }
  function saveUsers(users) { localStorage.setItem('sws_users', JSON.stringify(users)); }

  function register(name, email, password, phone) {
    const users = getUsers();
    if (users.find(u => u.email === email)) return { success: false, message: 'Email already registered.' };
    const user = { id: 'U' + Date.now(), name, email, password, phone, role: 'user', createdAt: new Date().toISOString() };
    users.push(user);
    saveUsers(users);
    broadcastChange('user_registered', { id: user.id, name: user.name });
    return { success: true, user };
  }

  function login(email, password) {
    if (email === 'admin@smartwaste.gov.in' && password === 'admin123') {
      const admin = { id: 'ADMIN001', name: 'Admin Officer', email, role: 'admin' };
      localStorage.setItem('sws_session', JSON.stringify(admin));
      return { success: true, user: admin };
    }
    const users = getUsers();
    const user = users.find(u => u.email === email && u.password === password);
    if (!user) return { success: false, message: 'Invalid email or password.' };
    localStorage.setItem('sws_session', JSON.stringify(user));
    return { success: true, user };
  }

  function logout() { localStorage.removeItem('sws_session'); window.location.href = 'login.html'; }
  function getUser() { return JSON.parse(localStorage.getItem('sws_session') || 'null'); }

  function getAllUsers() {
    const registered = getUsers();
    const admin = { id: 'ADMIN001', name: 'Admin Officer', email: 'admin@smartwaste.gov.in', role: 'admin', createdAt: '2026-01-01T00:00:00', phone: 'N/A' };
    return [admin, ...registered];
  }

  function deleteUser(userId) {
    saveUsers(getUsers().filter(u => u.id !== userId));
    broadcastChange('user_deleted', { id: userId });
    return true;
  }

  function updateUserRole(userId, role) {
    const users = getUsers();
    const idx = users.findIndex(u => u.id === userId);
    if (idx >= 0) { users[idx].role = role; saveUsers(users); broadcastChange('user_updated', { id: userId, role }); return true; }
    return false;
  }

  const DEFAULT_COMPLAINTS = [
    { id: 'SWC10001', userId: 'U001', userName: 'Priya Rajan', location: 'Gandhi Nagar, Perundurai', description: 'Overflowing bin near the school gate causing health hazard', category: 'Overflowing Bin', status: 'Resolved', priority: 'High', createdAt: '2026-02-10T09:30:00', updatedAt: '2026-02-11T14:20:00', imageUrl: 'https://images.unsplash.com/photo-1530587191325-3db32d826c18?w=300&q=60' },
    { id: 'SWC10002', userId: 'U002', userName: 'Karthik Selvan', location: 'Bharathi Street, Erode', description: 'Illegal dumping of construction waste on roadside blocking path', category: 'Illegal Dumping', status: 'In Progress', priority: 'High', createdAt: '2026-02-12T11:00:00', updatedAt: '2026-02-12T16:00:00', imageUrl: 'https://images.unsplash.com/photo-1558618047-3c8c76ca7d13?w=300&q=60' },
    { id: 'SWC10003', userId: 'U003', userName: 'Meena Devi', location: 'Perundurai Market', description: 'Garbage pile not cleared for 3 days, attracting stray animals', category: 'Uncollected Waste', status: 'Pending', priority: 'Medium', createdAt: '2026-02-14T08:00:00', updatedAt: '2026-02-14T08:00:00', imageUrl: 'https://images.unsplash.com/photo-1483729558449-99ef09a8c325?w=300&q=60' },
    { id: 'SWC10004', userId: 'U004', userName: 'Ravi Kumar', location: 'Anna Salai, Erode', description: 'Damaged bin – waste spilling onto road', category: 'Damaged Bin', status: 'Resolved', priority: 'Low', createdAt: '2026-02-15T10:30:00', updatedAt: '2026-02-16T09:00:00', imageUrl: 'https://images.unsplash.com/photo-1530587191325-3db32d826c18?w=300&q=60' },
    { id: 'SWC10005', userId: 'U005', userName: 'Lakshmi Priya', location: 'Bus Stand Road', description: 'Burning garbage near bus stand producing toxic smoke', category: 'Burning Waste', status: 'In Progress', priority: 'High', createdAt: '2026-02-17T07:45:00', updatedAt: '2026-02-17T12:00:00', imageUrl: 'https://images.unsplash.com/photo-1558618666-fcd25c85cd64?w=300&q=60' },
    { id: 'SWC10006', userId: 'U006', userName: 'Suresh Babu', location: 'SIPCOT Industrial Area', description: 'Industrial chemical waste being dumped illegally near water source', category: 'Industrial Waste', status: 'Pending', priority: 'High', createdAt: '2026-02-18T14:00:00', updatedAt: '2026-02-18T14:00:00', imageUrl: null },
    { id: 'SWC10007', userId: 'U007', userName: 'Anitha Kumari', location: 'Veerappan Nagar', description: 'Dead animal carcass lying unattended for 2 days', category: 'Dead Animal / Bio-waste', status: 'Resolved', priority: 'High', createdAt: '2026-02-19T09:00:00', updatedAt: '2026-02-20T11:00:00', imageUrl: null },
    { id: 'SWC10008', userId: 'U008', userName: 'Murugan S', location: 'Thindal Area', description: 'Overflowing garbage bin near temple creating nuisance', category: 'Overflowing Bin', status: 'Pending', priority: 'Medium', createdAt: '2026-02-20T10:00:00', updatedAt: '2026-02-20T10:00:00', imageUrl: null },
  ];

  function getStoredComplaints() { return JSON.parse(localStorage.getItem('sws_complaints') || '[]'); }

  function getOverrides() { return JSON.parse(localStorage.getItem('sws_overrides') || '{}'); }

  function getComplaints() {
    const stored = getStoredComplaints();
    const overrides = getOverrides();
    return [...DEFAULT_COMPLAINTS, ...stored].map(c => overrides[c.id] ? { ...c, ...overrides[c.id] } : c);
  }

  function getUserComplaints() {
    const user = getUser();
    if (!user) return [];
    return getComplaints().filter(c => c.userId === user.id);
  }

  function submitComplaint(location, description, category, priority, imageDataUrl) {
    const user = getUser();
    const id = 'SWC' + (10009 + getStoredComplaints().length + Math.floor(Math.random() * 100));
    const complaint = {
      id, userId: user ? user.id : 'guest', userName: user ? user.name : 'Anonymous',
      location, description, category, priority, status: 'Pending',
      createdAt: new Date().toISOString(), updatedAt: new Date().toISOString(),
      imageUrl: imageDataUrl || null
    };
    const stored = getStoredComplaints();
    stored.push(complaint);
    localStorage.setItem('sws_complaints', JSON.stringify(stored));
    broadcastChange('complaint_submitted', complaint);
    return { success: true, complaint };
  }

  function updateComplaintStatus(id, status, adminNote) {
    const stored = getStoredComplaints();
    const idx = stored.findIndex(c => c.id === id);
    if (idx >= 0) {
      stored[idx].status = status;
      stored[idx].updatedAt = new Date().toISOString();
      if (adminNote) stored[idx].adminNote = adminNote;
      localStorage.setItem('sws_complaints', JSON.stringify(stored));
    } else {
      const overrides = getOverrides();
      overrides[id] = { status, updatedAt: new Date().toISOString(), ...(adminNote ? { adminNote } : {}) };
      localStorage.setItem('sws_overrides', JSON.stringify(overrides));
    }
    broadcastChange('status_updated', { id, status });
    return true;
  }

  function getComplaintById(id) {
    return getComplaints().find(c => c.id === id) || null;
  }

  function deleteComplaint(id) {
    localStorage.setItem('sws_complaints', JSON.stringify(getStoredComplaints().filter(c => c.id !== id)));
    broadcastChange('complaint_deleted', { id });
    return true;
  }

  function getStats() {
    const complaints = getComplaints();
    const total = complaints.length;
    const pending = complaints.filter(c => c.status === 'Pending').length;
    const inProgress = complaints.filter(c => c.status === 'In Progress').length;
    const resolved = complaints.filter(c => c.status === 'Resolved').length;
    const resolutionRate = total > 0 ? Math.round((resolved / total) * 100) : 0;
    const byCategory = {};
    const byPriority = { High: 0, Medium: 0, Low: 0 };
    complaints.forEach(c => {
      byCategory[c.category] = (byCategory[c.category] || 0) + 1;
      if (byPriority[c.priority] !== undefined) byPriority[c.priority]++;
    });
    const now = new Date();
    const weeklyData = Array.from({ length: 7 }, (_, i) => {
      const d = new Date(now); d.setDate(d.getDate() - (6 - i));
      const dateStr = d.toISOString().split('T')[0];
      return { label: d.toLocaleDateString('en-IN', { weekday: 'short' }), count: complaints.filter(c => c.createdAt && c.createdAt.startsWith(dateStr)).length };
    });
    const users = getAllUsers();
    return { total, pending, inProgress, resolved, resolutionRate, byCategory, byPriority, weeklyData, totalUsers: users.length };
  }

  function getAnnouncements() {
    const defaults = [
      { id: 'A001', title: 'Scheduled maintenance on Feb 25', body: 'Waste collection will be delayed by 2 hours in Ward 5.', active: true, createdAt: '2026-02-20T10:00:00' },
      { id: 'A002', title: 'New Recycling Program launched', body: 'Citizens can now drop plastic waste at designated centers.', active: true, createdAt: '2026-02-15T09:00:00' },
    ];
    const stored = JSON.parse(localStorage.getItem('sws_announcements') || '[]');
    return [...stored, ...defaults];
  }

  function saveAnnouncement(title, body) {
    const stored = JSON.parse(localStorage.getItem('sws_announcements') || '[]');
    const ann = { id: 'A' + Date.now(), title, body, active: true, createdAt: new Date().toISOString() };
    stored.unshift(ann);
    localStorage.setItem('sws_announcements', JSON.stringify(stored));
    broadcastChange('announcement_added', ann);
    return ann;
  }

  function deleteAnnouncement(id) {
    const stored = JSON.parse(localStorage.getItem('sws_announcements') || '[]').filter(a => a.id !== id);
    localStorage.setItem('sws_announcements', JSON.stringify(stored));
    broadcastChange('announcement_deleted', { id });
  }

  function formatDate(iso) {
    if (!iso) return '–';
    return new Date(iso).toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric', hour: '2-digit', minute: '2-digit' });
  }

  function timeAgo(iso) {
    if (!iso) return '–';
    const diff = Date.now() - new Date(iso).getTime();
    const mins = Math.floor(diff / 60000);
    if (mins < 1) return 'just now';
    if (mins < 60) return `${mins}m ago`;
    const hrs = Math.floor(mins / 60);
    if (hrs < 24) return `${hrs}h ago`;
    return `${Math.floor(hrs / 24)}d ago`;
  }

  function statusBadge(status) {
    const map = { 'Pending': 'badge-pending', 'In Progress': 'badge-progress', 'Resolved': 'badge-resolved' };
    return `<span class="status-badge ${map[status] || 'badge-pending'}">${status}</span>`;
  }

  function priorityBadge(priority) {
    const map = { 'High': 'danger', 'Medium': 'warning', 'Low': 'secondary' };
    return `<span class="badge bg-${map[priority] || 'secondary'}">${priority}</span>`;
  }

  return {
    register, login, logout, getUser,
    getComplaints, getUserComplaints, submitComplaint, updateComplaintStatus,
    getComplaintById, deleteComplaint, getAllUsers, deleteUser, updateUserRole,
    getStats, getAnnouncements, saveAnnouncement, deleteAnnouncement,
    formatDate, timeAgo, statusBadge, priorityBadge, broadcastChange
  };
})();
