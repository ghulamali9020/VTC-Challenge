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

const SuccessMessage = styled.div`
    color: green;
    padding: 10px;
    background-color: #e6ffe6;
    border-radius: 4px;
`;

const Link = styled.a`
    color: #007bff;
    text-decoration: none;
    
    &:hover {
        text-decoration: underline;
    }
`;

const ConfirmationBox = styled.div`
    margin-top: 20px;
    padding: 20px;
    background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
    border-radius: 8px;
    color: white;
`;

const ConfirmationLinkBox = styled.div`
    margin-top: 15px;
    padding: 15px;
    background: rgba(255, 255, 255, 0.2);
    border-radius: 6px;
    word-break: break-all;
    font-size: 14px;
    font-family: monospace;
`;

const CopyButton = styled.button`
    margin-top: 10px;
    padding: 10px 20px;
    background: white;
    color: #667eea;
    border: none;
    border-radius: 8px;
    font-size: 14px;
    cursor: pointer;
    font-weight: 600;
    transition: transform 0.2s, background 0.2s;
    
    &:hover:not(:disabled) {
        background: #f0f0f0;
        transform: translateY(-1px);
    }
    
    &:disabled {
        opacity: 0.6;
        cursor: not-allowed;
    }
`;

export const RegisterPage: React.FC = () => {
    const { register } = useAuth();
    const { navigate } = useContext(NavigationContext);
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [error, setError] = useState('');
    const [success, setSuccess] = useState('');
    const [confirmationLink, setConfirmationLink] = useState('');
    const [loading, setLoading] = useState(false);
    const [copied, setCopied] = useState(false);
    const [copying, setCopying] = useState(false);

    const copyToClipboard = async () => {
        setCopying(true);
        try {
            await navigator.clipboard.writeText(confirmationLink);
            setCopied(true);
            setTimeout(() => {
                setCopied(false);
                setCopying(false);
            }, 2000);
        } catch (err) {
            setCopying(false);
        }
    };

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setError('');
        setSuccess('');
        setLoading(true);

        try {
            const link = await register(email, password);
            setSuccess('Registration successful! Please check your email for confirmation link.');
            setConfirmationLink(link);
        } catch (err: any) {
            setError(err.message || 'Registration failed');
        } finally {
            setLoading(false);
        }
    };

    return (
        <PageWrapper>
            <Container>
                <h2 style={{ marginBottom: '30px', textAlign: 'center', color: '#333', fontSize: '32px', fontWeight: '700' }}>Create Account</h2>
            {error && <ErrorMessage>{error}</ErrorMessage>}
            {success && <SuccessMessage>{success}</SuccessMessage>}
            
            {!success && (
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
                        placeholder="Password (min 6 characters)"
                        value={password}
                        onChange={(e) => setPassword(e.target.value)}
                        required
                        minLength={6}
                    />
                    <Button type="submit" disabled={loading}>
                        {loading ? 'Registering...' : 'Register'}
                    </Button>
                </Form>
            )}

            {confirmationLink && (
                <ConfirmationBox>
                    <h3 style={{ margin: '0 0 10px 0', fontSize: '18px' }}>📧 Confirmation Link</h3>
                    <p style={{ margin: '0 0 15px 0', fontSize: '14px', opacity: 0.9 }}>
                        Click the link below to confirm your email address:
                    </p>
                    <ConfirmationLinkBox>
                        <Link href={confirmationLink} target="_blank" style={{ color: 'white', textDecoration: 'underline' }}>
                            {confirmationLink}
                        </Link>
                    </ConfirmationLinkBox>
                    <CopyButton onClick={copyToClipboard} disabled={copying}>
                        {copying ? 'Copying...' : copied ? '✓ Copied!' : 'Copy Link'}
                    </CopyButton>
                </ConfirmationBox>
            )}

            <p style={{ marginTop: '20px', textAlign: 'center', color: '#666' }}>
                Already have an account?{' '}
                <a 
                    href="#" 
                    onClick={(e) => {
                        e.preventDefault();
                        navigate('/');
                    }}
                    style={{ color: '#007bff', textDecoration: 'none', fontWeight: '600' }}
                >
                    Login here
                </a>
            </p>
            </Container>
        </PageWrapper>
    );
};

