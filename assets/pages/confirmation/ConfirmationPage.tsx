import React, { useEffect, useState, useContext } from 'react';
import styled from 'styled-components';
import { apiService } from '../../services/api';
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
    max-width: 500px;
    width: 100%;
    padding: 50px 40px;
    background: rgba(255, 255, 255, 0.95);
    backdrop-filter: blur(10px);
    border-radius: 16px;
    box-shadow: 0 10px 40px rgba(0, 0, 0, 0.15);
    text-align: center;
`;

const IconContainer = styled.div<{ success?: boolean }>`
    width: 100px;
    height: 100px;
    margin: 0 auto 30px;
    border-radius: 50%;
    display: flex;
    align-items: center;
    justify-content: center;
    font-size: 48px;
    background: ${props => props.success 
        ? 'linear-gradient(135deg, #84fab0 0%, #8fd3f4 100%)' 
        : 'linear-gradient(135deg, #ff9a9e 0%, #fecfef 100%)'};
    box-shadow: 0 8px 24px ${props => props.success 
        ? 'rgba(132, 250, 176, 0.4)' 
        : 'rgba(255, 154, 158, 0.4)'};
    animation: scaleIn 0.5s ease-out;
    
    @keyframes scaleIn {
        from {
            transform: scale(0);
            opacity: 0;
        }
        to {
            transform: scale(1);
            opacity: 1;
        }
    }
`;

const Title = styled.h2<{ success?: boolean }>`
    margin: 0 0 15px 0;
    font-size: 32px;
    font-weight: 700;
    color: ${props => props.success ? '#155724' : '#721c24'};
`;

const Message = styled.div<{ success?: boolean }>`
    padding: 20px;
    border-radius: 12px;
    margin-bottom: 30px;
    background: ${props => props.success 
        ? 'rgba(132, 250, 176, 0.1)' 
        : 'rgba(255, 154, 158, 0.1)'};
    color: ${props => props.success ? '#155724' : '#721c24'};
    font-size: 16px;
    font-weight: 500;
    line-height: 1.6;
    border: 2px solid ${props => props.success 
        ? 'rgba(132, 250, 176, 0.3)' 
        : 'rgba(255, 154, 158, 0.3)'};
`;

const Button = styled.button`
    padding: 14px 32px;
    background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
    color: white;
    border: none;
    border-radius: 8px;
    font-size: 16px;
    font-weight: 600;
    cursor: pointer;
    transition: transform 0.2s, box-shadow 0.2s;
    margin-top: 10px;
    
    &:hover {
        transform: translateY(-2px);
        box-shadow: 0 4px 12px rgba(102, 126, 234, 0.4);
    }
`;

const SecondaryButton = styled.button`
    padding: 14px 32px;
    background: transparent;
    color: #667eea;
    border: 2px solid #667eea;
    border-radius: 8px;
    font-size: 16px;
    font-weight: 600;
    cursor: pointer;
    transition: all 0.2s;
    margin-top: 10px;
    
    &:hover {
        background: rgba(102, 126, 234, 0.1);
        transform: translateY(-2px);
    }
`;

const LoadingSpinner = styled.div`
    width: 60px;
    height: 60px;
    margin: 0 auto 30px;
    border: 4px solid rgba(102, 126, 234, 0.2);
    border-top-color: #667eea;
    border-radius: 50%;
    animation: spin 1s linear infinite;
    
    @keyframes spin {
        to {
            transform: rotate(360deg);
        }
    }
`;

const LoadingText = styled.div`
    font-size: 18px;
    color: #666;
    font-weight: 500;
`;

export const ConfirmationPage: React.FC<{ token: string }> = ({ token }) => {
    const navigationContext = useContext(NavigationContext);
    const navigate = navigationContext?.navigate || ((path: string) => {
        window.location.href = path;
    });
    
    const [message, setMessage] = useState('');
    const [success, setSuccess] = useState(false);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        if (!token) {
            setMessage('Invalid confirmation link. Please check your email and try again.');
            setSuccess(false);
            setLoading(false);
            return;
        }

        const confirmEmail = async () => {
            try {
                const response = await apiService.confirmEmail(token);
                if (response.success) {
                    setMessage(response.message || 'Your email has been successfully verified! You can now log in to your account.');
                    setSuccess(true);
                } else {
                    setMessage(response.message || 'Email confirmation failed. The link may be invalid or expired. Please try registering again.');
                    setSuccess(false);
                }
            } catch (err: any) {
                // Always show user-friendly error messages
                let errorMessage = 'Email confirmation failed. The confirmation link may be invalid or has expired.';
                
                if (err && err.message) {
                    // Use the error message if it's already user-friendly
                    if (err.message.includes('confirmation link') || 
                        err.message.includes('invalid') || 
                        err.message.includes('expired') ||
                        err.message.includes('Unable to') ||
                        err.message.includes('Server error') ||
                        err.message.includes('Please try') ||
                        err.message.includes('Network error')) {
                        errorMessage = err.message;
                    } else {
                        // For any technical errors, show generic user-friendly message
                        errorMessage = 'Email confirmation failed. The confirmation link may be invalid or has expired. Please try registering again.';
                    }
                }
                
                setMessage(errorMessage);
                setSuccess(false);
            } finally {
                setLoading(false);
            }
        };

        confirmEmail();
    }, [token]);

    if (loading) {
        return (
            <PageWrapper>
                <Container>
                    <LoadingSpinner />
                    <LoadingText>Verifying your email...</LoadingText>
                    <p style={{ marginTop: '15px', color: '#999', fontSize: '14px' }}>
                        Please wait while we confirm your email address
                    </p>
                </Container>
            </PageWrapper>
        );
    }

    return (
        <PageWrapper>
            <Container>
                <IconContainer success={success}>
                    {success ? (
                        <span style={{ fontSize: '48px' }}>✓</span>
                    ) : (
                        <span style={{ fontSize: '48px' }}>✕</span>
                    )}
                </IconContainer>
                
                <Title success={success}>
                    {success ? 'Email Verified!' : 'Verification Failed'}
                </Title>
                
                <Message success={success}>
                    {message}
                </Message>
                
                {success ? (
                    <Button onClick={() => navigate('/')}>
                        Go to Login
                    </Button>
                ) : (
                    <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
                        <Button onClick={() => navigate('/register')}>
                            Register Again
                        </Button>
                        <SecondaryButton onClick={() => navigate('/')}>
                            Back to Login
                        </SecondaryButton>
                    </div>
                )}
            </Container>
        </PageWrapper>
    );
};

