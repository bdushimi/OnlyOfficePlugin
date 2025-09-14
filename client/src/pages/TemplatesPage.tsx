import React, { useEffect, useState } from 'react';

const API_BASE = 'http://localhost:4000';

type TemplateItem = { name: string; url: string };

export default function TemplatesPage() {
  const [templates, setTemplates] = useState<TemplateItem[]>([]);
  const [file, setFile] = useState<File | null>(null);
  const [loading, setLoading] = useState(false);
  const [newName, setNewName] = useState('');
  const [creating, setCreating] = useState(false);

  const load = async () => {
    const res = await fetch(`${API_BASE}/api/templates`);
    const data = await res.json();
    setTemplates(data);
  };

  useEffect(() => { load(); }, []);

  const upload = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!file) return;
    setLoading(true);
    const fd = new FormData();
    fd.append('file', file);
    await fetch(`${API_BASE}/api/templates`, { method: 'POST', body: fd });
    setFile(null);
    await load();
    setLoading(false);
  };

  const del = async (name: string) => {
    if (!confirm(`Delete template ${name}?`)) return;
    await fetch(`${API_BASE}/api/templates/${encodeURIComponent(name)}`, { method: 'DELETE' });
    await load();
  };

  const openEditor = (name: string) => {
    const url = `/editor?filename=${encodeURIComponent(name)}`;
    window.location.href = url;
  };

  const createEmpty = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newName) return;
    setCreating(true);
    const r = await fetch(`${API_BASE}/api/templates/new`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ name: newName })
    });
    const json = await r.json();
    setCreating(false);
    if (r.ok && json && json.name) {
      await load();
      openEditor(json.name);
    } else if (json && json.error) {
      alert(json.error + (json.details ? `: ${json.details}` : ''));
    } else {
      alert('Failed to create template');
    }
  };

  return (
    <div style={{ padding: 16 }}>
      <h2>Templates</h2>
      <form onSubmit={createEmpty} style={{ marginBottom: 12 }}>
        <input
          type="text"
          placeholder="New template name (without .docx)"
          value={newName}
          onChange={e => setNewName(e.target.value)}
        />
        <button type="submit" disabled={!newName || creating}>
          {creating ? 'Creating...' : 'Create & Edit'}
        </button>
      </form>
      <form onSubmit={upload}>
        <input type="file" accept=".docx" onChange={e => setFile(e.target.files?.[0] || null)} />
        <button type="submit" disabled={!file || loading}>{loading ? 'Uploading...' : 'Upload'}</button>
      </form>
      <ul>
        {templates.map(t => (
          <li key={t.name}>
            {t.name}
            {' '}
            <button onClick={() => openEditor(t.name)}>Edit</button>
            {' '}
            <a href={`${API_BASE}${t.url}`} target="_blank" rel="noreferrer">Download</a>
            {' '}
            <button onClick={() => del(t.name)}>Delete</button>
          </li>
        ))}
      </ul>
    </div>
  );
} 