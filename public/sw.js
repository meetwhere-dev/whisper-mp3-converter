// Service Worker for caching Whisper models and offline support
const CACHE_NAME = 'whisper-mp3-converter-v1';
const MODEL_CACHE_NAME = 'whisper-models-v1';

// Files to cache for offline functionality
const STATIC_ASSETS = [
  '/',
  '/index.html',
  '/src/main.js',
  '/src/whisperProcessor.js',
  '/src/whisperWebAssembly.js'
];

// Model files that should be cached separately
const MODEL_FILES = [
  '/whisper.wasm',
  '/models/ggml-base.bin'
];

// Install event - cache static assets
self.addEventListener('install', (event) => {
  console.log('Service Worker: Installing...');
  
  event.waitUntil(
    caches.open(CACHE_NAME)
      .then(cache => {
        console.log('Service Worker: Caching static assets');
        return cache.addAll(STATIC_ASSETS);
      })
      .then(() => self.skipWaiting())
  );
});

// Activate event - clean up old caches
self.addEventListener('activate', (event) => {
  console.log('Service Worker: Activating...');
  
  event.waitUntil(
    caches.keys()
      .then(cacheNames => {
        return Promise.all(
          cacheNames.map(cacheName => {
            if (cacheName !== CACHE_NAME && cacheName !== MODEL_CACHE_NAME) {
              console.log('Service Worker: Deleting old cache:', cacheName);
              return caches.delete(cacheName);
            }
          })
        );
      })
      .then(() => self.clients.claim())
  );
});

// Fetch event - serve from cache when offline
self.addEventListener('fetch', (event) => {
  const url = new URL(event.request.url);
  
  // Handle model files separately
  if (MODEL_FILES.some(model => url.pathname.includes(model))) {
    event.respondWith(handleModelRequest(event.request));
    return;
  }
  
  // Handle other requests
  event.respondWith(
    caches.match(event.request)
      .then(response => {
        // Return cached version if available
        if (response) {
          return response;
        }
        
        // Otherwise fetch from network
        return fetch(event.request)
          .then(response => {
            // Cache successful responses
            if (response.ok && STATIC_ASSETS.some(asset => url.pathname.includes(asset))) {
              const responseClone = response.clone();
              caches.open(CACHE_NAME)
                .then(cache => cache.put(event.request, responseClone));
            }
            return response;
          })
          .catch(() => {
            // Return offline page for navigation requests
            if (event.request.destination === 'document') {
              return caches.match('/index.html');
            }
          });
      })
  );
});

// Handle model file requests with special caching
async function handleModelRequest(request) {
  try {
    // Try network first for model files (to get updates)
    const networkResponse = await fetch(request);
    
    if (networkResponse.ok) {
      // Cache the successful response
      const responseClone = networkResponse.clone();
      const cache = await caches.open(MODEL_CACHE_NAME);
      await cache.put(request, responseClone);
      console.log('Model file cached:', request.url);
      return networkResponse;
    }
  } catch (error) {
    console.log('Network request failed, trying cache for model:', request.url);
  }
  
  // Fallback to cache
  const cachedResponse = await caches.match(request);
  if (cachedResponse) {
    return cachedResponse;
  }
  
  // If no cache, return error
  return new Response('Model file not available offline', {
    status: 404,
    statusText: 'Model not found'
  });
}

// Background sync for model updates
self.addEventListener('sync', (event) => {
  if (event.tag === 'model-update') {
    event.waitUntil(updateModels());
  }
});

// Update model files in background
async function updateModels() {
  try {
    const cache = await caches.open(MODEL_CACHE_NAME);
    
    for (const modelUrl of MODEL_FILES) {
      try {
        const response = await fetch(modelUrl);
        if (response.ok) {
          await cache.put(modelUrl, response);
          console.log('Model updated:', modelUrl);
        }
      } catch (error) {
        console.error('Failed to update model:', modelUrl, error);
      }
    }
  } catch (error) {
    console.error('Model update failed:', error);
  }
}

// Message handling for cache management
self.addEventListener('message', (event) => {
  if (event.data && event.data.type === 'SKIP_WAITING') {
    self.skipWaiting();
  }
  
  if (event.data && event.data.type === 'UPDATE_MODELS') {
    updateModels();
  }
});