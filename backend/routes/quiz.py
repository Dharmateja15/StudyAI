from flask import Blueprint, request, jsonify

from services.quiz_service import generate_quiz

quiz_bp = Blueprint("quiz", __name__)


@quiz_bp.route("/generate-quiz", methods=["POST"])
def quiz():

    data = request.get_json()

    material_id = data.get("material_id")

    if not material_id:

        return jsonify({
            "status": "error",
            "message": "material_id is required"
        }), 400

    quiz = generate_quiz(material_id)

    if quiz is None:

        return jsonify({
            "status": "error",
            "message": "Material not found"
        }), 404

    return jsonify({
        "status": "success",
        "quiz": quiz
    })