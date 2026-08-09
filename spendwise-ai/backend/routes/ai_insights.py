from flask import Blueprint, jsonify
from datetime import date

from models import Expense
from utils.auth_helper import token_required
from utils.predictor import build_insights

ai_bp = Blueprint("ai_insights", __name__)


@ai_bp.route("", methods=["GET"])
@token_required
def get_insights(current_user):
    expenses = Expense.query.filter_by(user_id=current_user.id).all()
    insights = build_insights(expenses, date.today())
    return jsonify(insights)
