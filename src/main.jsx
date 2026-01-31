import React from 'react';
import { createRoot } from 'react-dom/client';
import './index.css';
import { BrowserRouter } from 'react-router-dom';
import AppRoutes from './config/routes';
import { Toaster } from 'react-hot-toast';
import { ChatProvider } from './context/ChatContext';

const root = createRoot(document.getElementById('root'));
root.render(
  
    <BrowserRouter>
    <Toaster position="top-center"/>
  
      <ChatProvider>
        <AppRoutes/>
      </ChatProvider>
    </BrowserRouter>
  
);
