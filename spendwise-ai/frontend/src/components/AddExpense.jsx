import { useState } from 'react'
import { addExpense } from '../api/api.js'

const CATEGORIES = ['Food', 'Travel', 'Snacks', 'Other']
const TIME_SLOTS = ['Morning', 'Evening', 'Night']

export default function AddExpense({ onAdded }) {
  const [itemName, setItemName] = useState('')
  const [amount, setAmount] = useState('')
  const [category, setCategory] = useState('Food')
  const [timeSlot, setTimeSlot] = useState('') // empty = auto-detect on backend
  const [saving, setSaving] = useState(false)

  const handleSubmit = async (e) => {
    e.preventDefault()
    if (!itemName || !amount) return
    setSaving(true)
    try {
      await addExpense({
        item_name: itemName,
        amount: parseFloat(amount),
        category,
        time_slot: timeSlot || undefined,
      })
      setItemName('')
      setAmount('')
      setTimeSlot('')
      onAdded?.()
    } finally {
      setSaving(false)
    }
  }

  return (
    <form className="card add-expense-form" onSubmit={handleSubmit}>
      <h3>Add Expense</h3>
      <div className="form-row">
        <input
          placeholder="Item (e.g. Breakfast)"
          value={itemName}
          onChange={(e) => setItemName(e.target.value)}
          required
        />
        <input
          type="number"
          step="0.01"
          min="0"
          placeholder="Amount ₹"
          value={amount}
          onChange={(e) => setAmount(e.target.value)}
          required
        />
      </div>
      <div className="form-row">
        <select value={category} onChange={(e) => setCategory(e.target.value)}>
          {CATEGORIES.map((c) => <option key={c} value={c}>{c}</option>)}
        </select>
        <select value={timeSlot} onChange={(e) => setTimeSlot(e.target.value)}>
          <option value="">Auto-detect time slot</option>
          {TIME_SLOTS.map((t) => <option key={t} value={t}>{t}</option>)}
        </select>
      </div>
      <button type="submit" disabled={saving}>{saving ? 'Saving...' : 'Add Expense'}</button>
    </form>
  )
}
