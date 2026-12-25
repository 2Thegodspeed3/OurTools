# Security Policy

## Privacy-First Architecture

Toolio is designed so that most utilities process files and text directly inside the user's browser using client-side JavaScript and WebAssembly. Server-side endpoints are limited to the media helper routes under `app/api/media/` (`inspect`, `extract-images`, `proxy`) and optional configured features.

## Supported Versions

Only the latest version on the `main` branch is actively maintained and receives security fixes.

## Reporting a Vulnerability

If you discover a security issue, **please do not open a public GitHub issue** with exploit details.

Instead, report it privately through either:

1. **GitHub Security Advisories** — If enabled on this repository, use the **Security → Report a vulnerability** tab.
2. **Direct Contact** — Send a private message via [Facebook](https://www.facebook.com/share/1FNTASFSpL/?mibextid=wwXIfr) with:
   - A clear description of the vulnerability and affected route or tool.
   - Steps to reproduce or a minimal proof of concept.
   - Potential impact and any suggested remediation.

We will acknowledge your report as soon as possible and work to resolve verified issues promptly.

## Best Practices for Self-Hosting

- Never commit `.env.local` or real API credentials to version control.
- Set `GEMINI_API_KEY` and `APP_URL` as server-side environment variables only (never prefix secrets with `NEXT_PUBLIC_`).
- Keep dependencies up to date using the automated weekly Dependabot pull requests.
