import React, { useEffect, useState } from 'react';

const API_BASE = 'http://localhost:4000';

type TemplateItem = { name: string; url: string };

type LoanForm = {
  student_name: string;
  student_class: string;
  book_title: string;
  book_isbn: string;
  barcode: string;
  loan_date: string;
  return_date: string;
  school_name: string;
};

const initialForm: LoanForm = {
  student_name: '',
  student_class: '',
  book_title: '',
  book_isbn: '',
  barcode: '',
  loan_date: new Date().toISOString().slice(0,10),
  return_date: '',
  school_name: ''
};

export default function MergePage() {
  const [templates, setTemplates] = useState<TemplateItem[]>([]);
  const [selected, setSelected] = useState('');
  const [form, setForm] = useState<LoanForm>(initialForm);
  const [outputType, setOutputType] = useState<'docx'|'pdf'>('pdf');
  const [loading, setLoading] = useState(false);

  useEffect(() => { (async () => {
    const r = await fetch(`${API_BASE}/api/templates`);
    const data = await r.json();
    setTemplates(data);
    if (data.length > 0) setSelected(data[0].name);
  })(); }, []);

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selected) return;
    setLoading(true);
    const r = await fetch(`${API_BASE}/api/merge`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ template: selected, data: form, outputType })
    });
    const json = await r.json();
    setLoading(false);
    if (json && json.url) {
      window.open(`${API_BASE}${json.url}`, '_blank');
    }
  };

  const input = (name: keyof LoanForm, type: string = 'text') => (
    <div style={{ margin: '8px 0' }}>
      <label style={{ width: 160, display: 'inline-block' }}>{name.replace('_', ' ')}: </label>
      <input
        type={type}
        value={form[name]}
        onChange={e => setForm(prev => ({ ...prev, [name]: e.target.value }))}
        style={{ width: 240 }}
      />
    </div>
  );

  return (
    <div style={{ padding: 16 }}>
      <h2>Merge & Print</h2>
      <form onSubmit={submit}>
        <div style={{ margin: '8px 0' }}>
          <label>Template: </label>
          <select value={selected} onChange={e => setSelected(e.target.value)}>
            {templates.map(t => <option key={t.name} value={t.name}>{t.name}</option>)}
          </select>
        </div>

        {input('student_name')}
        {input('student_class')}
        {input('book_title')}
        {input('book_isbn')}
        {input('barcode')}
        {input('loan_date', 'date')}
        {input('return_date', 'date')}
        {input('school_name')}

        <div style={{ margin: '8px 0' }}>
          <label>Output: </label>
          <label><input type="radio" name="out" checked={outputType==='pdf'} onChange={() => setOutputType('pdf')} /> PDF</label>
          {' '}
          <label><input type="radio" name="out" checked={outputType==='docx'} onChange={() => setOutputType('docx')} /> DOCX</label>
        </div>

        <button type="submit" disabled={loading}>{loading ? 'Generating...' : 'Generate & Open'}</button>
      </form>
    </div>
  );
} 