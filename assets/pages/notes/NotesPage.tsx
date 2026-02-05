import React, { useState, useEffect, useCallback, useMemo } from 'react';
import styled from 'styled-components';
import { apiService, Note } from '../../services/api';
import { useAuth } from '../../context/AuthContext';

const Container = styled.div`
    max-width: 1400px;
    margin: 0 auto;
    padding: 30px 20px;
    min-height: 100vh;
`;

const Header = styled.div`
    display: flex;
    justify-content: space-between;
    align-items: center;
    margin-bottom: 30px;
    padding: 20px;
    background: white;
    border-radius: 12px;
    box-shadow: 0 2px 8px rgba(0, 0, 0, 0.1);
    
    h1 {
        margin: 0;
        color: #333;
        font-size: 28px;
    }
`;

const Button = styled.button`
    padding: 12px 24px;
    background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
    color: white;
    border: none;
    border-radius: 8px;
    font-size: 16px;
    font-weight: 600;
    cursor: pointer;
    transition: transform 0.2s, box-shadow 0.2s;
    
    &:hover:not(:disabled) {
        transform: translateY(-2px);
        box-shadow: 0 4px 12px rgba(102, 126, 234, 0.4);
    }
    
    &:disabled {
        background: #ccc;
        cursor: not-allowed;
        transform: none;
    }
`;

const FiltersContainer = styled.div`
    display: flex;
    gap: 15px;
    margin-bottom: 30px;
    padding: 20px;
    background: white;
    border-radius: 12px;
    box-shadow: 0 2px 8px rgba(0, 0, 0, 0.1);
    flex-wrap: wrap;
`;

const Input = styled.input`
    padding: 12px 16px;
    border: 2px solid #e0e0e0;
    border-radius: 8px;
    font-size: 14px;
    flex: 1;
    min-width: 200px;
    transition: border-color 0.2s;
    
    &:focus {
        outline: none;
        border-color: #667eea;
    }
`;

const Select = styled.select`
    padding: 12px 16px;
    border: 2px solid #e0e0e0;
    border-radius: 8px;
    font-size: 14px;
    background: white;
    cursor: pointer;
    transition: border-color 0.2s;
    
    &:focus {
        outline: none;
        border-color: #667eea;
    }
`;

const NotesGrid = styled.div`
    display: grid;
    grid-template-columns: repeat(auto-fill, minmax(300px, 1fr));
    gap: 20px;
`;

const NoteCard = styled.div`
    border: none;
    border-radius: 12px;
    padding: 20px;
    background: white;
    box-shadow: 0 4px 12px rgba(0,0,0,0.1);
    transition: transform 0.2s, box-shadow 0.2s;
    
    &:hover {
        transform: translateY(-4px);
        box-shadow: 0 8px 20px rgba(0,0,0,0.15);
    }
`;

const NoteTitle = styled.h3`
    margin: 0 0 10px 0;
    color: #333;
`;

const NoteContent = styled.p`
    margin: 0 0 10px 0;
    color: #666;
    font-size: 14px;
`;

const NoteMeta = styled.div`
    display: flex;
    justify-content: space-between;
    align-items: center;
    margin-top: 10px;
    padding-top: 10px;
    border-top: 1px solid #eee;
`;

const StatusBadge = styled.span<{ status: string }>`
    padding: 4px 8px;
    border-radius: 4px;
    font-size: 12px;
    font-weight: bold;
    background-color: ${props => {
        switch (props.status) {
            case 'new': return '#e3f2fd';
            case 'todo': return '#fff3e0';
            case 'done': return '#e8f5e9';
            default: return '#f5f5f5';
        }
    }};
    color: ${props => {
        switch (props.status) {
            case 'new': return '#1976d2';
            case 'todo': return '#f57c00';
            case 'done': return '#388e3c';
            default: return '#666';
        }
    }};
`;

const CategoryTag = styled.span`
    padding: 4px 8px;
    background-color: #f0f0f0;
    border-radius: 4px;
    font-size: 12px;
    color: #666;
`;

const Actions = styled.div`
    display: flex;
    gap: 5px;
`;

const ActionButton = styled.button`
    padding: 6px 12px;
    border: 1px solid #ddd;
    border-radius: 6px;
    background-color: white;
    cursor: pointer;
    font-size: 12px;
    transition: all 0.2s;
    
    &:hover:not(:disabled) {
        background-color: #f5f5f5;
        transform: translateY(-1px);
    }
    
    &:disabled {
        opacity: 0.6;
        cursor: not-allowed;
    }
    
    &.delete {
        color: red;
        border-color: red;
        
        &:hover:not(:disabled) {
            background-color: #ffe6e6;
        }
    }
`;

