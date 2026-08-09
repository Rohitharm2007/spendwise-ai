from flask import Blueprint, request, jsonify
from datetime import date

from models import db, Expense
from utils.auth_helper import token_required

budget_bp = Blueprint("budget", __name__)


@budget_bp.route("", methods=["POST"])
@token_required
def set_budget(current_user):
    data = request.get_json() or {}
    amount = data.get("monthly_budget")
    if amount is None:
        return jsonify({"error": "monthly_budget is required"}), 400

    current_user.monthly_budget = float(amount)
    db.session.commit()
    return jsonify(current_user.to_dict())


@budget_bp.route("/status", methods=["GET"])
@token_required
def budget_status(current_user):
    today = date.today()
    month_start = today.replace(day=1)

    expenses = Expense.query.filter(
        Expense.user_id == current_user.id, Expense.expense_date >= month_start
    ).all()
    spent = sum(e.amount for e in expenses)
    budget = current_user.monthly_budget or 0

    remaining = round(budget - spent, 2)
    pct_used = round((spent / budget) * 100, 1) if budget > 0 else 0
    over_budget = spent > budget and budget > 0

    return jsonify({
        "monthly_budget": budget,
        "spent_this_month": round(spent, 2),
        "remaining": remaining,
        "percent_used": pct_used,
        "over_budget": over_budget,
    })
