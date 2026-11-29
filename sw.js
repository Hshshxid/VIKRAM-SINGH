const CACHE_NAME = 'gp-4arwa-v1';
const ASSETS = [
  './',
  './index.html',
  './manifest.json'
];

// इंस्टॉल होने पर मुख्य फाइलें कैश करें
self.addEventListener('install', (event) => {
  event.waitUntil(
    caches.open(CACHE_NAME).then((cache) => cache.addAll(ASSETS))
  );
  self.skipWaiting();
});

// पुराना कैश साफ करें
self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys().then((keys) =>
      Promise.all(keys.filter((k) => k !== CACHE_NAME).map((k) => caches.delete(k)))
    )
  );
  self.clients.claim();
});

// नेटवर्क उपलब्ध न होने पर कैश से चलाएं
self.addEventListener('fetch', (event) => {
  event.respondWith(
    fetch(event.request).catch(() => caches.match(event.request))
  );
});

// Push Notification (बाहरी सर्वर/OneSignal से आने वाले अलर्ट के लिए)
self.addEventListener('push', (event) => {
  let data = {
    title: 'ग्राम पंचायत 4 ARW A — नई सूचना',
    body: 'पंचायत पोर्टल पर नई अपडेट जारी की गई है। देखने के लिए क्लिक करें।',
    url: './index.html'
  };

  if (event.data) {
    try {
      data = Object.assign(data, event.data.json());
    } catch (e) {
      data.body = event.data.text();
    }
  }

  event.waitUntil(
    self.registration.showNotification(data.title, {
      body: data.body,
      vibrate: [200, 100, 200],
      tag: 'gp-4arwa-alert',
      data: { url: data.url }
    })
  );
});

// नोटिफिकेशन पर क्लिक करने पर सीधे ऐप खोलें
self.addEventListener('notificationclick', (event) => {
  event.notification.close();
  event.waitUntil(
    clients.matchAll({ type: 'window', includeUncontrolled: true }).then((clientList) => {
      for (const client of clientList) {
        if ('focus' in client) return client.focus();
      }
      if (clients.openWindow) return clients.openWindow('./index.html');
    })
  );
});