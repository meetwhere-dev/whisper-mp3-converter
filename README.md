# Whisper MP3 to JSON Frontend Converter

A frontend application that converts MP3 audio files to structured JSON format using Whisper speech recognition model deployed entirely in the browser.

## Features

- **Browser-based Processing**: All audio processing happens in the frontend using WebAssembly
- **Drag & Drop Interface**: Easy file upload with drag and drop support
- **Real-time Progress**: Visual feedback during processing
- **JSON Output**: Structured transcription with timestamps in the specified format
- **Download Results**: Download the transcription as a JSON file

## JSON Output Format

The converter produces JSON in the following format:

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

## Getting Started

### Prerequisites

- Node.js (version 16 or higher)
- npm or yarn

### Installation

1. Clone the repository
2. Install dependencies:
   ```bash
   npm install
   ```

### Development

Start the development server:
```bash
npm run dev
```

The application will be available at `http://localhost:3000`

### Production Build

Build for production:
```bash
npm run build
```

Preview the production build:
```bash
npm run preview
```

## How It Works

1. **Model Loading**: The Whisper model is loaded as WebAssembly when the page loads
2. **File Upload**: Users upload MP3 files via drag & drop or file selection
3. **Audio Processing**: The audio is decoded and processed by the Whisper model
4. **JSON Formatting**: The transcription is formatted into the specified JSON structure
5. **Download**: Users can download the resulting JSON file

## Technical Implementation

- **Whisper.cpp**: Uses Whisper.cpp compiled to WebAssembly for browser deployment
- **Web Audio API**: Handles audio file decoding in the browser
- **Vite**: Build tool for development and production bundling
- **Vanilla JavaScript**: No framework dependencies for maximum compatibility

## File Size Limitations

- Maximum file size: 50MB (configurable)
- Supported format: MP3 only
- Processing time depends on audio length and device performance

## Browser Compatibility

- Chrome 90+
- Firefox 88+
- Safari 14+
- Edge 90+

## Future Enhancements

- Support for additional audio formats (WAV, M4A)
- Multiple language support
- Real-time transcription from microphone
- Adjustable model sizes for different accuracy/速度 tradeoffs

## License

MIT License