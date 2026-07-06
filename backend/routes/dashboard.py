from flask import Blueprint, jsonify
import json
import os

dashboard_bp = Blueprint("dashboard", __name__)

DATA_FILE = "data/materials.json"


@dashboard_bp.route("/dashboard", methods=["GET"])
def get_dashboard():

    if not os.path.exists(DATA_FILE):
        return jsonify({
            "status": "success",
            "dashboard": {
                "materials_uploaded": 0,
                "quizzes_taken": 0,
                "average_score": 0,
                "average_percentage": 0,
                "recent_materials": []
            }
        })

    with open(DATA_FILE, "r", encoding="utf-8") as file:
        materials = json.load(file)

    materials_uploaded = len(materials)

    quizzes_taken = 0
    total_score = 0
    total_percentage = 0

    recent_materials = []

    for material in reversed(materials):

        recent_materials.append({
            "material_id": material["material_id"],
            "filename": material["filename"]
        })

        if "progress" in material:

            quizzes_taken += 1

            total_score += material["progress"]["quiz_score"]

            total_percentage += material["progress"]["percentage"]

    average_score = (
        round(total_score / quizzes_taken, 2)
        if quizzes_taken > 0 else 0
    )

    average_percentage = (
        round(total_percentage / quizzes_taken, 2)
        if quizzes_taken > 0 else 0
    )

    return jsonify({
        "status": "success",
        "dashboard": {
            "materials_uploaded": materials_uploaded,
            "quizzes_taken": quizzes_taken,
            "average_score": average_score,
            "average_percentage": average_percentage,
            "recent_materials": recent_materials[:5]
        }
    })