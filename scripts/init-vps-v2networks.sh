#!/bin/bash
set -e

# ────────────────────────────────────────────────────────────────────────────
# Init VPS Script para v2networks.cl - Restaurante AI
# Automatiza: Docker, Nginx, Certbot, Cloudflare SSL, Deploy
# ────────────────────────────────────────────────────────────────────────────

echo "🚀 Iniciando setup de Restaurante AI en v2networks.cl VPS"
echo "━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━"

# Color codes
GREEN='\033[0;32m'
BLUE='\033[0;34m'
YELLOW='\033[1;33m'
NC='\033[0m' # No Color

# ────────────────────────────────────────────────────────────────────────────
# PASO 1: Actualizar sistema operativo
# ────────────────────────────────────────────────────────────────────────────
echo -e "${BLUE}[1/8]${NC} Actualizando sistema operativo..."
apt-get update
apt-get upgrade -y
apt-get install -y curl wget git build-essential

# ────────────────────────────────────────────────────────────────────────────
# PASO 2: Instalar Docker + Docker Compose
# ────────────────────────────────────────────────────────────────────────────
echo -e "${BLUE}[2/8]${NC} Instalando Docker + Docker Compose..."

# Remover versiones viejas si existen
apt-get remove -y docker docker-engine docker.io containerd runc || true

# Instalar Docker desde repositorio oficial
apt-get install -y \
    ca-certificates \
    curl \
    gnupg \
    lsb-release

mkdir -p /etc/apt/keyrings
curl -fsSL https://download.docker.com/linux/ubuntu/gpg | gpg --dearmor -o /etc/apt/keyrings/docker.gpg

echo \
  "deb [arch=$(dpkg --print-architecture) signed-by=/etc/apt/keyrings/docker.gpg] https://download.docker.com/linux/ubuntu \
  $(lsb_release -cs) stable" | tee /etc/apt/sources.list.d/docker.list > /dev/null

apt-get update
apt-get install -y docker-ce docker-ce-cli containerd.io docker-compose-plugin

# Instalar docker-compose v2 standalone
curl -L "https://github.com/docker/compose/releases/latest/download/docker-compose-$(uname -s)-$(uname -m)" -o /usr/local/bin/docker-compose
chmod +x /usr/local/bin/docker-compose

# Iniciar Docker
systemctl start docker
systemctl enable docker

echo -e "${GREEN}✓ Docker instalado${NC}"

# ────────────────────────────────────────────────────────────────────────────
# PASO 3: Instalar Nginx + Certbot
# ────────────────────────────────────────────────────────────────────────────
echo -e "${BLUE}[3/8]${NC} Instalando Nginx + Certbot..."
apt-get install -y nginx certbot python3-certbot-dns-cloudflare

systemctl start nginx
systemctl enable nginx

echo -e "${GREEN}✓ Nginx instalado${NC}"

# ────────────────────────────────────────────────────────────────────────────
# PASO 4: Clonar repositorio de Restaurante AI
# ────────────────────────────────────────────────────────────────────────────
echo -e "${BLUE}[4/8]${NC} Clonando repositorio..."

REPO_DIR="/opt/restaurante-ai"
if [ -d "$REPO_DIR" ]; then
    echo "Directorio ya existe, actualizando..."
    cd "$REPO_DIR"
    git pull origin master
else
    git clone https://github.com/tu-usuario/restaurante-ai.git "$REPO_DIR"
    cd "$REPO_DIR"
fi

echo -e "${GREEN}✓ Repositorio clonado/actualizado${NC}"

# ────────────────────────────────────────────────────────────────────────────
# PASO 5: Crear estructura de datos persistente
# ────────────────────────────────────────────────────────────────────────────
echo -e "${BLUE}[5/8]${NC} Creando estructura de datos..."

mkdir -p "$REPO_DIR/data/master-db"
mkdir -p "$REPO_DIR/data/tenant-dbs"
mkdir -p "$REPO_DIR/data/backups"
mkdir -p "$REPO_DIR/data/logs"

chmod 755 "$REPO_DIR/data"

echo -e "${GREEN}✓ Estructura creada${NC}"

# ────────────────────────────────────────────────────────────────────────────
# PASO 6: Generar JWT secrets y crear .env
# ────────────────────────────────────────────────────────────────────────────
echo -e "${BLUE}[6/8]${NC} Generando secrets y creando .env..."

cd "$REPO_DIR"

# Generar JWT secret si no existe
JWT_SECRET=$(openssl rand -base64 32)

# Crear .env con valores placeholder
cat > .env << ENVEOF
# ── Server ──
PORT=3000
NODE_ENV=production
BASE_DOMAIN=mesarapida.com

# ── Database ──
MASTER_DB_PATH=/opt/restaurante-ai/data/master-db/master.db
TENANT_DB_PATH=/opt/restaurante-ai/data/tenant-dbs

# ── JWT ──
JWT_SECRET=$JWT_SECRET

# ── Anthropic AI ──
ANTHROPIC_API_KEY=sk-ant-CHANGE_ME_HERE

# ── Flow.cl (Nuevo) ──
FLOW_API_KEY=CHANGE_ME_HERE
FLOW_SECRET_KEY=CHANGE_ME_HERE
FLOW_PLAN_ID=CHANGE_ME_HERE

# ── Webmaster Auth ──
WEBMASTER_EMAIL=admin@mesarapida.com
WEBMASTER_PASSWORD=CHANGE_ME_HERE

# ── CORS ──
FRONTEND_URL=https://mesarapida.com,https://webmaster.mesarapida.com

