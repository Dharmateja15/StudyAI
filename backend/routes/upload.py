from flask import Blueprint, request, jsonify

from services.upload_service import save_material

upload_bp = Blueprint("upload", __name__)


@upload_bp.route("/upload-material", methods=["POST"])
def upload_material():

    if "file" not in request.files:

        return jsonify({
            "status": "error",
            "message": "No file uploaded"
        }), 400

    uploaded_file = request.files["file"]

    material = save_material(uploaded_file)

    return jsonify({
        "status": "success",
        "material": material
    })