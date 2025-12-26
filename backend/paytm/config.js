import dotenv from "dotenv";
dotenv.config();

const sanitize = (val) =>
  (val || "").replace(/^["']|["']$/g, "").trim();

export const PaytmConfig = {
  mid: sanitize(process.env.PAYTM_MERCHANT_ID),
  merchantKey: sanitize(process.env.PAYTM_MERCHANT_KEY),

  website: process.env.PAYTM_WEBSITE || "WEBSTAGING",
  channelId: process.env.PAYTM_CHANNEL_ID || "WEB",
  industryType: process.env.PAYTM_INDUSTRY_TYPE || "Retail",

  callbackUrl: process.env.PAYTM_CALLBACK_URL,

  txnStatusUrl:
    "https://securegw-stage.paytm.in/order/status",
};

export default PaytmConfig;
