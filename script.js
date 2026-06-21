/* ============================================================
   Password Strength Checker — Core Logic
   ============================================================
   Scoring is based on:
     1. Character-class diversity (lowercase, uppercase, digits, symbols)
     2. Password length (tiered bonuses)
     3. Shannon entropy estimation
     4. Penalty: common passwords, sequential runs, repeated chars
   ============================================================ */

// ---------- Common Passwords (top 100 most-used) ----------
const COMMON_PASSWORDS = new Set([
  "password", "123456", "12345678", "qwerty", "abc123",
  "monkey", "1234567", "letmein", "trustno1", "dragon",
  "baseball", "iloveyou", "master", "sunshine", "ashley",
  "michael", "shadow", "123123", "654321", "superman",
  "qazwsx", "football", "password1", "password123", "welcome",
  "hello", "charlie", "donald", "login", "admin",
  "princess", "qwerty123", "solo", "passw0rd", "starwars",
  "121212", "flower", "hottie", "loveme", "zaq1zaq1",
  "696969", "mustang", "000000", "1234", "12345",
  "111111", "1234567890", "access", "987654321", "azerty",
  "qwerty1", "1q2w3e4r", "1qaz2wsx", "google", "1q2w3e",
  "abcdef", "aaaaaa", "123321", "password1234", "qwertyuiop",
  "computer", "baseball1", "dragon1", "pepper", "killer",
  "jessica", "letmein1", "liverpool", "cheese", "amanda",
  "joshua", "hunter", "robert", "matthew", "daniel",
  "thomas", "jordan", "andrew", "harley", "buster",
  "soccer", "hockey", "george", "ranger", "tigger",
  "william", "austin", "nicole", "summer", "secret",
  "freedom", "whatever", "corvette", "mercedes", "thunder",
  "phoenix", "camaro", "midnight", "silver", "iceman",
]);

// ---------- Sequential patterns ----------
const SEQUENCES = [
  "abcdefghijklmnopqrstuvwxyz",
  "zyxwvutsrqponmlkjihgfedcba",
  "01234567890",
  "09876543210",
  "qwertyuiop",
  "asdfghjkl",
  "zxcvbnm",
];

// ---------- DOM References ----------
const passwordInput    = document.getElementById("password");
const strengthLabel    = document.getElementById("strength-label");
const strengthScore    = document.getElementById("strength-score");
const strengthFill     = document.getElementById("strength-fill");
const crackTimeEl      = document.getElementById("crack-time");
const entropyEl        = document.getElementById("entropy-display");
const toggleBtn        = document.getElementById("toggle-visibility");
const iconEye          = document.getElementById("icon-eye");
const iconEyeOff       = document.getElementById("icon-eye-off");
const copyBtn          = document.getElementById("copy-btn");
const passwordCard     = document.getElementById("password-card");
const genLengthSlider  = document.getElementById("gen-length");
const genLengthValue   = document.getElementById("gen-length-value");
const generateBtn      = document.getElementById("generate-btn");
const toastEl          = document.getElementById("toast");

// ---------- Toggle Visibility ----------
toggleBtn.addEventListener("click", () => {
  const isHidden = passwordInput.type === "password";
  passwordInput.type = isHidden ? "text" : "password";
  iconEye.style.display    = isHidden ? "none" : "block";
  iconEyeOff.style.display = isHidden ? "block" : "none";
  passwordInput.focus();
});

// ---------- Copy to Clipboard ----------
copyBtn.addEventListener("click", async () => {
  const pw = passwordInput.value;
  if (!pw) return showToast("Nothing to copy");
  try {
    await navigator.clipboard.writeText(pw);
    showToast("Copied to clipboard ✓");
  } catch {
    showToast("Copy failed — try manually");
  }
});

// ---------- Password Input Handler ----------
passwordInput.addEventListener("input", () => {
  const pw = passwordInput.value;
  if (pw.length === 0) {
    resetUI();
    return;
  }
  evaluatePassword(pw);
});

// ---------- Core Evaluation ----------
function evaluatePassword(password) {
  const checks = runChecks(password);
  const entropy = calcEntropy(password);
  const score = calcScore(password, checks, entropy);
  const crackTime = estimateCrackTime(entropy);

  updateStrengthUI(score, entropy, crackTime);
  updateChecklist(checks);
}

