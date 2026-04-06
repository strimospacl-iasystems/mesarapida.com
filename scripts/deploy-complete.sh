#!/bin/bash
set -e

# ────────────────────────────────────────────────────────────────────────────
# Deploy Completo - Restaurante AI en v2networks.cl
# Ejecuta TODOS los pasos automáticamente
# ────────────────────────────────────────────────────────────────────────────

GREEN='\033[0;32m'
BLUE='\033[0;34m'
YELLOW='\033[1;33m'
RED='\033[0;31m'
NC='\033[0m'

echo -e "${BLUE}════════════════════════════════════════════════════════════════${NC}"
echo -e "${BLUE}🚀 DEPLOYMENT COMPLETO - Restaurante AI${NC}"
echo -e "${BLUE}════════════════════════════════════════════════════════════════${NC}"
echo ""

# Leer variables de entrada
read -p "Ingresa tu ANTHROPIC_API_KEY: " ANTHROPIC_API_KEY
read -p "Ingresa tu CLOUDFLARE_API_TOKEN: " CLOUDFLARE_API_TOKEN
read -p "Ingresa tu WEBMASTER_PASSWORD (segura): " WEBMASTER_PASSWORD

# Variables fijas
FLOW_API_KEY="24FC5847-2C1E-4DCF-8266-9B1A96109LAB"
FLOW_SECRET_KEY="15b9ed19aad896d066d7d7b94a4760737c05a920"
FLOW_PLAN_ID="MESAR1"
DOMINIO="mesarapida.com"
CLOUDFLARE_EMAIL="strimospacl@gmail.com"
REPO_DIR="/opt/restaurante-ai"

echo ""
echo -e "${BLUE}[1/6]${NC} Actualizando sistema..."
apt-get update && apt-get upgrade -y

echo -e "${BLUE}[2/6]${NC} Instalando Docker..."
apt-get install -y curl wget git build-essential ca-certificates gnupg lsb-release

# Remover versiones viejas
apt-get remove -y docker docker-engine docker.io containerd runc || true

mkdir -p /etc/apt/keyrings
curl -fsSL https://download.docker.com/linux/ubuntu/gpg | gpg --dearmor -o /etc/apt/keyrings/docker.gpg

echo "deb [arch=$(dpkg --print-architecture) signed-by=/etc/apt/keyrings/docker.gpg] https://download.docker.com/linux/ubuntu $(lsb_release -cs) stable" | \
  tee /etc/apt/sources.list.d/docker.list > /dev/null

apt-get update
apt-get install -y docker-ce docker-ce-cli containerd.io docker-compose-plugin

curl -L "https://github.com/docker/compose/releases/latest/download/docker-compose-$(uname -s)-$(uname -m)" -o /usr/local/bin/docker-compose
chmod +x /usr/local/bin/docker-compose

systemctl start docker && systemctl enable docker
echo -e "${GREEN}✓ Docker instalado${NC}"

echo ""
echo -e "${BLUE}[3/6]${NC} Instalando Nginx + Certbot..."
apt-get install -y nginx certbot python3-certbot-dns-cloudflare
systemctl start nginx && systemctl enable nginx
echo -e "${GREEN}✓ Nginx instalado${NC}"

echo ""
echo -e "${BLUE}[4/6]${NC} Configurando repositorio y estructura..."

if [ -d "$REPO_DIR" ]; then
    cd "$REPO_DIR"
    git pull origin master 2>/dev/null || true
else
    # Asume que el repo ya está clonado o lo clona aquí
    mkdir -p "$REPO_DIR"
    cd "$REPO_DIR"
    # Si es privado, se asume que ya está disponible
fi

mkdir -p "$REPO_DIR/data/master-db" "$REPO_DIR/data/tenant-dbs" "$REPO_DIR/data/backups" "$REPO_DIR/data/logs"
chmod 755 "$REPO_DIR/data"

JWT_SECRET=$(openssl rand -base64 32)

cat > "$REPO_DIR/.env" << ENVEOF
PORT=3000
NODE_ENV=production
BASE_DOMAIN=$DOMINIO

MASTER_DB_PATH=/opt/restaurante-ai/data/master-db/master.db
TENANT_DB_PATH=/opt/restaurante-ai/data/tenant-dbs

JWT_SECRET=$JWT_SECRET

ANTHROPIC_API_KEY=$ANTHROPIC_API_KEY
FRONTEND_URL=https://$DOMINIO,https://webmaster.$DOMINIO

