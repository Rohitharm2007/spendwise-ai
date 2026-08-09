import { useState } from 'react'
import { useNavigate, Link } from 'react-router-dom'
import { login } from '../api/api.js'

export default function Login({ setUser }) {
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState('')
  const navigate = useNavigate()

  const handleSubmit = async (e) => {
    e.preventDefault()
    setError('')
    try {
      const res = await login({ email, password })
      localStorage.setItem('token', res.data.token)
      localStorage.setItem('user', JSON.stringify(res.data.user))
      setUser(res.data.user)
      navigate('/')
    } catch (err) {
      setError(err.response?.data?.error || 'Login failed')
    }
  }

  return (
    <div className="auth-page">
      <form className="auth-card" onSubmit={handleSubmit}>
        <h1>💰 SpendWise AI</h1>
        <p className="subtitle">Log in to track your spending</p>

        {error && <div className="error-banner">{error}</div>}

        <label>Email</label>
        <input type="email" value={email} onChange={(e) => setEmail(e.target.value)} required />

        <label>Password</label>
        <input type="password" value={password} onChange={(e) => setPassword(e.target.value)} required />

        <p style={{ textAlign: 'right', margin: '0.3rem 0 0' }}>
          <Link to="/forgot-password" style={{ fontSize: '0.85rem', color: 'var(--text-muted)' }}>
            Forgot password?
          </Link>
        </p>

        <button type="submit">Login</button>

        <p className="switch-auth">
          No account? <Link to="/signup">Sign up</Link>
        </p>
      </form>
    </div>
  )
}
