# Deploy na VPS da Hostinger — Rainha do Frangão

Guia passo a passo para colocar o **App Web Rainha do Frangão** em produção na sua **VPS da Hostinger** com SSL gratuito (Let's Encrypt), baixo custo e execução contínua.

---

## 1. Preparação do Supabase (Free Tier)
1. Crie um projeto gratuito em [supabase.com](https://supabase.com).
2. Abra o **SQL Editor** e execute todo o conteúdo de `supabase/schema.sql`.
3. Em **Project Settings → API**, copie:
   - `Project URL` → `NEXT_PUBLIC_SUPABASE_URL`
   - `anon public` → `NEXT_PUBLIC_SUPABASE_ANON_KEY`
   - `service_role` → `SUPABASE_SERVICE_ROLE_KEY`

---

## 2. Acesso à VPS Hostinger e Clone do Projeto
```bash
ssh root@SEU_IP_HOSTINGER
apt update && apt install -y git nginx certbot python3-certbot-nginx
mkdir -p /var/www && cd /var/www
git clone https://github.com/SEU_USUARIO/rainha-do-frangao.git
cd rainha-do-frangao
cp .env.example .env
nano .env
```
Preencha as variáveis no `.env` (principalmente `NEXT_PUBLIC_APP_URL`, chaves do Supabase, `GEMINI_API_KEY` ou `OPENAI_API_KEY`, e dados do WhatsApp).

---

## 3. Opção A — Rodar com Docker (Recomendado)
```bash
docker compose up -d --build
docker compose logs -f
```

## 3. Opção B — Rodar com Node.js + PM2 (Alternativa)
```bash
npm install
npm run build
npm install -g pm2
pm2 start npm --name "rainha-do-frangao" -- start
pm2 save
pm2 startup
```

---

## 4. Proxy Reverso Nginx + SSL Gratuito
Crie `/etc/nginx/sites-available/rainha-do-frangao`:
```nginx
server {
    listen 80;
    server_name seu-dominio.com.br www.seu-dominio.com.br;

    client_max_body_size 15M;

    location / {
        proxy_pass http://127.0.0.1:3000;
        proxy_http_version 1.1;
        proxy_set_header Upgrade $http_upgrade;
        proxy_set_header Connection 'upgrade';
        proxy_set_header Host $host;
        proxy_set_header X-Real-IP $remote_addr;
        proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
        proxy_set_header X-Forwarded-Proto $scheme;
        proxy_cache_bypass $http_upgrade;
    }
}
```
Ative o site e gere o certificado SSL:
```bash
ln -s /etc/nginx/sites-available/rainha-do-frangao /etc/nginx/sites-enabled/
nginx -t && systemctl reload nginx
certbot --nginx -d seu-dominio.com.br -d www.seu-dominio.com.br
```

---

## 5. Configurar o Webhook do WhatsApp
No painel da sua instância (Evolution API, Z-API ou Meta Cloud API), aponte o webhook para:
- **URL:** `https://seu-dominio.com.br/api/webhooks/whatsapp`
- **Verify Token / Header:** valor configurado em `WHATSAPP_WEBHOOK_TOKEN`
- **Eventos:** `messages.upsert` (mensagens recebidas)
