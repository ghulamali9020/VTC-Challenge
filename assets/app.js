/*
 * Welcome to your app's main JavaScript file!
 *
 * We recommend including the built version of this JavaScript file
 * (and its CSS file) in your base layout (base.html.twig).
 */
import React from 'react';
import './styles/app.scss';

import App from "./App";
import { createRoot } from "react-dom/client";

// Initialize React app
console.log('[React] Starting app initialization...');
console.log('[React] React version:', React.version);
console.log('[React] createRoot available:', typeof createRoot);

// Show immediate feedback that script loaded
const appElement = document.getElementById('app');
if (appElement) {
    appElement.innerHTML = '<div style="padding: 20px; background: #e3f2fd; border: 2px solid #2196f3; border-radius: 4px; margin: 20px;"><strong>Script loaded!</strong> Initializing React...</div>';
}

// Function to mount React app
function mountApp() {
    console.log('[React] mountApp called');
    const appElement = document.getElementById('app');
    console.log('[React] App element:', appElement);
    
    if (!appElement) {
        console.error('[React] App element not found!');
        document.body.innerHTML = '<div style="padding: 20px; color: red;">Error: App element (#app) not found in DOM!</div>';
        return;
    }
    
    // Clear any existing content before mounting React
    console.log('[React] Clearing app element, creating root...');
    appElement.innerHTML = '';
    
    try {
        const rootNode = createRoot(appElement);
        console.log('[React] Root created, rendering App component...');
        rootNode.render(React.createElement(App));
        console.log('[React] App rendered successfully!');
    } catch (error) {
        console.error('[React] Error mounting app:', error);
        console.error('[React] Error stack:', error.stack);
        appElement.innerHTML = '<div style="padding: 20px; color: red; background: #ffe6e6; border: 1px solid red; border-radius: 4px;"><h3>React Error</h3><p>' + error.message + '</p><pre style="background: #f5f5f5; padding: 10px; overflow: auto; max-height: 300px;">' + (error.stack || 'No stack trace') + '</pre></div>';
    }
}

// Scripts with defer attribute already wait for DOM, but use DOMContentLoaded as fallback
if (document.readyState === 'loading') {
    console.log('[React] DOM is loading, waiting for DOMContentLoaded');
    document.addEventListener('DOMContentLoaded', mountApp);
} else {
    // DOM is already ready
    console.log('[React] DOM is ready, mounting immediately');
    mountApp();
}
