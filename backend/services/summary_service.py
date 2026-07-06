import json

from services.groq_service import generate_completion

DATA_FILE = "data/materials.json"


def generate_summary(material_id):

    with open(DATA_FILE, "r", encoding="utf-8") as file:
        materials = json.load(file)

    for material in materials:

        if material["material_id"] == material_id:

            prompt = f"""
You are an expert study assistant.

Generate a concise, well-structured markdown summary of the following study material.

Study Material:

{material['content'][:12000]}
"""

            summary = generate_completion(prompt)

            material["summary"] = summary

            with open(DATA_FILE, "w", encoding="utf-8") as file:
                json.dump(
                    materials,
                    file,
                    indent=4
                )

            return summary

    return None