const Modal = styled.div<{ show: boolean }>`
    display: ${props => props.show ? 'flex' : 'none'};
    position: fixed;
    top: 0;
    left: 0;
    right: 0;
    bottom: 0;
    background-color: rgba(0,0,0,0.5);
    align-items: center;
    justify-content: center;
    z-index: 1000;
`;

const ModalContent = styled.div`
    background-color: white;
    padding: 30px;
    border-radius: 16px;
    max-width: 600px;
    width: 90%;
    max-height: 90vh;
    overflow-y: auto;
    box-shadow: 0 20px 60px rgba(0, 0, 0, 0.3);
    
    h2 {
        margin-top: 0;
        color: #333;
        font-size: 24px;
    }
`;

const Form = styled.form`
    display: flex;
    flex-direction: column;
    gap: 15px;
`;

const TextArea = styled.textarea`
    padding: 12px 16px;
    border: 2px solid #e0e0e0;
    border-radius: 8px;
    font-size: 14px;
    min-height: 120px;
    font-family: inherit;
    resize: vertical;
    transition: border-color 0.2s;
    
    &:focus {
        outline: none;
        border-color: #667eea;
    }
`;

const ErrorMessage = styled.div`
    color: red;
    padding: 10px;
    background-color: #ffe6e6;
    border-radius: 4px;
`;

