const STORAGE_KEY = 'applywise-applications-v1';
const statuses = ['Applied', 'Online Assessment', 'Interview', 'Offer', 'Rejected', 'Withdrawn'];
let applications = loadApplications();
let toastTimer;

const $ = (id) => document.getElementById(id);
const dateText = (value, options = { day: 'numeric', month: 'short', year: 'numeric' }) => value ? new Date(`${value}T00:00:00`).toLocaleDateString('en-IN', options) : '—';
const safe = (value = '') => String(value).replace(/[&<>"']/g, char => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[char]));
const statusClass = (status) => `status-${status.toLowerCase().replaceAll(' ', '-')}`;

function loadApplications() {
  try {
    const saved = JSON.parse(localStorage.getItem(STORAGE_KEY) || '[]');
    return Array.isArray(saved) ? saved : [];
  } catch {
    return [];
  }
}

function saveApplications() {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(applications));
  renderAll();
}

function showToast(message) {
  $('toast').textContent = message;
  $('toast').classList.add('show');
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => $('toast').classList.remove('show'), 2400);
}

function statusBadge(status) {
  return `<span class="status-pill ${statusClass(status)}">${safe(status)}</span>`;
}

function companyCell(item) {
  return `<div class="company-cell"><span class="company-logo">${safe(item.company.slice(0, 1).toUpperCase())}</span><span><strong>${safe(item.company)}</strong><small>${safe(item.role)}</small></span></div>`;
}

function renderStats() {
  const total = applications.length;
  const interviews = applications.filter(item => item.status === 'Interview').length;
  const offers = applications.filter(item => item.status === 'Offer').length;
  const responses = interviews + offers + applications.filter(item => item.status === 'Rejected').length;
  $('total-stat').textContent = total;
  $('interview-stat').textContent = interviews;
  $('offer-stat').textContent = offers;
  $('response-stat').textContent = total ? `${Math.round(responses / total * 100)}%` : '0%';
}

function renderPipeline() {
  const counts = statuses.map(status => ({ status, count: applications.filter(item => item.status === status).length }));
  const max = Math.max(1, ...counts.map(item => item.count));
  $('pipeline').innerHTML = counts.map(item => `<div class="pipeline-row"><span>${item.status}</span><div class="track"><span style="width:${item.count / max * 100}%"></span></div><strong>${item.count}</strong></div>`).join('');
}

function renderReminders() {
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  const upcoming = applications.filter(item => item.followDate && !['Offer', 'Rejected', 'Withdrawn'].includes(item.status))
    .sort((a, b) => a.followDate.localeCompare(b.followDate)).slice(0, 4);
  $('reminder-count').textContent = upcoming.length;
  $('reminders').innerHTML = upcoming.length ? upcoming.map(item => {
    const date = new Date(`${item.followDate}T00:00:00`);
    const label = date < today ? 'Due' : date.toLocaleDateString('en-IN', { day: 'numeric', month: 'short' });
    return `<div class="reminder-item"><div class="reminder-date">${safe(label)}</div><div><strong>${safe(item.company)} · ${safe(item.role)}</strong><small>${date < today ? 'Follow-up is overdue' : 'Follow-up reminder'}</small></div></div>`;
  }).join('') : '<p class="reminder-empty">Nothing scheduled right now. Add a follow-up date to an application and it will show up here.</p>';
}

function renderRecent() {
  const recent = [...applications].sort((a, b) => b.appliedDate.localeCompare(a.appliedDate)).slice(0, 5);
  $('recent-table').innerHTML = recent.length ? recent.map(item => `<tr><td>${companyCell(item)}</td><td>${dateText(item.appliedDate)}</td><td>${statusBadge(item.status)}</td><td><button class="row-action" data-edit="${item.id}" aria-label="Edit ${safe(item.company)}">···</button></td></tr>`).join('') : '<tr><td colspan="4" class="reminder-empty">No applications yet. Add one to get started.</td></tr>';
}

function renderApplications() {
  const query = $('search-input').value.trim().toLowerCase();
  const filter = $('status-filter').value;
  const sort = $('sort-select').value;
  let list = applications.filter(item => `${item.company} ${item.role}`.toLowerCase().includes(query) && (filter === 'all' || item.status === filter));
  list.sort((a, b) => sort === 'oldest' ? a.appliedDate.localeCompare(b.appliedDate) : sort === 'company' ? a.company.localeCompare(b.company) : b.appliedDate.localeCompare(a.appliedDate));
  $('applications-table').innerHTML = list.map(item => `<tr><td>${companyCell(item)}</td><td>${dateText(item.appliedDate)}</td><td>${dateText(item.followDate)}</td><td>${statusBadge(item.status)}</td><td><button class="row-action" data-edit="${item.id}" aria-label="Edit ${safe(item.company)}">✎</button><button class="row-action" data-delete="${item.id}" aria-label="Delete ${safe(item.company)}">×</button></td></tr>`).join('');
  $('empty-state').classList.toggle('hidden', list.length > 0);
}

