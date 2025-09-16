// api/bot-check-order.js
// npm i stripe axios @aws-sdk/s3-request-presigner @aws-sdk/client-s3
import Stripe from "stripe";
import axios from "axios";
import { S3Client, GetObjectCommand } from "@aws-sdk/client-s3";
import { getSignedUrl } from "@aws-sdk/s3-request-presigner";

const stripe = new Stripe(process.env.STRIPE_KEY);
const s3 = new S3Client({
  region: process.env.AWS_REGION,
  credentials: { accessKeyId: process.env.AWS_KEY, secretAccessKey: process.env.AWS_SECRET }
});

export default async function handler(req, res){
  if (req.method !== "POST") return res.status(405).json({error:"Method Not Allowed"});
  try{
    const { email } = req.body || {};
    if (!email) return res.status(400).json({error:"email required"});

    // 1) Find customer by email
    const customers = await stripe.customers.list({ email, limit: 1 });
    if (!customers.data.length) return res.status(404).json({ ok:false, msg: "Cliente não encontrado" });
    const customer = customers.data[0];

    // 2) Check latest successful payment
    const pis = await stripe.paymentIntents.list({ customer: customer.id, limit: 5 });
    const succeeded = pis.data.find(p => p.status === "succeeded");
    if (!succeeded) return res.status(404).json({ ok:false, msg: "Nenhum pagamento aprovado encontrado" });

    // 3) Generate presigned link for main ebook
    const key = process.env.EBOOK_S3_KEY || "ebooks/MEU_EBOOK.pdf";
    const cmd = new GetObjectCommand({ Bucket: process.env.AWS_BUCKET, Key: key });
    const url = await getSignedUrl(s3, cmd, { expiresIn: Math.max(60, (parseInt(process.env.DOWNLOAD_EXPIRY_HOURS||"72")||72)*3600) });

    // 4) Send basic email (optional) or return URL
    // For ManyChat: return JSON with url, they'll send the message.
    return res.json({ ok:true, url });
  }catch(e){
    console.error(e);
    return res.status(500).json({ ok:false, msg: e.message });
  }
}
