# Ledger — School Fees Tracker (React Native)

A real mobile app (Expo / React Native) for students to view outstanding fees, record fee payments, and check payment history. It talks to the same Node.js/Express + JSON-file backend as the web version — no MongoDB Atlas setup required.

## What you need

- [Node.js](https://nodejs.org) installed on your computer
- The **Expo Go** app on your phone (free, from the App Store / Play Store) — this is the easiest way to run a React Native app for a class demo without Android Studio or Xcode
- Your phone and computer on the **same Wi-Fi network**

## 1. Start the backend server

This app needs the Express server from the web version running somewhere reachable on your network.

```
cd school-fees-app
npm install
node server.js
```

Find your computer's local IP address (not `localhost`):
- **Windows:** `ipconfig` → look for "IPv4 Address"
- **Mac:** `ipconfig getifaddr en0`
- **Linux:** `hostname -I`

It'll look something like `192.168.1.10`.

## 2. Start the mobile app

In a separate terminal:

```
cd school-fees-mobile
npm install
npx expo start
```

A QR code will appear in the terminal. Scan it with the **Expo Go** app on your phone (Camera app on iOS, Expo Go's scanner on Android). The app will load on your phone.

## 3. Log in

- **Server address:** `http://<your-computer's-IP>:3000` (e.g. `http://192.168.1.10:3000`) — NOT `localhost`, since your phone is a separate device on the network
- **Student ID:** `STU001` or `STU002` (demo records)

> If you're testing in an Android emulator on the same computer as the server, you can use `http://10.0.2.2:3000` instead.

## Features

- **View outstanding fees** — itemized fee breakdown with running total and outstanding balance
- **Record fee payment** — form to log a payment (amount, method, reference, date), validated against the outstanding balance, with a receipt confirmation screen
- **Payment history** — chronological list of past payments styled as receipts

## Project structure

```
school-fees-mobile/
├── App.js                       # Navigation setup (login gate + bottom tabs)
├── app.json                     # Expo app config
├── package.json
└── src/
    ├── api.js                    # Fetch calls to the Express backend
    ├── theme.js                  # Shared colors/fonts
    ├── context/
    │   └── StudentContext.js     # App-wide state: server URL, logged-in student, profile, payments
    └── screens/
        ├── LoginScreen.js
        ├── DashboardScreen.js    # Home tab — balance summary + quick actions
        ├── FeesScreen.js         # Fees tab — itemized breakdown
        ├── PayScreen.js          # Pay tab — record a payment
        └── HistoryScreen.js      # History tab — past payments
```

## Notes

- There's no login password by design, to keep the demo simple — anyone can look up any Student ID. Add real authentication if your assignment requires it.
- The app stores nothing locally except the last-used server address (via AsyncStorage) — all fee/payment data lives in the backend's `data.json`.
- If you'd rather test in an emulator/simulator instead of a physical phone, `npx expo start` also supports pressing `a` (Android emulator) or `i` (iOS simulator, Mac only) once Android Studio / Xcode are set up.