export const NotesPage: React.FC = () => {
    const { user, logout, logoutLoading } = useAuth();
    const [notes, setNotes] = useState<Note[]>([]);
    const [categories, setCategories] = useState<string[]>([]);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState('');
    
    // Filters
    const [searchText, setSearchText] = useState('');
    const [statusFilter, setStatusFilter] = useState('');
    const [categoryFilter, setCategoryFilter] = useState('');
    
    // Modal state
    const [showModal, setShowModal] = useState(false);
    const [editingNote, setEditingNote] = useState<Note | null>(null);
    const [formData, setFormData] = useState<{
        title: string;
        content: string;
        category: string;
        status: 'new' | 'todo' | 'done';
    }>({
        title: '',
        content: '',
        category: '',
        status: 'new'
    });
    const [submitting, setSubmitting] = useState(false);
    const [deletingId, setDeletingId] = useState<number | null>(null);

    const loadNotes = useCallback(async () => {
        setLoading(true);
        setError('');
        try {
            const response = await apiService.getNotes(
                searchText || undefined,
                statusFilter || undefined,
                categoryFilter || undefined
            );
            if (response.success) {
                setNotes(response.notes);
            }
        } catch (err: any) {
            setError(err.message || 'Failed to load notes');
        } finally {
            setLoading(false);
        }
    }, [searchText, statusFilter, categoryFilter]);

    const loadCategories = useCallback(async () => {
        try {
            const response = await apiService.getCategories();
            if (response.success) {
                setCategories(response.categories);
            }
        } catch (err) {
            console.error('Failed to load categories:', err);
        }
    }, []);

    // Debounce search
    useEffect(() => {
        const timer = setTimeout(() => {
            loadNotes();
        }, 300);
        return () => clearTimeout(timer);
    }, [loadNotes]);

    useEffect(() => {
        loadCategories();
    }, [loadCategories]);

    const handleCreate = () => {
        setEditingNote(null);
        setFormData({ title: '', content: '', category: '', status: 'new' });
        setShowModal(true);
    };

    const handleEdit = (note: Note) => {
        setEditingNote(note);
        setFormData({
            title: note.title,
            content: note.content,
            category: note.category,
            status: note.status
        });
        setShowModal(true);
    };

    const handleDelete = async (id: number) => {
        if (!window.confirm('Are you sure you want to delete this note?')) {
            return;
        }
        setDeletingId(id);
        try {
            await apiService.deleteNote(id);
            loadNotes();
            loadCategories();
        } catch (err: any) {
            setError(err.message || 'Failed to delete note');
        } finally {
            setDeletingId(null);
        }
    };

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setError('');
        setSubmitting(true);
        try {
            if (editingNote) {
                await apiService.updateNote(editingNote.id, {
                    title: formData.title,
                    content: formData.content,
                    category: formData.category,
                    status: formData.status
                });
            } else {
                await apiService.createNote(
                    formData.title,
                    formData.content,
                    formData.category,
                    formData.status
                );
            }
            setShowModal(false);
            setSubmitting(false);
            loadNotes();
            loadCategories();
        } catch (err: any) {
            setError(err.message || 'Failed to save note');
            setSubmitting(false);
        }
    };

    if (!user?.isVerified) {
        return (
            <Container>
                <ErrorMessage>
                    Please verify your email before accessing notes. Check your email for the confirmation link.
                </ErrorMessage>
            </Container>
        );
    }

    return (
        <Container>
            <Header>
                <div>
                    <h1>My Notes</h1>
                    <p style={{ margin: '5px 0 0 0', color: '#666', fontSize: '14px' }}>
                        Welcome, {user.email}
                    </p>
                </div>
                <div style={{ display: 'flex', gap: '10px', alignItems: 'center' }}>
                    <Button onClick={handleCreate}>+ Create Note</Button>
                    <Button 
                        onClick={logout} 
                        disabled={logoutLoading}
                        style={{ 
                            background: 'linear-gradient(135deg, #f093fb 0%, #f5576c 100%)',
                            marginLeft: '10px'
                        }}
                    >
                        {logoutLoading ? 'Logging out...' : 'Logout'}
                    </Button>
                </div>
            </Header>

            <FiltersContainer>
                <Input
                    type="text"
                    placeholder="Search notes..."
                    value={searchText}
                    onChange={(e) => setSearchText(e.target.value)}
                />
                <Select
                    value={statusFilter}
                    onChange={(e) => setStatusFilter(e.target.value)}
                >
                    <option value="">All Statuses</option>
                    <option value="new">New</option>
                    <option value="todo">Todo</option>
                    <option value="done">Done</option>
                </Select>
                <Select
                    value={categoryFilter}
                    onChange={(e) => setCategoryFilter(e.target.value)}
                >
                    <option value="">All Categories</option>
                    {categories.map(cat => (
                        <option key={cat} value={cat}>{cat}</option>
                    ))}
                </Select>
            </FiltersContainer>

            {error && <ErrorMessage>{error}</ErrorMessage>}

            {loading ? (
                <div style={{ textAlign: 'center', padding: '40px', color: 'white', fontSize: '18px' }}>
                    Loading notes...
                </div>
            ) : notes.length === 0 ? (
                <div style={{ 
                    textAlign: 'center', 
                    padding: '60px 20px', 
                    background: 'white',
                    borderRadius: '12px',
                    color: '#666',
                    fontSize: '18px'
                }}>
                    {searchText || statusFilter || categoryFilter 
                        ? 'No notes match your filters. Try adjusting your search.' 
                        : 'No notes yet. Create your first note to get started!'}
                </div>
            ) : (
                <NotesGrid>
                    {notes.map(note => (
                        <NoteCard key={note.id}>
                            <NoteTitle>{note.title}</NoteTitle>
                            <NoteContent>{note.content}</NoteContent>
                            <NoteMeta>
                                <div>
                                    <StatusBadge status={note.status}>
                                        {note.status.toUpperCase()}
                                    </StatusBadge>
                                    <CategoryTag style={{ marginLeft: '10px' }}>
                                        {note.category}
                                    </CategoryTag>
                                </div>
                                <Actions>
                                    <ActionButton onClick={() => handleEdit(note)} disabled={deletingId !== null}>
                                        Edit
                                    </ActionButton>
                                    <ActionButton 
                                        className="delete" 
                                        onClick={() => handleDelete(note.id)}
                                        disabled={deletingId === note.id || deletingId !== null}
                                    >
                                        {deletingId === note.id ? 'Deleting...' : 'Delete'}
                                    </ActionButton>
                                </Actions>
                            </NoteMeta>
                        </NoteCard>
                    ))}
                </NotesGrid>
            )}

            <Modal show={showModal}>
                <ModalContent>
                    <h2>{editingNote ? 'Edit Note' : 'Create Note'}</h2>
                    {error && <ErrorMessage>{error}</ErrorMessage>}
                    <Form onSubmit={handleSubmit}>
                        <Input
                            type="text"
                            placeholder="Title"
                            value={formData.title}
                            onChange={(e) => setFormData({ ...formData, title: e.target.value })}
                            required
                        />
                        <TextArea
                            placeholder="Content"
                            value={formData.content}
                            onChange={(e) => setFormData({ ...formData, content: e.target.value })}
                            required
                        />
                        <Input
                            type="text"
                            placeholder="Category"
                            value={formData.category}
                            onChange={(e) => setFormData({ ...formData, category: e.target.value })}
                            required
                        />
                        <Select
                            value={formData.status}
                            onChange={(e) => {
                                const status = e.target.value as 'new' | 'todo' | 'done';
                                setFormData({ ...formData, status });
                            }}
                        >
                            <option value="new">New</option>
                            <option value="todo">Todo</option>
                            <option value="done">Done</option>
                        </Select>
                        <div style={{ display: 'flex', gap: '10px' }}>
                            <Button type="submit" disabled={submitting}>
                                {submitting ? (editingNote ? 'Updating...' : 'Creating...') : (editingNote ? 'Update' : 'Create')}
                            </Button>
                            <Button type="button" onClick={() => setShowModal(false)} disabled={submitting} style={{ backgroundColor: '#6c757d' }}>
                                Cancel
                            </Button>
                        </div>
                    </Form>
                </ModalContent>
            </Modal>
        </Container>
    );
};

