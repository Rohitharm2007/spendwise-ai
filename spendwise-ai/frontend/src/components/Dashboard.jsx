import { useEffect, useState, useCallback } from 'react'
import { getToday, getWeek, getMonth } from '../api/api.js'
import AddExpense from './AddExpense.jsx'
import DailyView from './DailyView.jsx'

export default function Dashboard() {
  const [today, setToday] = useState(null)
  const [week, setWeek] = useState(null)
  const [month, setMonth] = useState(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  const refresh = useCallback(async () => {
    setLoading(true)
    setError('')
    try {
      const [t, w, m] = await Promise.all([getToday(), getWeek(), getMonth()])
      setToday(t.data)
      setWeek(w.data)
      setMonth(m.data)
    } catch (err) {
      console.error('Dashboard load failed:', err)
      if (err.response?.status === 401) {
        setError('Your session expired. Please log out and log in again.')
      } else if (err.request) {
        setError(
          "Can't reach the backend server. Make sure 'python app.py' is running on port 5000."
        )
      } else {
        setError('Something went wrong loading the dashboard. Check the browser console (F12) for details.')
      }
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => { refresh() }, [refresh])

  if (loading) return <div className="loading">Loading dashboard...</div>

  if (error) {
    return (
      <div className="card error-card">
        <h3>Couldn't load dashboard</h3>
        <p>{error}</p>
        <button onClick={refresh}>Retry</button>
      </div>
    )
  }

  return (
    <div className="dashboard-grid">
      <div className="dashboard-col">
        <AddExpense onAdded={refresh} />
        <DailyView data={today} />
      </div>
      <div className="dashboard-col">
        <div className="card summary-card">
          <h3>This Week</h3>
          <p className="big-number">₹{week?.total ?? 0}</p>
        </div>
        <div className="card summary-card month-total-card">
          <h3>{month?.month_name ?? 'This Month'}</h3>
          <p className="big-number">₹{month?.total ?? 0}</p>
          <p className="subtext">Avg ₹{month?.average_per_day ?? 0} / day so far</p>
        </div>
        <div className="card summary-card">
          <h3>Average / Day (this week)</h3>
          <p className="big-number">
            ₹{week ? (week.total / 7).toFixed(0) : 0}
          </p>
        </div>
      </div>
    </div>
  )
}
