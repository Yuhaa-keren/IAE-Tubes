// generate-keys.js
const crypto = require('crypto');
const fs = require('fs');
const path = require('path');

// 1. Generate RSA Key Pair
const { privateKey, publicKey } = crypto.generateKeyPairSync('rsa', {
  modulusLength: 2048, // Panjang key bits
  publicKeyEncoding: {
    type: 'spki',      // Standard format untuk Public Key
    format: 'pem'
  },
  privateKeyEncoding: {
    type: 'pkcs8',     // Standard format untuk Private Key
    format: 'pem'
  }
});

// 2. Tentukan lokasi folder keys
const keysDir = path.join(__dirname, 'keys');

// Cek jika folder keys belum ada, buat baru
if (!fs.existsSync(keysDir)){
    fs.mkdirSync(keysDir);
}

// 3. Simpan ke file
fs.writeFileSync(path.join(keysDir, 'private.key'), privateKey);
fs.writeFileSync(path.join(keysDir, 'public.key'), publicKey);

console.log("✅ Berhasil! Keys tersimpan di folder 'keys/'");