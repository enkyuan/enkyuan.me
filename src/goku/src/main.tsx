import { lazy, StrictMode, Suspense } from 'react';
import { createRoot } from 'react-dom/client';
import '@fontsource-variable/inter';
import './index.css';
import { App } from '@/app/app';

// Dev only: serves StyleX CSS from a virtual module and refreshes it on HMR.
if (import.meta.env.DEV) void import('virtual:stylex:runtime');

// Dev only: Agentation's toolbar for annotating the page for coding agents. A devDependency, so
// `import.meta.env.DEV` must guard it; Vite drops the import from production builds.
const Agentation = import.meta.env.DEV
  ? lazy(() => import('agentation').then((module) => ({ default: module.Agentation })))
  : null;

const root = document.getElementById('root');
if (!root) throw new Error('index.html is missing <div id="root">');

createRoot(root).render(
  <StrictMode>
    <App />
    {Agentation && (
      <Suspense fallback={null}>
        <Agentation appName="goku" />
      </Suspense>
    )}
  </StrictMode>,
);
