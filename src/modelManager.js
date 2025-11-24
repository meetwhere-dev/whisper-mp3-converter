// Model management utilities for caching and loading Whisper models
class ModelManager {
    constructor() {
        this.modelCache = null;
        this.cacheName = 'whisper-models';
    }

    async initializeCache() {
        try {
            this.modelCache = await caches.open(this.cacheName);
            return true;
        } catch (error) {
            console.error('Failed to initialize model cache:', error);
            return false;
        }
    }

    async isModelCached(modelUrl) {
        if (!this.modelCache) {
            await this.initializeCache();
        }
        
        const cachedResponse = await this.modelCache.match(modelUrl);
        return cachedResponse !== undefined;
    }

    async cacheModel(modelUrl, progressCallback) {
        try {
            if (!this.modelCache) {
                await this.initializeCache();
            }

            // Check if already cached
            if (await this.isModelCached(modelUrl)) {
                console.log('Model already cached:', modelUrl);
                return true;
            }

            console.log('Downloading and caching model:', modelUrl);
            
            // Download with progress tracking
            const response = await this.downloadWithProgress(modelUrl, progressCallback);
            
            if (response.ok) {
                await this.modelCache.put(modelUrl, response.clone());
                console.log('Model cached successfully:', modelUrl);
                return true;
            } else {
                throw new Error(`Failed to download model: ${response.statusText}`);
            }
        } catch (error) {
            console.error('Failed to cache model:', error);
            return false;
        }
    }

    async downloadWithProgress(url, progressCallback) {
        return new Promise((resolve, reject) => {
            const xhr = new XMLHttpRequest();
            
            xhr.open('GET', url, true);
            xhr.responseType = 'blob';
            
            xhr.onprogress = (event) => {
                if (event.lengthComputable && progressCallback) {
                    const percentComplete = (event.loaded / event.total) * 100;
                    progressCallback(percentComplete, event.loaded, event.total);
                }
            };
            
            xhr.onload = () => {
                if (xhr.status === 200) {
                    const response = new Response(xhr.response, {
                        status: xhr.status,
                        statusText: xhr.statusText,
                        headers: {
                            'Content-Type': xhr.getResponseHeader('Content-Type'),
                            'Content-Length': xhr.getResponseHeader('Content-Length')
                        }
                    });
                    resolve(response);
                } else {
                    reject(new Error(`HTTP ${xhr.status}: ${xhr.statusText}`));
                }
            };
            
            xhr.onerror = () => reject(new Error('Network error'));
            xhr.ontimeout = () => reject(new Error('Request timeout'));
            
            xhr.send();
        });
    }

    async getCachedModel(modelUrl) {
        if (!this.modelCache) {
            await this.initializeCache();
        }
        
        const cachedResponse = await this.modelCache.match(modelUrl);
        if (cachedResponse) {
            return cachedResponse;
        }
        
        throw new Error('Model not found in cache');
    }

    async getCacheSize() {
        if (!this.modelCache) {
            await this.initializeCache();
        }
        
        const keys = await this.modelCache.keys();
        let totalSize = 0;
        
        for (const request of keys) {
            const response = await this.modelCache.match(request);
            if (response) {
                const contentLength = response.headers.get('Content-Length');
                if (contentLength) {
                    totalSize += parseInt(contentLength, 10);
                }
            }
        }
        
        return totalSize;
    }

    formatBytes(bytes) {
        if (bytes === 0) return '0 Bytes';
        const k = 1024;
        const sizes = ['Bytes', 'KB', 'MB', 'GB'];
        const i = Math.floor(Math.log(bytes) / Math.log(k));
        return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i];
    }

    async clearCache() {
        try {
            if (this.modelCache) {
                await this.modelCache.delete();
                console.log('Model cache cleared');
            }
            return true;
        } catch (error) {
            console.error('Failed to clear cache:', error);
            return false;
        }
    }

    async getModelInfo(modelUrl) {
        try {
            const cachedResponse = await this.getCachedModel(modelUrl);
            const contentLength = cachedResponse.headers.get('Content-Length');
            const lastModified = cachedResponse.headers.get('Last-Modified');
            
            return {
                url: modelUrl,
                size: contentLength ? parseInt(contentLength, 10) : 0,
                sizeFormatted: contentLength ? this.formatBytes(parseInt(contentLength, 10)) : 'Unknown',
                lastModified: lastModified || 'Unknown',
                cached: true
            };
        } catch (error) {
            return {
                url: modelUrl,
                size: 0,
                sizeFormatted: 'Not cached',
                lastModified: 'Not cached',
                cached: false
            };
        }
    }
}

export default ModelManager;