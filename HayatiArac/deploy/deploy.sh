#!/usr/bin/env bash
# HayatiAraç deploy script: API (dotnet publish → systemd) + frontend (Vite build → Nginx web kökü).
#
# Aşama A (WSL provası): DEPLOY_HOST=local (varsayılan) ile, WSL dosya sistemine
# doğrudan kopyalar (cp).
# Aşama B (gerçek VPS): DEPLOY_HOST=<sunucu-ip-veya-domain> ve DEPLOY_USER
# ortam değişkenlerini set edip çalıştırın; rsync+ssh ile uzak sunucuya kopyalar.
#
# Kullanım (WSL üzerinden, repo kökünden):
#   ./deploy/deploy.sh                                         # Aşama A, local
#   DEPLOY_HOST=1.2.3.4 DEPLOY_USER=cagri ./deploy/deploy.sh   # Aşama B, uzak sunucu
#
# Gereksinimler (script'i çalıştıran makinede): dotnet SDK 9, Node.js 22 LTS (npm), tar.
# Önce her şey derlenir; derleme hatasında sunucuda hiçbir şey değişmez.

set -euo pipefail

PROJECT="HayatiArac.Api/HayatiArac.Api.csproj"
PUBLISH_DIR="publish"
REMOTE_APP_DIR="/opt/hayatiarac"
SERVICE_NAME="hayatiarac-api"
FRONTEND_DIR="frontend"
WEB_ROOT="/var/www/hayatiarac"

DEPLOY_HOST="${DEPLOY_HOST:-local}"
DEPLOY_USER="${DEPLOY_USER:-cagri}"

command -v npm >/dev/null || { echo "HATA: npm bulunamadı (Node.js 22 LTS kurun, bkz. README-deploy.md)." >&2; exit 1; }

# Frontend geçici bir klasörde, kilit dosyasından (npm ci) temiz kurulumla derlenir.
# Neden kopya: repodaki frontend/node_modules Windows'a özel binary'ler içerir (rollup, oxlint,
# tailwind); WSL'de yerinde "npm ci" bunları Linux sürümleriyle değiştirip Windows geliştirmesini bozar.
BUILD_DIR="$(mktemp -d)"
trap 'rm -rf "$BUILD_DIR"' EXIT

echo "==> 1) Frontend build (temiz kopya: $BUILD_DIR)"
tar -C "$FRONTEND_DIR" --exclude=./node_modules --exclude=./dist -cf - . | tar -C "$BUILD_DIR" -xf -
(cd "$BUILD_DIR" && npm ci --no-audit --no-fund && npm run build)
FRONTEND_DIST="$BUILD_DIR/dist"
test -f "$FRONTEND_DIST/index.html" || { echo "HATA: frontend build çıktısı bulunamadı." >&2; exit 1; }

echo "==> 2) dotnet publish (linux-x64, framework-dependent)"
dotnet publish "$PROJECT" -c Release -r linux-x64 --self-contained false -o "$PUBLISH_DIR"

if [ "$DEPLOY_HOST" = "local" ]; then
    echo "==> 3) API kopyalama (Aşama A — WSL): $PUBLISH_DIR -> $REMOTE_APP_DIR"
    sudo mkdir -p "$REMOTE_APP_DIR"
    sudo cp -r "$PUBLISH_DIR"/* "$REMOTE_APP_DIR"/

    echo "==> 4) Servisi yeniden başlatma"
    sudo systemctl restart "$SERVICE_NAME"
    sudo systemctl status "$SERVICE_NAME" --no-pager

    echo "==> 5) Frontend kopyalama: $FRONTEND_DIST -> $WEB_ROOT"
    sudo mkdir -p "$WEB_ROOT"
    # Eski build'in hash'li dosyaları birikmesin diye önce temizlenir.
    sudo find "$WEB_ROOT" -mindepth 1 -delete
    sudo cp -r "$FRONTEND_DIST"/. "$WEB_ROOT"/
else
    echo "==> 3) API kopyalama (Aşama B): $PUBLISH_DIR -> $DEPLOY_USER@$DEPLOY_HOST:$REMOTE_APP_DIR"
    rsync -avz --delete "$PUBLISH_DIR"/ "$DEPLOY_USER@$DEPLOY_HOST:$REMOTE_APP_DIR"/

    echo "==> 4) Uzak sunucuda servisi yeniden başlatma"
    ssh "$DEPLOY_USER@$DEPLOY_HOST" "sudo systemctl restart $SERVICE_NAME && sudo systemctl status $SERVICE_NAME --no-pager"

    echo "==> 5) Frontend kopyalama: $FRONTEND_DIST -> $DEPLOY_USER@$DEPLOY_HOST:$WEB_ROOT"
    # $WEB_ROOT sunucuda DEPLOY_USER'a ait olmalı (bir kerelik kurulum, bkz. README-deploy.md).
    rsync -avz --delete-after "$FRONTEND_DIST"/ "$DEPLOY_USER@$DEPLOY_HOST:$WEB_ROOT"/
fi

echo "==> Tamamlandı."