function renderInsights() {
  const total = applications.length;
  const counts = statuses.map(status => ({ status, count: applications.filter(item => item.status === status).length }));
  $('status-breakdown').innerHTML = counts.map(item => `<div class="break-row"><span>${item.status}</span><div class="track"><span style="width:${total ? item.count / total * 100 : 0}%"></span></div><strong>${item.count}</strong></div>`).join('');
  const positive = applications.filter(item => ['Interview', 'Offer'].includes(item.status)).length;
  const rate = total ? Math.round(positive / total * 100) : 0;
  $('conversion-number').textContent = `${rate}%`;
  $('conversion-bar').style.width = `${rate}%`;
  $('insight-note').textContent = total ? `${positive} of ${total} applications have reached an interview or offer. Keep updating each stage to make this number meaningful.` : 'Add applications to start seeing patterns in your search.';
}

function renderAll() {
  renderStats();
  renderPipeline();
  renderReminders();
  renderRecent();
  renderApplications();
  renderInsights();
}

function openModal(item = null) {
  $('application-form').reset();
  $('record-id').value = item?.id || '';
  $('modal-title').textContent = item ? 'Update application' : 'Add an application';
  $('save-btn').textContent = item ? 'Save changes' : 'Save application';
  $('company').value = item?.company || '';
  $('role').value = item?.role || '';
  $('applied-date').value = item?.appliedDate || new Date().toISOString().slice(0, 10);
  $('status').value = item?.status || 'Applied';
  $('follow-date').value = item?.followDate || '';
  $('job-link').value = item?.jobLink || '';
  $('notes').value = item?.notes || '';
  $('application-modal').classList.remove('hidden');
  $('company').focus();
}

function closeModal() {
  $('application-modal').classList.add('hidden');
}

function navigate(view) {
  document.querySelectorAll('.page-section').forEach(section => section.classList.add('hidden'));
  $(`${view}-view`).classList.remove('hidden');
  document.querySelectorAll('.nav-item').forEach(button => button.classList.toggle('active', button.dataset.view === view));
  $('page-name').textContent = view.charAt(0).toUpperCase() + view.slice(1);
  if (view === 'applications') renderApplications();
}

function exportCSV() {
  if (!applications.length) return showToast('There are no applications to export yet.');
  const fields = ['company', 'role', 'appliedDate', 'status', 'followDate', 'jobLink', 'notes'];
  const rows = [fields, ...applications.map(item => fields.map(field => item[field] || ''))];
  const csv = rows.map(row => row.map(value => `"${String(value).replaceAll('"', '""')}"`).join(',')).join('\n');
  const url = URL.createObjectURL(new Blob([csv], { type: 'text/csv;charset=utf-8;' }));
  const link = document.createElement('a');
  link.href = url;
  link.download = 'applywise-applications.csv';
  link.click();
  URL.revokeObjectURL(url);
  showToast('Your CSV export is ready.');
}

$('application-form').addEventListener('submit', event => {
  event.preventDefault();
  const id = $('record-id').value;
  const company = $('company').value.trim();
  const role = $('role').value.trim();
  const appliedDate = $('applied-date').value;
  const followDate = $('follow-date').value;
  const jobLink = $('job-link').value.trim();
  if (followDate && followDate < appliedDate) return showToast('Follow-up date cannot be before the application date.');
  if (jobLink && !/^https?:\/\//i.test(jobLink)) return showToast('Please enter a valid link starting with http or https.');
  const record = { id: id || crypto.randomUUID(), company, role, appliedDate, status: $('status').value, followDate, jobLink, notes: $('notes').value.trim() };
  applications = id ? applications.map(item => item.id === id ? record : item) : [record, ...applications];
  saveApplications();
  closeModal();
  showToast(id ? 'Application updated.' : 'Application added.');
});

document.addEventListener('click', event => {
  const editButton = event.target.closest('[data-edit]');
  const deleteButton = event.target.closest('[data-delete]');
  const navButton = event.target.closest('[data-view]');
  const goButton = event.target.closest('[data-go]');
  if (editButton) {
    const item = applications.find(record => record.id === editButton.dataset.edit);
    if (item) openModal(item);
  }
  if (deleteButton) {
    const item = applications.find(record => record.id === deleteButton.dataset.delete);
    if (item && confirm(`Delete the application for ${item.company}?`)) {
      applications = applications.filter(record => record.id !== item.id);
      saveApplications();
      showToast('Application deleted.');
    }
  }
  if (navButton) navigate(navButton.dataset.view);
  if (goButton) navigate(goButton.dataset.go);
});

$('add-top').addEventListener('click', () => openModal());
$('add-page').addEventListener('click', () => openModal());
$('empty-add').addEventListener('click', () => openModal());
$('close-modal').addEventListener('click', closeModal);
$('cancel-modal').addEventListener('click', closeModal);
$('application-modal').addEventListener('click', event => { if (event.target === $('application-modal')) closeModal(); });
document.addEventListener('keydown', event => { if (event.key === 'Escape') closeModal(); });
$('search-input').addEventListener('input', renderApplications);
$('status-filter').addEventListener('change', renderApplications);
$('sort-select').addEventListener('change', renderApplications);

const exportButton = document.createElement('button');
exportButton.className = 'secondary-btn';
exportButton.textContent = '↓ Export CSV';
exportButton.addEventListener('click', exportCSV);
document.querySelector('.toolbar').append(exportButton);
$('today-label').textContent = new Date().toLocaleDateString('en-IN', { weekday: 'short', day: 'numeric', month: 'short' });
renderAll();
