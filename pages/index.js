import { useState } from 'react'
import { useRouter } from 'next/router'
import styles from '../styles/Login.module.css'

const API_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5000/api';

export default function Login() {
  const router = useRouter()
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [rememberMe, setRememberMe] = useState(false)
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)

  const handleLogin = async (e) => {
    e.preventDefault()
    setError('')
    setLoading(true)

    try {
      const response = await fetch(`${API_URL}/auth/login`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ email, password }),
      });

      const data = await response.json();

      if (!response.ok) {
        setError(data.message || 'Invalid credentials');
        setLoading(false);
        return;
      }

      // Store authentication token and user data
      localStorage.setItem('authToken', data.token);
      localStorage.setItem('isLoggedIn', 'true');
      localStorage.setItem('userProfile', JSON.stringify({
        name: data.data.name,
        role: data.data.role,
        email: data.data.email,
        phone: data.data.phone,
        location: data.data.location,
      }));
      
      if (rememberMe) {
        localStorage.setItem('userEmail', email);
      }
      
      // Redirect to dashboard
      router.push('/dashboard');
    } catch (err) {
      setError('Login failed. Please check your connection and try again.');
      setLoading(false);
    }
  }

  const handleSignUp = () => {
    // For now, just redirect to dashboard - you can add signup page later
    router.push('/dashboard')
  }

  return (
    <div className={styles.loginContainer}>
      {/* Left Panel */}
      <div className={styles.leftPanel}>
        {/* Decorative Shapes */}
        <div className={styles.decorativeShapes}>
          <div className={`${styles.circle} ${styles.circle1}`}></div>
          <div className={`${styles.circle} ${styles.circle2}`}></div>
          <div className={`${styles.circle} ${styles.circle3}`}></div>
          <div className={`${styles.wave} ${styles.wave1}`}></div>
          <div className={`${styles.wave} ${styles.wave2}`}></div>
          <div className={`${styles.wave} ${styles.wave3}`}></div>
          <div className={`${styles.wave} ${styles.wave4}`}></div>
          <div className={styles.dots}>
            {[...Array(12)].map((_, i) => (
              <div key={i} className={styles.dot}></div>
            ))}
          </div>
        </div>

        {/* Logo */}
        <div className={styles.logo}>
          <div className={styles.logoIcon}>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '3px', width: '20px', height: '20px' }}>
              <div style={{ background: '#111827', borderRadius: '2px' }}></div>
              <div style={{ background: '#111827', borderRadius: '2px' }}></div>
              <div style={{ background: '#111827', borderRadius: '2px' }}></div>
              <div style={{ background: '#111827', borderRadius: '2px' }}></div>
            </div>
          </div>
          <div className={styles.logoText}>ERP System</div>
        </div>

        {/* Welcome Text */}
        <div className={styles.welcomeContent}>
          <h1 className={styles.title}>
            Hello,<br />welcome!
          </h1>
          <p className={styles.subtitle}>
            Manage your inventory efficiently with our comprehensive ERP system. Track products, sales, and generate insightful reports.
          </p>
        </div>
      </div>

      {/* Right Panel - Login Form */}
      <div className={styles.rightPanel}>
        <div className={styles.loginBox}>
          <form onSubmit={handleLogin}>
            {error && <div className={styles.error}>{error}</div>}
            
            <div className={styles.formGroup}>
              <label className={styles.label}>Email address</label>
              <input
                type="email"
                className={styles.input}
                placeholder="name@gmail.com"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
              />
            </div>

            <div className={styles.formGroup}>
              <label className={styles.label}>Password</label>
              <input
                type="password"
                className={styles.input}
                placeholder="••••••••••••"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required
              />
            </div>

            <div className={styles.rememberRow}>
              <label className={styles.checkbox}>
                <input
                  type="checkbox"
                  checked={rememberMe}
                  onChange={(e) => setRememberMe(e.target.checked)}
                />
                <span>Remember me</span>
              </label>
              <a href="#" className={styles.forgotLink}>
                Forgot password?
              </a>
            </div>

            <div className={styles.buttonGroup}>
              <button 
                type="submit" 
                className={`${styles.button} ${styles.loginButton}`}
                disabled={loading}
              >
                {loading ? 'Logging in...' : 'Login'}
              </button>
              <button
                type="button"
                className={`${styles.button} ${styles.signupButton}`}
                onClick={handleSignUp}
              >
                Sign up
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  )
}
