import crypto from "crypto";
import { encrypt, decrypt } from "./crypt.js";

const generateRandomString = (length) => {
  return crypto
    .randomBytes(length)
    .toString("hex")
    .slice(0, length);
};

const getStringByParams = (params) => {
  return Object.keys(params)
    .filter((key) => params[key] !== undefined && params[key] !== "")
    .sort()
    .map((key) => params[key])
    .join("|");
};

export const generateChecksum = (params, merchantKey) => {
  return new Promise((resolve, reject) => {
    try {
      const paramStr = getStringByParams(params);
      const salt = generateRandomString(4);
      const finalString = `${paramStr}|${salt}`;

      const hash = crypto
        .createHash("sha256")
        .update(finalString)
        .digest("hex");

      const checksum = encrypt(`${hash}${salt}`, merchantKey);
      resolve(checksum);
    } catch (err) {
      reject(err);
    }
  });
};

export const verifyChecksum = (params, merchantKey, checksum) => {
  try {
    const decrypted = decrypt(checksum, merchantKey);
    const salt = decrypted.slice(-4);
    const hash = decrypted.slice(0, -4);

    const paramStr = getStringByParams(params);
    const finalString = `${paramStr}|${salt}`;

    const newHash = crypto
      .createHash("sha256")
      .update(finalString)
      .digest("hex");

    return newHash === hash;
  } catch (err) {
    return false;
  }
};
