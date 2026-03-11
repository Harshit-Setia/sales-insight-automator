import React, { useState, useCallback } from 'react';
import axios from 'axios';
import { 
  Upload, 
  Mail, 
  CheckCircle2, 
  AlertCircle, 
  Loader2, 
  FileText, 
  ArrowRight,
  ShieldCheck,
  Zap,
  BarChart3
} from 'lucide-react';

function App() {
  const [file, setFile] = useState<File | null>(null);
  const [email, setEmail] = useState('');
  const [status, setStatus] = useState<'idle' | 'loading' | 'success' | 'error'>('idle');
  const [errorMessage, setErrorMessage] = useState('');
  const [isDragging, setIsDragging] = useState(false);

  const handleDragOver = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(true);
  }, []);

  const handleDragLeave = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);
  }, []);

  const handleDrop = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);
    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      const droppedFile = e.dataTransfer.files[0];
      const ext = droppedFile.name.split('.').pop()?.toLowerCase();
      if (['csv', 'xlsx', 'xls'].includes(ext || '')) {
        setFile(droppedFile);
      } else {
        setStatus('error');
        setErrorMessage('Invalid file type. Please upload a CSV or Excel file.');
      }
    }
  }, []);

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      setFile(e.target.files[0]);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!file || !email) return;

    setStatus('loading');
    setErrorMessage('');

    const formData = new FormData();
    formData.append('file', file);
    formData.append('email', email);

    try {
      const apiUrl = import.meta.env.VITE_API_URL || 'http://localhost:8000';
      const apiKey = import.meta.env.VITE_API_KEY || '';
      
      await axios.post(`${apiUrl}/api/v1/process-sales-data`, formData, {
        headers: {
          'Content-Type': 'multipart/form-data',
          'x-api-key': apiKey
        }
      });
      setStatus('success');
    } catch (error: any) {
      console.error(error);
      setStatus('error');
      setErrorMessage(error.response?.data?.error || 'Analysis failed. Please check your data and try again.');
    }
  };

  return (
    <div className="app-container">
      <div className="orb-1"></div>
      <div className="orb-2"></div>
      
      <header className="header-section">
        <div className="badge">
          <Zap size={14} />
          AI-Powered Intelligence
        </div>
        <h1 className="title">Sales Insights Automated.</h1>
        <p className="subtitle">
          Transform raw data into executive-grade narratives in seconds. 
          Upload, analyze, and deliver directly to leadership.
        </p>
      </header>

      <main className="main-grid">
        <section className="features-list">
          <FeatureItem 
            icon={<ShieldCheck size={24} />}
            title="Secure Processing"
            desc="Your data is processed in a transient memory-safe environment with end-to-end encryption."
          />
          <FeatureItem 
            icon={<BarChart3 size={24} />}
            title="Smart Analytics"
            desc="Powered by Gemini, we distill thousands of rows into actionable business strategies."
          />
          <FeatureItem 
            icon={<Mail size={24} />}
            title="Instant Delivery"
            desc="Automatically drafted and sent to stakeholders without manual overhead."
          />
        </section>

        <section className="glass-card">
          <form onSubmit={handleSubmit}>
            <div 
              onDragOver={handleDragOver}
              onDragLeave={handleDragLeave}
              onDrop={handleDrop}
              className={`upload-zone ${isDragging ? 'dragging' : ''}`}
            >
              <input 
                type="file" 
                accept=".csv, .xlsx, .xls"
                onChange={handleFileChange}
                required
              />
              <div className="upload-icon">
                {file ? <FileText size={40} /> : <Upload size={40} />}
              </div>
              <h3 style={{ marginBottom: '0.5rem' }}>
                {file ? 'File Selected' : 'Drop your data here'}
              </h3>
              <p style={{ color: '#64748b', fontSize: '0.875rem' }}>
                {file ? file.name : 'CSV or Excel files up to 5MB supported.'}
              </p>
            </div>

            <div className="form-group">
              <div className="group">
                <label>Recipient Email</label>
                <div className="input-wrapper">
                  <Mail className="icon" size={20} />
                  <input 
                    type="email" 
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="ceo@rabbitt.ai"
                    className="input-field"
                    required
                  />
                </div>
              </div>

              <button
                type="submit"
                disabled={status === 'loading'}
                className="btn-primary"
              >
                {status === 'loading' ? (
                  <>
                    <Loader2 size={24} className="animate-spin" />
                    Analyzing...
                  </>
                ) : (
                  <>
                    Generate Brief
                    <ArrowRight size={20} />
                  </>
                )}
              </button>
            </div>
          </form>

          {status === 'success' && (
            <div className="status-msg success">
              <CheckCircle2 size={24} />
              <div>
                <h4 style={{ fontWeight: 700 }}>Intelligence Delivered</h4>
                <p style={{ fontSize: '0.875rem', opacity: 0.8 }}>
                  Brief dispatched to <strong>{email}</strong>.
                </p>
              </div>
            </div>
          )}

          {status === 'error' && (
            <div className="status-msg error">
              <AlertCircle size={24} />
              <div>
                <h4 style={{ fontWeight: 700 }}>Process Halted</h4>
                <p style={{ fontSize: '0.875rem', opacity: 0.8 }}>{errorMessage}</p>
              </div>
            </div>
          )}
        </section>
      </main>

      <footer>
        © 2026 Rabbitt AI. All systems operational.
      </footer>
    </div>
  );
}

function FeatureItem({ icon, title, desc }: { icon: React.ReactNode, title: string, desc: string }) {
  return (
    <div className="feature-item">
      <div className="feature-icon-wrapper">
        {icon}
      </div>
      <div className="feature-content">
        <h4>{title}</h4>
        <p>{desc}</p>
      </div>
    </div>
  );
}

export default App;
