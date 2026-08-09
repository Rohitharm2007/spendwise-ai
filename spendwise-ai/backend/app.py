from flask import Flask, jsonify
from flask_cors import CORS
import os

from models import db
from routes.auth import auth_bp
from routes.expenses import expenses_bp
from routes.analytics import analytics_bp
from routes.ai_insights import ai_bp
from routes.budget import budget_bp

BASE_DIR = os.path.abspath(os.path.dirname(__file__))


def create_app():
    app = Flask(__name__)
    CORS(app)  # allow the React dev server to call this API

    database_url = os.environ.get("DATABASE_URL")
    if database_url:
        # Render/Heroku-style Postgres URLs sometimes start with "postgres://",
        # but SQLAlchemy needs "postgresql://"
        if database_url.startswith("postgres://"):
            database_url = database_url.replace("postgres://", "postgresql://", 1)
        app.config["SQLALCHEMY_DATABASE_URI"] = database_url
    else:
        # Local development fallback -- fine on your laptop, but NOT persistent
        # if used on a free hosting platform with an ephemeral filesystem.
        app.config["SQLALCHEMY_DATABASE_URI"] = f"sqlite:///{os.path.join(BASE_DIR, 'database.db')}"

    app.config["SQLALCHEMY_TRACK_MODIFICATIONS"] = False

    db.init_app(app)

    app.register_blueprint(auth_bp, url_prefix="/api/auth")
    app.register_blueprint(expenses_bp, url_prefix="/api/expenses")
    app.register_blueprint(analytics_bp, url_prefix="/api/analytics")
    app.register_blueprint(ai_bp, url_prefix="/api/ai/insights")
    app.register_blueprint(budget_bp, url_prefix="/api/budget")

    @app.route("/api/health", methods=["GET"])
    def health():
        return jsonify({"status": "ok", "app": "SpendWise AI"})

    with app.app_context():
        db.create_all()

    return app


if __name__ == "__main__":
    app = create_app()
    port = int(os.environ.get("PORT", 5000))
    app.run(debug=False, host="0.0.0.0", port=port)
