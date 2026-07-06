from flask import Blueprint, jsonify

from services.schedule_service import generate_schedule

schedule_bp = Blueprint("schedule", __name__)


@schedule_bp.route("/generate-schedule", methods=["POST"])
def get_schedule():

    schedule = generate_schedule()

    return jsonify({
        "status": "success",
        "study_schedule": schedule
    })