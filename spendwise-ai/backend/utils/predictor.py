"""
Simple, explainable statistics-based prediction engine.
No black-box ML -- every number here can be explained in one sentence,
which makes it easy to defend in a viva / project review.
"""
from datetime import date
from collections import defaultdict


def build_insights(expenses, today: date):
    """
    expenses: list of Expense objects for the current user (any date range,
              but this function focuses on the current month + current week)
    today: the current date (server-side, never trust client date)
    """
    if not expenses:
        return {
            "weekly_total": 0,
            "estimated_monthly": 0,
            "category_breakdown": {},
            "top_category": None,
            "trend": "no_data",
            "messages": ["Start logging expenses to see AI insights here."],
        }

    # --- filter to current week (Mon-Sun) and current month ---
    week_start = today - __import__("datetime").timedelta(days=today.weekday())
    month_start = today.replace(day=1)

    week_expenses = [e for e in expenses if e.expense_date >= week_start]
    month_expenses = [e for e in expenses if e.expense_date >= month_start]

    week_total = sum(e.amount for e in week_expenses)
    month_total = sum(e.amount for e in month_expenses)

    days_elapsed_in_week = max((today - week_start).days + 1, 1)
    days_elapsed_in_month = max(today.day, 1)

    # 1. Weekly -> Monthly projection
    daily_avg_week = week_total / days_elapsed_in_week
    estimated_monthly = round(daily_avg_week * 30, 2)

    # 2. Category share (based on month so far)
    category_totals = defaultdict(float)
    for e in month_expenses:
        category_totals[e.category] += e.amount

    category_breakdown = {}
    top_category = None
    top_pct = 0
    if month_total > 0:
        for cat, amt in category_totals.items():
            pct = round((amt / month_total) * 100, 1)
            category_breakdown[cat] = pct
            if pct > top_pct:
                top_pct = pct
                top_category = cat

    # 3. Trend: compare this week's daily avg vs previous week's daily avg
    prev_week_start = week_start - __import__("datetime").timedelta(days=7)
    prev_week_end = week_start - __import__("datetime").timedelta(days=1)
    prev_week_expenses = [e for e in expenses if prev_week_start <= e.expense_date <= prev_week_end]
    prev_week_total = sum(e.amount for e in prev_week_expenses)
    prev_daily_avg = prev_week_total / 7 if prev_week_expenses else 0

    trend = "stable"
    if prev_daily_avg > 0:
        change_pct = ((daily_avg_week - prev_daily_avg) / prev_daily_avg) * 100
        if change_pct > 10:
            trend = "increasing"
        elif change_pct < -10:
            trend = "decreasing"

    # 4. Saving suggestion if any category > 25% of spend
    messages = []
    messages.append(
        f"You spent Rs.{week_total:.0f} this week. At this rate, your estimated "
        f"monthly total is around Rs.{estimated_monthly:.0f}."
    )

    if top_category and top_pct > 25:
        potential_save = round(category_totals[top_category] * 0.5, 0)
        messages.append(
            f"{top_category} makes up {top_pct}% of your spending this month. "
            f"Cutting it by half could save you about Rs.{potential_save:.0f}/month."
        )

    if trend == "increasing":
        messages.append("Your spending is trending upward compared to last week. Consider reviewing recent purchases.")
    elif trend == "decreasing":
        messages.append("Nice -- your spending is trending down compared to last week.")

    return {
        "weekly_total": round(week_total, 2),
        "monthly_total_so_far": round(month_total, 2),
        "estimated_monthly": estimated_monthly,
        "category_breakdown": category_breakdown,
        "top_category": top_category,
        "trend": trend,
        "messages": messages,
    }
