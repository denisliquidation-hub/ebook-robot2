# Precificação e S3 do Upsell
Recomendado:
- **Produto Principal (eBook)**: R$ 97 – R$ 197
- **Upsell 1 (Pacote Controle do Caos PRO)**: R$ 49 – R$ 97 (oferta única pós-compra)

### Variáveis de ambiente
- `UPS1_PRICE_ID`: price do Stripe do upsell (Pacote PRO).
- `UPS1_S3_KEYS`: CSV com as chaves S3 dos PDFs para entrega.
  - Exemplo: `ebooks/Controle_do_Caos_Diario.pdf,ebooks/Controle_do_Caos_Semanal.pdf`

### Como subir os PDFs
1. Envie os arquivos para o S3, no bucket definido nas suas envs.
2. Use nomes simples e sem espaços para as chaves.
3. Cole o CSV das chaves em `UPS1_S3_KEYS`.

### Copy sugerida (página de upsell)
- Headline: **Acerte a execução: transforme vontade em rotina**
- Bullets: Checklist diário (entrada/saída, emoções), revisão semanal objetiva, pronto para imprimir.
- Escassez honesta: oferta válida apenas nessa página.
