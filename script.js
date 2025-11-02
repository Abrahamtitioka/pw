// Complaint Management System
class ComplaintSystem {
    constructor() {
        this.complaints = this.loadComplaints();
        this.init();
    }

    init() {
        this.setupEventListeners();
        this.renderComplaints();
        this.updateStats();
    }

    setupEventListeners() {
        // Form submission
        const form = document.getElementById('complaint-form');
        form.addEventListener('submit', (e) => this.handleSubmit(e));

        // Search
        const searchInput = document.getElementById('search-input');
        searchInput.addEventListener('input', () => this.filterComplaints());

        // Filters
        const filterCategory = document.getElementById('filter-category');
        const filterPriority = document.getElementById('filter-priority');
        const filterStatus = document.getElementById('filter-status');

        filterCategory.addEventListener('change', () => this.filterComplaints());
        filterPriority.addEventListener('change', () => this.filterComplaints());
        filterStatus.addEventListener('change', () => this.filterComplaints());

        // Modal
        const modal = document.getElementById('detail-modal');
        const closeBtn = document.querySelector('.modal-close');
        
        closeBtn.addEventListener('click', () => {
            modal.style.display = 'none';
        });

        window.addEventListener('click', (e) => {
            if (e.target === modal) {
                modal.style.display = 'none';
            }
        });
    }

    handleSubmit(e) {
        e.preventDefault();
        
        const formData = new FormData(e.target);
        const complaint = {
            id: Date.now().toString(),
            name: formData.get('name'),
            nim: formData.get('nim'),
            email: formData.get('email'),
            category: formData.get('category'),
            priority: formData.get('priority'),
            title: formData.get('title'),
            description: formData.get('description'),
            status: 'pending',
            date: new Date().toISOString(),
            dateFormatted: this.formatDate(new Date())
        };

        this.complaints.unshift(complaint);
        this.saveComplaints();
        this.renderComplaints();
        this.updateStats();
        
        // Reset form
        e.target.reset();
        
        // Show success message
        this.showSuccessMessage('Keluhan berhasil diajukan!');
        
        // Scroll to list
        document.querySelector('.list-section').scrollIntoView({ behavior: 'smooth' });
    }

    showSuccessMessage(message) {
        // Create success message element
        const successDiv = document.createElement('div');
        successDiv.className = 'success-message show';
        successDiv.textContent = message;
        
        const formSection = document.querySelector('.form-section .card');
        formSection.insertBefore(successDiv, formSection.firstChild);
        
        // Remove after 3 seconds
        setTimeout(() => {
            successDiv.remove();
        }, 3000);
    }

    renderComplaints(complaintsToRender = null) {
        const container = document.getElementById('complaints-list');
        const complaints = complaintsToRender || this.complaints;

        if (complaints.length === 0) {
            container.innerHTML = `
                <div class="empty-state">
                    <p>Tidak ada keluhan yang ditemukan.</p>
                    <p class="empty-state-sub">Coba ubah filter atau kata kunci pencarian.</p>
                </div>
            `;
            return;
        }

        container.innerHTML = complaints.map(complaint => `
            <div class="complaint-item" data-id="${complaint.id}">
                <div class="complaint-header">
                    <h3 class="complaint-title">${this.escapeHtml(complaint.title)}</h3>
                    <div class="complaint-badges">
                        <span class="badge badge-${complaint.category}">${this.capitalizeFirst(complaint.category)}</span>
                        <span class="badge badge-${complaint.priority}">${this.capitalizeFirst(complaint.priority)}</span>
                        <span class="badge badge-${complaint.status}">${this.capitalizeFirst(complaint.status)}</span>
                    </div>
                </div>
                <div class="complaint-meta">
                    <span>👤 ${this.escapeHtml(complaint.name)}</span>
                    <span>🎓 ${this.escapeHtml(complaint.nim)}</span>
                    <span>📅 ${complaint.dateFormatted}</span>
                </div>
                <p class="complaint-description">${this.truncateText(this.escapeHtml(complaint.description), 150)}</p>
                <div class="complaint-actions">
                    <button class="btn btn-secondary" onclick="complaintSystem.viewDetail('${complaint.id}')">
                        Lihat Detail
                    </button>
                    <button class="btn btn-success" onclick="complaintSystem.updateStatus('${complaint.id}', 'diproses')">
                        Proses
                    </button>
                    <button class="btn btn-success" onclick="complaintSystem.updateStatus('${complaint.id}', 'selesai')">
                        Selesaikan
                    </button>
                    <button class="btn btn-danger" onclick="complaintSystem.deleteComplaint('${complaint.id}')">
                        Hapus
                    </button>
                </div>
            </div>
        `).join('');
    }

