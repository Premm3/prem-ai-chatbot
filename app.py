
import os
import logging
from flask import Flask, render_template, request, jsonify
from dotenv import load_dotenv
from google import genai

# Load environment variables
load_dotenv()

app = Flask(__name__)
logging.basicConfig(level=logging.INFO)

# Gemini API connection
api_key = os.getenv("GEMINI_API_KEY")
client = genai.Client(api_key=api_key) if api_key else None


@app.route("/")
def home():
    return render_template("index.html")


@app.route("/chat", methods=["POST"])
def chat():
    if client is None:
        return jsonify({
            "reply": "Gemini API key missing. Please check your .env file."
        }), 500

    try:
        data = request.get_json(silent=True) or {}
        user_message = data.get("message", "")

        if not isinstance(user_message, str):
            return jsonify({"reply": "Invalid message."}), 400

        user_message = user_message.strip()

        if not user_message:
            return jsonify({"reply": "Please enter a message."}), 400

        response = client.models.generate_content(
            model="gemini-3.5-flash-lite",
            contents=user_message
        )

        reply = response.text or "Sorry, I could not generate a response."

        return jsonify({"reply": reply})

    except Exception:
        app.logger.exception("Gemini API Error")
        return jsonify({
            "reply": "AI service is temporarily unavailable. Please try again."
        }), 500


if __name__ == "__main__":
    app.run(
        host="0.0.0.0",
        port=5000,
        debug=False
    )
