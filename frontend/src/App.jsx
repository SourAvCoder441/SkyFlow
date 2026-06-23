import React, { useState } from 'react';
import axios from 'axios';
import { Plane, Lock, Mail, AlertCircle, Loader2 } from 'lucide-react';
import './App.css';

function App() {
  // 🧭 State hooks to manage input forms, loading spinners, and network errors
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [successUser, setSuccessUser] = useState('');

  const handleLogin = async (e) => {
    e.preventDefault();
    setError('');
    setIsLoading(true);

    try {
      // 🚇 Vite forwards this automatically to http://localhost:8080/api/v1/auth/login via proxy config
      const response = await axios.post('/api/v1/auth/login', {
        email: email,
        password: password
      });

      // 🎟️ Extraction of token and profile metadata upon validation success
      const { token, email: userEmail } = response.data;
      
      // Store the secure digital pass token in the browser's short term memory vault
      localStorage.setItem('skyflow_token', token);
      setSuccessUser(userEmail);
      
    } catch (err) {
      // Catch custom exceptions thrown by our GlobalExceptionHandler on the backend
      if (err.response && err.response.data && err.response.data.message) {
        setError(err.response.data.message);
      } else {
        setError('Connection failed. Please ensure the backend server is active.');
      }
    } finally {
      setIsLoading(false);
    }
  };

  // 🎉 Render a clean confirmation screen if the user logs in successfully
  if (successUser) {
    return (
      <div style={styles.container}>
        <div style={styles.successCard}>
          <Plane size={48} color="#2563eb" style={styles.spinningPlane} />
          <h2 style={styles.title}>Welcome Aboard, SkyFlow Crew!</h2>
          <p style={styles.subtitle}>Authorized clearance granted for: <strong>{successUser}</strong></p>
          <div style={styles.tokenBadge}>Secure Token Stored Successfully</div>
        </div>
      </div>
    );
  }

  return (
    <div style={styles.splitScreen}>
      {/* 🏙️ Left Panel: Branding & Ambient Showcase */}
      <div style={styles.leftPanel}>
        <div style={styles.overlay} />
        <div style={styles.brandContent}>
          <div style={styles.logoRow}>
            <Plane size={36} color="#ffffff" />
            <span style={styles.brandName}>SkyFlow</span>
          </div>
          <h1 style={styles.heroText}>Next Generation Flight Data Management</h1>
          <p style={styles.heroSubtext}>Secure, real-time access to flight logs, aircraft manifests, and global identity clearances.</p>
        </div>
      </div>

      {/* 🔑 Right Panel: Responsive Interactive Login Form Container */}
      <div style={styles.rightPanel}>
        <div style={styles.formContainer}>
          <h2 style={styles.formTitle}>Sign In</h2>
          <p style={styles.formSubtitle}>Enter your enterprise credentials to access your console.</p>

          {error && (
            <div style={styles.errorBox}>
              <AlertCircle size={20} color="#dc2626" />
              <span style={styles.errorText}>{error}</span>
            </div>
          )}

          <form onSubmit={handleLogin} style={styles.form}>
            <div style={styles.inputGroup}>
              <label style={styles.label}>Enterprise Email</label>
              <div style={styles.inputWrapper}>
                <Mail style={styles.inputIcon} size={18} />
                <input
                  type="email"
                  required
                  placeholder="name@skyflow.com"
                  style={styles.input}
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  disabled={isLoading}
                />
              </div>
            </div>

            <div style={styles.inputGroup}>
              <label style={styles.label}>Security Password</label>
              <div style={styles.inputWrapper}>
                <Lock style={styles.inputIcon} size={18} />
                <input
                  type="password"
                  required
                  placeholder="••••••••"
                  style={styles.input}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  disabled={isLoading}
                />
              </div>
            </div>

            <button type="submit" style={styles.button} disabled={isLoading}>
              {isLoading ? (
                <>
                  <Loader2 style={styles.spinner} size={18} />
                  Verifying Clearances...
                </>
              ) : (
                'Authenticate'
              )}
            </button>
          </form>
        </div>
      </div>
    </div>
  );
}

// 🎨 Component Style Layout Specs (Clean, modern CSS-in-JS configuration matrix)
const styles = {
  splitScreen: { display: 'flex', height: '100vh', width: '100vw', fontFamily: 'system-ui, sans-serif', overflow: 'hidden' },
  leftPanel: { flex: 1.2, backgroundColor: '#1e3a8a', backgroundImage: 'linear-gradient(135deg, #1e3a8a 0%, #0f172a 100%)', position: 'relative', display: 'flex', alignItems: 'flex-end', padding: '60px', color: '#fff' },
  brandContent: { position: 'relative', zIndex: 2, maxWidth: '500px' },
  logoRow: { display: 'flex', alignItems: 'center', gap: '12px', marginBottom: '30px' },
  brandName: { fontSize: '24px', fontWeight: 'bold', letterSpacing: '0.5px' },
  heroText: { fontSize: '42px', fontWeight: '800', lineHeight: '1.2', marginBottom: '16px' },
  heroSubtext: { fontSize: '16px', color: '#93c5fd', lineHeight: '1.5' },
  rightPanel: { flex: 1, backgroundColor: '#ffffff', display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '40px' },
  formContainer: { width: '100%', maxWidth: '400px' },
  formTitle: { fontSize: '32px', fontWeight: '700', color: '#0f172a', marginBottom: '8px' },
  formSubtitle: { fontSize: '15px', color: '#64748b', marginBottom: '32px' },
  form: { display: 'flex', flexDirection: 'column', gap: '24px' },
  inputGroup: { display: 'flex', flexDirection: 'column', gap: '8px' },
  label: { fontSize: '14px', fontWeight: '500', color: '#334155' },
  inputWrapper: { position: 'relative', display: 'flex', alignItems: 'center' },
  inputIcon: { position: 'absolute', left: '14px', color: '#94a3b8' },
  input: { width: '100%', padding: '14px 14px 14px 44px', borderRadius: '8px', border: '1px solid #cbd5e1', fontSize: '15px', outline: 'none', transition: 'border-color 0.2s' },
  errorBox: { display: 'flex', alignItems: 'center', gap: '10px', backgroundColor: '#fef2f2', border: '1px solid #fee2e2', padding: '14px', borderRadius: '8px', marginBottom: '20px' },
  errorText: { fontSize: '14px', color: '#991b1b', fontWeight: '500' },
  button: { display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '10px', backgroundColor: '#2563eb', color: '#fff', padding: '14px', border: 'none', borderRadius: '8px', fontSize: '16px', fontWeight: '600', cursor: 'pointer', transition: 'background-color 0.2s' },
  container: { display: 'flex', height: '100vh', width: '100vw', justifyContent: 'center', alignItems: 'center', backgroundColor: '#f8fafc', fontFamily: 'system-ui, sans-serif' },
  successCard: { backgroundColor: '#fff', padding: '40px', borderRadius: '16px', boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.1)', textAlign: 'center', maxWidth: '450px', width: '90%' },
  title: { fontSize: '24px', fontWeight: '700', color: '#0f172a', margin: '20px 0 10px' },
  subtitle: { fontSize: '15px', color: '#475569', marginBottom: '24px' },
  tokenBadge: { display: 'inline-block', backgroundColor: '#dcfce7', color: '#166534', padding: '8px 16px', borderRadius: '20px', fontSize: '13px', fontWeight: '600' },
  spinner: { animation: 'spin 1s linear infinite' },
  spinningPlane: { animation: 'bounce 2s infinite' }
};

export default App;