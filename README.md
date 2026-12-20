# PassForge

Generate random passwords locally in your browser. Choose a length and the character types you need, then copy the result. PassForge works offline with no account, server, or build step.

## Getting started

[Download the ZIP](https://github.com/Shrek696/PassForge/archive/refs/heads/main.zip) and extract it, or clone the repository.

```sh
git clone https://github.com/Shrek696/PassForge.git
cd PassForge
```

Open `index.html` in a modern browser. Keep `style.css` and `script.js` in the same folder. There are no packages to install.

## Using PassForge

1. Open the page to generate a 16-character password with all four character types enabled.
2. Set **Password length** to any value from 8 to 64. Use the switches to include uppercase letters, lowercase letters, numbers, or symbols. Each change replaces the current password.
3. Choose **Generate password** to get a new result with the same settings. Every selected type appears at least once. Turning off all four types clears the result and disables generation.
4. Use the eye button to hide or reveal the password. **Copy password** copies the entire value, even when hidden or too long to fit in the field.

You can navigate with **Tab**, adjust the slider with the **arrow keys**, and toggle a switch with **Space**.

## Security and privacy

- **Randomness.** PassForge uses the browser's `crypto.getRandomValues()` API. If secure randomness is unavailable, generation stops.
- **Character selection.** Rejection sampling avoids modulo bias when mapping random values to characters. If a candidate lacks a required character type, the generator discards it and draws a new one.
- **Privacy.** The app has no analytics, external dependencies, or network requests. It keeps no password history.
- **Strength estimate.** The meter uses the password length and the size of the selected alphabet. This gives a rough upper bound because requiring each selected type reduces the number of possible passwords.

Some browsers restrict clipboard access on local pages. If copying fails, reveal the password, select the full text, and copy it manually. Your operating system or clipboard manager may retain copied values.

## Project files

| File | Purpose |
| --- | --- |
| [index.html](index.html) | HTML5 interface, accessible controls, and inline SVG icons |
| [style.css](style.css) | Responsive CSS layout, switch styles, and reduced-motion support |
| [script.js](script.js) | Vanilla JavaScript for generation, strength estimates, and clipboard handling |
