from flask import Blueprint, request, jsonify
import json

progress_bp = Blueprint("progress", __name__)

DATA_FILE = "data/materials.json"


@progress_bp.route("/save-progress", methods=["POST"])
def save_progress():

    data = request.get_json()

    material_id = data.get("material_id")
    quiz_score = data.get("quiz_score")
    total_questions = data.get("total_questions")
    percentage = data.get("percentage")
    incorrect_questions = data.get("incorrect_questions", [])

    if not material_id:
        return jsonify({
            "status": "error",
            "message": "material_id is required"
        }), 400

    try:
        with open(DATA_FILE, "r", encoding="utf-8") as file:
            materials = json.load(file)

    except FileNotFoundError:
        return jsonify({
            "status": "error",
            "message": "materials.json not found"
        }), 404

    for material in materials:

        if material["material_id"] == material_id:

            material["progress"] = {
                "quiz_score": quiz_score,
                "total_questions": total_questions,
                "percentage": percentage,
                "incorrect_questions": incorrect_questions
            }

            with open(DATA_FILE, "w", encoding="utf-8") as file:
                json.dump(
                    materials,
                    file,
                    indent=4
                )

            return jsonify({
                "status": "success",
                "message": "Progress saved successfully"
            })

    return jsonify({
        "status": "error",
        "message": "Material not found"
    }), 404


@progress_bp.route("/get-progress", methods=["GET"])
def get_progress():

    try:
        with open(DATA_FILE, "r", encoding="utf-8") as file:
            materials = json.load(file)

    except FileNotFoundError:
        return jsonify({
            "status": "error"
        }), 404

    progress = []

    for material in materials:

        if "progress" in material:

            progress.append({
                "material_id": material["material_id"],
                "filename": material["filename"],
                "progress": material["progress"]
            })

    return jsonify({
        "status": "success",
        "progress": progress
    })