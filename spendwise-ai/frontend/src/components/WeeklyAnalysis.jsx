import { useEffect, useState } from 'react'
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, CartesianGrid } from 'recharts'
import { getWeek } from '../api/api.js'

export default function WeeklyAnalysis() {
  const [week, setWeek] = useState(null)
  const [error, setError] = useState('')

  useEffect(() => {
    getWeek()
      .then((res) => setWeek(res.data))
      .catch((err) => {
        console.error('Weekly load failed:', err)
        setError(err.request ? "Can't reach the backend server (is 'python app.py' running?)" : 'Failed to load weekly data.')
      })
  }, [])

  if (error) return <div className="card error-card"><h3>Couldn't load weekly analysis</h3><p>{error}</p></div>
  if (!week) return <div className="loading">Loading weekly analysis...</div>

  const chartData = Object.entries(week.daily_totals).map(([d, amt]) => ({
    day: d.slice(5), // MM-DD
    amount: amt,
  }))

  return (
    <div className="card">
      <h2>Weekly Analysis</h2>
      <p className="big-number">Total this week: ₹{week.total}</p>
      <div style={{ width: '100%', height: 320 }}>
        <ResponsiveContainer>
          <BarChart data={chartData}>
            <CartesianGrid strokeDasharray="3 3" stroke="var(--border)" />
            <XAxis dataKey="day" stroke="var(--text-muted)" />
            <YAxis stroke="var(--text-muted)" />
            <Tooltip />
            <Bar dataKey="amount" fill="var(--accent)" radius={[6, 6, 0, 0]} />
          </BarChart>
        </ResponsiveContainer>
      </div>
    </div>
  )
}
