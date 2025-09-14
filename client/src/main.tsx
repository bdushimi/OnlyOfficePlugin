import React from 'react';
import ReactDOM from 'react-dom/client';
import { createBrowserRouter, RouterProvider, Link } from 'react-router-dom';
import TemplatesPage from './pages/TemplatesPage';
import EditorPage from './pages/EditorPage';
import MergePage from './pages/MergePage';

function Home() {
  return (
    <div style={{ padding: 16 }}>
      <h1>OnlyOffice Template Demo</h1>
      <ul>
        <li><Link to="/templates">Templates</Link></li>
        <li><Link to="/merge">Merge & Print</Link></li>
      </ul>
    </div>
  );
}

const router = createBrowserRouter([
  { path: '/', element: <Home /> },
  { path: '/templates', element: <TemplatesPage /> },
  { path: '/editor', element: <EditorPage /> },
  { path: '/merge', element: <MergePage /> }
]);

ReactDOM.createRoot(document.getElementById('root')!).render(
  <React.StrictMode>
    <RouterProvider router={router} />
  </React.StrictMode>
); 