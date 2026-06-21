# 🔐 Password Strength Checker

A sleek, real-time password strength checker built with vanilla HTML, CSS, and JavaScript. Analyze password security with detailed feedback, entropy estimation, and crack-time approximations — all processed locally in your browser.

![Password Strength Checker](https://img.shields.io/badge/Status-Active-22c55e?style=flat-square)
![HTML](https://img.shields.io/badge/HTML5-%23E34F26?style=flat-square&logo=html5&logoColor=white)
![CSS](https://img.shields.io/badge/CSS3-%231572B6?style=flat-square&logo=css3&logoColor=white)
![JavaScript](https://img.shields.io/badge/JavaScript-%23F7DF1E?style=flat-square&logo=javascript&logoColor=black)

---

## ✨ Features

| Feature | Description |
|---|---|
| **Real-time Analysis** | Instant feedback as you type — no submit button needed |
| **Strength Score** | 0–100 numeric score with color-coded strength bar |
| **Entropy Calculation** | Shannon entropy estimation in bits |
| **Crack-Time Estimate** | Approximation based on 10B guesses/sec (GPU cluster) |
| **Requirements Checklist** | Animated check/fail indicators for 7 password criteria |
| **Common Password Detection** | Checks against a list of 100 commonly-used passwords |
| **Pattern Detection** | Flags sequential runs (`abcd`, `1234`, `qwerty`) and repeated characters |
| **Password Generator** | Cryptographically secure random password generation |
| **Toggle Visibility** | Show/hide password with eye icon |
| **Copy to Clipboard** | One-click copy with toast notification |
| **100% Client-Side** | Your password never leaves your browser |

---

## 🚀 Getting Started

### Prerequisites

- A modern web browser (Chrome, Firefox, Edge, Safari)
- No build tools, frameworks, or dependencies required

### Installation

1. **Clone the repository:**
   ```bash
   git clone https://github.com/your-username/Password_Strength_Checker.git
   cd Password_Strength_Checker
   ```

2. **Open in browser:**
   ```bash
   # Simply open the HTML file
   open index.html        # macOS
   start index.html       # Windows
   xdg-open index.html    # Linux
   ```

   Or use a live server extension in VS Code for auto-reload during development.

---

## 📁 Project Structure

```
Password_Strength_Checker/
├── index.html      # Main HTML structure & layout
├── style.css       # Premium dark glass-morphism styles
├── script.js       # Core logic — scoring, entropy, generation
└── README.md       # This file
```

---

## 🧮 How Scoring Works

The password score (0–100) is calculated from multiple factors:

### Positive Factors

| Factor | Max Points | Details |
|---|---|---|
| Character classes | 25 | +6.25 per class (lowercase, uppercase, digits, symbols) |
| Length | 30 | +8 at 8 chars, +8 at 12, +7 at 16, +7 at 20 |
| Entropy bonus | 30 | `min(30, entropy / 4)` |
| Unique char ratio | 15 | Higher ratio of unique characters = more points |

### Penalties

| Penalty | Effect |
|---|---|
| Common password | Score hard-capped to 5 |
| Excessive repeats (`aaa`) | −15 points |
| Sequential patterns (`abcd`) | −10 points |

### Strength Tiers

| Score | Label | Color |
|---|---|---|
| 0–25 | Weak | 🔴 Red |
| 26–50 | Fair | 🟡 Amber |
| 51–75 | Good | 🟢 Green |
| 76–100 | Strong | 🔵 Cyan |

### Crack-Time Estimation

Estimated using Shannon entropy with an assumption of **10 billion guesses per second** (representative of a modern GPU cluster). The formula:

```
Time = 2^entropy / (guesses_per_sec × 2)
```

The division by 2 accounts for average-case (finding the password halfway through the keyspace).

---

## 🔒 Security & Privacy

- **Zero data transmission** — all processing happens in your browser
- **No cookies, analytics, or tracking**
- **Password generator uses `crypto.getRandomValues()`** for cryptographically secure randomness
- This tool is for **educational and personal use** — for critical security needs, use a dedicated password manager

---

## 🛠️ Technologies

- **HTML5** — Semantic structure with accessibility attributes
- **CSS3** — Glass-morphism, CSS custom properties, animations, responsive design
- **Vanilla JavaScript** — No frameworks or libraries
- **Web Crypto API** — Secure random number generation

---

## 📄 License

This project is open source and available under the [MIT License](LICENSE).

---

## 🤝 Contributing

Contributions are welcome! Feel free to:

1. Fork the repository
2. Create a feature branch (`git checkout -b feature/awesome-feature`)
3. Commit your changes (`git commit -m 'Add awesome feature'`)
4. Push to the branch (`git push origin feature/awesome-feature`)
5. Open a Pull Request

---

<p align="center">
  Built with ❤️ using vanilla web technologies
</p>