const API_BASE_URL = '';

export interface User {
    id: number;
    email: string;
    isVerified: boolean;
}

export interface Note {
    id: number;
    title: string;
    content: string;
    category: string;
    status: 'new' | 'todo' | 'done';
    createdAt: string;
    updatedAt?: string | null;
}

class ApiService {
    private async request<T>(
        endpoint: string,
        options: RequestInit = {}
    ): Promise<T> {
        const response = await fetch(`${API_BASE_URL}${endpoint}`, {
            ...options,
            headers: {
                'Content-Type': 'application/json',
                ...options.headers,
            },
            credentials: 'include',
        });

        const data = await response.json();

        if (!response.ok) {
            throw new Error(data.message || 'An error occurred');
        }

        return data;
    }

    async register(email: string, password: string) {
        return this.request<{ success: boolean; message: string; confirmationLink?: string }>(
            '/api/register',
            {
                method: 'POST',
                body: JSON.stringify({ email, password }),
            }
        );
    }

    async login(email: string, password: string) {
        return this.request<{ success: boolean; message: string; user?: User }>(
            '/api/login',
            {
                method: 'POST',
                body: JSON.stringify({ email, password }),
            }
        );
    }

    async logout() {
        return this.request<{ success: boolean; message: string }>(
            '/api/logout',
            {
                method: 'POST',
            }
        );
    }

    async getCurrentUser() {
        return this.request<{ success: boolean; user?: User }>('/api/user');
    }

    async confirmEmail(token: string) {
        return this.request<{ success: boolean; message: string }>(
            `/api/confirm/${token}`
        );
    }

    async getNotes(search?: string, status?: string, category?: string) {
        const params = new URLSearchParams();
        if (search) params.append('search', search);
        if (status) params.append('status', status);
        if (category) params.append('category', category);
        
        const queryString = params.toString();
        return this.request<{ success: boolean; notes: Note[] }>(
            `/api/notes${queryString ? '?' + queryString : ''}`
        );
    }

    async getCategories() {
        return this.request<{ success: boolean; categories: string[] }>(
            '/api/notes/categories'
        );
    }

    async createNote(title: string, content: string, category: string, status: string = 'new') {
        return this.request<{ success: boolean; message: string; note: Note }>(
            '/api/notes',
            {
                method: 'POST',
                body: JSON.stringify({ title, content, category, status }),
            }
        );
    }

    async updateNote(id: number, data: Partial<Note>) {
        return this.request<{ success: boolean; message: string; note: Note }>(
            `/api/notes/${id}`,
            {
                method: 'PUT',
                body: JSON.stringify(data),
            }
        );
    }

    async deleteNote(id: number) {
        return this.request<{ success: boolean; message: string }>(
            `/api/notes/${id}`,
            {
                method: 'DELETE',
            }
        );
    }
}

export const apiService = new ApiService();

