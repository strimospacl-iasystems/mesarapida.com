# 🚀 Guía de Deployment en v2networks.cl

Sistema: **Restaurante AI con Flow.cl integrado**
Dominio: **mesarapida.com** (wildcard SSL)
Proveedor: **v2networks.cl**

---

## 📋 REQUISITOS PREVIOS

✅ VPS Contratado en v2networks.cl
✅ IP: `207.210.83.67`
✅ Usuario SSH: `root`
✅ Contraseña SSH: ✓ (proporcionada)
✅ Flow.cl API Keys: ✓ (provistos)
✅ Cloudflare DNS: ✓ (dominio delegado)

---

## 🔑 DATOS QUE NECESITARÁS

Tener a mano:

```
FLOW_API_KEY=24FC5847-2C1E-4DCF-8266-9B1A96109LAB
FLOW_SECRET_KEY=15b9ed19aad896d066d7d7b94a4760737c05a920
FLOW_PLAN_ID=MESAR1
DOMINIO=mesarapida.com
CLOUDFLARE_EMAIL=strimospacl@gmail.com
CLOUDFLARE_API_TOKEN=cfut_egmDqRgfQlLDRpoMhk2Mm1DslIPqdaukBOR30z8b2656129c
ANTHROPIC_API_KEY=sk-ant-... (tu clave)
```

---

## 🎯 PASO 1: Conectar al VPS

**En tu terminal local (Windows/Mac/Linux):**

```bash
ssh root@207.210.83.67
```

Te pedirá contraseña. Usa: `hPr}6V:+vzrk`

Si conecta, verás el prompt del VPS:
```
root@v2networks:~#
```

---

## 🎯 PASO 2: Descargar y Ejecutar Script de Instalación

**EN EL VPS** (después de conectar):

```bash
curl -fsSL https://raw.githubusercontent.com/tu-usuario/restaurante-ai/master/scripts/init-vps-v2networks.sh | bash
```

⏱️ **Esto tomará ~10-15 minutos** (instala Docker, Nginx, Certbot, clona el repo)

Espera a que termine. Si ves:
```
✓ Setup completado (7 de 8 pasos)
```

Procede al siguiente paso.

---

## 🎯 PASO 3: Editar .env con Valores Reales

**EN EL VPS:**

```bash
nano /opt/restaurante-ai/.env
```

Se abrirá un editor. Busca `CHANGE_ME_HERE` y reemplaza con tus valores:

```
ANTHROPIC_API_KEY=sk-ant-TU_CLAVE_AQUI

FLOW_API_KEY=24FC5847-2C1E-4DCF-8266-9B1A96109LAB
FLOW_SECRET_KEY=15b9ed19aad896d066d7d7b94a4760737c05a920
FLOW_PLAN_ID=MESAR1

WEBMASTER_PASSWORD=TU_CONTRASEÑA_SEGURA_AQUI

CLOUDFLARE_API_TOKEN=cfut_egmDqRgfQlLDRpoMhk2Mm1DslIPqdaukBOR30z8b2656129c
```

**Para guardar:**
- Presiona `Ctrl + X`
- Presiona `Y` (yes)
- Presiona `Enter`

---

## 🎯 PASO 4: Configurar Cloudflare para Certificado SSL Wildcard

**EN EL VPS:**

```bash
nano /root/.secrets/certbot/cloudflare.ini
```

Reemplaza `CHANGE_ME_HERE` con tu Cloudflare API Token:

```
dns_cloudflare_api_token = cfut_egmDqRgfQlLDRpoMhk2Mm1DslIPqdaukBOR30z8b2656129c
```

Guarda (Ctrl+X → Y → Enter)

Luego ejecuta:

```bash
certbot certonly --dns-cloudflare --dns-cloudflare-credentials /root/.secrets/certbot/cloudflare.ini \
  -d mesarapida.com -d '*.mesarapida.com' \
  --email strimospacl@gmail.com --agree-tos -n
```

**Esto debería mostrar:**
```
Successfully received certificate.
Certificate is saved at: /etc/letsencrypt/live/mesarapida.com/fullchain.pem
```

Si ves eso, ¡funciona! ✅

---

## 🎯 PASO 5: Levantar Docker Compose

**EN EL VPS:**

```bash
cd /opt/restaurante-ai
docker compose up -d --build
```

⏱️ **Esto tomará ~5 minutos** (build de backend + frontend)

Espera a que termine.

**Verificar que está corriendo:**

```bash
docker compose ps
```

Deberías ver:
```
NAME                    STATUS
restaurante-backend     Up (healthy)
restaurante-frontend    Up
```

---

## 🎯 PASO 6: Verificar que Todo Funciona