    viewDetail(id) {
        const complaint = this.complaints.find(c => c.id === id);
        if (!complaint) return;

        const modal = document.getElementById('detail-modal');
        const modalBody = document.getElementById('modal-body');

        modalBody.innerHTML = `
            <h2 style="margin-bottom: 20px; color: var(--primary-color);">${this.escapeHtml(complaint.title)}</h2>
            
            <div class="complaint-badges" style="margin-bottom: 20px;">
                <span class="badge badge-${complaint.category}">${this.capitalizeFirst(complaint.category)}</span>
                <span class="badge badge-${complaint.priority}">${this.capitalizeFirst(complaint.priority)}</span>
                <span class="badge badge-${complaint.status}">${this.capitalizeFirst(complaint.status)}</span>
            </div>

            <div class="detail-info">
                <div class="info-item">
                    <span class="info-label">Nama Lengkap</span>
                    <span class="info-value">${this.escapeHtml(complaint.name)}</span>
                </div>
                <div class="info-item">
                    <span class="info-label">NIM</span>
                    <span class="info-value">${this.escapeHtml(complaint.nim)}</span>
                </div>
                <div class="info-item">
                    <span class="info-label">Email</span>
                    <span class="info-value">${this.escapeHtml(complaint.email)}</span>
                </div>
                <div class="info-item">
                    <span class="info-label">Tanggal Pengajuan</span>
                    <span class="info-value">${complaint.dateFormatted}</span>
                </div>
            </div>

            <div class="detail-section">
                <h3>Deskripsi Keluhan</h3>
                <p>${this.escapeHtml(complaint.description)}</p>
            </div>

            <div class="complaint-actions">
                <button class="btn btn-success" onclick="complaintSystem.updateStatus('${complaint.id}', 'diproses'); document.getElementById('detail-modal').style.display='none';">
                    Tandai Diproses
                </button>
                <button class="btn btn-success" onclick="complaintSystem.updateStatus('${complaint.id}', 'selesai'); document.getElementById('detail-modal').style.display='none';">
                    Tandai Selesai
                </button>
                <button class="btn btn-danger" onclick="complaintSystem.deleteComplaint('${complaint.id}'); document.getElementById('detail-modal').style.display='none';">
                    Hapus Keluhan
                </button>
            </div>
        `;

        modal.style.display = 'block';
    }

    updateStatus(id, newStatus) {
        const complaint = this.complaints.find(c => c.id === id);
        if (complaint) {
            complaint.status = newStatus;
            this.saveComplaints();
            this.filterComplaints();
            this.showSuccessMessage(`Status keluhan diubah menjadi "${this.capitalizeFirst(newStatus)}"`);
        }
    }

    deleteComplaint(id) {
        if (confirm('Apakah Anda yakin ingin menghapus keluhan ini?')) {
            this.complaints = this.complaints.filter(c => c.id !== id);
            this.saveComplaints();
            this.renderComplaints();
            this.updateStats();
            this.showSuccessMessage('Keluhan berhasil dihapus');
        }
    }

