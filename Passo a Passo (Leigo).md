# Passo a Passo — Publicar e Vender AGORA (para leigos)

> Objetivo: você terminar este guia com a página no ar, checkout funcionando e entrega automática.

## 0) O que você precisa em mãos (abra tudo agora)
- Conta **Stripe** (habilite Pix se quiser cobrar em BRL — neste guia usamos **USD**: $25 / $5 / $3).
- Conta **Vercel** (grátis).
- Conta **AWS S3** (grátis no começo).
- **SendGrid** (para e-mail) — grátis.
- **WhatsApp Cloud API** (opcional; se não tiver, o sistema entrega por e-mail e está tudo certo).

---

## 1) Subir os arquivos (este ZIP) na Vercel
1. Baixe o ZIP final.
2. No painel **Vercel**, clique em **Add New → Project → Import** e envie o ZIP.
3. A Vercel detecta como projeto de **Node.js/Serverless** e publica.

Resultado esperado: seu domínio gerado (ex.: `https://seu-projeto.vercel.app`).  
Teste: acesse `/landing/index.html`.

---

## 2) Criar os produtos no Stripe (preços $25 / $5 / $3)
No **Stripe → Products → Add product** crie:
- **Produto principal** (eBook) → preço **US$ 25** → copie o **Price ID** (começa com `price_`).
- **Upsell PRO** (Diário + Semanal) → preço **US$ 5** → copie o `price_`.
- **Upsell #2** (Planejamento) → preço **US$ 3** → copie o `price_`.

Guarde os 3 `price_...` para o passo 4.

---

## 3) Subir seus PDFs no S3
1. No **AWS S3**, crie um **Bucket** (ex.: `meu-ebook-bucket`). Padrão `us-east-1` está ok.
2. Suba seus arquivos com nomes simples (sem espaços):
   - `ebooks/MEU_EBOOK.pdf` (principal — renomeie seu eBook para esse nome OU ajuste no `.env`)
   - `ebooks/Controle_do_Caos_Diario.pdf`
   - `ebooks/Controle_do_Caos_Semanal.pdf`
   - `ebooks/Planejamento_Controle_do_Caos.pdf`
3. Crie um usuário **IAM** com permissão apenas para `s3:GetObject` nesse bucket.
4. Anote: `AWS_REGION`, `AWS_BUCKET`, `AWS_KEY`, `AWS_SECRET`.

---

## 4) Variáveis de ambiente na Vercel
No projeto, vá em **Settings → Environment Variables** e crie as seguintes chaves (**copie exatamente os nomes**):

**Stripe**
- `STRIPE_KEY` = (sua chave secreta, começa com `sk_live_` ou `sk_test_`)
- `STRIPE_WEBHOOK_SECRET` = (criaremos no passo 5)

**AWS S3**
- `AWS_REGION` = ex.: `us-east-1`
- `AWS_BUCKET` = ex.: `meu-ebook-bucket`
- `AWS_KEY` = chave do usuário IAM
- `AWS_SECRET` = segredo do usuário IAM

**WhatsApp (opcional)**
- `WHATSAPP_PHONE_ID` = ID do número
- `WHATSAPP_TOKEN` = token da API

**SendGrid**
- `SENDGRID_KEY` = sua chave
- `FROM_EMAIL` = ex.: `entrega@seu-dominio.com`

**Geral**
- `SITE_URL` = ex.: `https://seu-projeto.vercel.app`
- `EBOOK_S3_KEY` = `ebooks/MEU_EBOOK.pdf`
- `DOWNLOAD_EXPIRY_HOURS` = `72`

**Preços/upsells**
- `PRODUCT_PRICE_ID` = **cole aqui** o `price_` do eBook ($25)
- `UPS1_PRICE_ID` = **cole aqui** o `price_` do Upsell PRO ($5)
- `UPS1_S3_KEYS` = `ebooks/Controle_do_Caos_Diario.pdf,ebooks/Controle_do_Caos_Semanal.pdf`
- `UPS2_PRICE_ID` = **cole aqui** o `price_` do Upsell 2 ($3)
- `UPS2_S3_KEYS` = `ebooks/Planejamento_Controle_do_Caos.pdf`

Clique **Save** e faça um **Redeploy** do projeto na Vercel.

---

## 5) Webhook do Stripe (entrega automática)
1. No **Stripe → Developers → Webhooks → Add endpoint**.
2. **Endpoint URL**: `https://SEU-DOMINIO.vercel.app/api/stripe-webhook`
3. **Eventos**: marque
   - `checkout.session.completed`
   - `payment_intent.payment_failed`
   - `charge.refunded`
4. Ao salvar, o Stripe mostra o **Signing secret** (começa com `whsec_...`).  
   → Copie e cole na Vercel como `STRIPE_WEBHOOK_SECRET` (passo 4).

---

## 6) Teste do checkout
Abra `https://SEU-DOMINIO.vercel.app/landing/index.html` e clique **Comprar**.
- Informe seu e-mail/WhatsApp quando solicitado (janela do site).
- Na tela do Stripe, pague (no modo test, use cartões de teste).
- Ao aprovar, você verá a página de **sucesso com os dois upsells** ($5 e $3).
- Aceite um dos upsells.  
- Você receberá **e-mail** (e **WhatsApp**, se configurado) com os links **expiráveis**.
- Abra o link — o PDF baixa do **S3**.

---

## 7) Mensagem de abandono (opcional)
- Quando o pagamento falhar ou for cancelado, você pode usar um e-mail/WhatsApp de recuperação (já existem modelos em `emails/abandoned_cart.html` e no README).

---

## 8) Bot do WhatsApp (opcional — ManyChat)
- Importe `bot/manychat_flow.json` no ManyChat.
- Altere a URL do webhook no nó `check` para `https://SEU-DOMINIO.vercel.app/api/bot-check-order`.
- Esse endpoint, com o e-mail do cliente, envia um **novo link** do eBook se houver pagamento aprovado.

---

## 9) Tráfego
- Instale os **pixels** (Meta/Google) na sua página `landing/index.html` (adicionando o script no `<head>`).
- Comece com campanha simples: **Conversões → Purchase** no Meta Ads.
- Criativos: 1 imagem da capa + 1 vídeo curto do benefício central + prova social (se tiver).

**Pronto.** Você está vendendo com checkout e entrega automáticos.
