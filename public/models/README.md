# Whisper Model Setup

This directory contains Whisper model files for frontend deployment.

## Model Files

For production deployment, you need to add the following files:

1. **whisper.wasm** - The WebAssembly compiled version of Whisper.cpp
2. **ggml-base.bin** - The base Whisper model (146MB)
3. **ggml-small.bin** - Small model for faster processing (optional)
4. **ggml-medium.bin** - Medium model for better accuracy (optional)

## How to Obtain Model Files

### Option 1: Download from Hugging Face
```bash
# Download the WebAssembly module
wget https://huggingface.co/ggerganov/whisper.cpp/resolve/main/whisper.wasm

# Download the base model
wget https://huggingface.co/ggerganov/whisper.cpp/resolve/main/ggml-base.bin
```

### Option 2: Build from Source
```bash
# Clone whisper.cpp
git clone https://github.com/ggerganov/whisper.cpp.git
cd whisper.cpp

# Build for WebAssembly
make clean
WHISPER_WASM=1 make

# Copy files to public directory
cp whisper.wasm ../public/
cp models/ggml-base.bin ../public/models/
```

## Model Sizes and Performance

| Model | Size | Accuracy | Speed | Recommended For |
|-------|------|----------|-------|-----------------|
| tiny | 39MB | Low | Very Fast | Quick demos |
| base | 142MB | Good | Fast | General use |
| small | 466MB | Better | Medium | Better accuracy |
| medium | 1.5GB | Best | Slow | High quality |

## Browser Limitations

- **Memory**: Most browsers limit WebAssembly memory to 2-4GB
- **Download Size**: Models are downloaded on first use
- **Processing Time**: Larger models may be slow on mobile devices

## Caching Strategy

The application implements browser caching for model files:
- Models are cached in IndexedDB for offline use
- Version checking ensures model updates
- Progressive loading improves user experience

## Security Considerations

- Model files are served with proper CORS headers
- WebAssembly modules run in a sandboxed environment
- No user data is sent to external servers