# ── Cloudflare (para renovación de SSL) ──
CLOUDFLARE_EMAIL=strimospacl@gmail.com
CLOUDFLARE_API_TOKEN=CHANGE_ME_HERE

ENVEOF

echo -e "${GREEN}✓ .env generado (JWT secret: $JWT_SECRET)${NC}"
echo -e "${YELLOW}⚠️  IMPORTANTE: Edita .env con tus valores reales:${NC}"
echo "   nano /opt/restaurante-ai/.env"

# ────────────────────────────────────────────────────────────────────────────
# PASO 7: Obtener SSL wildcard con Certbot + Cloudflare DNS
# ────────────────────────────────────────────────────────────────────────────
echo -e "${BLUE}[7/8]${NC} Configurando SSL wildcard con Certbot + Cloudflare..."

# Crear directorio para Cloudflare credentials
mkdir -p /root/.secrets/certbot
cat > /root/.secrets/certbot/cloudflare.ini << 'CFEOF'
dns_cloudflare_api_token = CHANGE_ME_HERE
CFEOF

chmod 600 /root/.secrets/certbot/cloudflare.ini

# Obtener certificado wildcard (reemplaza CHANGE_ME_HERE con tu Cloudflare API token)
echo -e "${YELLOW}⚠️  DEBES actualizar el archivo antes de ejecutar certbot:${NC}"
echo "   nano /root/.secrets/certbot/cloudflare.ini"
echo ""
echo "   Luego ejecuta:"
echo "   certbot certonly --dns-cloudflare --dns-cloudflare-credentials /root/.secrets/certbot/cloudflare.ini -d mesarapida.com -d '*.mesarapida.com' --email strimospacl@gmail.com --agree-tos -n"
echo ""

# ────────────────────────────────────────────────────────────────────────────
# PASO 8: Configurar Nginx + Docker Compose
# ────────────────────────────────────────────────────────────────────────────
echo -e "${BLUE}[8/8]${NC} Configurando Nginx..."

# Crear configuración Nginx para wildcard
cat > /etc/nginx/sites-available/restaurante-ai << 'NGINXEOF'
upstream backend {
    server localhost:3000;
}

server {
    listen 80;
    listen [::]:80;
    server_name mesarapida.com *.mesarapida.com;

    # Redirect HTTP a HTTPS
    return 301 https://$server_name$request_uri;
}

server {
    listen 443 ssl http2;
    listen [::]:443 ssl http2;
    server_name mesarapida.com *.mesarapida.com;

    # SSL certificates (actualizar después de certbot)
    ssl_certificate /etc/letsencrypt/live/mesarapida.com/fullchain.pem;
    ssl_certificate_key /etc/letsencrypt/live/mesarapida.com/privkey.pem;
    ssl_protocols TLSv1.2 TLSv1.3;
    ssl_ciphers HIGH:!aNULL:!MD5;
    ssl_prefer_server_ciphers on;

    # Headers
    add_header Strict-Transport-Security "max-age=31536000; includeSubDomains" always;
    add_header X-Content-Type-Options "nosniff" always;
    add_header X-Frame-Options "DENY" always;

    # Proxy al backend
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

# Enable site
ln -sf /etc/nginx/sites-available/restaurante-ai /etc/nginx/sites-enabled/restaurante-ai
rm -f /etc/nginx/sites-enabled/default

# Test Nginx config
nginx -t

# Reload Nginx
systemctl reload nginx

echo -e "${GREEN}✓ Nginx configurado${NC}"

# ────────────────────────────────────────────────────────────────────────────
# RESUMEN
# ────────────────────────────────────────────────────────────────────────────
echo ""
echo -e "${GREEN}━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━${NC}"
echo -e "${GREEN}✓ Setup completado (7 de 8 pasos)${NC}"
echo -e "${GREEN}━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━${NC}"
echo ""
echo -e "${YELLOW}📝 PRÓXIMOS PASOS REQUERIDOS (TÚ):${NC}"
echo ""
echo "1. Editar archivo .env con valores reales:"
echo "   nano /opt/restaurante-ai/.env"
echo ""
echo "   Reemplazar:"
echo "   - ANTHROPIC_API_KEY=sk-ant-CHANGE_ME_HERE"
echo "   - FLOW_API_KEY=CHANGE_ME_HERE"
echo "   - FLOW_SECRET_KEY=CHANGE_ME_HERE"
echo "   - FLOW_PLAN_ID=CHANGE_ME_HERE"
echo "   - WEBMASTER_PASSWORD=CHANGE_ME_HERE"
echo "   - CLOUDFLARE_API_TOKEN=CHANGE_ME_HERE"
echo ""
echo "2. Actualizar Cloudflare credentials:"
echo "   nano /root/.secrets/certbot/cloudflare.ini"
echo "   (Reemplazar CHANGE_ME_HERE con tu Cloudflare API token)"
echo ""
echo "3. Obtener certificado SSL wildcard:"
echo "   certbot certonly --dns-cloudflare --dns-cloudflare-credentials /root/.secrets/certbot/cloudflare.ini \\
echo "     -d mesarapida.com -d '*.mesarapida.com' \\
echo "     --email strimospacl@gmail.com --agree-tos -n"
echo ""
echo "4. Levantar Docker Compose:"
echo "   cd /opt/restaurante-ai"
echo "   docker compose up -d --build"
echo ""
echo "5. Verificar que está funcionando:"
echo "   curl https://mesarapida.com/health"
echo ""
echo -e "${BLUE}📍 Ubicación del código:${NC} /opt/restaurante-ai"
echo -e "${BLUE}📍 Logs:${NC} docker compose logs -f"
echo -e "${BLUE}📍 Datos:${NC} /opt/restaurante-ai/data"
echo ""
