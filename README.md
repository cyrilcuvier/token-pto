<p align="center">
  <img src="src/assets/deckchair-logo.svg" alt="Token PTO Gateway logo" width="96" height="96" />
</p>

# Token PTO Gateway

A satirical "API Gateway for Out of Office Tokens." Enter fake AI provider
API keys, pick your vacation dates, click **I'M OUT OF THE OFFICE**, and
watch an animation "redeem" your unused AI tokens into vacation tokens —
with a fake Bitcoin payout screen at the end.

This is a joke. See the in-app legal notice for details.

## What this is not

- Not a real API gateway. No request is ever sent to ChatGPT, Claude, Gemini,
  or any other service.
- Not a wallet. Never enter a real Bitcoin private key or passphrase here, or
  anywhere else you don't fully control and understand.
- Not financial advice.

## Running locally

Serve the `src/` folder with any static file server, for example:

```bash
python3 -m http.server -d src 8080
```

Then open `http://localhost:8080/`. (Opening `src/index.html` directly via
`file://` will not work — browsers block ES module imports over the `file://`
protocol.)

## Running the container

```bash
docker build -t token-pto-gateway .
docker run --rm -p 8080:8080 token-pto-gateway
```

Then open `http://localhost:8080/`.

For a hardened run (read-only root filesystem, no capabilities, no
privilege escalation), nginx's writable scratch directories
(`/var/lib/nginx/tmp` and `/tmp` for the pid file) need to be mounted as
tmpfs since the rest of the filesystem is never written to at runtime:

```bash
docker run --rm -p 8080:8080 \
  --read-only \
  --cap-drop=ALL \
  --security-opt=no-new-privileges \
  --tmpfs /tmp \
  --tmpfs /var/lib/nginx/tmp \
  token-pto-gateway
```

## Development

Pure logic (the fake tokenomics math) lives in `src/logic.js` and is unit
tested with Node's built-in test runner (no dependencies required):

```bash
node --test tests/
```

A grep-based check guards against any code path that would send user input
over the network or persist it:

```bash
./scripts/check-no-network.sh
```
