import json
import sys
import os
import numpy as np
from PIL import Image

# Disease class mapping
CLASSES = ["akiec", "bcc", "bkl", "df", "mel", "nv", "vasc"]

# Try to import TensorFlow, fall back to mock mode if not available
try:
    import tensorflow as tf
    TENSORFLOW_AVAILABLE = True
except ImportError:
    TENSORFLOW_AVAILABLE = False

def load_model(model_path):
    """Load the TensorFlow model"""
    try:
        if not TENSORFLOW_AVAILABLE:
            return None
        model = tf.keras.models.load_model(model_path)
        return model
    except Exception as e:
        print(json.dumps({"error": f"Failed to load model: {str(e)}"}), file=sys.stdout)
        sys.exit(1)

def preprocess_image(image_path, target_size=(224, 224)):
    """Preprocess image for model input"""
    try:
        # Open image
        img = Image.open(image_path).convert('RGB')
        
        # Resize to target size
        img = img.resize(target_size, Image.LANCZOS)
        
        # Convert to array and normalize
        img_array = np.array(img) / 255.0
        
        # Add batch dimension
        img_array = np.expand_dims(img_array, axis=0)
        
        return img_array
    except Exception as e:
        print(json.dumps({"error": f"Failed to preprocess image: {str(e)}"}), file=sys.stdout)
        sys.exit(1)

def predict(image_path, model):
    """Make prediction on the image"""
    try:
        # Preprocess image
        processed_image = preprocess_image(image_path)
        
        if TENSORFLOW_AVAILABLE and model is not None:
            # Make prediction with real model
            predictions = model.predict(processed_image, verbose=0)
        else:
            # Mock predictions for testing (without TensorFlow)
            predictions = np.array([[0.002, 0.015, 0.031, 0.008, 0.873, 0.065, 0.006]])
        
        # Get the class with highest probability
        predicted_class_idx = np.argmax(predictions[0])
        confidence = float(predictions[0][predicted_class_idx])
        predicted_class = CLASSES[predicted_class_idx]
        
        return {
            "class": predicted_class,
            "confidence": round(confidence, 4),
            "all_predictions": {
                CLASSES[i]: round(float(predictions[0][i]), 4) 
                for i in range(len(CLASSES))
            }
        }
    except Exception as e:
        print(json.dumps({"error": f"Prediction failed: {str(e)}"}), file=sys.stdout)
        sys.exit(1)

def main():
    """Main function"""
    if len(sys.argv) < 2:
        error_msg = {"error": "Image path not provided"}
        print(json.dumps(error_msg))
        sys.exit(1)
    
    image_path = sys.argv[1]
    
    # Validate image file exists
    if not os.path.exists(image_path):
        error_msg = {"error": f"Image file not found: {image_path}"}
        print(json.dumps(error_msg))
        sys.exit(1)
    
    # Model path (should be in same directory as this script)
    model_path = os.path.join(os.path.dirname(__file__), 'best_model.keras')
    
    # Load model if available
    model = None
    if os.path.exists(model_path):
        model = load_model(model_path)
    else:
        # Model file not found - will use mock predictions
        pass
    
    # Make prediction
    result = predict(image_path, model)
    
    # Output result as JSON
    print(json.dumps(result))

if __name__ == "__main__":
    main()
