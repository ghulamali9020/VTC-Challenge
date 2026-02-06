import React, { useState, useEffect } from 'react';
import { AuthProvider, useAuth } from './context/AuthContext';
import { RegisterPage } from './pages/register/RegisterPage';
import { LoginPage } from './pages/login/LoginPage';
import { NotesPage } from './pages/notes/NotesPage';
import { ConfirmationPage } from './pages/confirmation/ConfirmationPage';
import styled from 'styled-components';

const AppContainer = styled.div`
    min-height: 100vh;
    height: 100%;
    width: 100%;
    margin: 0;
    padding: 0;
    background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
    font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', 'Roboto', 'Oxygen', 'Ubuntu', 'Cantarell', 'Fira Sans', 'Droid Sans', 'Helvetica Neue', sans-serif;
    -webkit-font-smoothing: antialiased;
    -moz-osx-font-smoothing: grayscale;
`;

const LoadingContainer = styled.div`
    display: flex;
    justify-content: center;
    align-items: center;
    min-height: 100vh;
    color: white;
    font-size: 18px;
`;

// Navigation context for client-side routing
export const NavigationContext = React.createContext<{
    navigate: (path: string) => void;
    currentPath: string;
}>({
    navigate: () => {},
    currentPath: window.location.pathname,
});

const AppContent: React.FC = () => {
    const { user, loading } = useAuth();
    const [currentPath, setCurrentPath] = useState(window.location.pathname);

    useEffect(() => {
        // Handle browser back/forward buttons
        const handlePopState = () => {
            setCurrentPath(window.location.pathname);
        };
        window.addEventListener('popstate', handlePopState);
        return () => window.removeEventListener('popstate', handlePopState);
    }, []);

    const navigate = (path: string) => {
        window.history.pushState({}, '', path);
        setCurrentPath(path);
    };

    // Check if we're on the confirmation page FIRST (before loading check)
    // Support both /confirm/{token} and /api/confirm/{token} for backwards compatibility
    const confirmMatch = currentPath.match(/^\/(?:api\/)?confirm\/(.+)$/);
    if (confirmMatch) {
        const token = confirmMatch[1];
        return (
            <NavigationContext.Provider value={{ navigate, currentPath }}>
                <ConfirmationPage token={token} />
            </NavigationContext.Provider>
        );
    }

    if (loading) {
        return (
            <LoadingContainer>
                <div>Loading...</div>
            </LoadingContainer>
        );
    }

    if (!user) {
        // Show login/register based on URL or default to login
        const showRegister = currentPath === '/register' || currentPath.includes('register');
        return (
            <NavigationContext.Provider value={{ navigate, currentPath }}>
                {showRegister ? <RegisterPage /> : <LoginPage />}
            </NavigationContext.Provider>
        );
    }

    return (
        <NavigationContext.Provider value={{ navigate, currentPath }}>
            <NotesPage />
        </NavigationContext.Provider>
    );
};

const App: React.FC = () => {
    return (
        <AuthProvider>
            <AppContainer>
                <AppContent />
            </AppContainer>
        </AuthProvider>
    );
};

export default App;

