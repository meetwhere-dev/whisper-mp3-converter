import WhisperProcessor from './whisperProcessor.js';
import ModelManager from './modelManager.js';

class WhisperConverter {
    constructor() {
        this.whisperProcessor = new WhisperProcessor();
        this.modelManager = new ModelManager();
        this.currentFile = null;
        this.initializeElements();
        this.attachEventListeners();
        this.initializeServiceWorker();
        this.loadModel();
    }

    initializeElements() {
        this.uploadArea = document.getElementById('uploadArea');
        this.fileInput = document.getElementById('fileInput');
        this.convertBtn = document.getElementById('convertBtn');
        this.downloadBtn = document.getElementById('downloadBtn');
        this.progressContainer = document.getElementById('progressContainer');
        this.progressBar = document.getElementById('progressBar');
        this.resultContainer = document.getElementById('resultContainer');
        this.jsonOutput = document.getElementById('jsonOutput');
        this.modelStatus = document.getElementById('modelStatus');
    }

    attachEventListeners() {
        // File upload events
        this.uploadArea.addEventListener('click', () => this.fileInput.click());
        this.fileInput.addEventListener('change', (e) => this.handleFileSelect(e));
        
        // Drag and drop events
        this.uploadArea.addEventListener('dragover', (e) => this.handleDragOver(e));
        this.uploadArea.addEventListener('dragleave', (e) => this.handleDragLeave(e));
        this.uploadArea.addEventListener('drop', (e) => this.handleDrop(e));
        
        // Button events
        this.convertBtn.addEventListener('click', () => this.convertAudio());
        this.downloadBtn.addEventListener('click', () => this.downloadJSON());
    }

    async loadModel() {
        try {
            this.modelStatus.textContent = 'Initializing model cache...';
            
            // Initialize model manager
            await this.modelManager.initializeCache();
            
            // Check cache size
            const cacheSize = await this.modelManager.getCacheSize();
            if (cacheSize > 0) {
                this.modelStatus.textContent = `Found cached models (${this.modelManager.formatBytes(cacheSize)})`;
            }
            
            this.modelStatus.textContent = 'Loading Whisper model...';
            const success = await this.whisperProcessor.loadModel();
            
            if (success) {
                this.modelStatus.textContent = 'Whisper model loaded successfully';
                this.modelStatus.className = 'model-status model-ready';
            } else {
                this.modelStatus.textContent = 'Failed to load Whisper model';
                this.modelStatus.className = 'model-status model-error';
            }
        } catch (error) {
            this.modelStatus.textContent = 'Error loading model: ' + error.message;
            this.modelStatus.className = 'model-status model-error';
        }
    }

    async initializeServiceWorker() {
        if ('serviceWorker' in navigator) {
            try {
                const registration = await navigator.serviceWorker.register('/sw.js');
                console.log('Service Worker registered:', registration);
                
                // Check for updates
                registration.addEventListener('updatefound', () => {
                    const newWorker = registration.installing;
                    newWorker.addEventListener('statechange', () => {
                        if (newWorker.state === 'installed' && navigator.serviceWorker.controller) {
                            console.log('New service worker available');
                        }
                    });
                });
            } catch (error) {
                console.error('Service Worker registration failed:', error);
            }
        }
    }

    handleFileSelect(event) {
        const file = event.target.files[0];
        if (file && this.validateFile(file)) {
            this.currentFile = file;
            this.updateUI();
        }
    }

    handleDragOver(event) {
        event.preventDefault();
        this.uploadArea.classList.add('dragover');
    }

    handleDragLeave(event) {
        event.preventDefault();
        this.uploadArea.classList.remove('dragover');
    }

    handleDrop(event) {
        event.preventDefault();
        this.uploadArea.classList.remove('dragover');
        
        const files = event.dataTransfer.files;
        if (files.length > 0) {
            const file = files[0];
            if (this.validateFile(file)) {
                this.currentFile = file;
                this.updateUI();
            }
        }
    }

    validateFile(file) {
        // Check if file is MP3
        if (!file.type.match('audio/mp3') && !file.type.match('audio/mpeg') && !file.name.toLowerCase().endsWith('.mp3')) {
            alert('Please select an MP3 file');
            return false;
        }
        
        // Check file size (limit to 50MB for demo)
        const maxSize = 50 * 1024 * 1024; // 50MB
        if (file.size > maxSize) {
            alert('File size must be less than 50MB');
            return false;
        }
        
        return true;
    }

    updateUI() {
        if (this.currentFile) {
            this.uploadArea.innerHTML = `
                <p><strong>Selected file:</strong> ${this.currentFile.name}</p>
                <p><strong>Size:</strong> ${this.formatFileSize(this.currentFile.size)}</p>
                <p>Click to select a different file</p>
            `;
            this.convertBtn.disabled = false;
        } else {
            this.uploadArea.innerHTML = '<p>Click to select MP3 file or drag and drop here</p>';
            this.convertBtn.disabled = true;
        }
    }

    formatFileSize(bytes) {
        if (bytes === 0) return '0 Bytes';
        const k = 1024;
        const sizes = ['Bytes', 'KB', 'MB', 'GB'];
        const i = Math.floor(Math.log(bytes) / Math.log(k));
        return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i];
    }

    async convertAudio() {
        if (!this.currentFile) {
            alert('Please select a file first');
            return;
        }

        try {
            this.convertBtn.disabled = true;
            this.progressContainer.style.display = 'block';
            this.progressBar.style.width = '0%';
            this.resultContainer.style.display = 'none';
            this.downloadBtn.style.display = 'none';

            // Simulate progress updates
            this.updateProgress(10, 'Processing audio file...');
            
            const result = await this.whisperProcessor.processAudio(this.currentFile);
            
            this.updateProgress(100, 'Processing complete!');
            
            // Display result
            this.jsonOutput.textContent = JSON.stringify(result, null, 2);
            this.resultContainer.style.display = 'block';
            this.downloadBtn.style.display = 'inline-block';
            
            // Store result for download
            this.currentResult = result;
            
        } catch (error) {
            console.error('Conversion error:', error);
            alert('Error converting audio: ' + error.message);
        } finally {
            this.convertBtn.disabled = false;
            setTimeout(() => {
                this.progressContainer.style.display = 'none';
            }, 1000);
        }
    }

    updateProgress(percent, message) {
        this.progressBar.style.width = percent + '%';
        if (message) {
            this.progressBar.setAttribute('aria-label', message);
        }
    }

    downloadJSON() {
        if (!this.currentResult) {
            alert('No result to download');
            return;
        }

        const jsonString = JSON.stringify(this.currentResult, null, 2);
        const blob = new Blob([jsonString], { type: 'application/json' });
        const url = URL.createObjectURL(blob);
        
        const a = document.createElement('a');
        a.href = url;
        a.download = this.currentFile.name.replace('.mp3', '_transcription.json');
        document.body.appendChild(a);
        a.click();
        document.body.removeChild(a);
        URL.revokeObjectURL(url);
    }
}

// Initialize the converter when DOM is loaded
document.addEventListener('DOMContentLoaded', () => {
    new WhisperConverter();
});