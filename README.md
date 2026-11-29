# LifeFlow 🌊

> A beautifully designed, **100% offline** personal life tracker — track your habits, manage your finances, and stay on top of debts, all from one app.

Built with **React Native + Expo SDK 51**, fully written in **TypeScript**, with a premium dark/light UI, custom SVG charts, haptic feedback, and SQLite local storage.

---

## ✨ Features

### 🎯 Habits
- Add up to 10 daily habits with custom emoji
- One-tap toggle with SVG circular ring animation
- Swipe left to delete, tap to edit
- Daily streak counter with 🔥 badge
- Live clock + day picker to log past/future days
- SVG progress graph showing last 7 days
- Motivational message based on completion rate
- Auto-refresh on screen focus

### 💳 Finance (3 Tabs)
**📊 Stats Dashboard**
- Monthly balance hero card (income vs expenses)
- Donut/pie chart for expense category breakdown
- Money flow line chart (daily balance trend)
- Recent transactions list

**📋 Transactions**
- Add / edit / delete income & expenses
- Filter by type (All / Income / Expense)
- Filter by category
- Color-coded accent bar per card (green = income, red = expense)
- Type badge on each transaction

**🤝 Debt Tracker** *(new)*
- Track money you **lent** to others or **borrowed** from someone
- Live balance summary: "Others Owe You" · "You Owe Others" · "Net Balance"
- Swipe left → **Settle** a debt (archives it)
- Swipe right → Delete
- Tap to **edit** person name, amount, note, date
- Color-coded avatar per person

### ⚙️ Settings
- Colored initials avatar with PRO badge
- Dark / Light mode toggle
- Currency selector: PKR · USD · EUR · GBP · AED
- Clear habits or expenses data
- Logout

### 🔒 Auth
- Sign up / Login with local SQLite storage
- Auto-login on app relaunch
- Shake animation + haptic feedback on invalid input
- Feature highlight chips on login screen

---

## 🛠 Tech Stack

| Category | Package |
|---|---|
| Framework | Expo SDK 51 + React Native 0.74 |
| Language | TypeScript |
| Navigation | Expo Router v3 (file-based) |
| Database | expo-sqlite (synchronous WAL mode) |
| Session & Settings | @react-native-async-storage/async-storage |
| Charts & Graphics | react-native-svg |
| Gestures (swipe) | react-native-gesture-handler |
| Safe Area | react-native-safe-area-context |
| Fonts | @expo-google-fonts/poppins (400/500/600/700) |
| Haptics | expo-haptics |
| Splash Screen | expo-splash-screen |

---

## 📁 Project Structure

```
app/
  index.tsx                # Entry redirect
  _layout.tsx              # Root layout — fonts, DB init, auth guard
  (auth)/
    _layout.tsx
    login.tsx              # Login with logo, feature chips, form card
    signup.tsx
  (tabs)/
    _layout.tsx            # Animated bottom tab bar
    habits.tsx             # Habits screen
    expenses.tsx           # Finance screen (Stats / Transactions / Debts)
    settings.tsx           # Settings screen

components/
  Logo.tsx                 # SVG LifeFlow logo
  HabitCard.tsx            # Emoji bubble + SVG ring toggle
  HabitGraph.tsx           # 7-day SVG progress graph
  ExpenseCard.tsx          # Accent bar + type badge card
  DebtCard.tsx             # Person avatar + lent/borrowed card
  PieChart.tsx             # SVG donut chart
  MoneyFlowChart.tsx       # SVG line chart
  BalanceCard.tsx          # Monthly balance summary
  AddHabitModal.tsx
  AddExpenseModal.tsx
  AddDebtModal.tsx         # Debt add/edit modal with type toggle

hooks/
  useTheme.ts
  useHabits.ts
  useExpenses.ts
  useDebts.ts              # Debt CRUD + balance calculations

context/
  ThemeContext.tsx
  AuthContext.tsx

services/
  db.ts                    # SQLite table init (habits, transactions, debts)
  authService.ts

constants/
  colors.ts                # Dark + light theme palettes
  icons.ts                 # Category emoji + color map

types/
  index.ts                 # Habit, Transaction, Debt, User interfaces
```

---

## 🚀 Getting Started

### Prerequisites
- Node.js 18+
- [Expo Go](https://expo.dev/go) app on your Android/iOS phone

### Install

```bash
npm install --legacy-peer-deps
```

### Run (Development)

```bash
npx expo start --clear
```

Scan the QR code with **Expo Go** on your phone.

> If your phone can't connect, run with tunnel:
> ```bash
> npx expo start --tunnel
> ```

---

## 📦 Build APK (No phone setup needed)

```bash
npm install -g eas-cli
eas login
eas build -p android --profile preview
```

EAS builds in the cloud and gives you a **download link** for the APK — install directly on any Android device.

### Play Store build
```bash
eas build -p android --profile production
```

---

## 🌐 Environment

**No API keys required.** The app is 100% offline — all data lives on the device using SQLite and AsyncStorage.

---

## 👤 Author

**Ammad Nasir**
[github.com/Ammad-Nasir](https://github.com/Ammad-Nasir)

---

## 📄 License

MIT — free to use, modify and distribute.
