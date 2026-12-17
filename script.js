// Employee Management System - frontend only
const STORAGE_KEY = 'ems_employees_v1';

// Elements
const empTableBody = document.querySelector('#empTable tbody');
const totalCount = document.getElementById('totalCount');
const showing = document.getElementById('showing');
const search = document.getElementById('search');
const filterDept = document.getElementById('filterDept');

const modalBackdrop = document.getElementById('modalBackdrop');
const btnAdd = document.getElementById('btnAdd');
const btnCloseModal = document.getElementById('btnCloseModal');
const btnCancel = document.getElementById('btnCancel');
const empForm = document.getElementById('empForm');
const modalTitle = document.getElementById('modalTitle');

const photoInput = document.getElementById('photoInput');
const preview = document.getElementById('preview');

const quickForm = document.getElementById('quickForm');
const fileInput = document.getElementById('fileInput');

const btnExportCsv = document.getElementById('btnExportCsv');
const btnExportJson = document.getElementById('btnExportJson');
const btnImport = document.getElementById('btnImport');
const btnClear = document.getElementById('btnClear');

let employees = [];
let editingId = null;

// Utilities
function uid() { return 'emp_' + Date.now().toString(36) + '_' + Math.random().toString(36).slice(2, 7); }

function save() { localStorage.setItem(STORAGE_KEY, JSON.stringify(employees)); }
function load() { try { const raw = localStorage.getItem(STORAGE_KEY); employees = raw ? JSON.parse(raw) : []; } catch (e) { employees = []; } }

function formatCurrency(n) { if (!n) return '-'; return Number(n).toLocaleString(); }

// Render table
function render() {
    const q = search.value.trim().toLowerCase();
    const dept = filterDept.value;
    let rows = employees.filter(e => {
        if (dept && e.department !== dept) return false;
        if (!q) return true;
        return (e.name && e.name.toLowerCase().includes(q)) || (e.email && e.email.toLowerCase().includes(q)) || (e.position && e.position.toLowerCase().includes(q));
    });

    empTableBody.innerHTML = '';
    rows.forEach((e, i) => {
        const tr = document.createElement('tr');
        tr.innerHTML = `
          <td>${i + 1}</td>
          <td style="display:flex;align-items:center;gap:8px">
            ${e.photo ? `<img src='${e.photo}' class='avatar'/>` : `<div style='width:40px;height:40px;border-radius:8px;background:#eef2ff;display:inline-flex;align-items:center;justify-content:center;color:var(--muted)'>${(e.name || '?').slice(0, 1).toUpperCase()}</div>`}
            <div>
              <div style="font-weight:600">${escapeHtml(e.name || '—')}</div>
              <div style="font-size:12px;color:var(--muted)">${escapeHtml(e.email || '—')}</div>
            </div>
          </td>
          <td>${escapeHtml(e.position || '—')}</td>
          <td>${escapeHtml(e.department || '—')}</td>
          <td>${formatCurrency(e.salary)}</td>
          <td>${e.joining || '-'}</td>
          <td>
            <div class='actions'>
              <button class='btn ghost' data-id='${e.id}' data-action='edit'>Edit</button>
              <button class='btn ghost' data-id='${e.id}' data-action='dup'>Duplicate</button>
              <button class='btn danger' data-id='${e.id}' data-action='del'>Delete</button>
            </div>
          </td>
        `;
        empTableBody.appendChild(tr);
    });

    totalCount.textContent = employees.length;
    showing.textContent = rows.length;
}

// Escape HTML
function escapeHtml(s) { if (!s) return ''; return String(s).replaceAll('&', '&amp;').replaceAll('<', '&lt;').replaceAll('>', '&gt;'); }

// Modal controls
function openModal(mode = 'add', data = null) {
    modalBackdrop.style.display = 'flex';
    modalTitle.textContent = mode === 'add' ? 'Add Employee' : 'Edit Employee';
    if (mode === 'edit' && data) {
        editingId = data.id;
        empForm.name.value = data.name || '';
        empForm.email.value = data.email || '';
        empForm.department.value = data.department || 'Engineering';
        empForm.position.value = data.position || '';
        empForm.salary.value = data.salary || '';
        empForm.joining.value = data.joining || '';
        empForm.notes.value = data.notes || '';
        preview.src = data.photo || '';
    } else {
        editingId = null;
        empForm.reset();
        preview.src = '';
    }
}
function closeModal() { modalBackdrop.style.display = 'none'; editingId = null; }

// Add / Update
function addEmployee(obj) { obj.id = uid(); employees.unshift(obj); save(); render(); }
function updateEmployee(id, obj) { const idx = employees.findIndex(x => x.id === id); if (idx > -1) { employees[idx] = { ...employees[idx], ...obj }; save(); render(); } }

// Handlers
btnAdd.addEventListener('click', () => openModal('add'));
btnCloseModal.addEventListener('click', closeModal);
btnCancel.addEventListener('click', closeModal);

