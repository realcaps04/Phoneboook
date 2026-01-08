const API_URL = 'http://localhost:3000/contacts';

// DOM Elements
const contactsGrid = document.getElementById('contactsGrid');
const searchInput = document.getElementById('searchInput');
const addBtn = document.getElementById('addBtn');
const modal = document.getElementById('contactModal');
const contactForm = document.getElementById('contactForm');
const modalTitle = document.getElementById('modalTitle');
const closeModal = document.querySelector('.close-btn');

// State
let allContacts = [];
let isEditing = false;
let currentEditId = null;

// Icons (using SVG strings for performance and independence)
const icons = {
    phone: `<svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07 19.5 19.5 0 0 1-6-6 19.79 19.79 0 0 1-3.07-8.67A2 2 0 0 1 4.11 2h3a2 2 0 0 1 2 1.72 12.84 12.84 0 0 0 .7 2.81 2 2 0 0 1-.45 2.11L8.09 9.91a16 16 0 0 0 6 6l1.27-1.27a2 2 0 0 1 2.11-.45 12.84 12.84 0 0 0 2.81.7A2 2 0 0 1 22 16.92z"></path></svg>`,
    mail: `<svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M4 4h16c1.1 0 2 .9 2 2v12c0 1.1-.9 2-2 2H4c-1.1 0-2-.9-2-2V6c0-1.1.9-2 2-2z"></path><polyline points="22,6 12,13 2,6"></polyline></svg>`,
    edit: `<svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7"></path><path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z"></path></svg>`,
    trash: `<svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><polyline points="3 6 5 6 21 6"></polyline><path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"></path></svg>`
};

// --- Initialization ---

document.addEventListener('DOMContentLoaded', () => {
    fetchContacts();
    setupEventListeners();
});

// --- API Calls ---

async function fetchContacts() {
    showLoading();
    try {
        const response = await fetch(API_URL);
        if (!response.ok) {
            // Check if it's likely a connection refused (server not running)
            throw new Error(`Failed to fetch contacts. Status: ${response.status}`);
        }
        const data = await response.json();
        allContacts = data;
        renderContacts(allContacts);
    } catch (error) {
        console.error('Error:', error);
        showError('Could not load contacts. Please ensure json-server is running.');
    }
}

async function createContact(contact) {
    try {
        const response = await fetch(API_URL, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify(contact)
        });

        if (response.ok) {
            fetchContacts();
            closeModalForm();
            showToast('Contact added successfully!', 'success');
        } else {
            throw new Error('Failed to add contact');
        }
    } catch (error) {
        showToast('Error adding contact', 'error');
    }
}

async function updateContact(id, contact) {
    try {
        const response = await fetch(`${API_URL}/${id}`, {
            method: 'PUT',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify(contact)
        });

        if (response.ok) {
            fetchContacts();
            closeModalForm();
            showToast('Contact updated successfully!', 'success');
        } else {
            throw new Error('Failed to update contact');
        }
    } catch (error) {
        showToast('Error updating contact', 'error');
    }
}

async function deleteContact(id) {
    if (!confirm('Are you sure you want to delete this contact?')) return;

    try {
        const response = await fetch(`${API_URL}/${id}`, {
            method: 'DELETE'
        });

        if (response.ok) {
            fetchContacts();
            showToast('Contact deleted successfully!', 'success');
        } else {
            throw new Error('Failed to delete contact');
        }
    } catch (error) {
        showToast('Error deleting contact', 'error');
    }
}

// --- UI Logic ---

function renderContacts(contacts) {
    contactsGrid.innerHTML = '';

    if (contacts.length === 0) {
        contactsGrid.innerHTML = `
            <div class="no-contacts">
                <h2>No contacts found</h2>
                <p>Add a new contact to get started.</p>
            </div>
        `;
        return;
    }

    contacts.forEach(contact => {
        const initials = getInitials(contact.name);
        const card = document.createElement('div');
        card.className = 'contact-card';
        card.innerHTML = `
            <div class="card-header">
                <div class="avatar">${initials}</div>
                <div class="actions">
                    <button class="action-btn edit" onclick="openEditModal('${contact.id}')" title="Edit">
                        ${icons.edit}
                    </button>
                    <button class="action-btn delete" onclick="deleteContact('${contact.id}')" title="Delete">
                        ${icons.trash}
                    </button>
                </div>
            </div>
            <div class="contact-info">
                <h3>${contact.name}</h3>
                <div class="contact-details">
                    <div class="detail-item">
                        ${icons.phone}
                        <span>${contact.phone}</span>
                    </div>
                    <div class="detail-item">
                        ${icons.mail}
                        <span>${contact.email}</span>
                    </div>
                </div>
            </div>
        `;
        contactsGrid.appendChild(card);
    });
}

