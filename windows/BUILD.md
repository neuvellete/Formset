# Building Formset for Windows

The portable build bundles the local web app and Electron 45.7.0 for Windows x64. Build tools are Node.js 22.12 or later, npm, Python 3.11 or later and curl. Keep the sibling `app` directory beside this `windows` directory.

Run these commands from this directory.

```sh
npm ci --ignore-scripts --no-audit --no-fund
node build.mjs
```

The build script downloads the official Electron Windows x64 archive on the first run. It checks the pinned SHA-256 value against the [release checksum](https://github.com/electron/electron/releases/download/v45.7.0/SHASUMS256.txt). The build requires no Windows host or global Electron installation. Node dependencies are only used at build time.

The script packages the assets in `app.asar`, verifies every archived file against the source, adds the application metadata, icon and integrity seal to `Formset.exe`, then checks the executable and the finished ZIP. The output is `../dist/Formset-Windows-x64.zip`. Extract the entire archive to launch the app on Windows 11 x64. It needs no administrator permissions and has no publisher signature.

## Desktop behavior

The desktop app serves bundled assets at a dedicated local origin so the Windows user profile retains workout history when the app folder moves. The renderer runs with sandboxing and context isolation. The app denies external network requests, pop-ups and permission requests, and permits saving locally generated GIF images with safe filenames.

To check a release on a Windows PC, launch it offline, complete setup and open an exercise. Test play, pause and frame stepping. Save the GIF image and open it in an image viewer. Close the app and relaunch to verify the saved plan. Keep any edited source separate from the extracted release. Rebuild after changing assets or the wrapper to refresh the integrity seal.
