import crypto from "crypto";

const iv = "@@@@&&&&####$$$$";

export const encrypt = (input, key) => {
  const cipher = crypto.createCipheriv(
    "AES-128-CBC",
    key,
    iv
  );
  let encrypted = cipher.update(input, "binary", "base64");
  encrypted += cipher.final("base64");
  return encrypted;
};

export const decrypt = (encrypted, key) => {
  const decipher = crypto.createDecipheriv(
    "AES-128-CBC",
    key,
    iv
  );
  let decrypted = decipher.update(
    encrypted,
    "base64",
    "binary"
  );
  decrypted += decipher.final("binary");
  return decrypted;
};
