import pickle
import numpy as np
from flask import Flask, request, jsonify
from flask_cors import CORS

app = Flask(__name__)
CORS(app)

print("Loading model...")
with open('backend/ml/risk_model.pkl', 'rb') as f:
    model = pickle.load(f)
print("Model loaded.")

@app.route('/predict-risk', methods=['POST'])
def predict():
    data = request.get_json()
    features = np.array([[
        data['waterLogging'],
        data['traffic'],
        data['crowd'],
        data['historicalClaims']
    ]])
    risk = model.predict(features)[0]
    return jsonify({'risk': round(float(risk), 2)})

if __name__ == '__main__':
    app.run(port=5001, debug=True)
