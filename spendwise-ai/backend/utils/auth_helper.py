from functools import wraps
from flask import request, jsonify
import jwt
import os

from models import User

SECRET_KEY = os.environ.get("JWT_SECRET", "spendwise-dev-secret-change-me")


def token_required(f):
    @wraps(f)
    def decorated(*args, **kwargs):
        auth_header = request.headers.get("Authorization", "")
        token = None
        if auth_header.startswith("Bearer "):
            token = auth_header.split(" ")[1]

        if not token:
            return jsonify({"error": "Missing auth token"}), 401

        try:
            payload = jwt.decode(token, SECRET_KEY, algorithms=["HS256"])
            current_user = User.query.get(payload["user_id"])
            if not current_user:
                raise ValueError("user not found")
        except Exception:
            return jsonify({"error": "Invalid or expired token"}), 401

        return f(current_user, *args, **kwargs)

    return decorated
