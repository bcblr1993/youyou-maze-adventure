# Project Release & Deployment Standard (`youyou-maze-adventure`)

## Production Environment
- **Online URL**: `https://youyou.light.baizhiedu.xin` (GitHub Pages mirror: `https://bcblr1993.github.io/youyou-maze-adventure/`)
- **Server Host**: `ubuntu@43.155.167.224` (port `22`, Seoul lightweight server)
- **Deploy Path**: `/home/ubuntu/services/youyou-maze`
- **Container & Proxy**: Docker Compose (`compose.yaml` copied from `deploy/compose.yaml`) behind Traefik v2.11 on external Docker network `proxy` with automatic Let's Encrypt HTTP-01 TLS (`certresolver: le-http`).
- **Security Rule**: Never store SSH passwords, API tokens, or secrets in `AGENTS.md` or any tracked file. Use configured SSH keys or session-supplied credentials only.

## Mandatory Release Pipeline (Every New Version)
Whenever releasing a new version, execute these steps in order:

1. **Automated Verification**
   - Run `npm test` and confirm all unit tests pass.
   - Run `npm run build` and confirm Vite builds cleanly without errors.
2. **Git Push**
   - Commit changes with Conventional Commits and push to `origin main`.
   - Confirm the GitHub Actions workflow (`CI & Deploy GitHub Pages`) completes with `success`.
3. **Update Online Service (Seoul Server)**
   - Pull latest `main` and rebuild the Docker container on `ubuntu@43.155.167.224`:
     ```bash
     cd /home/ubuntu/services/youyou-maze && \
       git fetch --depth 1 origin main && \
       git reset --hard origin/main && \
       cp deploy/compose.yaml compose.yaml && \
       sudo docker compose up -d --build
     ```
   - Confirm container `youyou-maze-app-1` reports status `healthy`.
   - Smoke-check live HTTPS (`https://youyou.light.baizhiedu.xin/health`, `https://youyou.light.baizhiedu.xin/`) and WebSocket (`wss://youyou.light.baizhiedu.xin/ws`).
4. **Post-Release Local Cleanup (Required)**
   - Clean local build outputs and temporary/verification files so the Mac workspace stays tidy:
     ```bash
     rm -rf dist *.log .DS_Store
     ```
   - Remove any temporary screenshots, profiles, or scratch scripts generated during release verification.
   - Confirm `git status` is clean. (Note: running `npm run lan` locally automatically rebuilds `dist/` whenever needed.)
