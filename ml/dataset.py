"""
Dataset generation for ML risk prediction model
Generates realistic training data for Random Forest classifier
"""

import pandas as pd
import numpy as np
from datetime import datetime, timedelta

def generate_training_data(n_samples=2000):
    """
    Generate synthetic training dataset for risk prediction
    
    Features:
    - time_of_day: 0-23 (hour)
    - location_type: 0=crowded, 1=residential, 2=isolated, 3=unknown
    - movement_pattern: 0=stationary, 1=walking, 2=fast_movement, 3=irregular
    - incident_history: 0=none, 1=low, 2=medium, 3=high
    - is_alone: 0=no, 1=yes
    - has_emergency_contacts: 0=no, 1=yes
    
    Target:
    - risk_level: 0=LOW, 1=MEDIUM, 2=HIGH
    """
    
    np.random.seed(42)
    
    data = {
        'time_of_day': np.random.randint(0, 24, n_samples),
        'location_type': np.random.randint(0, 4, n_samples),
        'movement_pattern': np.random.randint(0, 4, n_samples),
        'incident_history': np.random.randint(0, 4, n_samples),
        'is_alone': np.random.randint(0, 2, n_samples),
        'has_emergency_contacts': np.random.randint(0, 2, n_samples),
    }
    
    # Create synthetic risk labels based on feature combinations
    # This mimics real-world risk patterns
    risk_levels = []
    
    for i in range(n_samples):
        time = data['time_of_day'][i]
        location = data['location_type'][i]
        movement = data['movement_pattern'][i]
        history = data['incident_history'][i]
        alone = data['is_alone'][i]
        contacts = data['has_emergency_contacts'][i]
        
        # Risk calculation logic (realistic weights)
        risk_score = 0
        
        # Night time is more risky (21-5)
        if time >= 21 or time < 5:
            risk_score += 25
        elif time >= 17 or time < 8:
            risk_score += 15
        
        # Location risk
        if location == 2:  # isolated
            risk_score += 30
        elif location == 3:  # unknown
            risk_score += 20
        elif location == 1:  # residential
            risk_score += 10
        
        # Movement pattern risk
        if movement == 3:  # irregular
            risk_score += 25
        elif movement == 2:  # fast_movement
            risk_score += 15
        
        # Incident history
        risk_score += history * 15
        
        # Being alone increases risk
        if alone == 1:
            risk_score += 15
        
        # Having emergency contacts reduces risk
        if contacts == 1:
            risk_score -= 10
        
        # Add some randomness for realistic variation
        risk_score += np.random.randint(-5, 6)
        risk_score = max(0, min(100, risk_score))  # Clamp 0-100
        
        # Convert to risk level
        if risk_score >= 66:
            risk_levels.append(2)  # HIGH
        elif risk_score >= 36:
            risk_levels.append(1)  # MEDIUM
        else:
            risk_levels.append(0)  # LOW
    
    data['risk_level'] = risk_levels
    
    df = pd.DataFrame(data)
    return df

def save_dataset(df, filepath='ml/training_data.csv'):
    """Save dataset to CSV"""
    df.to_csv(filepath, index=False)
    print(f"✅ Dataset saved: {filepath}")
    print(f"   Samples: {len(df)}")
    print(f"   Features: {len(df.columns) - 1}")
    print(f"\nRisk distribution:")
    print(df['risk_level'].value_counts().sort_index())
    return df

if __name__ == '__main__':
    print("🔄 Generating training dataset...")
    df = generate_training_data(n_samples=2000)
    save_dataset(df)
    print(f"\n📊 Sample data:\n{df.head(10)}")
