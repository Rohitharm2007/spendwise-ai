const SLOT_ICONS = { Morning: '🌅', Evening: '☀️', Night: '🌙' }

export default function DailyView({ data }) {
  if (!data) return null
  const { date, breakdown, total, items } = data

  return (
    <div className="card daily-view">
      <h3>Today — {date}</h3>
      <div className="slot-grid">
        {Object.entries(breakdown).map(([slot, amt]) => (
          <div className="slot-card" key={slot}>
            <span className="slot-icon">{SLOT_ICONS[slot]}</span>
            <span className="slot-name">{slot}</span>
            <span className="slot-amount">₹{amt}</span>
          </div>
        ))}
      </div>
      <div className="daily-total">Total: ₹{total}</div>

      {items?.length > 0 && (
        <ul className="expense-list">
          {items.map((it) => (
            <li key={it.id}>
              <span>{SLOT_ICONS[it.time_slot]} {it.item_name}</span>
              <span>₹{it.amount} <em>({it.category})</em></span>
            </li>
          ))}
        </ul>
      )}
    </div>
  )
}
