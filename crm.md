# CRM leve (Sheets/Notion)
- Campos: data, email, telefone, valor, status (pago/reembolsado/falho), link_ultimo_envio, expiracao.
- Integração: Zapier/Make a partir de `stripe-webhook` (ou chame uma rota interna).

## Zapier (exemplo)
Trigger: Catch Hook (webhook do seu site) → Action: Create Spreadsheet Row.

## Notion (Make)
Trigger: Custom webhook → Create Database Item.
