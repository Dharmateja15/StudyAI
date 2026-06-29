from flask import Flask
from flask_cors import CORS
from dotenv import load_dotenv
import os
from groq import Groq

load_dotenv()

app = Flask(__name__)
CORS(app)

client = Groq(api_key=os.getenv("GROQ_API_KEY"))

@app.route("/")
def home():
    return {"message": "StudyAI Backend Running Successfully!"}

@app.route("/api/health")
def health():
    return {
        "status": "OK",
        "groq_configured": bool(os.getenv("GROQ_API_KEY"))
    }

if __name__ == "__main__":
    app.run(debug=True, port=5000)