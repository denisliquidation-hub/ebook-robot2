# Abandono de carrinho
Eventos Stripe: `payment_intent.payment_failed` ou sessão cancelada.
Ações:
1) Enviar e-mail (template `emails/abandoned_cart.html`).
2) Enviar WhatsApp: "Faltou um passo. Retome aqui: {{checkout_url}}. Cupom: {{coupon}} (24h)".
3) Registrar tentativa no CRM.
