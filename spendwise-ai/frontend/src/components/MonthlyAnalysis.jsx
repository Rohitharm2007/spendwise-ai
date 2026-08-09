import { useEffect, useState } from 'react'
import { PieChart, Pie, Cell, Tooltip, ResponsiveContainer, Legend } from 'recharts'
import { getMonth, getSummary } from '../api/api.js'

const COLORS = ['#f59e0b', '#fb923c', '#6366f1', '#94a3b8']

export default function MonthlyAnalysis() {
  const [month, setMonth] = useState(null)
  const [summary, setSummary] = useState(null)
  const [error, setError] = useState('')

  useEffect(() => {
    Promise.all([getMonth(), getSummary()])
      .then(([m, s]) => {
        setMonth(m.data)
        setSummary(s.data)
      })
      .catch((err) => {
        console.error('Monthly load failed:', err)
        setError(err.request ? "Can't reach the backend server (is 'python app.py' running?)" : 'Failed to load monthly data.')
      })
  }, [])

  if (error) return <div className="card error-card"><h3>Couldn't load monthly analysis</h3><p>{error}</p></div>
  if (!month || !summary) return <div className="loading">Loading monthly analysis...</div>

  const pieData = Object.entries(month.category_totals).map(([cat, amt]) => ({
    name: cat, value: amt,
  }))

  return (
    <div className="card">
      <h2>Monthly Analysis</h2>
      <p className="month-label">{month.month_name}</p>
      <div className="stat-row">
        <div className="stat-box">
          <span>Total spent in {month.month_name}</span>
          <strong>₹{month.total}</strong>
        </div>
        <div className="stat-box">
          <span>Average / day</span>
          <strong>₹{month.average_per_day}</strong>
        </div>
        <div className="stat-box">
          <span>Most expensive day</span>
          <strong>{summary.most_expensive_day ?? '—'}</strong>
        </div>
      </div>

      {pieData.length > 0 && (
        <div style={{ width: '100%', height: 320 }}>
          <ResponsiveContainer>
            <PieChart>
              <Pie data={pieData} dataKey="value" nameKey="name" outerRadius={110} label>
                {pieData.map((_, i) => <Cell key={i} fill={COLORS[i % COLORS.length]} />)}
              </Pie>
              <Tooltip />
              <Legend />
            </PieChart>
          </ResponsiveContainer>
        </div>
      )}
    </div>
  )
}
