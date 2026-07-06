import json

from services.groq_service import generate_completion

DATA_FILE = "data/materials.json"


def generate_flashcards(material_id):

    with open(DATA_FILE, "r", encoding="utf-8") as file:
        materials = json.load(file)

    for material in materials:

        if material["material_id"] == material_id:

            prompt = f"""
You are an expert study assistant.

Generate 10 flashcards from the study material.

Return ONLY markdown in this format:

Q: Question 1
A: Answer 1

Q: Question 2
A: Answer 2

Study Material:

{material['content'][:12000]}
"""

            flashcards = generate_completion(prompt)

            material["flashcards"] = flashcards

            with open(DATA_FILE, "w", encoding="utf-8") as file:
                json.dump(
                    materials,
                    file,
                    indent=4
                )

            return flashcards

    return None