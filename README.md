# Skin Disease Prediction Web Application

A full-stack web application that uses deep learning to predict skin diseases from uploaded images. The application consists of a Node.js/Express backend, a TensorFlow model for inference, and a responsive HTML/CSS/JS frontend.

## Features

- 🖼️ Upload skin images in common formats (JPG, PNG, etc.)
- 🤖 AI-powered disease prediction using TensorFlow
- 📊 Real-time confidence scores and predictions
- 📋 Detailed breakdown of all class predictions
- ⚡ Fast inference using GPU acceleration (if available)
- 🎨 Responsive and user-friendly UI
- 🔒 Proper error handling and validation
- 🧹 Automatic cleanup of temporary files

## Supported Diseases

The model predicts 7 skin disease classes:

1. **AKIEC** - Actinic Keratosis
2. **BCC** - Basal Cell Carcinoma
3. **BKL** - Benign Keratosis
4. **DF** - Dermatofibroma
5. **MEL** - Melanoma
6. **NV** - Nevus (Mole)
7. **VASC** - Vascular Lesion

## Project Structure

```
project/
│
├── backend/
│   ├── server.js           # Express server
│   ├── infer.py            # Python inference script
│   ├── best_model.keras    # TensorFlow model (place here)
│   ├── uploads/            # Temporary image uploads
│   └── package.json        # Node dependencies
│
├── frontend/
│   ├── index.html          # HTML structure
│   ├── script.js           # JavaScript logic
│   ├── style.css           # Styling
│
└── README.md               # This file
```

## Prerequisites

### System Requirements

- **Node.js** (v14 or higher)
- **Python** (3.8 or higher)
- **best_model.keras** - TensorFlow model file

### Dependencies

**Backend:**
- Express.js - Web framework
- Multer - File upload middleware
- CORS - Cross-origin resource sharing

**Python:**
- TensorFlow - Deep learning framework
- Pillow - Image processing
- NumPy - Numerical computations

## Installation

### Step 1: Clone or Download the Project

```bash
cd project
```

### Step 2: Set Up the Backend

1. **Install Node dependencies:**

```bash
cd backend
npm install
```

2. **Place the model file:**

Copy your `best_model.keras` file to the `backend/` directory.

```
backend/
├── best_model.keras  <- Place model file here
├── server.js
├── infer.py
└── ...
```

3. **Install Python dependencies:**

Make sure you have the required Python packages:

```bash
pip install tensorflow pillow numpy
```

**Note:** For GPU acceleration, install TensorFlow with GPU support:

```bash
pip install tensorflow[and-cuda]
```

### Step 3: Set Up the Frontend

The frontend is a standalone HTML file. No installation needed, but you can optionally serve it with a simple HTTP server:

```bash
cd frontend
# Using Python
python -m http.server 8000

# Or using Node.js
npx http-server
```

Then open `http://localhost:8000` in your browser.

## Running the Application

### Step 1: Start the Backend Server

From the `backend/` directory:

```bash
node server.js
```

You should see:
```
Backend server running on http://localhost:5000
Make sure the model file (best_model.keras) is in the backend directory
```

### Step 2: Open the Frontend

Open `frontend/index.html` directly in your browser by:

**Option A:** Double-click the file
**Option B:** Open it with a local HTTP server (recommended)
**Option C:** Update the `BACKEND_URL` in `script.js` if your backend is on a different server

```javascript
const BACKEND_URL = 'http://localhost:5000'; // Modify as needed
```

### Step 3: Use the Application

1. Click the upload area or drag an image
2. Select a skin image (JPG, PNG, etc.)
3. Click "Analyze Image"
4. Wait for the prediction
5. View the results showing:
   - Predicted disease class
   - Confidence percentage
   - Detailed breakdown of all predictions

## API Endpoints

### Health Check
```http
GET /api/health
```

Response:
```json
{
  "status": "Server is running"
}
```

### Prediction
```http
POST /api/predict
Content-Type: multipart/form-data

Form Data:
- image: <image_file>
```

