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

  // Fill the remaining length from the combined character pool
  const passwordChars = [...guaranteedChars];
  for (let i = guaranteedChars.length; i < length; i++) {
    const randomIndex = getSecureRandomInt(pool.length);
    passwordChars.push(pool[randomIndex]);
  }

  // Shuffle to prevent guaranteed characters from always appearing first
  const finalPassword = shuffleArray(passwordChars).join('');
  passwordDisplay.value = finalPassword;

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

    // Visual feedback
    copyText.textContent = 'Copied!';
    copyBtn.style.borderColor = 'var(--strong-color)';
    copyBtn.style.color = 'var(--strong-color)';

    // Reset button text after 2 seconds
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
});

generateBtn.addEventListener('click', (e) => {
  e.preventDefault();
  generatePassword();
});

copyBtn.addEventListener('click', copyToClipboard);

// Auto-generate a password on initial page load
window.addEventListener('DOMContentLoaded', () => {
  generatePassword();
});