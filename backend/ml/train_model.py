import pandas as pd
import numpy as np
import pickle
from sklearn.model_selection import train_test_split
from xgboost import XGBRegressor

print("Generating synthetic data...")
np.random.seed(42)
n_samples = 10000

data = {
    'waterLogging': np.random.uniform(0, 1, n_samples),
    'traffic': np.random.uniform(0, 1, n_samples),
    'crowd': np.random.uniform(0, 1, n_samples),
    'historicalClaims': np.random.randint(0, 15, n_samples),
}
df = pd.DataFrame(data)

df['risk_score'] = (
    df['waterLogging'] * 40 +
    df['traffic'] * 25 +
    df['crowd'] * 20 +
    df['historicalClaims'] * 3 +
    np.random.normal(0, 3, n_samples)
)
df['risk_score'] = df['risk_score'].clip(0, 100)

print("Splitting data...")
X = df[['waterLogging', 'traffic', 'crowd', 'historicalClaims']]
y = df['risk_score']
X_train, X_test, y_train, y_test = train_test_split(X, y, test_size=0.2)

print("Training XGBoost model...")
model = XGBRegressor(n_estimators=100, max_depth=5, learning_rate=0.1)
model.fit(X_train, y_train)

print(f"Train R²: {model.score(X_train, y_train):.3f}")
print(f"Test R²: {model.score(X_test, y_test):.3f}")

print("Saving model...")
with open('backend/ml/risk_model.pkl', 'wb') as f:
    pickle.dump(model, f)
print("Model saved to backend/ml/risk_model.pkl")
