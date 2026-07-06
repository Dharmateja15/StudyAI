from flask import Blueprint, request, jsonify

from services.flashcard_service import generate_flashcards

flashcards_bp = Blueprint("flashcards", __name__)


@flashcards_bp.route("/generate-flashcards", methods=["POST"])
def flashcards():

    data = request.get_json()

    material_id = data.get("material_id")

    if not material_id:

        return jsonify({
            "status": "error",
            "message": "material_id is required"
        }), 400

    flashcards = generate_flashcards(material_id)

    if flashcards is None:

        return jsonify({
            "status": "error",
            "message": "Material not found"
        }), 404

    return jsonify({
        "status": "success",
        "flashcards": flashcards
    })