**Health Check del backend:**

```bash
curl https://mesarapida.com/health
```

Debería responder:
```json
{"status":"ok","timestamp":"2026-04-06T..."}
```

**Verificar landing page (en tu navegador):**

Abre: `https://mesarapida.com`

Deberías ver la landing page de Restaurante AI.

**Verificar signup flow:**

```bash
curl -X GET https://mesarapida.com/public/api/check-slug/test-tenant
```

Debería responder (disponible):
```json
{"available":true}
```

---

## 🎯 PASO 7 (OPCIONAL): Setup de Backups Automáticos

**EN EL VPS:**

```bash
crontab -e
```

Agrega esta línea al final:

```
0 2 * * * cd /opt/restaurante-ai && docker compose exec backend npm run backup >> /var/log/restaurante-backup.log 2>&1
```

(Backups diarios a las 2 AM)

Guarda (Ctrl+X → Y → Enter)

---

## 🎯 PASO 8 (OPCIONAL): Setup de Health Monitoring

**EN EL VPS:**

Crear script de monitoreo:

```bash
cat > /usr/local/bin/restaurante-healthcheck.sh << 'EOF'
#!/bin/bash
if ! curl -sf https://mesarapida.com/health > /dev/null; then
    docker compose -f /opt/restaurante-ai/docker-compose.yml restart backend
    echo "[$(date)] Backend restarted due to health check failure" >> /var/log/restaurante-healthcheck.log
fi
EOF

chmod +x /usr/local/bin/restaurante-healthcheck.sh
```

Agregar a crontab (cada 5 minutos):

```bash
crontab -e
# Agregar:
*/5 * * * * /usr/local/bin/restaurante-healthcheck.sh
```

---

## 📊 VERIFICACIÓN FINAL

Después de todos los pasos, verifica:

| Componente | URL | Resultado Esperado |
|---|---|---|
| Health Check | `https://mesarapida.com/health` | JSON con status="ok" |
| Landing | `https://mesarapida.com` | Página de inicio carga |
| Webmaster | `https://webmaster.mesarapida.com` | Panel de login |
| Signup Check | `GET /public/api/check-slug/test` | `{"available":true}` |
| Flow Webhook | `POST /flow/webhook` | Acepta webhooks de Flow |

---

## 🔧 COMANDOS ÚTILES

**Ver logs del backend en tiempo real:**
```bash
cd /opt/restaurante-ai && docker compose logs -f backend
```

**Reiniciar solo el backend:**
```bash
cd /opt/restaurante-ai && docker compose restart backend
```

**Reiniciar todo:**
```bash
cd /opt/restaurante-ai && docker compose restart
```

**Ver estado de los contenedores:**
```bash
cd /opt/restaurante-ai && docker compose ps
```

**Entrar a la terminal del backend:**
```bash
cd /opt/restaurante-ai && docker compose exec backend sh
```

---

## 🚨 TROUBLESHOOTING

### Error: "Connection refused" al conectar SSH

**Solución:** Verifica la IP y contraseña
```bash
ssh -v root@207.210.83.67  # añade -v para ver detalles
```

### Error: "certbot: command not found"

**Solución:** Vuelve a ejecutar la instalación
```bash
apt-get install -y certbot python3-certbot-dns-cloudflare
```

### Error: "docker: command not found"

**Solución:** Docker no se instaló correctamente. Re-ejecuta:
```bash
curl -fsSL https://get.docker.com | sh
```

### Backend no inicia (contenedor crashed)

**Solución:** Ver logs
```bash
cd /opt/restaurante-ai && docker compose logs backend
```

Busca `CHANGE_ME_HERE` en el .env — significa que falta una variable de entorno.

### SSL Certificate not found

**Solución:** Certbot no corrió. Re-ejecuta:
```bash
certbot certonly --dns-cloudflare --dns-cloudflare-credentials /root/.secrets/certbot/cloudflare.ini \
  -d mesarapida.com -d '*.mesarapida.com' --email strimospacl@gmail.com --agree-tos -n
```

---

## 📝 ACTUALIZAR EL CÓDIGO EN EL FUTURO

Una vez que todo esté running, puedes actualizar con:

```bash
cd /opt/restaurante-ai
git pull origin master
docker compose up -d --build
```

(Downtime < 30 segundos)

---

## 📞 SOPORTE

Si algo no funciona:

1. **Verifica logs:** `docker compose logs -f backend`
2. **Health check:** `curl https://mesarapida.com/health`
3. **Conectividad Nginx:** `curl -v https://mesarapida.com`
4. **DNS resolution:** `nslookup mesarapida.com`

---

**¡Listo! 🎉 Tu sistema está en vivo en v2networks.cl**
