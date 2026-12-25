import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { MotionConfig } from 'framer-motion';
import { PortfolioProvider } from './context/PortfolioContext.tsx';
import App from './App.tsx';
import './index.css';

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <MotionConfig reducedMotion="user">
      <PortfolioProvider>
        <App />
      </PortfolioProvider>
    </MotionConfig>
  </StrictMode>
);
