import { useEffect, useState } from 'react'
import { setBudget, getBudgetStatus } from '../api/api.js'

export default function BudgetTracker() {
  const [status, setStatus] = useState(null)
  const [input, setInput] = useState('')
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState('')

  const refresh = async () => {
    try {
      const res = await getBudgetStatus()
      setStatus(res.data)
      setError('')
    } catch (err) {
      console.error('Budget load failed:', err)
      setError(err.request ? "Can't reach the backend server (is 'python app.py' running?)" : 'Failed to load budget data.')
    }
  }

  useEffect(() => { refresh() }, [])

  const handleSetBudget = async (e) => {
    e.preventDefault()
    if (!input) return
    setSaving(true)
    try {
      await setBudget({ monthly_budget: parseFloat(input) })
      setInput('')
      await refresh()
    } finally {
      setSaving(false)
    }
  }

  if (error) return <div className="card error-card"><h3>Couldn't load budget</h3><p>{error}</p></div>
  if (!status) return <div className="loading">Loading budget...</div>

  const pct = Math.min(status.percent_used, 100)

  return (
    <div className="card">
      <h2>Budget Tracker</h2>

      <form className="form-row" onSubmit={handleSetBudget}>
        <input
          type="number"
          placeholder="Set monthly budget ₹"
          value={input}
          onChange={(e) => setInput(e.target.value)}
        />
        <button type="submit" disabled={saving}>{saving ? 'Saving...' : 'Update Budget'}</button>
      </form>

      <div className="stat-row">
        <div className="stat-box">
          <span>Budget</span>
          <strong>₹{status.monthly_budget}</strong>
        </div>
        <div className="stat-box">
          <span>Spent</span>
          <strong>₹{status.spent_this_month}</strong>
        </div>
        <div className="stat-box">
          <span>Remaining</span>
          <strong className={status.remaining < 0 ? 'over-budget' : ''}>₹{status.remaining}</strong>
        </div>
      </div>

      <div className="progress-track">
        <div
          className={`progress-fill ${status.over_budget ? 'over' : ''}`}
          style={{ width: `${pct}%` }}
        />
      </div>
      <p className="progress-label">{status.percent_used}% of budget used</p>

      {status.over_budget && (
        <div className="warning-banner">⚠️ You have exceeded your monthly budget!</div>
      )}
    </div>
  )
}
