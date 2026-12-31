# Password Manager Pro

A locally running password manager built with HTML, CSS, and JavaScript.
It includes a password generator, password-strength estimator, and an
encrypted local vault.

## Author

-   **GitHub:** [@humzahali182](https://github.com/humzahali182)
-   **Email:** humzahali182@gmail.com

## Features

-   Generate random passwords using the browser's Web Crypto API.
-   Configure password length and character groups.
-   Estimate password strength as you type.
-   Create and unlock a master-password-protected vault.
-   Encrypt vault data with AES-256-GCM.
-   Derive the encryption key with PBKDF2 (SHA-256).
-   Add, edit, search, copy, and delete saved accounts.
-   Store the encrypted vault locally in the browser.

## Project Structure

``` text
Password-Manager/
├── index.html
├── css/
│   └── style.css
├── js/
│   ├── app.js
│   ├── generator.js
│   ├── strength.js
│   ├── storage.js
│   └── dashboard.js
├── assets/
│   └── icons/
├── README.md
└── LICENSE
```

## Run Locally

1.  Clone or download this repository.
2.  Open the project folder in Visual Studio Code.
3.  Run `index.html` using a local development server such as the VS
    Code Live Server extension.
4.  On first launch, create a strong master password.
5.  Add accounts and use the generator as needed.

Use `http://localhost` or HTTPS. Browser cryptography features such as
`crypto.subtle` require a secure context in supported browsers.

## Security Notes

-   The vault contents are encrypted in the browser using AES-GCM before
    being stored in `localStorage`.
-   The encryption key is derived from the master password using PBKDF2
    with SHA-256.
-   The master password is not stored by this application.
-   If you forget the master password, the encrypted vault cannot be
    unlocked.
-   Clearing browser storage or site data can permanently delete the
    vault. Keep a secure backup before doing so.
-   This project is an educational starting point, not an independently
    audited password manager. Do not use it to protect critical or
    high-value credentials without a professional security review.
-   The password-strength indicator is an estimate, not a guarantee of
    security.
-   Avoid using the application on shared or untrusted devices.

## Technologies

-   HTML5
-   CSS3
-   JavaScript
-   Web Crypto API
-   AES-GCM
-   PBKDF2
-   Browser localStorage

## License

This project is licensed under the MIT License. See the
[LICENSE](LICENSE) file for details.
