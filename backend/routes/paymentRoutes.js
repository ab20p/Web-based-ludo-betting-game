import express from "express";
import bodyParser from "body-parser";
import dotenv from "dotenv";
import PaytmChecksum from "paytmchecksum";

dotenv.config();
const router = express.Router();

router.use(bodyParser.urlencoded({ extended: false }));
router.use(bodyParser.json());

const generateOrderId = () => `ORDER_${Date.now()}`;

router.post("/initiate", async (req, res) => {
  const { amount, userId } = req.body;
  if (!amount || amount < 1 || !userId) {
    return res.status(400).json({ success: false, message: "Invalid request" });
  }

  const orderId = generateOrderId();

  const paytmParams = {
    MID: process.env.PAYTM_MERCHANT_ID,
    WEBSITE: "WEBSTAGING",
    INDUSTRY_TYPE_ID: "Retail",
    CHANNEL_ID: "WEB",
    ORDER_ID: orderId,
    CUST_ID: `CUST_${userId}`,
    TXN_AMOUNT: amount.toString(),
    CALLBACK_URL: process.env.PAYTM_CALLBACK_URL,
  };

  const checksum = await PaytmChecksum.generateSignature(
    paytmParams,
    process.env.PAYTM_MERCHANT_KEY
  );
  paytmParams.CHECKSUMHASH = checksum;

  res.json({
    success: true,
    data: {
      paymentUrl: "https://securegw-stage.paytm.in/theia/processTransaction",
      params: paytmParams,
    },
  });
});

router.post("/callback", async (req, res) => {
  const data = req.body;
  console.log("PAYTM CALLBACK:", data);

  const isValidChecksum = await PaytmChecksum.verifySignature(
    data,
    process.env.PAYTM_MERCHANT_KEY,
    data.CHECKSUMHASH
  );

  if (!isValidChecksum) {
    return res.send("Checksum mismatch");
  }

  if (data.RESPCODE === "01") {
    console.log("Payment success:", data);
  } else {
    console.log("Payment failed:", data);
  }

  res.send("OK");
});

export default router;
