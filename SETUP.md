# SETUP.md: Create a New Expo Project (Windows, CMD)

Steps to create a new React Native (Expo) project, run it on an iPhone with Expo Go, and prepare it for the N-back lab.

## 0. One-time requirements

- **Node.js (LTS)** installed. Check in CMD: `node -v`
- **Expo account** (free): https://expo.dev/signup
- **Expo Go** installed from the App Store, signed in with the same Expo account
- Phone and PC on the **same Wi-Fi**

The SDK version must match the one supported by the App Store version of Expo Go. Check Expo Go's settings or about screen, and if it is not 58, replace `sdk-58` below with that number.

## 1. Create the project

Open CMD and run:

```
cd %USERPROFILE%\Documents
npx create-expo-app@latest bluetooth-app --template default@sdk-58
cd bluetooth-app
```

Type `y` if it asks to proceed. Replace `bluetooth-app` with any project name.

## 2. Log in to Expo (once per PC)

```
npx expo login
```

If the browser login fails or `npx expo whoami` says "Not logged in", use an access token:

1. On expo.dev, switch to your **personal account** and open Access tokens.
2. Create a token and copy it. Do not share it or paste it into chats.
3. Save it permanently (replace the text, no quotes):

```
setx EXPO_TOKEN paste_your_token_here
```

4. Close CMD, open a new CMD window, and check:

```
npx expo whoami
```

## 3. Start the app

```
cd %USERPROFILE%\Documents\bluetooth-app
npx expo start
```

On the iPhone, scan the QR code with the Camera app (or tap the project in Expo Go). If it will not connect, stop the server with `Ctrl + C` and run:

```
npx expo start --tunnel
```

## 4. Install the libraries for the N-back lab

Stop the server (`Ctrl + C`), then run:

```
npx expo install expo-speech expo-sqlite @react-native-async-storage/async-storage
```

| Package | Used for |
|---------|----------|
| `expo-speech` | Speaking letters (text-to-speech) |
| `expo-sqlite` | Score history database |
| `@react-native-async-storage/async-storage` | Persistent settings |

Use `npx expo install` (not `npm install`) so versions match the SDK.

## 5. Install the testing tools

```
npx expo install jest-expo jest @types/jest --dev
```

Open `package.json` and make sure it contains:

```json
"scripts": {
  "test": "jest"
},
"jest": {
  "preset": "jest-expo"
}
```

If `scripts` already exists, add only the `"test"` line. If `jest` already exists, do not duplicate it. Then check that tests run:

```
npm test
```

(With no test files yet, Jest will report that none were found. That is fine.)

## 6. Create the MVVM folders

The template already creates `src/app`. Create the rest:

```
mkdir src\viewmodels
mkdir src\models
mkdir src\services
mkdir src\constants
mkdir __tests__
```

Check that `src\components` exists, and create it if it does not:

```
mkdir src\components
```

Resulting structure:

```
bluetooth-app/
├── src/
│   ├── app/            Views (screens)
│   ├── components/     Reusable UI
│   ├── viewmodels/     Hooks with state and logic
│   ├── models/         Pure logic and types
│   ├── services/       Speech, storage, database
│   └── constants/      Letters, default settings
├── __tests__/          Unit tests
├── SPEC.md
├── STYLE.md
├── CONTEXT.md
└── package.json
```

## 7. Add the context files

Copy `SPEC.md`, `STYLE.md`, and `CONTEXT.md` into the project root (the same folder as `package.json`). Give them to your AI tool at the start of every session.

## 8. Back up with Git (recommended)

The template usually initializes Git for you. Check with `git status`. Commit after each working step:

```
git add .
git commit -m "Describe what works now"
```

If `git status` says it is not a repository, run `git init` first. Git must be installed (https://git-scm.com).

## 9. Daily routine

```
cd %USERPROFILE%\Documents\bluetooth-app
npx expo start --clear
```

Edit code in VS Code (File, Open Folder, choose `bluetooth-app`). Saving a file updates the app on your phone. Press `Ctrl + C` in CMD to stop the server.

## 10. Common problems

| Problem | Fix |
|---------|-----|
| "SDK version incompatible" in Expo Go | Match the project's SDK to the Expo Go version (see section 0) |
| "Cannot find native module" | Run `npx expo install --fix`, then `npx expo start -c` |
| Phone cannot reach the server | Same Wi-Fi, allow the firewall popup, or use `--tunnel` |
| "Not signed in to Expo CLI" | Log in with `npx expo login` or the token method (section 2) |
| `$HOME` not found | You are in CMD, not PowerShell. Use `%USERPROFILE%` instead |