// ---------- Run Checks ----------
function runChecks(pw) {
  return {
    length:    pw.length >= 8,
    lowercase: /[a-z]/.test(pw),
    uppercase: /[A-Z]/.test(pw),
    number:    /[0-9]/.test(pw),
    symbol:    /[^A-Za-z0-9]/.test(pw),
    noCommon:  !COMMON_PASSWORDS.has(pw.toLowerCase()),
    noRepeat:  !hasExcessiveRepeats(pw),
  };
}

// ---------- Excessive Repeats (3+ identical chars in a row) ----------
function hasExcessiveRepeats(pw) {
  return /(.)\1{2,}/.test(pw);
}

// ---------- Sequential Run Detection ----------
function hasSequentialRun(pw, minLen = 4) {
  const lower = pw.toLowerCase();
  for (const seq of SEQUENCES) {
    for (let i = 0; i <= seq.length - minLen; i++) {
      const sub = seq.substring(i, i + minLen);
      if (lower.includes(sub)) return true;
    }
  }
  return false;
}

// ---------- Shannon Entropy (bits) ----------
function calcEntropy(pw) {
  if (pw.length === 0) return 0;

  // Estimate the effective character pool size
  let poolSize = 0;
  if (/[a-z]/.test(pw)) poolSize += 26;
  if (/[A-Z]/.test(pw)) poolSize += 26;
  if (/[0-9]/.test(pw)) poolSize += 10;
  if (/[^A-Za-z0-9]/.test(pw)) poolSize += 33;

  if (poolSize === 0) poolSize = 26; // fallback

  // Bits = length × log2(poolSize)
  const bitsPerChar = Math.log2(poolSize);
  let entropy = pw.length * bitsPerChar;

  // Penalise low uniqueness ratio (e.g. "aaaaaaa" has low diversity)
  const uniqueChars = new Set(pw).size;
  const uniqueRatio = uniqueChars / pw.length;
  if (uniqueRatio < 0.5) {
    entropy *= (0.5 + uniqueRatio); // reduce entropy for repetitive passwords
  }

  return Math.round(entropy * 10) / 10;
}

// ---------- Score Calculation (0–100) ----------
function calcScore(pw, checks, entropy) {
  let score = 0;

  // --- Character-class points (0-25) ---
  const classCount = [checks.lowercase, checks.uppercase, checks.number, checks.symbol]
    .filter(Boolean).length;
  score += classCount * 6.25; // max 25

  // --- Length points (0-30) ---
  if (pw.length >= 8)  score += 8;
  if (pw.length >= 12) score += 8;
  if (pw.length >= 16) score += 7;
  if (pw.length >= 20) score += 7;

  // --- Entropy bonus (0-30) ---
  score += Math.min(30, entropy / 4);

  // --- Bonus for many unique characters (0-15) ---
  const uniqueChars = new Set(pw).size;
  score += Math.min(15, (uniqueChars / pw.length) * 15);

  // --- Penalties ---
  if (!checks.noCommon)  score = Math.min(score, 5);   // common password → hard cap
  if (!checks.noRepeat)  score -= 15;                   // repeating characters
  if (hasSequentialRun(pw)) score -= 10;                // sequential patterns

  return Math.max(0, Math.min(100, Math.round(score)));
}

// ---------- Crack-Time Estimation ----------
function estimateCrackTime(entropy) {
  // Assume 10 billion guesses/sec (modern GPU cluster)
  const guessesPerSec = 1e10;
  const totalGuesses = Math.pow(2, entropy);
  const seconds = totalGuesses / guessesPerSec / 2; // average = half the keyspace

  if (seconds < 1)          return "Instant";
  if (seconds < 60)         return `${Math.round(seconds)} seconds`;
  if (seconds < 3600)       return `${Math.round(seconds / 60)} minutes`;
  if (seconds < 86400)      return `${Math.round(seconds / 3600)} hours`;
  if (seconds < 31536000)   return `${Math.round(seconds / 86400)} days`;
  if (seconds < 31536000 * 100)   return `${Math.round(seconds / 31536000)} years`;
  if (seconds < 31536000 * 1e6)   return `${(seconds / 31536000 / 1e3).toFixed(0)}K years`;
  if (seconds < 31536000 * 1e9)   return `${(seconds / 31536000 / 1e6).toFixed(0)}M years`;
  return "Centuries+";
}