function setupEventListeners() {
    // Search
    searchInput.addEventListener('input', (e) => {
        const query = e.target.value.toLowerCase();
        const filtered = allContacts.filter(contact =>
            contact.name.toLowerCase().includes(query) ||
            contact.phone.includes(query) ||
            contact.email.toLowerCase().includes(query)
        );
        renderContacts(filtered);
    });

    // Form
    contactForm.addEventListener('submit', (e) => {
        e.preventDefault();

        const contactData = {
            name: document.getElementById('name').value,
            phone: document.getElementById('phone').value,
            email: document.getElementById('email').value
        };

        if (isEditing) {
            updateContact(currentEditId, contactData);
        } else {
            // json-server auto-generates IDs, but we can send without one
            createContact(contactData);
        }
    });

    // Modal Display
    addBtn.addEventListener('click', openAddModal);
    closeModal.addEventListener('click', closeModalForm);

    // Close modal on outside click
    modal.addEventListener('click', (e) => {
        if (e.target === modal) {
            closeModalForm();
        }
    });

    // Expose global functions for inline onclick handlers
    window.deleteContact = deleteContact;
    window.openEditModal = openEditModal;
}

// --- Helpers ---

function getInitials(name) {
    return name
        .split(' ')
        .map(word => word[0])
        .join('')
        .toUpperCase()
        .slice(0, 2);
}

function openAddModal() {
    isEditing = false;
    currentEditId = null;
    modalTitle.textContent = 'Add New Contact';
    contactForm.reset();
    modal.classList.add('active');
}

function openEditModal(id) {
    const contact = allContacts.find(c => c.id === id || c.id == id); // handle string/number id mismatch
    if (!contact) return;

    isEditing = true;
    currentEditId = id;
    modalTitle.textContent = 'Edit Contact';

    document.getElementById('name').value = contact.name;
    document.getElementById('phone').value = contact.phone;
    document.getElementById('email').value = contact.email;

    modal.classList.add('active');
}

function closeModalForm() {
    modal.classList.remove('active');
}

function showLoading() {
    contactsGrid.innerHTML = `
        <div class="loading">
            <svg class="spinner" viewBox="0 0 50 50" style="width: 40px; height: 40px; animation: rotate 2s linear infinite;">
                <circle class="path" cx="25" cy="25" r="20" fill="none" stroke="#3b82f6" stroke-width="4" style="stroke-dasharray: 90, 150; stroke-dashoffset: 0; animation: dash 1.5s ease-in-out infinite;"></circle>
            </svg>
            <p style="margin-top: 1rem;">Loading contacts...</p>
        </div>
    `;

    // Inject keyframes if not present (simple hack)
    if (!document.getElementById('spinner-style')) {
        const style = document.createElement('style');
        style.id = 'spinner-style';
        style.innerHTML = `
            @keyframes rotate { 100% { transform: rotate(360deg); } }
            @keyframes dash { 
                0% { stroke-dasharray: 1, 150; stroke-dashoffset: 0; }
                50% { stroke-dasharray: 90, 150; stroke-dashoffset: -35; }
                100% { stroke-dasharray: 90, 150; stroke-dashoffset: -124; }
            }
        `;
        document.head.appendChild(style);
    }
}

function showError(message) {
    contactsGrid.innerHTML = `
        <div class="error">
            <h3 style="color: #ef4444; margin-bottom: 0.5rem;">Connection Error</h3>
            <p>${message}</p>
            <p style="font-size: 0.9rem; margin-top: 1rem; color: #94a3b8;">
                Run this command in your terminal:<br>
                <code style="background: rgba(0,0,0,0.3); padding: 0.25rem 0.5rem; border-radius: 4px;">npx json-server --watch db.json</code>
            </p>
        </div>
    `;
}

function showToast(message, type = 'success') {
    const toast = document.createElement('div');
    toast.className = `toast ${type}`;

    let icon = type === 'success'
        ? `<svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M22 11.08V12a10 10 0 1 1-5.93-9.14"></path><polyline points="22 4 12 14.01 9 11.01"></polyline></svg>`
        : `<svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="10"></circle><line x1="12" y1="8" x2="12" y2="12"></line><line x1="12" y1="16" x2="12.01" y2="16"></line></svg>`;

    toast.innerHTML = `${icon} <span>${message}</span>`;
    document.body.appendChild(toast);

    // Trigger reflow for animation
    toast.offsetHeight;
    toast.classList.add('show');

    setTimeout(() => {
        toast.classList.remove('show');
        setTimeout(() => toast.remove(), 300);
    }, 3000);
}
