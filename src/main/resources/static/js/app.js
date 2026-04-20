const API_URL = '/api/users';

const elements = {
    userGrid: document.getElementById('userGrid'),
    userModal: document.getElementById('userModal'),
    userForm: document.getElementById('userForm'),
    openModalBtn: document.getElementById('openModalBtn'),
    closeModalBtn: document.getElementById('closeModalBtn'),
    cancelBtn: document.getElementById('cancelBtn'),
    modalTitle: document.getElementById('modalTitle'),
    submitBtnText: document.getElementById('submitBtnText'),
    toastContainer: document.getElementById('toastContainer'),
    // Form fields
    userId: document.getElementById('userId'),
    userName: document.getElementById('userName'),
    userNim: document.getElementById('userNim')
};

let users = [];

// --- Initialization ---
document.addEventListener('DOMContentLoaded', () => {
    fetchUsers();
    setupEventListeners();
});

function setupEventListeners() {
    elements.openModalBtn.addEventListener('click', () => openModal());
    elements.closeModalBtn.addEventListener('click', closeModal);
    elements.cancelBtn.addEventListener('click', closeModal);
    elements.userForm.addEventListener('submit', handleFormSubmit);

    // Close modal on outside click
    window.addEventListener('click', (e) => {
        if (e.target === elements.userModal) closeModal();
    });
}

// --- API Interactions ---
async function fetchUsers() {
    try {
        const response = await fetch(API_URL);
        if (!response.ok) throw new Error('Failed to fetch users');
        users = await response.json();
        renderUsers();
    } catch (error) {
        showToast(error.message, 'error');
    }
}

async function handleFormSubmit(e) {
    e.preventDefault();
    
    const id = elements.userId.value;
    const userData = {
        id: id || Date.now().toString(), // Generate temporary ID if new
        name: elements.userName.value,
        nim: elements.userNim.value
    };

    try {
        const method = id ? 'PUT' : 'POST';
        const url = id ? `${API_URL}/${id}` : API_URL;

        const response = await fetch(url, {
            method: method,
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(userData)
        });

        if (!response.ok) throw new Error(`Failed to ${id ? 'update' : 'add'} user`);

        showToast(`User ${id ? 'updated' : 'added'} successfully`, 'success');
        closeModal();
        fetchUsers();
    } catch (error) {
        showToast(error.message, 'error');
    }
}

async function deleteUser(id) {
    if (!confirm('Are you sure you want to delete this user?')) return;

    try {
        const response = await fetch(`${API_URL}/${id}`, { method: 'DELETE' });
        if (!response.ok) throw new Error('Failed to delete user');

        showToast('User deleted successfully', 'success');
        fetchUsers();
    } catch (error) {
        showToast(error.message, 'error');
    }
}

// --- UI Actions ---
function openModal(user = null) {
    if (user) {
        elements.modalTitle.textContent = 'Edit User';
        elements.submitBtnText.textContent = 'Update User';
        elements.userId.value = user.id;
        elements.userName.value = user.name;
        elements.userNim.value = user.nim;
    } else {
        elements.modalTitle.textContent = 'Add New User';
        elements.submitBtnText.textContent = 'Save User';
        elements.userForm.reset();
        elements.userId.value = '';
    }
    elements.userModal.classList.add('active');
}

function closeModal() {
    elements.userModal.classList.remove('active');
}

function renderUsers() {
    if (users.length === 0) {
        elements.userGrid.innerHTML = `
            <div class="empty-state">
                <i data-lucide="info"></i>
                <p>No users found. Start by adding one!</p>
            </div>
        `;
    } else {
        elements.userGrid.innerHTML = users.map(user => `
            <div class="user-card">
                <div class="user-info">
                    <div class="name">${user.name}</div>
                    <div class="nim">${user.nim}</div>
                </div>
                <div class="user-actions">
                    <button class="btn-icon" onclick="editUser('${user.id}')" title="Edit">
                        <i data-lucide="edit-3"></i>
                    </button>
                    <button class="btn-icon btn-danger-text" onclick="deleteUser('${user.id}')" title="Delete">
                        <i data-lucide="trash-2"></i>
                    </button>
                </div>
            </div>
        `).join('');
    }
    // Re-initialize icons
    if (window.lucide) lucide.createIcons();
}

function editUser(id) {
    const user = users.find(u => u.id === id);
    if (user) openModal(user);
}

function showToast(message, type = 'success') {
    const toast = document.createElement('div');
    toast.className = `toast ${type}`;
    const icon = type === 'success' ? 'check-circle' : 'alert-circle';
    
    toast.innerHTML = `
        <i data-lucide="${icon}"></i>
        <span>${message}</span>
    `;
    
    elements.toastContainer.appendChild(toast);
    if (window.lucide) lucide.createIcons();

    setTimeout(() => {
        toast.style.opacity = '0';
        toast.style.transform = 'translateX(20px)';
        setTimeout(() => toast.remove(), 300);
    }, 3000);
}

// Map globally for inline onclick
window.deleteUser = deleteUser;
window.editUser = editUser;
