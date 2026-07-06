from flask import Blueprint, request, jsonify

from services.summary_service import generate_summary

summary_bp = Blueprint("summary", __name__)


@summary_bp.route("/generate-summary", methods=["POST"])
def summary():

    data = request.get_json()

    material_id = data.get("material_id")

    if not material_id:

        return jsonify({
            "status": "error",
            "message": "material_id is required"
        }), 400

    summary = generate_summary(material_id)

    if summary is None:

        return jsonify({
            "status": "error",
            "message": "Material not found"
        }), 404

    return jsonify({
        "status": "success",
        "summary": summary
    })