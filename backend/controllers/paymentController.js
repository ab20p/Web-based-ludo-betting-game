// import PaytmChecksum from "paytmchecksum";
// import dotenv from "dotenv";
// import { creditWallet, TRANSACTION_TYPES } from "../services/walletService.js";

// dotenv.config();

// // Sanitize inputs and handle the '#' in keys safely
// const sanitize = (val) => (val || "").replace(/^["']|["']$/g, "").trim();

// const PAYTM_MERCHANT_ID = sanitize(process.env.PAYTM_MERCHANT_ID);
// const PAYTM_MERCHANT_KEY = sanitize(process.env.PAYTM_MERCHANT_KEY);
// const PAYTM_CALLBACK_URL = sanitize(process.env.PAYTM_CALLBACK_URL);
// const FRONTEND_URL = sanitize(process.env.FRONTEND_URL);
// const PAYTM_PAYMENT_URL =
//   "https://securegw-stage.paytm.in/theia/processTransaction";
// const PAYTM_WEBSITE = sanitize(process.env.PAYTM_WEBSITE) ;
// const PAYTM_INDUSTRY_TYPE = sanitize(process.env.PAYTM_INDUSTRY_TYPE);
// const PAYTM_CHANNEL_ID = sanitize(process.env.PAYTM_CHANNEL_ID) 

// /**
//  * Initiate Payment
//  */
// console.log("Key Length:", PAYTM_MERCHANT_KEY.length);
// export const initiatePayment = async (req, res) => {
//   try {
//     const userId = req.user.userId;
//     const { amount } = req.body;

//     if (!amount || amount < 1) {
//       return res
//         .status(400)
//         .json({ success: false, message: "Minimum amount is ₹1" });
//     }

//     // 1. STAGING REQUIREMENTS: Unique Order ID and Strict Amount string
//     const orderId = `ORDR_${Date.now()}`;
//     const formattedAmount = parseFloat(amount).toFixed(2).toString();

//     // 2. Core parameters formatted specifically for Staging Gateway
//     const paytmParams = {
//       MID: PAYTM_MERCHANT_ID,
//       WEBSITE: PAYTM_WEBSITE,
//       INDUSTRY_TYPE_ID: PAYTM_INDUSTRY_TYPE,
//       CHANNEL_ID: PAYTM_CHANNEL_ID,
//       ORDER_ID: orderId,
//       CUST_ID: `USER_${userId}`,
//       TXN_AMOUNT: formattedAmount,
//       CALLBACK_URL: PAYTM_CALLBACK_URL,
//       EMAIL: "test@test.com",
//       MOBILE_NO: "7777777777",
//     };


//     const checksum = await PaytmChecksum.generateSignature(
//       paytmParams,
//       PAYTM_MERCHANT_KEY
//     );

//     paytmParams.CHECKSUMHASH = checksum;

//     console.log(`[Paytm] Initiating ${orderId} for User ${userId}`);

//     res.json({
//       success: true,
//       data: {
//         orderId,
//         paymentUrl: PAYTM_PAYMENT_URL,
//         params: paytmParams,
//       },
//     });
//   } catch (error) {
//     console.error("[Payment] Initiation Error:", error);
//     res.status(500).json({ success: false, message: "Internal Server Error" });
//   }
// };

// /**
//  * Payment Callback Handler
//  * Paytm hits this endpoint via POST after user pays
//  */
// export const paymentCallback = async (req, res) => {
//   try {
//     // Paytm sends data in req.body via form-urlencoded
//     const responseData = req.body;
//     const { STATUS, ORDERID, TXNAMOUNT, RESPMSG, CUST_ID } = responseData;

//     // 1. Security Check: Verify Checksum
//     const checksum = responseData.CHECKSUMHASH;
//     delete responseData.CHECKSUMHASH;

//     const isVerifySignature = await PaytmChecksum.verifySignature(
//       responseData,
//       PAYTM_MERCHANT_KEY,
//       checksum
//     );

//     if (!isVerifySignature) {
//       console.error("❌ Security Alert: Checksum Mismatch!");
//       return res.redirect(
//         `${FRONTEND_URL}/dashboard?status=error&msg=SecurityCheckFailed`
//       );
//     }

//     // 2. Handle Success Logic
//     if (STATUS === "TXN_SUCCESS") {
//       console.log(`✅ Verified Success: ${ORDERID}`);

//       // Extract real userId from our CUST_ID (we saved it as USER_ID_HERE)
//       // If you use UUIDs, you might need to query your DB for the OrderID first
//       const userId = CUST_ID.replace("USER_", "");
//       const amount = parseFloat(TXNAMOUNT);

//       try {
//         // 3. UPDATE WALLET IN DATABASE
//         await creditWallet(userId, amount, ORDERID, TRANSACTION_TYPES.DEPOSIT);

//         console.log(`💰 Wallet Updated: +₹${amount} for ${userId}`);
//         return res.redirect(
//           `${FRONTEND_URL}/dashboard?status=success&amt=${amount}`
//         );
//       } catch (dbError) {
//         console.error("DB Credit Error:", dbError);
//         return res.redirect(
//           `${FRONTEND_URL}/dashboard?status=failed&msg=DatabaseUpdateError`
//         );
//       }
//     } else {
//       // 4. Handle Failure
//       console.warn(`❌ Payment Declined: ${RESPMSG}`);
//       return res.redirect(
//         `${FRONTEND_URL}/dashboard?status=failed&msg=${encodeURIComponent(
//           RESPMSG
//         )}`
//       );
//     }
//   } catch (error) {
//     console.error("Critical Callback Error:", error);
//     res.redirect(`${FRONTEND_URL}/dashboard?status=error`);
//   }
// };
// /**
//  * Get Payment Status
//  */
// export const getPaymentStatus = async (req, res) => {
//   try {
//     const { orderId } = req.params;
//     const { supabase } = await import("../config/supabase.js");
//     const { data } = await supabase
//       .from("payments")
//       .select("*")
//       .eq("order_id", orderId)
//       .single();

//     res.json({ success: true, data });
//   } catch (error) {
//     res.status(500).json({ success: false, message: error.message });
//   }
// };
