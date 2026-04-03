"""
ML Model training script
Trains Random Forest classifier for risk prediction
"""

import pandas as pd
import numpy as np
from sklearn.ensemble import RandomForestClassifier
from sklearn.model_selection import train_test_split
from sklearn.metrics import classification_report, confusion_matrix, accuracy_score
from sklearn.preprocessing import LabelEncoder
import joblib
import os
from dataset import generate_training_data, save_dataset

# Feature mappings for encoding
FEATURE_MAPS = {
    'location_type': {'crowded': 0, 'residential': 1, 'isolated': 2, 'unknown': 3},
    'movement_pattern': {'stationary': 0, 'walking': 1, 'fast_movement': 2, 'irregular': 3},
    'incident_history': {'none': 0, 'low': 1, 'medium': 2, 'high': 3},
}

RISK_LEVELS = {0: 'LOW', 1: 'MEDIUM', 2: 'HIGH'}
RISK_SCORES = {0: 25, 1: 50, 2: 75}  # Representative scores for each level

def train_model(test_size=0.2, random_state=42):
    """
    Train Random Forest model for risk prediction
    
    Args:
        test_size: Proportion of data to use for testing
        random_state: Random seed for reproducibility
    
    Returns:
        model: Trained RandomForestClassifier
        X_test, y_test: Test data for evaluation
        feature_names: List of feature names
    """
    
    print("📊 Loading training data...")
    
    # Check if dataset exists, if not generate it
    if not os.path.exists('ml/training_data.csv'):
        print("🔄 Generating training dataset...")
        df = generate_training_data(n_samples=2000)
        save_dataset(df)
    else:
        df = pd.read_csv('ml/training_data.csv')
    
    # Prepare features and target
    X = df.drop('risk_level', axis=1)
    y = df['risk_level']
    
    feature_names = X.columns.tolist()
    
    print(f"\n📈 Training data shape: {X.shape}")
    print(f"   Features: {feature_names}")
    print(f"   Classes: {np.unique(y)}")
    
    # Split data
    X_train, X_test, y_train, y_test = train_test_split(
        X, y, test_size=test_size, random_state=random_state, stratify=y
    )
    
    print(f"\n✂️  Train set: {X_train.shape[0]} samples")
    print(f"   Test set: {X_test.shape[0]} samples")
    
    # Train Random Forest model
    print("\n🔄 Training Random Forest model...")
    model = RandomForestClassifier(
        n_estimators=100,          # Number of trees
        max_depth=15,              # Maximum depth to prevent overfitting
        min_samples_split=5,       # Minimum samples to split a node
        min_samples_leaf=2,        # Minimum samples at leaf node
        random_state=random_state,
        n_jobs=-1,                 # Use all CPU cores
        class_weight='balanced'    # Handle class imbalance
    )
    
    model.fit(X_train, y_train)
    
    # Evaluate model
    print("\n📊 Model Evaluation:")
    y_pred = model.predict(X_test)
    accuracy = accuracy_score(y_test, y_pred)
    
    print(f"\n✅ Accuracy: {accuracy:.4f} ({accuracy*100:.2f}%)")
    print(f"\nClassification Report:")
    print(classification_report(
        y_test, y_pred,
        target_names=['LOW', 'MEDIUM', 'HIGH']
    ))
    
    print(f"\nConfusion Matrix:")
    cm = confusion_matrix(y_test, y_pred)
    print(cm)
    
    # Feature importance
    print(f"\n🎯 Feature Importance:")
    for name, importance in zip(feature_names, model.feature_importances_):
        print(f"   {name}: {importance:.4f}")
    
    return model, X_test, y_test, feature_names


def save_model(model, filepath='ml/risk_model.joblib'):
    """Save trained model to disk"""
    os.makedirs(os.path.dirname(filepath), exist_ok=True)
    joblib.dump(model, filepath)
    print(f"\n💾 Model saved: {filepath}")
    
    # Also save feature maps for reference
    feature_config = {
        'feature_maps': FEATURE_MAPS,
        'risk_levels': RISK_LEVELS,
        'risk_scores': RISK_SCORES,
    }
    joblib.dump(feature_config, filepath.replace('.joblib', '_config.joblib'))
    print(f"💾 Config saved: {filepath.replace('.joblib', '_config.joblib')}")


def load_model(filepath='ml/risk_model.joblib'):
    """Load trained model from disk"""
    if not os.path.exists(filepath):
        raise FileNotFoundError(f"Model not found: {filepath}")
    return joblib.load(filepath)


if __name__ == '__main__':
    print("="*60)
    print("🤖 ML RISK PREDICTION MODEL - TRAINING PIPELINE")
    print("="*60)
    
    # Train model
    model, X_test, y_test, feature_names = train_model()
    
    # Save model
    save_model(model)
    
    print("\n" + "="*60)
    print("✅ TRAINING COMPLETE - MODEL READY FOR DEPLOYMENT")
    print("="*60)
