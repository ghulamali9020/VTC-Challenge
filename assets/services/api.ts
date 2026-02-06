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
        try {
            const response = await fetch(`${API_BASE_URL}${endpoint}`, {
                ...options,
                headers: {
                    'Content-Type': 'application/json',
                    'Accept': 'application/json',
                    ...options.headers,
                },
                credentials: 'include',
            });

            // Check if response is JSON
            const contentType = response.headers.get('content-type') || '';
            let data;
            
            if (contentType.includes('application/json')) {
                try {
                    const text = await response.text();
                    // Check if text is actually JSON before parsing
                    if (text.trim().startsWith('{') || text.trim().startsWith('[')) {
                        data = JSON.parse(text);
                    } else {
                        // Not JSON, likely HTML error page
                        throw new Error('Server returned an invalid response');
                    }
                } catch (jsonError: any) {
                    // If JSON parsing fails, provide user-friendly error
                    if (response.status === 404) {
                        throw new Error('The confirmation link is invalid or has expired. Please try registering again.');
                    } else if (response.status === 500) {
                        throw new Error('Server error occurred. Please try again later.');
                    } else {
                        throw new Error('Unable to process your request. Please try again.');
                    }
                }
            } else {
                // Response is not JSON (likely HTML error page)
                const text = await response.text();
                if (response.status === 404) {
                    throw new Error('The confirmation link is invalid or has expired. Please try registering again.');
                } else if (response.status === 500) {
                    throw new Error('Server error occurred. Please try again later.');
                } else if (response.status === 405) {
                    throw new Error('Invalid request. Please try registering again.');
                } else {
                    throw new Error('Unable to verify your email. Please try registering again.');
                }
            }

            if (!response.ok) {
                // Response is OK but success field might be false
                const errorMessage = data?.message || data?.error || 'Request failed. Please try again.';
                throw new Error(errorMessage);
            }

            return data;
        } catch (error: any) {
            // If it's already a user-friendly error, re-throw it
            if (error.message && 
                (error.message.includes('confirmation link') || 
                 error.message.includes('Server error') ||
                 error.message.includes('Unable to') ||
                 error.message.includes('Invalid request') ||
                 error.message.includes('Please try'))) {
                throw error;
            }
            
            // Handle network/fetch errors
            if (error.message && error.message.includes('fetch')) {
                throw new Error('Network error. Please check your connection and try again.');
            }
            
            // For any other technical errors, provide user-friendly message
            throw new Error('Unable to verify your email. The link may be invalid or expired. Please try registering again.');
        }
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
            `/api/confirm/${token}`,
            {
                method: 'POST',
            }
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


