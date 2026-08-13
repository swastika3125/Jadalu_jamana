from flask import Flask, jsonify

app = Flask(__name__)


@app.get("/")
def home():
    return jsonify({
        "app": "PulseRetail AI",
        "status": "running",
        "message": "Backend service is active."
    })


if __name__ == "__main__":
    app.run(host="0.0.0.0", port=5000, debug=True)
