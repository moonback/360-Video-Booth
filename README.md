# 360 Video Booth

Une application professionnelle moderne et performante de gestion de photobooth 360°, pensée pour fonctionner en PWA (Progressive Web App) sur tablette (iPad, Android, Windows) lors d'événements physiques.

Cette application se distingue par sa capacité à piloter directement la plateforme tournante (ESP32) sans logiciel intermédiaire, et par son architecture "offline-first".

## 🚀 Fonctionnalités Actuelles

* **Interface Borne Interactive** : Design sombre élégant inspiré des interfaces premium, optimisée pour le tactile.
* **Capture Vidéo Native** : Enregistrement paramétrable (720p/1080p/2K, 30/60 FPS, sélection de la caméra avant/arrière).
* **Contrôle Matériel ESP32** : Pilotez le moteur du plateau 360 directement depuis le navigateur via:
  * Connexion USB directe (Web Serial API).
  * Connexion Sans-fil (Web Bluetooth API).
  * Synchronisation précise (délai paramétrable) entre le démarrage du moteur et le lancement de l'enregistrement.
* **Offline-First Storage** : Enregistrement des vidéos lourdes directement dans le navigateur (`IndexedDB` via `idb-keyval`) pour ne perdre aucune donnée lors d'événements sans réseau.
* **QR Code & Partage instantané** : Affichage d'un QR code pour que l'invité récupère sa vidéo immédiatement.
* **Administration Sécurisée** : Espace caché et protégé par un code PIN pour modifier la personnalisation, la durée, tester la caméra et consulter les statistiques en temps réel.

## 🛠️ Technologies Utilisées

* **Framework :** React 19, Vite, TypeScript
* **State Management :** Zustand
* **Styling :** TailwindCSS v4, Clsx, Tailwind-merge
* **Animations :** Motion (Framer Motion)
* **API Matérielles Cibles :** `navigator.mediaDevices`, `navigator.serial`, `navigator.bluetooth`
* **Base de données Locale :** IndexedDB

## 📦 Lancement Rapide

En mode développement :
```bash
npm install
npm run dev
```

L'application doit fonctionner sur un environnement sécurisé (HTTPS ou localhost) pour que les API matérielles (`MediaDevices`, `WebSerial`, `WebBluetooth`) soient disponibles sur le navigateur.
