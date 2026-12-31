// sw.js — Scrub Hub Push & App Shell Service Worker
importScripts('https://www.gstatic.com/firebasejs/10.14.1/firebase-app-compat.js');
importScripts('https://www.gstatic.com/firebasejs/10.14.1/firebase-messaging-compat.js');

firebase.initializeApp({
  apiKey: "AIzaSyDc5BGN2uxN5nBbaVN8T42qcRBwjSckxOI",
  authDomain: "scrub-hub-27.firebaseapp.com",
  projectId: "scrub-hub-27",
  storageBucket: "scrub-hub-27.firebasestorage.app",
  messagingSenderId: "983777835790",
  appId: "1:983777835790:web:ddf7a60d4ba089f11c755f"
});

const messaging = firebase.messaging();

// Background FCM message handler (runs when the app is closed/backgrounded)
messaging.onBackgroundMessage((payload) => {
  const title = payload.notification?.title || payload.data?.title || 'Scrub Hub';
  const body = payload.notification?.body || payload.data?.body || 'New household activity!';
  const tag = payload.data?.tag || 'scrubhub-alert';

  self.registration.showNotification(title, {
    body,
    icon: './icon-192.png?v=2',
    badge: './badge-96.png?v=2',
    tag,
    renotify: true,
    data: { url: payload.data?.url || './index.html' }
  });
});

// Fallback raw Web Push listener
self.addEventListener('push', (event) => {
  if (!event.data) return;
  let data = {};
  try {
    data = event.data.json();
  } catch {
    data = { title: 'Scrub Hub', body: event.data.text() };
  }
  if (data.notification) return;

  const title = data.title || 'Scrub Hub';
  const body = data.body || 'New update in your household!';
  event.waitUntil(
    self.registration.showNotification(title, {
      body,
      icon: './icon-192.png?v=2',
      badge: './badge-96.png?v=2',
      tag: data.tag || 'scrubhub-push',
      data: { url: data.url || './index.html' }
    })
  );
});

// Focus existing tab or open Scrub Hub when notification is tapped
self.addEventListener('notificationclick', (event) => {
  event.notification.close();
  const targetUrl = event.notification.data?.url || './index.html';

  event.waitUntil(
    clients.matchAll({ type: 'window', includeUncontrolled: true }).then((windowClients) => {
      for (const client of windowClients) {
        if (client.url.includes('index.html') || client.url.endsWith('/')) {
          return client.focus();
        }
      }
      return clients.openWindow(targetUrl);
    })
  );
});
