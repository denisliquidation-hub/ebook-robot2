// api/stripe-webhook.js
// npm i stripe axios @aws-sdk/s3-request-presigner @aws-sdk/client-s3
import Stripe from "stripe";
import axios from "axios";
import { S3Client, GetObjectCommand } from "@aws-sdk/client-s3";
import { getSignedUrl } from "@aws-sdk/s3-request-presigner";

export const config = { api: { bodyParser: false } };

const stripe = new Stripe(process.env.STRIPE_KEY);
const endpointSecret = process.env.STRIPE_WEBHOOK_SECRET;

const s3 = new S3Client({
  region: process.env.AWS_REGION,
  credentials: { accessKeyId: process.env.AWS_KEY, secretAccessKey: process.env.AWS_SECRET }
});

function buffer(req){
  return new Promise((resolve, reject) => {
    const chunks = [];
    req.on("data", (c) => chunks.push(c));
    req.on("end", () => resolve(Buffer.concat(chunks)));
    req.on("error", reject);
  });
}

async function presignedDownload(key, hours){
  const cmd = new GetObjectCommand({ Bucket: process.env.AWS_BUCKET, Key: key });
  const expiresIn = Math.max(60, (parseInt(hours||"72")||72)*3600);
  return await getSignedUrl(s3, cmd, { expiresIn });
}

async function sendWhatsApp(toE164, text){
  if (!toE164) return;
  const url = `https://graph.facebook.com/v21.0/${process.env.WHATSAPP_PHONE_ID}/messages`;
  await axios.post(url, {
    messaging_product: "whatsapp",
    to: toE164,
    type: "text",
    text: { body: text }
  }, { headers: { Authorization: `Bearer ${process.env.WHATSAPP_TOKEN}` }});
}

async function sendEmail(to, subject, html){
  if (!to) return;
  await axios.post("https://api.sendgrid.com/v3/mail/send", {
    personalizations: [{ to: [{ email: to }] }],
    from: { email: process.env.FROM_EMAIL, name: "Entrega do eBook" },
    subject, content: [{ type: "text/html", value: html }]
  }, { headers: { Authorization: `Bearer ${process.env.SENDGRID_KEY}` }});
}

export default async function handler(req, res){
  if (req.method !== "POST") return res.status(405).send("Method Not Allowed");
  const sig = req.headers["stripe-signature"];
  let event;
  try{
    const buf = await buffer(req);
    event = stripe.webhooks.constructEvent(buf, sig, endpointSecret);
  }catch(err){
    console.error("Webhook signature error", err.message);
    return res.status(400).send(`Webhook Error: ${err.message}`);
  }

  try{
    if (event.type === "checkout.session.completed"){
      const session = event.data.object;
      const email = session.customer_details?.email;
      const rawPhone = (session.customer_details?.phone || "").replace(/\D/g,"");
      const phoneE164 = rawPhone ? (rawPhone.startsWith ? (rawPhone.startsWith("55")? "+"+rawPhone : "+55"+rawPhone) : ("+55"+rawPhone)) : null;
      const ebookKey = session.metadata?.ebook_key || process.env.EBOOK_S3_KEY || "ebooks/MEU_EBOOK.pdf";
      const link = await presignedDownload(ebookKey, process.env.DOWNLOAD_EXPIRY_HOURS);
      // Upsell bundle (optional)
      const upsellCSV = session.metadata?.upsell_keys || "";
      const upsellKeys = upsellCSV.split(",").map(s=>s.trim()).filter(Boolean);
      const extraLinks = [];
      for (const key of upsellKeys){
        try{
          const lnk = await presignedDownload(key, process.env.DOWNLOAD_EXPIRY_HOURS);
          extraLinks.push({ key, url: lnk });
        }catch(e){ console.error("Upsell link error", key, e?.message); }
      }

      const waMsg = `🎉 *Compra confirmada!*
Seu eBook está pronto:
{link}

O link expira em {hours} horas.
Qualquer dúvida, responda esta mensagem.` + 
        (extraLinks.length ? 
          "\n\n📦 *Bônus/upsell incluído:*\n" + extraLinks.map(x=>"• "+x.key+" → "+x.url).join("\n")
          : "")
        .replace("{link}", link)
        .replace("{hours}", String(process.env.DOWNLOAD_EXPIRY_HOURS || 72));

      const html = `
        <h2>Obrigado pela sua compra!</h2>
        <p>Baixe seu eBook nas próximas <b>${process.env.DOWNLOAD_EXPIRY_HOURS || 72}h</b>:</p>
        <p><a href="${link}" target="_blank">Baixar eBook</a></p>
        <p>Qualquer dúvida, basta responder este e-mail.</p>
        ${extraLinks.length ? `<hr><p><b>Bônus/upsell:</b></p><ul>` + extraLinks.map(x=>`<li>${x.key}: <a href="${x.url}">baixar</a></li>`).join("") + `</ul>` : ""}
      `;

      await Promise.all([
        sendWhatsApp(phoneE164, waMsg).catch(() => {}),
        sendEmail(email, "Seu eBook está disponível", html).catch(() => {}),
      ]);
    }

    if (event.type === "charge.refunded"){
      // Opcional: acionar revogação ou notificação
      console.log("Reembolso processado:", event.data.object.id);
    }

    if (event.type === "payment_intent.payment_failed"){
      // Aqui você pode disparar abandono de carrinho
      console.log("Pagamento falhou:", event.data.object.id);
    }

    res.json({received: true});
  }catch(e){
    console.error("Handler error", e);
    res.status(500).send("Internal error");
  }
}
