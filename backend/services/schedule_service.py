import json
import os

DATA_FILE = "data/materials.json"


def generate_schedule(days=7):

    if not os.path.exists(DATA_FILE):
        return []

    with open(DATA_FILE, "r", encoding="utf-8") as file:
        materials = json.load(file)

    if len(materials) == 0:
        return []

    latest = materials[-1]

    content = latest.get("content", "")

    paragraphs = [
        p.strip()
        for p in content.split("\n")
        if p.strip()
    ]

    if len(paragraphs) == 0:
        paragraphs = [content]

    total_topics = len(paragraphs)

    topics_per_day = max(1, total_topics // days)

    schedule = []

    index = 0

    for day in range(days):

        start = index
        end = min(index + topics_per_day, total_topics)

        todays_topics = paragraphs[start:end]

        if not todays_topics:
            break

        schedule.append({
            "day": day + 1,
            "topics": todays_topics
        })

        index = end

    if index < total_topics:

        schedule[-1]["topics"].extend(
            paragraphs[index:]
        )

    latest["study_schedule"] = schedule

    with open(DATA_FILE, "w", encoding="utf-8") as file:
        json.dump(materials, file, indent=4)

    return schedule