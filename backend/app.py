from flask import Flask
from flask_cors import CORS

# Import Blueprints
from routes.health import health_bp
from routes.upload import upload_bp
from routes.summary import summary_bp
from routes.flashcards import flashcards_bp
from routes.quiz import quiz_bp
from routes.schedule import schedule_bp
from routes.progress import progress_bp
from routes.dashboard import dashboard_bp


def create_app():
    app = Flask(__name__)

    # Enable CORS
    CORS(app)

    # Register Blueprints
    app.register_blueprint(health_bp, url_prefix="/api")
    app.register_blueprint(upload_bp, url_prefix="/api")
    app.register_blueprint(summary_bp, url_prefix="/api")
    app.register_blueprint(flashcards_bp, url_prefix="/api")
    app.register_blueprint(quiz_bp, url_prefix="/api")
    app.register_blueprint(schedule_bp, url_prefix="/api")
    app.register_blueprint(progress_bp, url_prefix="/api")
    app.register_blueprint(dashboard_bp, url_prefix="/api")

    return app


app = create_app()

if __name__ == "__main__":
    app.run(debug=True)