import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { MotionConfig } from 'motion/react';
import { SoundProvider } from '@/lib/sound';
import './index.css';
import App from './App.tsx';

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <MotionConfig reducedMotion="user">
      <SoundProvider>
        <App />
      </SoundProvider>
    </MotionConfig>
  </StrictMode>
);
