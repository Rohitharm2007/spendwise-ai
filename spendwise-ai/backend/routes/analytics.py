from flask import Blueprint, jsonify
from datetime import date, timedelta

from models import Expense
from utils.auth_helper import token_required

analytics_bp = Blueprint("analytics", __name__)


@analytics_bp.route("/summary", methods=["GET"])
@token_required
def summary(current_user):
    today = date.today()
    month_start = today.replace(day=1)

    expenses = Expense.query.filter(
        Expense.user_id == current_user.id, Expense.expense_date >= month_start
    ).all()

    if not expenses:
        return jsonify({
            "average_per_day": 0,
            "most_expensive_day": None,
            "most_expensive_day_amount": 0,
            "total_this_month": 0,
        })

    day_totals = {}
    for e in expenses:
        key = e.expense_date.isoformat()
        day_totals[key] = day_totals.get(key, 0) + e.amount

    most_expensive_day = max(day_totals, key=day_totals.get)
    total = sum(e.amount for e in expenses)
    days_elapsed = max(today.day, 1)

    return jsonify({
        "average_per_day": round(total / days_elapsed, 2),
        "most_expensive_day": most_expensive_day,
        "most_expensive_day_amount": round(day_totals[most_expensive_day], 2),
        "total_this_month": round(total, 2),
    })
