import React, { useState, useContext } from 'react';
import styled from 'styled-components';
import { useAuth } from '../../context/AuthContext';
import { NavigationContext } from '../../App';

const PageWrapper = styled.div`
    display: flex;
    justify-content: center;
    align-items: center;
    min-height: 100vh;
    width: 100%;
    padding: 20px;
`;

const Container = styled.div`
    max-width: 450px;
    width: 100%;
    padding: 40px;
    background: rgba(255, 255, 255, 0.95);
    backdrop-filter: blur(10px);
    border-radius: 16px;
    box-shadow: 0 10px 40px rgba(0, 0, 0, 0.15);
`;

const Form = styled.form`
    display: flex;
    flex-direction: column;
    gap: 15px;
`;

const Input = styled.input`
    padding: 14px 16px;
    border: 2px solid rgba(255, 255, 255, 0.3);
    border-radius: 8px;
    font-size: 16px;
    background: rgba(255, 255, 255, 0.9);
    transition: border-color 0.2s, background 0.2s;
    
    &:focus {
        outline: none;
        border-color: #667eea;
        background: white;
    }
    
    &::placeholder {
        color: #999;
    }
`;

const Button = styled.button`
    padding: 14px 24px;
    background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
    color: white;
    border: none;
    border-radius: 8px;
    font-size: 16px;
    font-weight: 600;
    cursor: pointer;
    transition: transform 0.2s, box-shadow 0.2s;
    position: relative;
    
    &:hover:not(:disabled) {
        transform: translateY(-2px);
        box-shadow: 0 4px 12px rgba(102, 126, 234, 0.4);
    }
    
    &:disabled {
        background: #ccc;
        cursor: not-allowed;
        transform: none;
        opacity: 0.7;
    }
`;

const ErrorMessage = styled.div`
    color: red;
    padding: 10px;
    background-color: #ffe6e6;
    border-radius: 4px;
`;

export const LoginPage: React.FC = () => {
    const { login } = useAuth();
    const { navigate } = useContext(NavigationContext);
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [error, setError] = useState('');
    const [loading, setLoading] = useState(false);

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setError('');
        setLoading(true);

        try {
            await login(email, password);
            // Navigation will be handled by the App component state change
            navigate('/');
        } catch (err: any) {
            setError(err.message || 'Login failed');
        } finally {
            setLoading(false);
        }
    };

    return (
        <PageWrapper>
            <Container>
                <h2 style={{ marginBottom: '30px', textAlign: 'center', color: '#333', fontSize: '32px', fontWeight: '700' }}>Welcome Back</h2>
            {error && <ErrorMessage>{error}</ErrorMessage>}
            <Form onSubmit={handleSubmit}>
                <Input
                    type="email"
                    placeholder="Email address"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    required
                />
                <Input
                    type="password"
                    placeholder="Password"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    required
                />
                <Button type="submit" disabled={loading}>
                    {loading ? 'Logging in...' : 'Login'}
                </Button>
            </Form>
            <p style={{ marginTop: '20px', textAlign: 'center', color: '#666' }}>
                Don't have an account?{' '}
                <a 
                    href="#" 
                    onClick={(e) => {
                        e.preventDefault();
                        navigate('/register');
                    }}
                    style={{ color: '#007bff', textDecoration: 'none', fontWeight: '600' }}
                >
                    Register here
                </a>
            </p>
            </Container>
        </PageWrapper>
    );
};

