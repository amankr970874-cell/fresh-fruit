/* global importScripts, firebase */
importScripts('https://www.gstatic.com/firebasejs/11.4.0/firebase-app-compat.js');
importScripts('https://www.gstatic.com/firebasejs/11.4.0/firebase-messaging-compat.js');

firebase.initializeApp({
  apiKey: 'AIzaSyCBdudX4fnuuxMY0yhbtO3SwxN6CDBfE_A',
  authDomain: 'nomadic-mechanism-z7cdj.firebaseapp.com',
  projectId: 'nomadic-mechanism-z7cdj',
  storageBucket: 'nomadic-mechanism-z7cdj.firebasestorage.app',
  messagingSenderId: '851893437075',
  appId: '1:851893437075:web:d85b574fd121f416264366',
});

const messaging = firebase.messaging();

messaging.onBackgroundMessage((payload) => {
  const title = payload?.notification?.title || 'Fresh Fruit Pro';
  const body =
    payload?.notification?.body || 'Update on your fresh fruit harvest order.';
  self.registration.showNotification(title, {
    body,
    icon: '/favicon.ico',
  });
});
