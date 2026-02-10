const imageInput = document.getElementById('imageInput');
const imagePreview = document.getElementById('imagePreview');
const previewContainer = document.getElementById('previewContainer');
const placeholder = document.querySelector('.upload-placeholder');
const analyzeBtn = document.getElementById('analyzeBtn');
const resultDiv = document.getElementById('result');

// Gérer la prévisualisation de l'image
imageInput.addEventListener('change', function () {
    const file = this.files[0];
    if (file) {
        const reader = new FileReader();
        reader.onload = function (e) {
            imagePreview.src = e.target.result;
            imagePreview.style.display = 'block';
            placeholder.style.display = 'none';
            analyzeBtn.disabled = false;
        }
        reader.readAsDataURL(file);
    }
});

// Gérer le Drag & Drop
const dropArea = document.getElementById('dropArea');

['dragenter', 'dragover', 'dragleave', 'drop'].forEach(eventName => {
    dropArea.addEventListener(eventName, preventDefaults, false);
});

function preventDefaults(e) {
    e.preventDefault();
    e.stopPropagation();
}

dropArea.addEventListener('drop', (e) => {
    const dt = e.dataTransfer;
    const files = dt.files;
    imageInput.files = files;

    // Déclencher manuellement l'événement change
    const event = new Event('change');
    imageInput.dispatchEvent(event);
});

async function analyzeImage() {
    const file = imageInput.files[0];

    if (!file) {
        alert("Veuillez sélectionner une image");
        return;
    }

    const formData = new FormData();
    formData.append("file", file);

    //Afficher l'état de chargement
    resultDiv.innerHTML = `
        <div class="empty-state" style="flex-direction: column;">
            <div class="loader"></div>
            <p>Analyse du roche...</p>
        </div>
    `;
    analyzeBtn.disabled = true;

    try {
        const response = await fetch("http://localhost:8000/analyser-roche", {
            method: "POST",
            body: formData
        });

        if (!response.ok) {
            const errorData = await response.json();
            throw new Error(errorData.detail || "Erreur de l'analyse");
        }

        const data = await response.json();

        // Formatter le résultat
        resultDiv.innerHTML = `
            <div class="analysis-text">
                ${data.analysis.replace(/\n/g, '<br>')}
            </div>
        `;
    } catch (error) {
        resultDiv.innerHTML = `
            <div class="empty-state" style="color: #ff4d4d;">
                <p>❌ Erreur : ${error.message}</p>
            </div>
        `;
    } finally {
        analyzeBtn.disabled = false;
    }
}
