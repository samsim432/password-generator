// --- Character Sets ---
const CHAR_SETS = {
  uppercase: 'ABCDEFGHIJKLMNOPQRSTUVWXYZ',
  lowercase: 'abcdefghijklmnopqrstuvwxyz',
  numbers: '0123456789',
  symbols: '!@#$%^&*()_+-=[]{}|;:,.<>?'
};

// --- DOM Elements ---
const passwordDisplay = document.getElementById('passwordDisplay');
const lengthSlider = document.getElementById('lengthSlider');
const lengthValue = document.getElementById('lengthValue');
const uppercaseCheckbox = document.getElementById('includeUppercase');
const lowercaseCheckbox = document.getElementById('includeLowercase');
const numbersCheckbox = document.getElementById('includeNumbers');
const symbolsCheckbox = document.getElementById('includeSymbols');
const generateBtn = document.getElementById('generateBtn');
const errorMessage = document.getElementById('errorMessage');
const copyBtn = document.getElementById('copyBtn');
const copyText = document.getElementById('copyText');
const strengthText = document.getElementById('strengthText');
const strengthBars = document.getElementById('strengthBars');

let copyTimeout = null;

// --- Helper: CSPRNG Random Index ---
function getSecureRandomInt(max) {
  const array = new Uint32Array(1);
  window.crypto.getRandomValues(array);
  return array[0] % max;
}

// --- Helper: Shuffle Array (Fisher-Yates) ---
function shuffleArray(array) {
  for (let i = array.length - 1; i > 0; i--) {
    const j = getSecureRandomInt(i + 1);
    [array[i], array[j]] = [array[j], array[i]];
  }
  return array;
}

// --- Dynamic Slider Fill ---
function updateSliderTrack() {
  const min = lengthSlider.min || 6;
  const max = lengthSlider.max || 32;
  const val = lengthSlider.value;
  const percentage = ((val - min) / (max - min)) * 100;
  lengthSlider.style.background = `linear-gradient(to right, var(--accent-primary) 0%, var(--accent-primary) ${percentage}%, var(--card-border) ${percentage}%, var(--card-border) 100%)`;
}

// --- Evaluate Password Strength ---
function evaluateStrength(length, hasUpper, hasLower, hasNum, hasSym) {
  let score = 0;

  // Length scoring
  if (length >= 16) score += 3;
  else if (length >= 12) score += 2;
  else if (length >= 8) score += 1;

  // Diversity scoring
  const varietyCount = [hasUpper, hasLower, hasNum, hasSym].filter(Boolean).length;
  if (varietyCount === 4) score += 2;
  else if (varietyCount >= 3) score += 1;

  // Map score to rating
  if (score >= 5) return { level: 'very-strong', label: 'VERY STRONG' };
  if (score === 4) return { level: 'strong', label: 'STRONG' };
  if (score === 3) return { level: 'medium', label: 'MEDIUM' };
  return { level: 'weak', label: 'WEAK' };
}

// --- Update Strength UI ---
function updateStrengthUI(strength) {
  strengthBars.className = 'strength-bars';

  if (!strength) {
    strengthText.textContent = '-';
    return;
  }

  strengthText.textContent = strength.label;
  strengthBars.classList.add(strength.level);
}

// --- Generate Password Function ---
function generatePassword() {
  const length = parseInt(lengthSlider.value, 10);
  const includeUpper = uppercaseCheckbox.checked;
  const includeLower = lowercaseCheckbox.checked;
  const includeNum = numbersCheckbox.checked;
  const includeSym = symbolsCheckbox.checked;

  // Validation: At least one set must be selected
  if (!includeUpper && !includeLower && !includeNum && !includeSym) {
    showError('Please select at least one character type.');
    passwordDisplay.value = '';
    updateStrengthUI(null);
    return null;
  }

  clearError();

  let pool = '';
  const guaranteedChars = [];

  if (includeUpper) {
    pool += CHAR_SETS.uppercase;
    guaranteedChars.push(CHAR_SETS.uppercase[getSecureRandomInt(CHAR_SETS.uppercase.length)]);
  }
  if (includeLower) {
    pool += CHAR_SETS.lowercase;
    guaranteedChars.push(CHAR_SETS.lowercase[getSecureRandomInt(CHAR_SETS.lowercase.length)]);
  }
  if (includeNum) {
    pool += CHAR_SETS.numbers;
    guaranteedChars.push(CHAR_SETS.numbers[getSecureRandomInt(CHAR_SETS.numbers.length)]);
  }
  if (includeSym) {
    pool += CHAR_SETS.symbols;
    guaranteedChars.push(CHAR_SETS.symbols[getSecureRandomInt(CHAR_SETS.symbols.length)]);
  }

  // Fill remaining length
  const passwordChars = [...guaranteedChars];
  for (let i = guaranteedChars.length; i < length; i++) {
    const randomIndex = getSecureRandomInt(pool.length);
    passwordChars.push(pool[randomIndex]);
  }

  // Shuffle
  const finalPassword = shuffleArray(passwordChars).join('');
  passwordDisplay.value = finalPassword;

  // Update Strength Meter
  const strength = evaluateStrength(length, includeUpper, includeLower, includeNum, includeSym);
  updateStrengthUI(strength);

  return finalPassword;
}

// --- Copy to Clipboard ---
async function copyToClipboard() {
  const password = passwordDisplay.value;

  if (!password) {
    showError('Generate a password first before copying.');
    return;
  }

  try {
    await navigator.clipboard.writeText(password);

    copyText.textContent = 'Copied!';
    copyBtn.style.borderColor = 'var(--strong-color)';
    copyBtn.style.color = 'var(--strong-color)';

    clearTimeout(copyTimeout);
    copyTimeout = setTimeout(() => {
      copyText.textContent = 'Copy';
      copyBtn.style.borderColor = '';
      copyBtn.style.color = '';
    }, 2000);
  } catch (err) {
    showError('Failed to copy password to clipboard.');
  }
}

// --- Error Helpers ---
function showError(message) {
  errorMessage.textContent = message;
  errorMessage.classList.add('visible');
  errorMessage.setAttribute('aria-hidden', 'false');
}

function clearError() {
  errorMessage.textContent = '';
  errorMessage.classList.remove('visible');
  errorMessage.setAttribute('aria-hidden', 'true');
}

// --- Event Listeners ---
lengthSlider.addEventListener('input', (e) => {
  lengthValue.textContent = e.target.value;
  updateSliderTrack();
  generatePassword();
});

[uppercaseCheckbox, lowercaseCheckbox, numbersCheckbox, symbolsCheckbox].forEach((checkbox) => {
  checkbox.addEventListener('change', generatePassword);
});

generateBtn.addEventListener('click', (e) => {
  e.preventDefault();
  generatePassword();
});

copyBtn.addEventListener('click', copyToClipboard);

// Initialize
window.addEventListener('DOMContentLoaded', () => {
  updateSliderTrack();
  generatePassword();
});