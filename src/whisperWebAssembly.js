// Advanced Whisper WebAssembly integration
class WhisperWebAssembly {
    constructor() {
        this.instance = null;
        this.modelLoaded = false;
        this.modelData = null;
    }

    async initialize() {
        try {
            // Load Whisper WebAssembly module
            const response = await fetch('/whisper.wasm');
            const wasmBuffer = await response.arrayBuffer();
            
            // Create WebAssembly instance
            const wasmModule = await WebAssembly.compile(wasmBuffer);
            this.instance = await WebAssembly.instantiate(wasmModule, {
                env: {
                    memory: new WebAssembly.Memory({ initial: 1024 }),
                    abort: () => console.log('abort'),
                    log: (msg) => console.log('log:', msg)
                }
            });

            return true;
        } catch (error) {
            console.error('Failed to initialize Whisper WebAssembly:', error);
            return false;
        }
    }

    async loadModel(modelPath = '/models/ggml-base.bin') {
        try {
            // Download model
            const response = await fetch(modelPath);
            if (!response.ok) {
                throw new Error(`Failed to load model: ${response.statusText}`);
            }
            
            this.modelData = await response.arrayBuffer();
            this.modelLoaded = true;
            
            return true;
        } catch (error) {
            console.error('Failed to load model:', error);
            return false;
        }
    }

    async transcribe(audioBuffer, options = {}) {
        if (!this.instance || !this.modelLoaded) {
            throw new Error('Whisper not initialized or model not loaded');
        }

        try {
            // Convert audio buffer to the format expected by Whisper
            const audioData = this.prepareAudioData(audioBuffer);
            
            // Allocate memory for audio data in WebAssembly
            const audioPtr = this.allocateMemory(audioData);
            
            // Set up parameters
            const params = {
                language: options.language || 'auto',
                translate: options.translate || false,
                n_threads: navigator.hardwareConcurrency || 4,
                print_realtime: false,
                print_progress: false,
                print_timestamps: true,
                print_special: false,
                context_size: 224,
                max_len: 0,
                beam_size: -1,
                best_of: 5,
                temperature: 0.0,
                patience: 1.0,
                initial_prompt: '',
                suppress_tokens: [-1],
                temperature_inc: 0.2,
                entropy_thold: 2.4,
                logprob_thold: -1.0,
                no_speech_thold: 0.6
            };

            // Call WebAssembly transcription function
            const resultPtr = this.instance.exports.whisper_full(
                audioPtr,
                audioData.length,
                JSON.stringify(params)
            );

            // Get the result
            const result = this.parseResult(resultPtr);
            
            // Clean up memory
            this.freeMemory(audioPtr);
            
            return result;
        } catch (error) {
            console.error('Transcription error:', error);
            throw error;
        }
    }

    prepareAudioData(audioBuffer) {
        // Convert AudioBuffer to float32 array at 16kHz
        const sampleRate = 16000;
        const channels = 1; // Mono
        
        // Resample if necessary
        const resampledBuffer = this.resampleAudio(audioBuffer, sampleRate);
        
        // Convert to mono if stereo
        const monoData = this.convertToMono(resampledBuffer);
        
        return new Float32Array(monoData);
    }

    resampleAudio(audioBuffer, targetSampleRate) {
        if (audioBuffer.sampleRate === targetSampleRate) {
            return audioBuffer;
        }

        const ratio = audioBuffer.sampleRate / targetSampleRate;
        const newLength = Math.floor(audioBuffer.length / ratio);
        const resampled = new Float32Array(newLength);

        for (let i = 0; i < newLength; i++) {
            const sourceIndex = i * ratio;
            const index = Math.floor(sourceIndex);
            const fraction = sourceIndex - index;
            
            if (index < audioBuffer.length - 1) {
                resampled[i] = audioBuffer.getChannelData(0)[index] * (1 - fraction) +
                              audioBuffer.getChannelData(0)[index + 1] * fraction;
            } else {
                resampled[i] = audioBuffer.getChannelData(0)[index];
            }
        }

        return {
            getChannelData: () => resampled,
            length: newLength,
            sampleRate: targetSampleRate
        };
    }

    convertToMono(audioBuffer) {
        if (audioBuffer.numberOfChannels === 1) {
            return audioBuffer.getChannelData(0);
        }

        const length = audioBuffer.length;
        const monoData = new Float32Array(length);

        for (let i = 0; i < length; i++) {
            let sum = 0;
            for (let channel = 0; channel < audioBuffer.numberOfChannels; channel++) {
                sum += audioBuffer.getChannelData(channel)[i];
            }
            monoData[i] = sum / audioBuffer.numberOfChannels;
        }

        return monoData;
    }

    allocateMemory(data) {
        const bytes = data.length * 4; // 4 bytes per float32
        const ptr = this.instance.exports.malloc(bytes);
        const heap = new Uint8Array(this.instance.exports.memory.buffer, ptr, bytes);
        
        // Convert Float32Array to bytes and copy to WebAssembly memory
        const view = new DataView(heap.buffer);
        for (let i = 0; i < data.length; i++) {
            view.setFloat32(i * 4, data[i], true);
        }
        
        return ptr;
    }

    freeMemory(ptr) {
        this.instance.exports.free(ptr);
    }

    parseResult(resultPtr) {
        // Parse the JSON result from WebAssembly memory
        const resultStr = this.getStringFromMemory(resultPtr);
        return JSON.parse(resultStr);
    }

    getStringFromMemory(ptr) {
        const memory = this.instance.exports.memory.buffer;
        let str = '';
        let i = 0;
        
        while (true) {
            const byte = new Uint8Array(memory, ptr + i, 1)[0];
            if (byte === 0) break;
            str += String.fromCharCode(byte);
            i++;
        }
        
        return str;
    }
}

export default WhisperWebAssembly;