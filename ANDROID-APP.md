# ROBUX LAB Android app

This repository includes a lightweight Android WebView wrapper for the existing ROBUX LAB web app. It loads the production site at `https://robux-lab-five.vercel.app/`; account and AI features therefore require an internet connection.

## Build an APK without a local computer

1. Open the repository on GitHub.
2. Select **Actions** → **Build ROBUX LAB Android APK**.
3. If prompted, enable GitHub Actions for the repository.
4. Open the workflow and tap **Run workflow**.
5. Wait for the run to finish, then open the run and download the `robux-lab-android-debug-apk` artifact.
6. Extract the ZIP and install `app-debug.apk` on your Android phone. You may need to allow installs from the browser or file manager you used.

The workflow also runs automatically when files under `android/` are changed. The generated debug APK is for testing and direct installation; it is not a Play Store release. A Play Store release needs a securely managed signing key and release configuration.
