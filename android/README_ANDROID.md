# ARSA - Android Native Application

Tagline: **"Create. Share. Improve."**

Arsa is a social creative platform for artists, calligraphers, illustrators, and creators to publish artwork, publish digital art books, request expert feedback, and discover verified creative mentors.

---

## 🚀 How to Build & Install the Android APK

### Prerequisites:
1. **Android Studio** (Hedgehog 2023.1.1 or higher)
2. **JDK 17** (Bundled with Android Studio)
3. **Android SDK 34** with Build-Tools 34.0.0
4. An Android Device or Emulator running Android 8.0 (API level 26) or higher.

---

### Step-by-Step Instructions:

#### 1. Open Project in Android Studio
1. Launch Android Studio.
2. Click **Open** and select the `/android` directory.
3. Wait for Gradle Sync to complete.

#### 2. Configure Firebase (Optional for Cloud Sync)
1. Go to [Firebase Console](https://console.firebase.google.com/).
2. Create a project named **Arsa**.
3. Add an Android app with package name: `com.arsa.app`.
4. Download `google-services.json` and place it inside `/android/app/google-services.json`.
5. Enable **Firebase Authentication** and **Cloud Firestore**.

#### 3. Build Debug APK
- **In Android Studio GUI:**
  - Go to top menu: `Build` -> `Build Bundle(s) / APK(s)` -> `Build APK(s)`.
  - Android Studio will compile the Jetpack Compose app and generate `app-debug.apk`.
  - Locate APK: `app/build/outputs/apk/debug/app-debug.apk`.

- **Via Terminal / Command Line:**
  ```bash
  cd android
  ./gradlew assembleDebug
  ```

#### 4. Install APK on Android Phone
1. Enable **Developer Options** and **USB Debugging** on your phone.
2. Connect your phone via USB cable.
3. Run:
   ```bash
   adb install app/build/outputs/apk/debug/app-debug.apk
   ```
4. Or transfer `app-debug.apk` directly to your phone storage, open Files app, tap the APK, and tap **Install**.

---

## 🏛️ Architecture & Stack
- **Language:** Kotlin 1.9+
- **UI Framework:** Jetpack Compose + Material 3
- **Architecture:** Clean Architecture + MVVM + Coroutines / StateFlow
- **Image Loading:** Coil for Compose
- **Backend Sync:** Firebase Authentication, Firestore, Firebase Storage
