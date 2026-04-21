const BACKEND_URL = 'http://localhost:5000';

// DOM Elements
const imageInput = document.getElementById('imageInput');
const fileLabel = document.querySelector('.file-label');
const fileName = document.getElementById('fileName');
const previewContainer = document.getElementById('previewContainer');
const imagePreview = document.getElementById('imagePreview');
const removeImageBtn = document.getElementById('removeImage');
const predictBtn = document.getElementById('predictBtn');
const resultContainer = document.getElementById('resultContainer');
const errorContainer = document.getElementById('errorContainer');
const loadingContainer = document.getElementById('loadingContainer');
const diseaseName = document.getElementById('diseaseName');
const confidenceBar = document.getElementById('confidenceBar');
const confidenceText = document.getElementById('confidenceText');
const allPredictionsContainer = document.getElementById('allPredictionsContainer');
const allPredictionsList = document.getElementById('allPredictionsList');
const resetBtn = document.getElementById('resetBtn');
const closeErrorBtn = document.getElementById('closeError');
const errorMessage = document.getElementById('errorMessage');
const btnText = document.getElementById('btnText');
const spinner = document.getElementById('spinner');

let selectedFile = null;

// Event Listeners
imageInput.addEventListener('change', handleImageSelect);
removeImageBtn.addEventListener('click', removeImage);
predictBtn.addEventListener('click', makePrediction);
resetBtn.addEventListener('click', reset);
closeErrorBtn.addEventListener('click', hideError);

// File selection handler
function handleImageSelect(e) {
    const file = e.target.files[0];
    if (file) {
        selectedFile = file;
        
        // Display file name
        fileName.textContent = `Selected: ${file.name}`;
        
        // Display preview
        const reader = new FileReader();
        reader.onload = (event) => {
            imagePreview.src = event.target.result;
            previewContainer.classList.remove('hidden');
        };
        reader.readAsDataURL(file);
        
        // Enable predict button
        predictBtn.disabled = false;
    }
}

// Remove selected image
function removeImage() {
    selectedFile = null;
    imageInput.value = '';
    fileName.textContent = '';
    previewContainer.classList.add('hidden');
    predictBtn.disabled = true;
}

// Make prediction
async function makePrediction() {
    if (!selectedFile) {
        showError('Please select an image first');
        return;
    }

    // Create form data
    const formData = new FormData();
    formData.append('image', selectedFile);

    try {
        // Show loading
        loadingContainer.classList.remove('hidden');
        resultContainer.classList.add('hidden');
        errorContainer.classList.add('hidden');
        predictBtn.disabled = true;
        spinner.classList.remove('hidden');
        btnText.textContent = 'Processing...';

        // Send request to backend
        const response = await fetch(`${BACKEND_URL}/api/predict`, {
            method: 'POST',
            body: formData
        });

        const data = await response.json();

        if (!response.ok) {
            throw new Error(data.error || 'Prediction failed');
        }

        if (data.error) {
            throw new Error(data.error);
        }

        // Display results
        displayResults(data);
        loadingContainer.classList.add('hidden');
        resultContainer.classList.remove('hidden');

    } catch (error) {
        console.error('Error:', error);
        showError(error.message || 'Failed to make prediction. Make sure the backend is running and the model is loaded.');
        loadingContainer.classList.add('hidden');
    } finally {
        predictBtn.disabled = false;
        spinner.classList.add('hidden');
        btnText.textContent = 'Analyze Image';
    }
}

// Display prediction results
function displayResults(data) {
    // Display predicted disease
    diseaseName.textContent = data.class.toUpperCase();

    // Display confidence
    const confidence = data.confidence * 100;
    confidenceBar.style.width = confidence + '%';
    confidenceText.textContent = confidence.toFixed(1) + '%';

    // Display all predictions if available
    if (data.all_predictions) {
        displayAllPredictions(data.all_predictions);
        allPredictionsContainer.classList.remove('hidden');
    } else {
        allPredictionsContainer.classList.add('hidden');
    }
}

// Display all predictions in a list
function displayAllPredictions(predictions) {
    allPredictionsList.innerHTML = '';
    
    // Sort by confidence descending
    const sorted = Object.entries(predictions)
        .sort((a, b) => b[1] - a[1]);
    
    sorted.forEach(([className, confidence]) => {
        const item = document.createElement('div');
        item.className = 'prediction-item';
        
        const classNameSpan = document.createElement('span');
        classNameSpan.className = 'class-name';
        classNameSpan.textContent = className.toUpperCase();
        
        const confidenceSpan = document.createElement('span');
        confidenceSpan.className = 'class-confidence';
        confidenceSpan.textContent = (confidence * 100).toFixed(2) + '%';
        
        item.appendChild(classNameSpan);
        item.appendChild(confidenceSpan);
        allPredictionsList.appendChild(item);
    });
}

// Show error message
function showError(message) {
    errorMessage.textContent = message;
    errorContainer.classList.remove('hidden');
}

// Hide error message
function hideError() {
    errorContainer.classList.add('hidden');
}

// Reset form
function reset() {
    removeImage();
    resultContainer.classList.add('hidden');
    errorContainer.classList.add('hidden');
    loadingContainer.classList.add('hidden');
    imageInput.value = '';
}

// Check backend connectivity on load
window.addEventListener('load', async () => {
    try {
        const response = await fetch(`${BACKEND_URL}/api/health`);
        if (!response.ok) {
            console.warn('Backend health check failed');
        }
    } catch (error) {
        console.warn('Cannot connect to backend. Make sure the backend server is running on port 5000');
    }
});
