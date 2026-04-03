"""
FastAPI server for ML risk prediction
Serves the trained Random Forest model via REST API
"""

from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel
from typing import Optional
import numpy as np
import joblib
import os
import sys

# Add parent directory to path for imports
sys.path.insert(0, os.path.dirname(__file__))

from train_model import load_model, RISK_LEVELS, RISK_SCORES

# Initialize FastAPI app
app = FastAPI(
    title="ShiELD ML Risk Prediction API",
    description="Real-time ML-based risk prediction for women safety",
    version="1.0.0"
)

# Enable CORS for React Native/Expo apps
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Global model cache
_model = None

def get_model():
    """Load model on first use (lazy loading)"""
    global _model
    if _model is None:
        try:
            _model = load_model('ml/risk_model.joblib')
        except FileNotFoundError:
            raise RuntimeError(
                "Model not found. Please run: python ml/train_model.py"
            )
    return _model


# ============ Request/Response Models ============

class RiskPredictionRequest(BaseModel):
    """
    Risk prediction request schema
    
    Feature encoding:
    - time_of_day: 0-23 (hour)
    - location_type: 0=crowded, 1=residential, 2=isolated, 3=unknown
    - movement_pattern: 0=stationary, 1=walking, 2=fast_movement, 3=irregular
    - incident_history: 0=none, 1=low, 2=medium, 3=high
    - is_alone: 0=no, 1=yes
    - has_emergency_contacts: 0=no, 1=yes
    """
    time_of_day: int
    location_type: int
    movement_pattern: int
    incident_history: int
    is_alone: int = 0
    has_emergency_contacts: int = 1


class RiskPredictionResponse(BaseModel):
    """Risk prediction response schema"""
    risk_level: str  # LOW, MEDIUM, HIGH
    risk_score: int  # 0-100
    probability: dict  # Probabilities for each class
    confidence: float  # Confidence in prediction (0-1)
    message: str  # Human-readable recommendation


# ============ API Endpoints ============

@app.get("/")
async def root():
    """Root endpoint - API status"""
    return {
        "name": "ShiELD ML Risk Prediction API",
        "version": "1.0.0",
        "status": "active",
        "endpoints": [
            "/docs (Swagger UI)",
            "/health",
            "/predict (POST)"
        ]
    }


@app.get("/health")
async def health_check():
    """Health check endpoint"""
    try:
        model = get_model()
        return {
            "status": "healthy",
            "model_loaded": True,
            "features": 6
        }
    except Exception as e:
        return {
            "status": "unhealthy",
            "error": str(e)
        }, 500


@app.post("/predict", response_model=RiskPredictionResponse)
async def predict_risk(request: RiskPredictionRequest):
    """
    Predict risk level based on input features
    
    Args:
        request: Risk prediction request with encoded features
    
    Returns:
        RiskPredictionResponse: Risk level, score, and recommendation
    """
    try:
        # Validate input ranges
        if not (0 <= request.time_of_day <= 23):
            raise ValueError("time_of_day must be 0-23")
        if not (0 <= request.location_type <= 3):
            raise ValueError("location_type must be 0-3")
        if not (0 <= request.movement_pattern <= 3):
            raise ValueError("movement_pattern must be 0-3")
        if not (0 <= request.incident_history <= 3):
            raise ValueError("incident_history must be 0-3")
        
        # Prepare input features
        features = np.array([
            request.time_of_day,
            request.location_type,
            request.movement_pattern,
            request.incident_history,
            request.is_alone,
            request.has_emergency_contacts,
        ]).reshape(1, -1)
        
        # Load model
        model = get_model()
        
        # Make prediction
        prediction = model.predict(features)[0]
        probabilities = model.predict_proba(features)[0]
        
        # Get risk level
        risk_level = RISK_LEVELS[prediction]
        risk_score = RISK_SCORES[prediction]
        
        # Get probability for all classes
        prob_dict = {
            'LOW': float(probabilities[0]),
            'MEDIUM': float(probabilities[1]),
            'HIGH': float(probabilities[2]),
        }
        
        # Calculate confidence (max probability)
        confidence = float(np.max(probabilities))
        
        # Generate recommendation
        recommendations = {
            'LOW': "Stay aware of your surroundings. Continue normal precautions.",
            'MEDIUM': "Exercise caution. Stay connected with trusted contacts.",
            'HIGH': "High risk detected. Consider moving to a safer location or alerting contacts.",
        }
        
        message = recommendations[risk_level]
        
        return RiskPredictionResponse(
            risk_level=risk_level,
            risk_score=risk_score,
            probability=prob_dict,
            confidence=confidence,
            message=message
        )
    
    except ValueError as ve:
        raise HTTPException(status_code=400, detail=str(ve))
    except Exception as e:
        raise HTTPException(
            status_code=500,
            detail=f"Prediction failed: {str(e)}"
        )


@app.post("/predict-batch")
async def predict_batch(requests: list[RiskPredictionRequest]):
    """
    Batch prediction endpoint for multiple requests
    
    Args:
        requests: List of risk prediction requests
    
    Returns:
        List of RiskPredictionResponse
    """
    results = []
    for request in requests:
        result = await predict_risk(request)
        results.append(result)
    return results


@app.get("/model-info")
async def model_info():
    """Get model information and feature descriptions"""
    return {
        "model_type": "Random Forest Classifier",
        "n_estimators": 100,
        "max_depth": 15,
        "features": [
            {"name": "time_of_day", "type": "int", "range": "0-23", "description": "Hour of day"},
            {"name": "location_type", "type": "int", "range": "0-3", "description": "0=crowded, 1=residential, 2=isolated, 3=unknown"},
            {"name": "movement_pattern", "type": "int", "range": "0-3", "description": "0=stationary, 1=walking, 2=fast, 3=irregular"},
            {"name": "incident_history", "type": "int", "range": "0-3", "description": "0=none, 1=low, 2=medium, 3=high"},
            {"name": "is_alone", "type": "int", "range": "0-1", "description": "0=no, 1=yes"},
            {"name": "has_emergency_contacts", "type": "int", "range": "0-1", "description": "0=no, 1=yes"},
        ],
        "output_classes": ["LOW", "MEDIUM", "HIGH"]
    }


# ============ Startup/Shutdown ============

@app.on_event("startup")
async def startup_event():
    """Load model on startup"""
    try:
        print("🔄 Loading ML model...")
        model = get_model()
        print("✅ Model loaded successfully")
    except Exception as e:
        print(f"❌ Failed to load model: {e}")


if __name__ == '__main__':
    import uvicorn
    print("="*60)
    print("🚀 Starting ShiELD ML Risk Prediction API")
    print("="*60)
    print("📍 API will be available at: http://localhost:8000")
    print("📚 Docs at: http://localhost:8000/docs")
    print("="*60)
    
    uvicorn.run(
        app,
        host="0.0.0.0",
        port=8000,
        log_level="info"
    )
