from flask import Blueprint, request, jsonify
from datetime import datetime, date, timedelta

from models import db, Expense
from utils.auth_helper import token_required

expenses_bp = Blueprint("expenses", __name__)

VALID_CATEGORIES = {"Food", "Travel", "Snacks", "Other"}
VALID_SLOTS = {"Morning", "Evening", "Night"}


def auto_time_slot(hour: int) -> str:
    if 5 <= hour < 12:
        return "Morning"
    elif 12 <= hour < 18:
        return "Evening"
    else:
        return "Night"


@expenses_bp.route("", methods=["POST"])
@token_required
def add_expense(current_user):
    data = request.get_json() or {}
    item_name = data.get("item_name")
    amount = data.get("amount")
    category = data.get("category", "Other")
    time_slot = data.get("time_slot")
    expense_date_str = data.get("expense_date")

    if not item_name or amount is None:
        return jsonify({"error": "item_name and amount are required"}), 400

    if category not in VALID_CATEGORIES:
        category = "Other"

    now = datetime.now()
    if not time_slot or time_slot not in VALID_SLOTS:
        time_slot = auto_time_slot(now.hour)

    if expense_date_str:
        expense_date = datetime.strptime(expense_date_str, "%Y-%m-%d").date()
    else:
        expense_date = now.date()

    expense = Expense(
        user_id=current_user.id,
        item_name=item_name,
        amount=float(amount),
        category=category,
        time_slot=time_slot,
        expense_date=expense_date,
    )
    db.session.add(expense)
    db.session.commit()

    return jsonify(expense.to_dict()), 201


@expenses_bp.route("", methods=["GET"])
@token_required
def list_expenses(current_user):
    expenses = (
        Expense.query.filter_by(user_id=current_user.id)
        .order_by(Expense.expense_date.desc(), Expense.created_at.desc())
        .all()
    )
    return jsonify([e.to_dict() for e in expenses])


@expenses_bp.route("/<int:expense_id>", methods=["DELETE"])
@token_required
def delete_expense(current_user, expense_id):
    expense = Expense.query.filter_by(id=expense_id, user_id=current_user.id).first()
    if not expense:
        return jsonify({"error": "Expense not found"}), 404
    db.session.delete(expense)
    db.session.commit()
    return jsonify({"message": "Deleted"}), 200


@expenses_bp.route("/today", methods=["GET"])
@token_required
def today_expenses(current_user):
    today = date.today()
    expenses = Expense.query.filter_by(user_id=current_user.id, expense_date=today).all()

    breakdown = {"Morning": 0, "Evening": 0, "Night": 0}
    for e in expenses:
        breakdown[e.time_slot] += e.amount

    total = sum(breakdown.values())
    return jsonify({
        "date": today.isoformat(),
        "breakdown": breakdown,
        "total": round(total, 2),
        "items": [e.to_dict() for e in expenses],
    })


@expenses_bp.route("/week", methods=["GET"])
@token_required
def week_expenses(current_user):
    today = date.today()
    week_start = today - timedelta(days=today.weekday())
    expenses = Expense.query.filter(
        Expense.user_id == current_user.id, Expense.expense_date >= week_start
    ).all()

    daily_totals = {}
    for i in range(7):
        d = week_start + timedelta(days=i)
        daily_totals[d.isoformat()] = 0

    for e in expenses:
        key = e.expense_date.isoformat()
        if key in daily_totals:
            daily_totals[key] += e.amount

    total = sum(e.amount for e in expenses)
    return jsonify({
        "week_start": week_start.isoformat(),
        "daily_totals": daily_totals,
        "total": round(total, 2),
    })


@expenses_bp.route("/month", methods=["GET"])
@token_required
def month_expenses(current_user):
    today = date.today()
    month_start = today.replace(day=1)
    expenses = Expense.query.filter(
        Expense.user_id == current_user.id, Expense.expense_date >= month_start
    ).all()

    category_totals = {}
    for e in expenses:
        category_totals[e.category] = category_totals.get(e.category, 0) + e.amount

    total = sum(e.amount for e in expenses)
    days_elapsed = max(today.day, 1)
    avg_per_day = round(total / days_elapsed, 2) if total else 0

    return jsonify({
        "month_start": month_start.isoformat(),
        "month_name": today.strftime("%B %Y"),
        "category_totals": category_totals,
        "total": round(total, 2),
        "average_per_day": avg_per_day,
    })
