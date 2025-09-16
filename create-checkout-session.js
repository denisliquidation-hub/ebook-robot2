// api/create-checkout-session.js
// npm i stripe
import Stripe from "stripe";

const stripe = new Stripe(process.env.STRIPE_KEY);

export default async function handler(req, res){
  if (req.method !== "POST") return res.status(405).json({error:"Method Not Allowed"});
  try{
    const { email, phone, coupon } = req.body || {};
    const session = await stripe.checkout.sessions.create({
      mode: "payment",
      payment_method_types: ["card","pix"],
      line_items: [{
        price: process.env.PRODUCT_PRICE_ID,
        quantity: 1
      }],
      customer_creation: "if_required",
      customer_email: email || undefined,
      phone_number_collection: { enabled: true },
      metadata: {
        ebook_key: process.env.EBOOK_S3_KEY || "ebooks/MEU_EBOOK.pdf",
      },
      discounts: coupon ? [{ coupon }] : undefined,
      success_url: `${process.env.SITE_URL}/landing/sucesso.html?session_id={{CHECKOUT_SESSION_ID}}`,
      cancel_url: `${process.env.SITE_URL}/landing/cancelado.html`,
      allow_promotion_codes: true
    });
    res.json({ url: session.url });
  }catch(e){
    console.error(e);
    res.status(500).json({error: e.message});
  }
}