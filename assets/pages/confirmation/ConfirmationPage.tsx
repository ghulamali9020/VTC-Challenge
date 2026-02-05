import React, { useEffect, useState, useContext } from 'react';
import styled from 'styled-components';
import { apiService } from '../../services/api';
import { NavigationContext } from '../../App';

const Container = styled.div`
    max-width: 500px;
    margin: 50px auto;
    padding: 40px;
    background: white;
    border-radius: 12px;
    box-shadow: 0 10px 40px rgba(0, 0, 0, 0.1);
    text-align: center;
`;

const Message = styled.div<{ success?: boolean }>`
    padding: 20px;
    border-radius: 12px;
    margin-bottom: 30px;
    background: ${props => props.success 
        ? 'linear-gradient(135deg, #84fab0 0%, #8fd3f4 100%)' 
        : 'linear-gradient(135deg, #ff9a9e 0%, #fecfef 100%)'};
    color: ${props => props.success ? '#155724' : '#721c24'};
    font-size: 16px;
    font-weight: 500;
    box-shadow: 0 4px 12px rgba(0, 0, 0, 0.1);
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
    
    &:hover {
        transform: translateY(-2px);
        box-shadow: 0 4px 12px rgba(102, 126, 234, 0.4);
    }
`;

export const ConfirmationPage: React.FC<{ token: string }> = ({ token }) => {
    const { navigate } = useContext(NavigationContext);
    const [message, setMessage] = useState('');
    const [success, setSuccess] = useState(false);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const confirmEmail = async () => {
            try {
                const response = await apiService.confirmEmail(token);
                if (response.success) {
                    setMessage(response.message);
                    setSuccess(true);
                } else {
                    setMessage(response.message || 'Confirmation failed');
                    setSuccess(false);
                }
            } catch (err: any) {
                setMessage(err.message || 'Confirmation failed');
                setSuccess(false);
            } finally {
                setLoading(false);
            }
        };

        confirmEmail();
    }, [token]);

    if (loading) {
        return (
            <Container>
                <div style={{ fontSize: '18px', color: '#666' }}>
                    <div style={{ marginBottom: '20px', fontSize: '48px' }}>⏳</div>
                    Confirming your email...
                </div>
            </Container>
        );
    }

    return (
        <Container>
            <div style={{ fontSize: '48px', marginBottom: '20px' }}>
                {success ? '✅' : '❌'}
            </div>
            <Message success={success}>{message}</Message>
            {success && (
                <Button onClick={() => navigate('/')}>
                    Go to Login
                </Button>
            )}
        </Container>
    );
};

