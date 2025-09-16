# eBook Sales Robot — Starter Kit (Stripe Pix + WhatsApp + S3) 

> Stack: Vercel (Serverless) • Stripe (Pix + Cartão) • AWS S3 (presigned links) • WhatsApp Cloud API • SendGrid • Google Sheets/Notion (opcional)

## O que este kit faz
- Checkout com **Pix e cartão** (Stripe no Brasil).
- **Webhook** confirma o pagamento e **entrega automática** do eBook por **WhatsApp** e **e-mail** com link **expirável** (72h).
- **Anti-pirataria**: link presigned, opcional marca d’água.
- **Upsell 1‑click** (opcional).
- **Abandono de carrinho**: modelos prontos (WhatsApp/e-mail).
- **LGPD**: páginas de Privacidade, Reembolso e Termos inclusas.
- **Bot de suporte** (ManyChat) para reenvio automático, dúvidas e reembolso.
- **Logs** básicos (via console/planilha).

## Requisitos
- Conta Stripe com Pix habilitado (Brasil).
- Conta AWS (S3 + credenciais IAM restritas).
- Vercel (conta gratuita serve).
- WhatsApp Cloud API (Meta Business verificado).
- SendGrid (domínio autenticado).

## Setup rápido
1) **Clone/importe** este projeto na Vercel.
2) Defina as **variáveis de ambiente** (veja `.env.example`).  
3) No Stripe, crie um **Product/Price** e uma rota de **Checkout Session** (ou use `api/create-checkout-session.js`).  
4) Configure os **webhooks do Stripe** apontando para `/api/stripe-webhook` (eventos: `checkout.session.completed`, `payment_intent.payment_failed`, `charge.refunded`).  
5) No AWS S3, suba seu PDF em `ebooks/MEU_EBOOK.pdf` e ajuste `AWS_BUCKET`.  
6) No WhatsApp Cloud API, pegue `WHATSAPP_PHONE_ID` e `WHATSAPP_TOKEN`. Aprove as mensagens de template (se usar).  
7) No SendGrid, crie e verifique o remetente; defina `SENDGRID_KEY` e `FROM_EMAIL`.  
8) Publique. Faça um **teste de R$ 2,00**.

## Rotas principais
- `POST /api/create-checkout-session` → cria sessão de checkout (Pix/cartão).
- `POST /api/stripe-webhook` → entrega eBook e mensagens.
- `GET /landing/index.html` → cópia de landing (caso não use Carrd/Webflow).
- `GET /legal/privacy.html` — `refund.html` — `terms.html`.

## Próximos passos
- Conectar Google Sheets/Notion (em `ops/crm.md`) para registro de pedidos.
- Configurar **upsell** (ver `ops/upsell.md`).
- Ajustar mensagens e visuais.

