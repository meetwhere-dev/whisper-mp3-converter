# Whisper MP3 to JSON Frontend Converter

A complete frontend application that converts MP3 audio files to structured JSON format using OpenAI's Whisper speech recognition model deployed entirely in the browser via WebAssembly.

## 🚀 Features

- **🌐 Pure Frontend**: All processing happens in the browser using WebAssembly
- **🎵 MP3 Support**: Drag & drop or click to upload MP3 files
- **⚡ Real-time Processing**: Visual progress feedback during transcription
- **📊 Structured Output**: JSON format with detailed timestamps and language info
- **💾 Download Results**: Save transcriptions as JSON files
- **🔄 Offline Support**: Service Worker for offline functionality
- **📦 Model Caching**: Intelligent caching of Whisper models
- **🐳 Docker Ready**: Easy deployment with Docker and Docker Compose

## 📋 JSON Output Format

The converter produces structured JSON in the exact format you specified:

```json
{
    "translate_lang": "default",
    "paragraphs": [
        {
            "stop_time": "38350",
            "start_time": "0",
            "sentences": [
                {
                    "contents": [
                        {
                            "content": "This ",
                            "language": "en_us",
                            "start_time": "0",
                            "stop_time": "430"
                        },
                        {
                            "language": "en_us",
                            "start_time": "430",
                            "stop_time": "550",
                            "content": "is "
                        }
                    ]
                }
            ]
        }
    ]
}
```

## 🛠️ Tech Stack

- **Frontend**: Vanilla JavaScript (ES6 Modules)
- **Build Tool**: Vite
- **WebAssembly**: Whisper.cpp compiled to WASM
- **Audio Processing**: Web Audio API
- **Caching**: Service Worker + Cache API
- **Deployment**: Docker + Nginx

## 🚀 Quick Start

### Option 1: Development Mode

```bash
# Clone the repository
git clone <repository-url>
cd whisper-mp3-to-json-frontend

# Install dependencies
npm install

# Start development server
npm run dev
```

Open http://localhost:3000 in your browser.

### Option 2: Docker Deployment

```bash
# Build and run with Docker Compose
docker-compose up -d

# Or build and run manually
docker build -t whisper-frontend .
docker run -p 3000:80 whisper-frontend
```

### Option 3: Production Deployment

```bash
# Use the deployment script
./deploy.sh

# Or manually
npm run build
npm run serve
```

## 📁 Project Structure

```
whisper-mp3-to-json-frontend/
├── public/
│   ├── models/           # Whisper model files
│   └── sw.js            # Service Worker
├── src/
│   ├── main.js          # Main application logic
│   ├── whisperProcessor.js    # Whisper processing logic
│   ├── whisperWebAssembly.js  # WebAssembly interface
│   └── modelManager.js        # Model caching utilities
├── index.html           # Main HTML file
├── vite.config.js       # Vite configuration
├── Dockerfile           # Docker configuration
├── docker-compose.yml   # Docker Compose configuration
├── nginx.conf           # Nginx configuration
└── deploy.sh            # Deployment script
```

## 🔧 Configuration

### Model Setup

For production use, you need to add the Whisper model files:

1. **Download Whisper WebAssembly module**:
   ```bash
   wget https://huggingface.co/ggerganov/whisper.cpp/resolve/main/whisper.wasm -O public/whisper.wasm
   ```

2. **Download Whisper model** (choose one):
   ```bash
   # Base model (142MB) - Recommended
   wget https://huggingface.co/ggerganov/whisper.cpp/resolve/main/ggml-base.bin -O public/models/ggml-base.bin
   
   # Small model (466MB) - Better accuracy
   wget https://huggingface.co/ggerganov/whisper.cpp/resolve/main/ggml-small.bin -O public/models/ggml-small.bin
   ```

### Browser Compatibility

- Chrome 90+
- Firefox 88+
- Safari 14+
- Edge 90+

### Performance Considerations

- **Memory**: Requires at least 2GB RAM for the base model
- **Storage**: Models are cached locally (142MB for base model)
- **Processing**: Time depends on audio length and device performance

## 🎯 Usage

1. **Open the application** in your browser
2. **Upload an MP3 file** by clicking or drag & dropping
3. **Wait for processing** - progress is shown in real-time
4. **View the result** in the JSON output area
5. **Download the JSON file** for further use

## 🔒 Security

- **No server communication**: All processing happens locally
- **Sandboxed WebAssembly**: Models run in a secure environment
- **HTTPS required**: For production deployment
- **CORS headers**: Properly configured for WebAssembly

## 🚀 Deployment Options

### Static Hosting

Deploy to any static hosting service:
- Netlify
- Vercel
- GitHub Pages
- AWS S3 + CloudFront

### Docker Deployment

```bash
# Build the image
docker build -t whisper-frontend .

# Run the container
docker run -d -p 3000:80 --name whisper-app whisper-frontend
```

### Kubernetes

```yaml
apiVersion: apps/v1
kind: Deployment
metadata:
  name: whisper-frontend
spec:
  replicas: 3
  selector:
    matchLabels:
      app: whisper-frontend
  template:
    metadata:
      labels:
        app: whisper-frontend
    spec:
      containers:
      - name: whisper-frontend
        image: whisper-frontend:latest
        ports:
        - containerPort: 80
```

## 🔧 Advanced Configuration

### Custom Model Path

Edit `src/whisperProcessor.js` to use different models:

```javascript
const modelUrls = [
    '/models/ggml-tiny.bin',    // 39MB - Fastest
    '/models/ggml-base.bin',    // 142MB - Balanced
    '/models/ggml-small.bin',   // 466MB - Better
    '/models/ggml-medium.bin'   // 1.5GB - Best
];
```

### Language Settings

Configure language detection in the transcription options:

```javascript
transcription = await this.whisperWasm.transcribe(audioBuffer, {
    language: 'en',        // Force English
    translate: false,      // Don't translate
    n_threads: 4          // Number of threads
});
```

## 🐛 Troubleshooting

### Common Issues

1. **Model not loading**: Check if model files are in `public/models/`
2. **WebAssembly error**: Ensure proper CORS headers are set
3. **Memory issues**: Use smaller model or increase browser memory limits
4. **Slow processing**: Try smaller audio files or faster device

### Debug Mode

Enable debug logging in browser console:

```javascript
localStorage.setItem('whisper-debug', 'true');
```

## 🤝 Contributing

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Add tests if applicable
5. Submit a pull request

## 📄 License

MIT License - see LICENSE file for details.

## 🙏 Acknowledgments

- OpenAI for the Whisper model
-ggerganov for whisper.cpp
- Vite team for the build tool
- WebAssembly community

## 📞 Support

For issues and questions:
- Create an issue on GitHub
- Check the troubleshooting section
- Review the documentation