empForm.addEventListener('submit', (e) => {
    e.preventDefault();
    const data = {
        name: empForm.name.value.trim(),
        email: empForm.email.value.trim(),
        department: empForm.department.value,
        position: empForm.position.value.trim(),
        salary: empForm.salary.value ? Number(empForm.salary.value) : 0,
        joining: empForm.joining.value || '',
        notes: empForm.notes.value || '',
        photo: preview.src || ''
    };
    if (!data.name) { alert('Name is required'); return; }
    if (editingId) { updateEmployee(editingId, data); } else { addEmployee(data); }
    closeModal();
});

// photo preview
photoInput.addEventListener('change', () => {
    const f = photoInput.files[0];
    if (!f) return;
    const reader = new FileReader();
    reader.onload = () => { preview.src = reader.result; };
    reader.readAsDataURL(f);
});

// table actions
empTableBody.addEventListener('click', (ev) => {
    const btn = ev.target.closest('button'); if (!btn) return;
    const id = btn.dataset.id; const action = btn.dataset.action;
    const emp = employees.find(x => x.id === id);
    if (action === 'edit') { openModal('edit', emp); }
    else if (action === 'del') { if (confirm('Delete this employee?')) { employees = employees.filter(x => x.id !== id); save(); render(); } }
    else if (action === 'dup') { if (emp) { const copy = { ...emp }; copy.id = uid(); copy.name = copy.name + ' (copy)'; employees.unshift(copy); save(); render(); } }
});

// quick add
quickForm.addEventListener('submit', (e) => {
    e.preventDefault();
    const data = {
        name: document.getElementById('q_name').value.trim(),
        email: document.getElementById('q_email').value.trim(),
        department: document.getElementById('q_dept').value,
        position: document.getElementById('q_pos').value.trim(),
        salary: document.getElementById('q_sal').value ? Number(document.getElementById('q_sal').value) : 0,
        joining: new Date().toISOString().slice(0, 10),
        notes: '', photo: ''
    };
    if (!data.name) { alert('Name required'); return; }
    addEmployee(data);
    quickForm.reset();
});

document.getElementById('btnResetQuick').addEventListener('click', () => quickForm.reset());

// search/filter
search.addEventListener('input', render);
filterDept.addEventListener('change', render);

// import file
fileInput.addEventListener('change', () => {
    const f = fileInput.files[0]; if (!f) return;
    const reader = new FileReader();
    reader.onload = () => {
        try {
            const data = JSON.parse(reader.result);
            if (Array.isArray(data)) {
                // optional: assign new ids
                const imported = data.map(x => ({ ...x, id: uid() }));
                employees = imported.concat(employees);
                save(); render();
                alert('Imported ' + imported.length + ' employees');
            } else alert('Invalid JSON format (expected array)');
        } catch (err) { alert('Invalid JSON file'); }
    };
    reader.readAsText(f);
    fileInput.value = '';
});

// export JSON
btnExportJson.addEventListener('click', () => {
    const blob = new Blob([JSON.stringify(employees, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a'); a.href = url; a.download = 'employees.json'; a.click(); URL.revokeObjectURL(url);
});

// export CSV (simple)
btnExportCsv.addEventListener('click', () => {
    if (!employees.length) { alert('No data to export'); return; }
    const cols = ['id', 'name', 'email', 'department', 'position', 'salary', 'joining', 'notes'];
    const rows = [cols.join(',')].concat(employees.map(e => cols.map(c => `"${String(e[c] || '').replace(/"/g, '""')}"`).join(',')));
    const blob = new Blob([rows.join('\n')], { type: 'text/csv' });
    const url = URL.createObjectURL(blob); const a = document.createElement('a'); a.href = url; a.download = 'employees.csv'; a.click(); URL.revokeObjectURL(url);
});

// import button opens file selector
btnImport.addEventListener('click', () => fileInput.click());

// clear all
btnClear.addEventListener('click', () => {
    if (confirm('Clear ALL employees from local storage?')) { employees = []; save(); render(); }
});

// initial load
load(); render();

// small accessibility: close modal on backdrop click
modalBackdrop.addEventListener('click', (e) => { if (e.target === modalBackdrop) closeModal(); });

// Handle Registration
const registerForm = document.getElementById("registerForm");
if (registerForm) {
    registerForm.addEventListener("submit", (e) => {
        e.preventDefault();
        const username = document.getElementById("username").value.trim();
        const password = document.getElementById("password").value.trim();

        if (!username || !password) {
            alert("Please fill in all fields!");
            return;
        }

        if (localStorage.getItem(username)) {
            alert("Username already exists!");
            return;
        }

        localStorage.setItem(username, JSON.stringify({ username, password }));
        alert("Registration successful! Please login.");
        window.location.href = "login.html";
    });
}

// Handle Login
const loginForm = document.getElementById("loginForm");
if (loginForm) {
    loginForm.addEventListener("submit", (e) => {
        e.preventDefault();
        const username = document.getElementById("loginUsername").value.trim();
        const password = document.getElementById("loginPassword").value.trim();

        const user = JSON.parse(localStorage.getItem(username));
        if (user && user.password === password) {
            localStorage.setItem("loggedInUser", username);
            alert("Login successful!");
            window.location.href = "index.html"; // Go to employee system
        } else {
            alert("Invalid username or password!");
        }
    });
}

// Logout function (can be called from index.html)
function logout() {
    localStorage.removeItem("loggedInUser");
    window.location.href = "login.html";
}

