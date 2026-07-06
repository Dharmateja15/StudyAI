import os
import json
import uuid

from utils.file_parser import extract_text

UPLOAD_FOLDER = "uploads"
DATA_FILE = "data/materials.json"


def save_material(uploaded_file):
    """
    Save uploaded file, extract text,
    generate material id,
    store in JSON.
    """

    os.makedirs(UPLOAD_FOLDER, exist_ok=True)

    filename = uploaded_file.filename

    filepath = os.path.join(
        UPLOAD_FOLDER,
        filename
    )

    uploaded_file.save(filepath)

    text = extract_text(filepath)

    material = {
        "material_id": str(uuid.uuid4()),
        "filename": filename,
        "content": text
    }

    if os.path.exists(DATA_FILE):

        with open(DATA_FILE, "r", encoding="utf-8") as file:
            materials = json.load(file)

    else:

        materials = []

    materials.append(material)

    with open(DATA_FILE, "w", encoding="utf-8") as file:
        json.dump(
            materials,
            file,
            indent=4
        )

    return material