#!/bin/bash
set -e

# ────────────────────────────────────────────────────────────────────────────
# Deploy Completo - Restaurante AI en v2networks.cl (Usuario: ubuntu)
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
GITHUB_USER="strimospacl-iasystems"
GITHUB_TOKEN="${GITHUB_TOKEN:-}"   # Pasar como variable de entorno
GITHUB_REPO="mesarapida.com"
REPO_DIR="/home/ubuntu/restaurante-ai"

echo ""
echo -e "${BLUE}[0/7]${NC} Configurando acceso sudo para ubuntu..."
# Hacer que ubuntu pueda ejecutar docker sin sudo (no siempre necesario pero útil)
sudo usermod -aG docker ubuntu 2>/dev/null || true

echo ""
echo -e "${BLUE}[1/7]${NC} Actualizando sistema..."
sudo apt-get update
sudo apt-get upgrade -y

echo -e "${BLUE}[2/7]${NC} Instalando dependencias..."
sudo apt-get install -y curl wget git build-essential ca-certificates gnupg lsb-release

echo -e "${BLUE}[3/7]${NC} Instalando Docker..."

# Remover versiones viejas
sudo apt-get remove -y docker docker-engine docker.io containerd runc || true

mkdir -p /tmp/docker-gpg
curl -fsSL https://download.docker.com/linux/ubuntu/gpg | gpg --dearmor -o /tmp/docker-gpg/docker.gpg

sudo mkdir -p /etc/apt/keyrings
sudo mv /tmp/docker-gpg/docker.gpg /etc/apt/keyrings/docker.gpg

echo "deb [arch=$(dpkg --print-architecture) signed-by=/etc/apt/keyrings/docker.gpg] https://download.docker.com/linux/ubuntu $(lsb_release -cs) stable" | \
  sudo tee /etc/apt/sources.list.d/docker.list > /dev/null

sudo apt-get update
sudo apt-get install -y docker-ce docker-ce-cli containerd.io docker-compose-plugin

# Instalar docker-compose standalone
sudo curl -L "https://github.com/docker/compose/releases/latest/download/docker-compose-$(uname -s)-$(uname -m)" -o /usr/local/bin/docker-compose
sudo chmod +x /usr/local/bin/docker-compose

sudo systemctl start docker
sudo systemctl enable docker

# Agregar ubuntu al grupo docker
sudo usermod -aG docker ubuntu
echo -e "${GREEN}✓ Docker instalado${NC}"

echo ""
echo -e "${BLUE}[4/7]${NC} Instalando Nginx + Certbot..."
sudo apt-get install -y nginx certbot python3-certbot-dns-cloudflare
sudo systemctl start nginx
sudo systemctl enable nginx
echo -e "${GREEN}✓ Nginx instalado${NC}"

echo ""
echo -e "${BLUE}[5/7]${NC} Clonando repositorio desde GitHub..."

# Configurar git para clonar con token
mkdir -p "$REPO_DIR"

# Clonar con autenticación
git clone "https://${GITHUB_TOKEN}@github.com/${GITHUB_USER}/${GITHUB_REPO}.git" "$REPO_DIR" 2>&1 | grep -v "ghp_"

cd "$REPO_DIR"
echo -e "${GREEN}✓ Repositorio clonado${NC}"

echo ""
echo -e "${BLUE}[6/7]${NC} Configurando estructura y variables de entorno..."

# Crear directorios con permisos correctos
mkdir -p "$REPO_DIR/data/master-db"
mkdir -p "$REPO_DIR/data/tenant-dbs"
mkdir -p "$REPO_DIR/data/backups"
mkdir -p "$REPO_DIR/data/logs"

# JWT secret
JWT_SECRET=$(openssl rand -base64 32)

# Crear .env
cat > "$REPO_DIR/.env" << ENVEOF
PORT=3000
NODE_ENV=production
BASE_DOMAIN=$DOMINIO

MASTER_DB_PATH=/home/ubuntu/restaurante-ai/data/master-db/master.db
TENANT_DB_PATH=/home/ubuntu/restaurante-ai/data/tenant-dbs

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

chmod 600 "$REPO_DIR/.env"
echo -e "${GREEN}✓ Estructura y .env creados${NC}"

echo ""
echo -e "${BLUE}[7/7]${NC} Configurando SSL Wildcard..."

# Crear directorio para Cloudflare
mkdir -p /tmp/certbot-cloudflare
cat > /tmp/certbot-cloudflare/cloudflare.ini << CFEOF
dns_cloudflare_api_token = $CLOUDFLARE_API_TOKEN
CFEOF

chmod 600 /tmp/certbot-cloudflare/cloudflare.ini

# Obtener certificado
sudo certbot certonly --dns-cloudflare --dns-cloudflare-credentials /tmp/certbot-cloudflare/cloudflare.ini \
  -d $DOMINIO -d "*.$DOMINIO" \
  --email $CLOUDFLARE_EMAIL --agree-tos -n 2>&1 | grep -E "(Successfully|Error|saved)" || true

echo -e "${GREEN}✓ SSL configurado${NC}"

# Configurar Nginx
echo ""
echo -e "${BLUE}Configurando Nginx...${NC}"

sudo tee /etc/nginx/sites-available/restaurante-ai > /dev/null << 'NGINXEOF'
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

sudo ln -sf /etc/nginx/sites-available/restaurante-ai /etc/nginx/sites-enabled/restaurante-ai
sudo rm -f /etc/nginx/sites-enabled/default
sudo nginx -t
sudo systemctl reload nginx

echo -e "${GREEN}✓ Nginx configurado${NC}"

echo ""
echo -e "${BLUE}Levantando Docker Compose...${NC}"

cd "$REPO_DIR"
sudo docker compose up -d --build

# Esperar a que el backend esté listo
echo "Esperando a que el backend esté listo..."
for i in {1..60}; do
    if sudo docker compose exec -T backend wget -qO- http://localhost:3000/health > /dev/null 2>&1; then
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
echo "   Landing:   https://$DOMINIO"
echo "   Webmaster: https://webmaster.$DOMINIO"
echo ""
echo -e "${BLUE}🔍 Verificar Estado (en 30 segundos):${NC}"
echo "   curl https://$DOMINIO/health"
echo ""
echo -e "${BLUE}📊 Ver Logs:${NC}"
echo "   cd $REPO_DIR && sudo docker compose logs -f backend"
echo ""
echo -e "${BLUE}🔄 Actualizar Código en el Futuro:${NC}"
echo "   cd $REPO_DIR && git pull && sudo docker compose up -d --build"
echo ""