// ---------- UI Updates ----------
function updateStrengthUI(score, entropy, crackTime) {
  let label, color, stateClass;

  if (score <= 25) {
    label = "Weak";
    color = "var(--color-weak)";
    stateClass = "strength-state-weak";
  } else if (score <= 50) {
    label = "Fair";
    color = "var(--color-fair)";
    stateClass = "strength-state-fair";
  } else if (score <= 75) {
    label = "Good";
    color = "var(--color-good)";
    stateClass = "strength-state-good";
  } else {
    label = "Strong";
    color = "var(--color-strong)";
    stateClass = "strength-state-strong";
  }

  strengthLabel.textContent = `Strength: ${label}`;
  strengthScore.textContent = `${score}/100`;
  strengthFill.style.width = `${score}%`;
  strengthFill.style.backgroundColor = color;

  crackTimeEl.textContent = `⏱ Crack time: ${crackTime}`;
  entropyEl.textContent = `🔑 ${entropy} bits`;

  // State class on card
  passwordCard.classList.remove("strength-state-weak", "strength-state-fair", "strength-state-good", "strength-state-strong");
  passwordCard.classList.add(stateClass);
}

function updateChecklist(checks) {
  toggleCheck("check-length",    checks.length);
  toggleCheck("check-lowercase", checks.lowercase);
  toggleCheck("check-uppercase", checks.uppercase);
  toggleCheck("check-number",    checks.number);
  toggleCheck("check-symbol",    checks.symbol);
  toggleCheck("check-no-common", checks.noCommon);
  toggleCheck("check-no-repeat", checks.noRepeat);
}

function toggleCheck(id, pass) {
  document.getElementById(id).classList.toggle("pass", pass);
}

function resetUI() {
  strengthLabel.textContent = "Enter a password to begin";
  strengthScore.textContent = "";
  strengthFill.style.width = "0%";
  crackTimeEl.textContent = "";
  entropyEl.textContent = "";
  passwordCard.classList.remove("strength-state-weak", "strength-state-fair", "strength-state-good", "strength-state-strong");

  document.querySelectorAll(".checklist li").forEach(li => li.classList.remove("pass"));
}

// ---------- Password Generator ----------
genLengthSlider.addEventListener("input", () => {
  genLengthValue.textContent = genLengthSlider.value;
});

generateBtn.addEventListener("click", () => {
  const length    = parseInt(genLengthSlider.value);
  const useUpper  = document.getElementById("gen-upper").checked;
  const useLower  = document.getElementById("gen-lower").checked;
  const useDigits = document.getElementById("gen-digits").checked;
  const useSymbols = document.getElementById("gen-symbols").checked;

  let charset = "";
  if (useLower)  charset += "abcdefghijklmnopqrstuvwxyz";
  if (useUpper)  charset += "ABCDEFGHIJKLMNOPQRSTUVWXYZ";
  if (useDigits) charset += "0123456789";
  if (useSymbols) charset += "!@#$%^&*()_+-=[]{}|;:',.<>?/~`";

  if (charset.length === 0) {
    showToast("Select at least one character type");
    return;
  }

  // Use crypto API for better randomness
  const array = new Uint32Array(length);
  crypto.getRandomValues(array);

  let result = "";
  for (let i = 0; i < length; i++) {
    result += charset[array[i] % charset.length];
  }

  passwordInput.value = result;
  passwordInput.type = "text";
  iconEye.style.display = "none";
  iconEyeOff.style.display = "block";
  passwordInput.dispatchEvent(new Event("input"));

  showToast("Password generated ✓");
});

// ---------- Toast ----------
let toastTimer;
function showToast(msg) {
  toastEl.textContent = msg;
  toastEl.classList.add("show");
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => toastEl.classList.remove("show"), 2200);
}