Response:
```json
{
  "class": "mel",
  "confidence": 0.8734,
  "all_predictions": {
    "akiec": 0.0002,
    "bcc": 0.0015,
    "bkl": 0.0031,
    "df": 0.0008,
    "mel": 0.8734,
    "nv": 0.1185,
    "vasc": 0.0025
  }
}
```

## Configuration

### Backend Port

To change the backend port, edit `server.js`:

```javascript
const PORT = 5000; // Change this
```

Then update `BACKEND_URL` in `frontend/script.js`:

```javascript
const BACKEND_URL = 'http://localhost:YOUR_PORT';
```

### Image Upload Limits

To change the maximum upload file size, edit `server.js`:

```javascript
limits: { fileSize: 10 * 1024 * 1024 } // 10MB - change to desired size
```

### Model Path

The Python script looks for `best_model.keras` in the same directory. To use a different path, edit `infer.py`:

```python
model_path = os.path.join(os.path.dirname(__file__), 'best_model.keras')
# Or use an absolute path:
# model_path = '/path/to/your/model/best_model.keras'
```

## Troubleshooting

### Backend Won't Start

**Error:** `Cannot find module 'express'`

**Solution:**
```bash
cd backend
npm install
```

### Python Script Not Found

**Error:** `spawn ENOENT` or `ModuleNotFoundError`

**Solution:**
- Verify Python is installed: `python --version`
- Check dependencies: `pip install tensorflow pillow numpy`
- Ensure `infer.py` is in the `backend/` directory

### Model File Not Found

**Error:** `Model file not found`

**Solution:**
- Ensure `best_model.keras` is in the `backend/` directory
- Check the file name exactly matches (case-sensitive on Linux/Mac)

### CORS Errors

**Error:** `Access to XMLHttpRequest blocked by CORS policy`

**Solution:**
- Make sure the backend is running
- Verify `BACKEND_URL` in `script.js` matches your backend address
- CORS is already enabled in `server.js`

### Connection Refused

**Error:** `Failed to make prediction. Make sure the backend is running`

**Solution:**
- Start the backend: `node server.js` from the `backend/` directory
- Check if port 5000 is in use: `netstat -an | grep 5000` (or on Windows: `netstat -an | findstr 5000`)
- Try a different port and update both `server.js` and `script.js`

### Image Preview Not Showing

**Error:** Image doesn't appear after selection

**Solution:**
- Ensure the image file is supported (JPG, PNG, etc.)
- Check browser console for errors (F12)
- Try a different image file

## Performance Optimization

### Enable GPU Acceleration

For faster predictions, install TensorFlow with GPU support:

```bash
# NVIDIA GPU (CUDA)
pip install tensorflow[and-cuda]

# Or manually install:
pip install tensorflow tensorflow-gpu
```

### Model Optimization

Consider quantizing your model for better performance:
- Post-training quantization (TF Lite format)
- Pruning to reduce model size
- Knowledge distillation for smaller models

## Security Considerations

1. **File Upload Validation:**
   - Only image files are accepted
   - File size is limited to 10MB
   - Files are temporarily stored and deleted after prediction

2. **Input Sanitization:**
   - File paths are validated
   - Image format is verified

3. **Error Handling:**
   - Detailed error messages are sanitized
   - No sensitive system information is exposed

## Deployment

### Deploying to Production

1. **Set environment variables:**

```bash
NODE_ENV=production
BACKEND_URL=https://yourdomain.com
```

2. **Use a process manager:**

```bash
npm install -g pm2
pm2 start server.js
pm2 save
```

3. **Use a reverse proxy (Nginx/Apache)**

4. **Enable HTTPS/SSL certificates**

5. **Set proper CORS origins:**

```javascript
app.use(cors({
  origin: 'https://yourdomain.com'
}));
```

## License

This project is provided as-is for educational and research purposes.

## Disclaimer

⚠️ **Important:** This application is for educational and research purposes only. It should NOT be used for clinical diagnosis or medical decision-making. Always consult with a qualified healthcare professional for proper diagnosis and treatment of skin conditions.

## Support

For issues or questions:
1. Check the Troubleshooting section above
2. Verify all dependencies are installed correctly
3. Check console logs for detailed error messages
4. Ensure the model file is in the correct location

---

**Last Updated:** April 2026
**Version:** 1.0.0
