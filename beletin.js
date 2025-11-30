class NotesApp {
    constructor() {
        this.notes = JSON.parse(localStorage.getItem('notes')) || [];
        this.currentNote = null;
        this.isGridView = true;
        this.init();
    }

    init() {
        this.bindEvents();
        this.renderNotes();
        this.updateEmptyState();
    }

    bindEvents() {
        // Buttons
        document.getElementById('newNoteBtn').addEventListener('click', () => this.createNote());
        document.getElementById('saveNote').addEventListener('click', () => this.saveNote());
        document.getElementById('closeEditor').addEventListener('click', () => this.closeEditor());
        document.getElementById('toggleView').addEventListener('click', () => this.toggleView());
        document.getElementById('deleteNote').addEventListener('click', () => this.deleteNote());
        document.getElementById('toggleImportant').addEventListener('click', () => this.toggleImportant());

        // Search
        document.getElementById('searchInput').addEventListener('input', (e) => this.searchNotes(e.target.value));

        // Tags
        document.getElementById('tagInput').addEventListener('keypress', (e) => {
            if (e.key === 'Enter' && e.target.value.trim()) {
                this.addTag(e.target.value.trim());
                e.target.value = '';
            }
        });

        // Character count
        document.getElementById('noteContent').addEventListener('input', (e) => {
            this.updateCharCount(e.target.value.length);
        });
    }

    createNote() {
        this.currentNote = {
            id: Date.now(),
            title: '',
            content: '',
            tags: [],
            important: false,
            createdAt: new Date(),
            updatedAt: new Date()
        };
        this.openEditor();
    }

    openEditor(note = null) {
        if (note) {
            this.currentNote = { ...note };
        }

        const editor = document.getElementById('noteEditor');
        const titleInput = document.getElementById('noteTitle');
        const contentInput = document.getElementById('noteContent');
        const importantBtn = document.getElementById('toggleImportant');

        titleInput.value = this.currentNote.title || '';
        contentInput.value = this.currentNote.content || '';
        this.updateCharCount(this.currentNote.content.length);
        this.renderTags();

        // Update important button state
        const starIcon = importantBtn.querySelector('i');
        starIcon.className = this.currentNote.important ? 'fas fa-star' : 'far fa-star';
        starIcon.style.color = this.currentNote.important ? '#f59e0b' : '';

        editor.classList.add('active');
        titleInput.focus();
    }

    closeEditor() {
        document.getElementById('noteEditor').classList.remove('active');
        this.currentNote = null;
    }

    saveNote() {
        if (!this.currentNote) return;

        const title = document.getElementById('noteTitle').value.trim();
        const content = document.getElementById('noteContent').value.trim();

        this.currentNote.title = title || 'Nota sem título';
        this.currentNote.content = content;
        this.currentNote.updatedAt = new Date();

        const existingIndex = this.notes.findIndex(note => note.id === this.currentNote.id);
        
        if (existingIndex !== -1) {
            this.notes[existingIndex] = this.currentNote;
        } else {
            this.notes.unshift(this.currentNote);
        }

        this.saveToLocalStorage();
        this.renderNotes();
        this.closeEditor();
        this.updateEmptyState();
    }

    deleteNote() {
        if (!this.currentNote) return;

        if (confirm('Tem a certeza que deseja eliminar esta nota?')) {
            this.notes = this.notes.filter(note => note.id !== this.currentNote.id);
            this.saveToLocalStorage();
            this.renderNotes();
            this.closeEditor();
            this.updateEmptyState();
        }
    }

    toggleImportant() {
        if (!this.currentNote) return;

        this.currentNote.important = !this.currentNote.important;
        const starIcon = document.getElementById('toggleImportant').querySelector('i');
        starIcon.className = this.currentNote.important ? 'fas fa-star' : 'far fa-star';
        starIcon.style.color = this.currentNote.important ? '#f59e0b' : '';
    }

    addTag(tagName) {
        if (!this.currentNote || !tagName) return;

        if (!this.currentNote.tags.includes(tagName)) {
            this.currentNote.tags.push(tagName);
            this.renderTags();
        }
    }

    removeTag(tagName) {
        if (!this.currentNote) return;

        this.currentNote.tags = this.currentNote.tags.filter(tag => tag !== tagName);
        this.renderTags();
    }

    renderTags() {
        const container = document.getElementById('tagsContainer');
        container.innerHTML = '';

        if (this.currentNote) {
            this.currentNote.tags.forEach(tag => {
                const tagElement = document.createElement('div');
                tagElement.className = 'tag';
                tagElement.innerHTML = `
                    ${tag}
                    <span class="remove-tag" onclick="app.removeTag('${tag}')">×</span>
                `;
                container.appendChild(tagElement);
            });
        }
    }

    searchNotes(query) {
        const filteredNotes = this.notes.filter(note => 
            note.title.toLowerCase().includes(query.toLowerCase()) ||
            note.content.toLowerCase().includes(query.toLowerCase()) ||
            note.tags.some(tag => tag.toLowerCase().includes(query.toLowerCase()))
        );
        this.renderNotes(filteredNotes);
    }

    toggleView() {
        this.isGridView = !this.isGridView;
        const grid = document.getElementById('notesGrid');
        const viewBtn = document.getElementById('toggleView');
        const viewIcon = viewBtn.querySelector('i');

        if (this.isGridView) {
            grid.style.gridTemplateColumns = 'repeat(auto-fill, minmax(300px, 1fr))';
            viewIcon.className = 'fas fa-grid';
        } else {
            grid.style.gridTemplateColumns = '1fr';
            viewIcon.className = 'fas fa-list';
        }
    }

    renderNotes(notesToRender = null) {
        const notes = notesToRender || this.notes;
        const grid = document.getElementById('notesGrid');
        
        grid.innerHTML = '';

        notes.forEach(note => {
            const noteElement = document.createElement('div');
            noteElement.className = `note-card ${note.important ? 'important' : ''}`;
            noteElement.innerHTML = `
                <h3>${this.escapeHtml(note.title)}</h3>
                <p>${this.escapeHtml(note.content.substring(0, 150))}${note.content.length > 150 ? '...' : ''}</p>
                <div class="note-meta">
                    <span>${this.formatDate(note.updatedAt)}</span>
                    ${note.important ? '<i class="fas fa-star" style="color: #f59e0b;"></i>' : ''}
                </div>
                ${note.tags.length ? `
                    <div class="note-tags">
                        ${note.tags.slice(0, 3).map(tag => 
                            `<span class="tag">${this.escapeHtml(tag)}</span>`
                        ).join('')}
                        ${note.tags.length > 3 ? `<span class="tag">+${note.tags.length - 3}</span>` : ''}
                    </div>
                ` : ''}
            `;
            noteElement.addEventListener('click', () => this.openEditor(note));
            grid.appendChild(noteElement);
        });
    }

    updateEmptyState() {
        const emptyState = document.getElementById('emptyState');
        const notesGrid = document.getElementById('notesGrid');
        
        if (this.notes.length === 0) {
            emptyState.style.display = 'block';
            notesGrid.style.display = 'none';
        } else {
            emptyState.style.display = 'none';
            notesGrid.style.display = 'grid';
        }
    }

    updateCharCount(count) {
        document.getElementById('charCount').textContent = `${count} caracteres`;
    }

    formatDate(dateString) {
        const date = new Date(dateString);
        const now = new Date();
        const diffTime = Math.abs(now - date);
        const diffDays = Math.floor(diffTime / (1000 * 60 * 60 * 24));

        if (diffDays === 0) {
            return 'Hoje';
        } else if (diffDays === 1) {
            return 'Ontem';
        } else if (diffDays < 7) {
            return `Há ${diffDays} dias`;
        } else {
            return date.toLocaleDateString('pt-PT');
        }
    }

    escapeHtml(unsafe) {
        return unsafe
            .replace(/&/g, "&amp;")
            .replace(/</g, "&lt;")
            .replace(/>/g, "&gt;")
            .replace(/"/g, "&quot;")
            .replace(/'/g, "&#039;");
    }

    saveToLocalStorage() {
        localStorage.setItem('notes', JSON.stringify(this.notes));
    }
}

// Initialize the app
const app = new NotesApp();

// Close modal when clicking outside
document.getElementById('noteEditor').addEventListener('click', (e) => {
    if (e.target.id === 'noteEditor') {
        app.closeEditor();
    }
});

// Sample data for demonstration
if (!localStorage.getItem('notes') || JSON.parse(localStorage.getItem('notes')).length === 0) {
    const sampleNotes = [
        {
            id: 1,
            title: 'Bem-vindo ao NoteFlow!',
            content: 'Esta é a sua primeira nota. Pode editar, eliminar ou marcar como importante.\n\nCaracterísticas:\n• Criar e editar notas\n• Pesquisar notas\n• Categorias com tags\n• Marcar como importante\n• Design responsivo',
            tags: ['bem-vindo', 'informação'],
            important: true,
            createdAt: new Date(),
            updatedAt: new Date()
        },
        {
            id: 2,
            title: 'Lista de Compras',
            content: 'Itens para comprar no supermercado:\n\n- Leite\n- Ovos\n- Pão\n- Fruta\n- Legumes\n- Carne',
            tags: ['compras', 'casa'],
            important: false,
            createdAt: new Date(Date.now() - 86400000),
            updatedAt: new Date(Date.now() - 86400000)
        }
    ];
    localStorage.setItem('notes', JSON.stringify(sampleNotes));
    app.notes = sampleNotes;
    app.renderNotes();
    app.updateEmptyState();
}