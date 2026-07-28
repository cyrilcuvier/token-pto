# Security Policy

Token PTO Gateway is a satirical, static, single-page toy. It has no backend,
no database, no authentication, and no server-side state.

## Data handling

- No API key, Bitcoin private key, or passphrase entered on this page is ever
  stored (no `localStorage`, `sessionStorage`, or cookies), logged (no
  `console.log`), or transmitted over the network.
- The page's Content-Security-Policy sets `connect-src 'none'`, so the browser
  itself blocks any outbound network request the page's JavaScript could ever
  attempt to make.
- All "token redemption" math and animations run entirely from values read
  once in a form handler and discarded immediately after.

## Reporting a vulnerability

This is a non-commercial joke project with no user accounts and no real
financial or AI functionality. If you still find a security issue (e.g. a way
for the page to make an outbound network call, or a way for entered data to
persist across a reload), open an issue on the project's GitHub repository.