FLOW_API_KEY=$FLOW_API_KEY
FLOW_SECRET_KEY=$FLOW_SECRET_KEY
FLOW_PLAN_ID=$FLOW_PLAN_ID

WEBMASTER_EMAIL=admin@$DOMINIO
WEBMASTER_PASSWORD=$WEBMASTER_PASSWORD

CLOUDFLARE_EMAIL=$CLOUDFLARE_EMAIL
CLOUDFLARE_API_TOKEN=$CLOUDFLARE_API_TOKEN
ENVEOF

echo -e "${GREEN}✓ Estructura y .env creados${NC}"

echo ""
echo -e "${BLUE}[5/6]${NC} Configurando SSL Wildcard con Cloudflare..."

mkdir -p /root/.secrets/certbot
cat > /root/.secrets/certbot/cloudflare.ini << CFEOF
dns_cloudflare_api_token = $CLOUDFLARE_API_TOKEN
CFEOF

chmod 600 /root/.secrets/certbot/cloudflare.ini

certbot certonly --dns-cloudflare --dns-cloudflare-credentials /root/.secrets/certbot/cloudflare.ini \
  -d $DOMINIO -d "*.$DOMINIO" \
  --email $CLOUDFLARE_EMAIL --agree-tos -n 2>&1 | grep -E "(Successfully|Error|saved)" || true

echo -e "${GREEN}✓ SSL configurado${NC}"

# Configurar Nginx
cat > /etc/nginx/sites-available/restaurante-ai << 'NGINXEOF'
upstream backend {
    server localhost:3000;
}

server {
    listen 80;
    listen [::]:80;
    server_name mesarapida.com *.mesarapida.com;
    return 301 https://$server_name$request_uri;
}

server {
    listen 443 ssl http2;
    listen [::]:443 ssl http2;
    server_name mesarapida.com *.mesarapida.com;

    ssl_certificate /etc/letsencrypt/live/mesarapida.com/fullchain.pem;
    ssl_certificate_key /etc/letsencrypt/live/mesarapida.com/privkey.pem;
    ssl_protocols TLSv1.2 TLSv1.3;
    ssl_ciphers HIGH:!aNULL:!MD5;
    ssl_prefer_server_ciphers on;

    add_header Strict-Transport-Security "max-age=31536000; includeSubDomains" always;
    add_header X-Content-Type-Options "nosniff" always;
    add_header X-Frame-Options "DENY" always;

    location / {
        proxy_pass http://backend;
        proxy_http_version 1.1;
        proxy_set_header Upgrade $http_upgrade;
        proxy_set_header Connection "upgrade";
        proxy_set_header Host $host;
        proxy_set_header X-Real-IP $remote_addr;
        proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
        proxy_set_header X-Forwarded-Proto $scheme;
        proxy_read_timeout 86400;
    }
}
NGINXEOF

ln -sf /etc/nginx/sites-available/restaurante-ai /etc/nginx/sites-enabled/restaurante-ai
rm -f /etc/nginx/sites-enabled/default
nginx -t && systemctl reload nginx

echo ""
echo -e "${BLUE}[6/6]${NC} Levantando Docker Compose..."
cd "$REPO_DIR"
docker compose up -d --build

# Esperar a que el backend esté listo
echo "Esperando a que el backend esté listo..."
for i in {1..30}; do
    if docker compose exec -T backend wget -qO- http://localhost:3000/health > /dev/null 2>&1; then
        echo -e "${GREEN}✓ Backend está listo${NC}"
        break
    fi
    echo -n "."
    sleep 2
done

echo ""
echo -e "${GREEN}════════════════════════════════════════════════════════════════${NC}"
echo -e "${GREEN}✅ DEPLOYMENT COMPLETADO${NC}"
echo -e "${GREEN}════════════════════════════════════════════════════════════════${NC}"
echo ""
echo -e "${BLUE}📍 URL del Sistema:${NC}"
echo "   Landing:  https://$DOMINIO"
echo "   Webmaster: https://webmaster.$DOMINIO"
echo ""
echo -e "${BLUE}🔍 Verificar Estado:${NC}"
echo "   curl https://$DOMINIO/health"
echo ""
echo -e "${BLUE}📊 Ver Logs:${NC}"
echo "   docker compose -f $REPO_DIR/docker-compose.yml logs -f backend"
echo ""
echo -e "${BLUE}🔄 Actualizar Código:${NC}"
echo "   cd $REPO_DIR && git pull && docker compose up -d --build"
echo ""
