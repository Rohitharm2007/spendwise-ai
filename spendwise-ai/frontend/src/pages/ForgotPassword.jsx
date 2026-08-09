import { useState } from 'react'
import { Link } from 'react-router-dom'
import { forgotPassword } from '../api/api.js'

export default function ForgotPassword() {
  const [email, setEmail] = useState('')
  const [submitted, setSubmitted] = useState(false)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')

  const handleSubmit = async (e) => {
    e.preventDefault()
    setError('')
    setLoading(true)
    try {
      await forgotPassword({ email })
      // Always show success, regardless of whether the email exists --
      // this matches the backend's behavior and avoids leaking which
      // emails are registered.
      setSubmitted(true)
    } catch (err) {
      setError(err.response?.data?.error || 'Something went wrong. Please try again.')
    } finally {
      setLoading(false)
    }
  }

  if (submitted) {
    return (
      <div className="auth-page">
        <div className="auth-card">
          <h1>💰 SpendWise AI</h1>
          <p className="subtitle">Check your email</p>
          <p style={{ textAlign: 'center', color: 'var(--text-muted)', fontSize: '0.9rem' }}>
            If an account exists for <strong>{email}</strong>, we've sent a link to reset your password.
            It's valid for 1 hour.
          </p>
          <p className="switch-auth">
            <Link to="/login">Back to login</Link>
          </p>
        </div>
      </div>
    )
  }

  return (
    <div className="auth-page">
      <form className="auth-card" onSubmit={handleSubmit}>
        <h1>💰 SpendWise AI</h1>
        <p className="subtitle">Reset your password</p>

        {error && <div className="error-banner">{error}</div>}

        <label>Email</label>
        <input type="email" value={email} onChange={(e) => setEmail(e.target.value)} required />

        <button type="submit" disabled={loading}>
          {loading ? 'Sending...' : 'Send reset link'}
        </button>

        <p className="switch-auth">
          <Link to="/login">Back to login</Link>
        </p>
      </form>
    </div>
  )
}