    filterComplaints() {
        const searchTerm = document.getElementById('search-input').value.toLowerCase();
        const categoryFilter = document.getElementById('filter-category').value;
        const priorityFilter = document.getElementById('filter-priority').value;
        const statusFilter = document.getElementById('filter-status').value;

        let filtered = this.complaints.filter(complaint => {
            const matchesSearch = 
                complaint.title.toLowerCase().includes(searchTerm) ||
                complaint.description.toLowerCase().includes(searchTerm) ||
                complaint.name.toLowerCase().includes(searchTerm) ||
                complaint.nim.toLowerCase().includes(searchTerm);

            const matchesCategory = !categoryFilter || complaint.category === categoryFilter;
            const matchesPriority = !priorityFilter || complaint.priority === priorityFilter;
            const matchesStatus = !statusFilter || complaint.status === statusFilter;

            return matchesSearch && matchesCategory && matchesPriority && matchesStatus;
        });

        this.renderComplaints(filtered);
    }

    updateStats() {
        document.getElementById('total-complaints').textContent = this.complaints.length;
    }

    // Utility functions
    formatDate(date) {
        const options = { 
            year: 'numeric', 
            month: 'long', 
            day: 'numeric',
            hour: '2-digit',
            minute: '2-digit'
        };
        return new Date(date).toLocaleDateString('id-ID', options);
    }

    capitalizeFirst(str) {
        return str.charAt(0).toUpperCase() + str.slice(1);
    }

    truncateText(text, maxLength) {
        if (text.length <= maxLength) return text;
        return text.substr(0, maxLength) + '...';
    }

    escapeHtml(text) {
        const div = document.createElement('div');
        div.textContent = text;
        return div.innerHTML;
    }

    // Local Storage
    saveComplaints() {
        localStorage.setItem('campusComplaints', JSON.stringify(this.complaints));
    }

    loadComplaints() {
        const stored = localStorage.getItem('campusComplaints');
        if (stored) {
            return JSON.parse(stored);
        }
        return this.getDefaultComplaints();
    }

    getDefaultComplaints() {
        return [
            {
                id: '1',
                name: 'Ahmad Rizki',
                nim: '2021001',
                email: 'ahmad.rizki@email.com',
                category: 'fasilitas',
                priority: 'tinggi',
                title: 'AC Ruang Kuliah Tidak Berfungsi',
                description: 'AC di ruang kuliah 301 sudah tidak berfungsi sejak minggu lalu. Kondisi ruangan sangat panas dan mengganggu konsentrasi belajar mahasiswa.',
                status: 'pending',
                date: new Date('2025-10-28').toISOString(),
                dateFormatted: this.formatDate(new Date('2025-10-28'))
            },
            {
                id: '2',
                name: 'Siti Nurhaliza',
                nim: '2021002',
                email: 'siti.nur@email.com',
                category: 'akademik',
                priority: 'sedang',
                title: 'Jadwal Kuliah Bentrok',
                description: 'Jadwal mata kuliah Algoritma dan Struktur Data bentrok dengan mata kuliah Basis Data. Mohon untuk dilakukan penyesuaian jadwal.',
                status: 'diproses',
                date: new Date('2025-10-30').toISOString(),
                dateFormatted: this.formatDate(new Date('2025-10-30'))
            },
            {
                id: '3',
                name: 'Budi Santoso',
                nim: '2021003',
                email: 'budi.santoso@email.com',
                category: 'administrasi',
                priority: 'urgent',
                title: 'Kesalahan Data Transkrip Nilai',
                description: 'Terdapat kesalahan pada transkrip nilai saya. Nilai mata kuliah Pemrograman Web tertulis C padahal seharusnya B. Mohon segera diperbaiki karena akan digunakan untuk pendaftaran beasiswa.',
                status: 'pending',
                date: new Date('2025-11-01').toISOString(),
                dateFormatted: this.formatDate(new Date('2025-11-01'))
            }
        ];
    }
}

// Initialize the system
let complaintSystem;
document.addEventListener('DOMContentLoaded', () => {
    complaintSystem = new ComplaintSystem();
});
