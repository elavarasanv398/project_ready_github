# SOFIYA AI | Synergistic Omnidirectional Flexible Intelligent AI

This is a Next.js 15 project built with Genkit and Capacitor, designed as a JARVIS-inspired voice assistant.

## Getting Started Locally

To run the project on your own machine and build the APK:

### 1. Prerequisites
- **Node.js**: v18 or later
- **Android Studio**: For building the final APK
- **Firebase Project**: Set up a project in the [Firebase Console](https://console.firebase.google.com/)

### 2. Installation
```bash
npm install
```

### 3. Environment Setup
Create a `.env` file in the root directory and add your API keys:
```env
GOOGLE_GENAI_API_KEY=your_gemini_api_key
```

### 4. Running Development Server
```bash
npm run dev
```

### 5. Building the Android APK
We use Capacitor to wrap the Next.js static export.

1. **Build and Sync**: Run the preparation script to generate the static files and update the Android project.
   ```bash
   npm run android:prepare
   ```

2. **Open in Android Studio**:
   ```bash
   npm run android:open
   ```

3. **Generate APK**:
   Inside Android Studio, go to **Build > Build Bundle(s) / APK(s) > Build APK(s)**.

The APK will be located at:
`android/app/build/outputs/apk/debug/app-debug.apk`

## Features
- **Neural Orb HUD**: Visual feedback for voice interaction.
- **Intelligent Assistant**: Multi-lingual (EN/TA) voice response using Gemini 2.5.
- **Vision Analysis**: Real-time environment interpretation using device camera.
- **Nexus IoT**: Control simulated smart devices via voice or UI.
