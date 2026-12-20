"use strict";

const CHARACTER_SETS = {
  uppercase: "ABCDEFGHIJKLMNOPQRSTUVWXYZ",
  lowercase: "abcdefghijklmnopqrstuvwxyz",
  numbers: "0123456789",
  symbols: "!@#$%^&*()-_=+[]{}|;:,.<>?",
};

const COPY_FEEDBACK_MS = 1600;
const MAX_GENERATION_ATTEMPTS = 1000;
const UINT32_RANGE = 0x100000000;

const passwordInput = document.getElementById("password");
const lengthInput = document.getElementById("length");
const lengthValue = document.getElementById("length-value");
const generateButton = document.getElementById("generate");
const copyButton = document.getElementById("copy");
const visibilityButton = document.getElementById("visibility");
const strengthMeter = document.querySelector(".strength");
const strengthLabel = document.getElementById("strength-label");
const statusText = document.getElementById("status");
const errorMessage = document.getElementById("error");

const checkboxes = document.querySelectorAll(".options input");
let copiedTimer;
let copyRequestId = 0;

function getRandomIndex(max) {
  // Accept only complete groups of equally likely indices.
  const limit = Math.floor(UINT32_RANGE / max) * max;
  const buffer = new Uint32Array(1);
  let value;

  do {
    crypto.getRandomValues(buffer);
    value = buffer[0];
  } while (value >= limit);

  return value % max;
}

function updateLengthUI() {
  const length = lengthInput.valueAsNumber;
  const min = Number(lengthInput.min);
  const max = Number(lengthInput.max);
  const percent = ((length - min) / (max - min)) * 100;
  lengthValue.textContent = length;
  lengthInput.style.setProperty("--progress", `${percent}%`);
  return length;
}

function createPassword(length, selectedSets) {
  const pool = selectedSets.join("");

  // Reject entire candidates missing any selected class to keep distribution unbiased.
  for (let attempt = 0; attempt < MAX_GENERATION_ATTEMPTS; attempt += 1) {
    let candidate = "";
    for (let i = 0; i < length; i += 1) {
      candidate += pool[getRandomIndex(pool.length)];
    }

    const hasAllSelectedClasses = selectedSets.every((set) =>
      [...candidate].some((char) => set.includes(char))
    );
    if (hasAllSelectedClasses) {
      return candidate;
    }
  }

  throw new Error("Could not generate a password with the selected options.");
}

function updateStrength(length, poolSize) {
  // Approximate upper bound before excluding strings missing a selected class.
  const bits = poolSize ? length * Math.log2(poolSize) : 0;
  let level = 0;
  if (bits >= 80) level = 4;
  else if (bits >= 60) level = 3;
  else if (bits >= 40) level = 2;
  else if (bits > 0) level = 1;

  strengthMeter.dataset.level = level;
  strengthLabel.textContent = ["None", "Weak", "Fair", "Good", "Strong"][level];
}

function showError(message) {
  errorMessage.textContent = message;
  errorMessage.hidden = false;
}

function resetFeedback() {
  // A pending clipboard operation may finish after the password changes.
  copyRequestId += 1;
  window.clearTimeout(copiedTimer);
  copyButton.classList.remove("copied");
  statusText.textContent = "";
  errorMessage.hidden = true;
  errorMessage.textContent = "";
}

function blockGeneration(message, disableGenerate = true) {
  passwordInput.value = "";
  generateButton.disabled = disableGenerate;
  copyButton.disabled = true;
  updateStrength(0, 0);
  showError(message);
}

function generatePassword() {
  resetFeedback();

  const length = updateLengthUI();

  if (typeof window.crypto?.getRandomValues !== "function") {
    blockGeneration("This browser cannot generate secure passwords.");
    return;
  }

  const selectedSets = [...checkboxes]
    .filter((box) => box.checked)
    .map((box) => CHARACTER_SETS[box.id]);
  if (selectedSets.length === 0) {
    blockGeneration("Select at least one character type to generate a password.");
    return;
  }

  try {
    const password = createPassword(length, selectedSets);
    const poolSize = selectedSets.join("").length;

    passwordInput.value = password;
    generateButton.disabled = false;
    copyButton.disabled = false;
    updateStrength(length, poolSize);
  } catch {
    blockGeneration("Could not generate a secure password right now. Please try again.", false);
  }
}

function syncVisibilityButton() {
  const isMasked = passwordInput.type === "password";
  const label = isMasked ? "Show password" : "Hide password";

  visibilityButton.setAttribute("aria-label", label);
  visibilityButton.title = label;
}

function toggleVisibility() {
  passwordInput.type = passwordInput.type === "password" ? "text" : "password";
  syncVisibilityButton();
}

function showCopyError() {
  showError("Could not copy automatically. Reveal the password if needed, select it, and copy manually.");
  passwordInput.focus();
  passwordInput.select();
}

async function copyPassword() {
  if (!passwordInput.value) {
    return;
  }

  resetFeedback();
  const currentCopy = copyRequestId;
  try {
    // Browsers may deny access or omit the Clipboard API on local pages.
    await navigator.clipboard.writeText(passwordInput.value);
    if (currentCopy !== copyRequestId) {
      return;
    }

    copyButton.classList.add("copied");
    statusText.textContent = "Password copied to clipboard.";
    copiedTimer = window.setTimeout(() => {
      copyButton.classList.remove("copied");
      copiedTimer = null;
    }, COPY_FEEDBACK_MS);
  } catch {
    if (currentCopy !== copyRequestId) {
      return;
    }

    showCopyError();
  }
}

lengthInput.addEventListener("input", generatePassword);
checkboxes.forEach((box) => box.addEventListener("change", generatePassword));
generateButton.addEventListener("click", () => {
  generatePassword();
  if (passwordInput.value) statusText.textContent = "New password generated.";
});
copyButton.addEventListener("click", copyPassword);
visibilityButton.addEventListener("click", toggleVisibility);

syncVisibilityButton();
generatePassword();
