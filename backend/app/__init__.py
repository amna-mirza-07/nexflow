from flask import Flask

from app.analytics import analytics_bp
from app.automation import automation_bp
from app.config import Config
from app.copilot import copilot_bp
from app.customers import customers_bp
from app.dashboard import dashboard_bp
from app.extensions import cors
from app.finance import finance_bp
from app.projects import projects_bp
from app.pulse import pulse_bp
from app.routes import health_bp
from app.sales import sales_bp
from app.tasks import tasks_bp
from app.team import team_bp


def create_app(config_object=Config) -> Flask:
    """Create and configure the NexFlow Flask application."""
    app = Flask(__name__)
    app.config.from_object(config_object)

    cors.init_app(
        app,
        resources={r"/api/*": {"origins": app.config["CORS_ORIGINS"]}},
    )

    app.register_blueprint(health_bp)
    app.register_blueprint(dashboard_bp)
    app.register_blueprint(customers_bp)
    app.register_blueprint(sales_bp)
    app.register_blueprint(projects_bp)
    app.register_blueprint(tasks_bp)
    app.register_blueprint(finance_bp)
    app.register_blueprint(analytics_bp)
    app.register_blueprint(copilot_bp)
    app.register_blueprint(pulse_bp)
    app.register_blueprint(automation_bp)
    app.register_blueprint(team_bp)

    return app
