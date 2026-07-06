import json

from services.groq_service import generate_completion

DATA_FILE = "data/materials.json"


def generate_quiz(material_id):

    with open(DATA_FILE, "r", encoding="utf-8") as file:
        materials = json.load(file)

    for material in materials:

        if material["material_id"] == material_id:

            prompt = f"""
You are an expert study assistant.

Generate exactly 10 multiple-choice questions (MCQs) from the study material.

Return ONLY valid JSON in this format:

[
    {{
        "question": "Question here",
        "options": [
            "First option",
            "Second option",
            "Third option",
            "Fourth option"
        ],
        "answer": "Write the COMPLETE correct option text exactly as it appears in the options array."
    }}
]

IMPORTANT RULES:
1. Do NOT return "Option A", "Option B", "A", "B", "C", or "D".
2. The value of "answer" MUST exactly match one of the strings in the "options" array.
3. Return ONLY valid JSON.
4. Do not use markdown.
5. Do not add explanations.

Study Material:

{material['content'][:12000]}
"""

            quiz_text = generate_completion(prompt)

            try:
                quiz = json.loads(quiz_text)

            except json.JSONDecodeError:
                return None

            material["quiz"] = quiz

            with open(DATA_FILE, "w", encoding="utf-8") as file:
                json.dump(
                    materials,
                    file,
                    indent=4
                )

            return quiz

    return None