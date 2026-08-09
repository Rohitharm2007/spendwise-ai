import { useEffect, useState } from 'react'
import { getAIInsights } from '../api/api.js'

export default function AIInsights() {
  const [insights, setInsights] = useState(null)
  const [error, setError] = useState('')

  useEffect(() => {
    getAIInsights()
      .then((res) => setInsights(res.data))
      .catch((err) => {
        console.error('AI insights load failed:', err)
        setError(err.request ? "Can't reach the backend server (is 'python app.py' running?)" : 'Failed to load AI insights.')
      })
  }, [])

  if (error) return <div className="card error-card"><h3>Couldn't load AI insights</h3><p>{error}</p></div>
  if (!insights) return <div className="loading">Generating AI insights...</div>

  return (
    <div className="card ai-insights">
      <h2>🤖 AI Insights</h2>

      <div className="stat-row">
        <div className="stat-box">
          <span>This week</span>
          <strong>₹{insights.weekly_total}</strong>
        </div>
        <div className="stat-box">
          <span>Estimated monthly</span>
          <strong>₹{insights.estimated_monthly}</strong>
        </div>
        <div className="stat-box">
          <span>Trend</span>
          <strong className={`trend-${insights.trend}`}>{insights.trend}</strong>
        </div>
      </div>

      <div className="insight-messages">
        {insights.messages.map((m, i) => (
          <div className="insight-bubble" key={i}>{m}</div>
        ))}
      </div>

      {insights.category_breakdown && Object.keys(insights.category_breakdown).length > 0 && (
        <div className="category-bars">
          <h4>Category Share (this month)</h4>
          {Object.entries(insights.category_breakdown).map(([cat, pct]) => (
            <div className="category-bar-row" key={cat}>
              <span>{cat}</span>
              <div className="bar-track">
                <div className="bar-fill" style={{ width: `${pct}%` }} />
              </div>
              <span>{pct}%</span>
            </div>
          ))}
        </div>
      )}
    </div>
  )
}
