import { useState, useEffect } from 'react'
import { Routes, Route, Navigate, useNavigate, NavLink } from 'react-router-dom'

import Login from './pages/Login.jsx'
import Signup from './pages/Signup.jsx'
import ForgotPassword from './pages/ForgotPassword.jsx'
import ResetPassword from './pages/ResetPassword.jsx'
import Dashboard from './components/Dashboard.jsx'
import WeeklyAnalysis from './components/WeeklyAnalysis.jsx'
import MonthlyAnalysis from './components/MonthlyAnalysis.jsx'
import AIInsights from './components/AIInsights.jsx'
import BudgetTracker from './components/BudgetTracker.jsx'

function RequireAuth({ children }) {
  const token = localStorage.getItem('token')
  if (!token) return <Navigate to="/login" replace />
  return children
}

export default function App() {
  const [user, setUser] = useState(() => {
    const stored = localStorage.getItem('user')
    return stored ? JSON.parse(stored) : null
  })
  const navigate = useNavigate()

  const handleLogout = () => {
    localStorage.removeItem('token')
    localStorage.removeItem('user')
    setUser(null)
    navigate('/login')
  }

  const isAuthed = !!localStorage.getItem('token')

  return (
    <div className="app-shell">
      {isAuthed && (
        <nav className="navbar">
          <div className="brand">💰 SpendWise <span>AI</span></div>
          <div className="nav-links">
            <NavLink to="/" end>Dashboard</NavLink>
            <NavLink to="/weekly">Weekly</NavLink>
            <NavLink to="/monthly">Monthly</NavLink>
            <NavLink to="/insights">AI Insights</NavLink>
            <NavLink to="/budget">Budget</NavLink>
          </div>
          <button className="logout-btn" onClick={handleLogout}>Logout</button>
        </nav>
      )}

      <main className="main-content">
        <Routes>
          <Route path="/login" element={<Login setUser={setUser} />} />
          <Route path="/signup" element={<Signup setUser={setUser} />} />
          <Route path="/forgot-password" element={<ForgotPassword />} />
          <Route path="/reset-password" element={<ResetPassword />} />
          <Route path="/" element={<RequireAuth><Dashboard /></RequireAuth>} />
          <Route path="/weekly" element={<RequireAuth><WeeklyAnalysis /></RequireAuth>} />
          <Route path="/monthly" element={<RequireAuth><MonthlyAnalysis /></RequireAuth>} />
          <Route path="/insights" element={<RequireAuth><AIInsights /></RequireAuth>} />
          <Route path="/budget" element={<RequireAuth><BudgetTracker /></RequireAuth>} />
        </Routes>
      </main>
    </div>
  )
}
