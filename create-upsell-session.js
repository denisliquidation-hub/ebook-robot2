// api/create-upsell-session.js
// npm i stripe
import Stripe from "stripe";
const stripe = new Stripe(process.env.STRIPE_KEY);

/**
 * Cria um checkout de Upsell 1-clique usando o mesmo customer do session original.
 * ENV esperadas:
 * - UPS1_PRICE_ID: price do pacote (Diário + Semanal)
 * - UPS1_S3_KEYS: CSV com S3 keys dos PDFs do upsell (ex: ebooks/diario.pdf,ebooks/semanal.pdf)
 */
export default async function handler(req, res){
  if (req.method !== "POST") return res.status(405).json({error:"Method Not Allowed"});
  try{
    const { session_id } = req.body || {};
    if (!session_id) return res.status(400).json({error:"session_id required"});
    const original = await stripe.checkout.sessions.retrieve(session_id, { expand: ["customer"] });
    const customer = original.customer;
    if (!customer) return res.status(400).json({ error: "Customer not found on session" });

    const session = await stripe.checkout.sessions.create({
      mode: "payment",
      customer: typeof customer === "string" ? customer : customer.id,
      allow_promotion_codes: false,
      payment_method_types: ["card","pix"],
      line_items: [{ price: process.env.UPS1_PRICE_ID, quantity: 1 }],
      metadata: {
        upsell_keys: process.env.UPS1_S3_KEYS || ""
      },
      success_url: `${process.env.SITE_URL}/landing/sucesso.html?session_id={{CHECKOUT_SESSION_ID}}`,
      cancel_url: `${process.env.SITE_URL}/landing/sucesso.html?session_id=${session_id}`
    });

    res.json({ url: session.url });
  }catch(e){
    console.error(e);
    res.status(500).json({error: e.message});
  }
}
