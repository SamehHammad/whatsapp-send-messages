// whatsappClient.js
const {
  makeWASocket,
  DisconnectReason,
  makeCacheableSignalKeyStore,
  Browsers,
} = require("@whiskeysockets/baileys");
const { Boom } = require("@hapi/boom");
const pino = require("pino");
const qrcode = require("qrcode-terminal");
const { useSQLiteAuthState } = require("./utils/store"); // We will create this file for SQLite

let sock = null;
let retryCount = 0;
const MAX_RETRIES = 3;
const RETRY_DELAY = 10000; // 10 seconds between retries

// Function to handle connection logic
const connectToWhatsApp = async () => {
  // Fetches credentials from the store
  const { state, saveCreds } = await useSQLiteAuthState();

  sock = makeWASocket({
    auth: {
      creds: state.creds,
      // Using a cacheable signal key store with the store's key-value functions
      keys: makeCacheableSignalKeyStore(state.keys, pino({ level: "silent" })),
    },
    logger: pino({ level: "silent" }),
    printQRInTerminal: false,
    markOnlineOnConnect: false,
    syncFullHistory: false,
    shouldSyncHistoryMessage: () => false,
    browser: Browsers.ubuntu("Chrome"), // Changed from windows to ubuntu
    getMessage: async () => undefined,
    defaultQueryTimeoutMs: 60000, // Increase timeout
    connectTimeoutMs: 60000
  });

  sock.ev.on("connection.update", async (update) => {
    const { connection, lastDisconnect, qr } = update;
    
    if (qr) {
      console.log("\n📱 Scan the QR code below:");
      qrcode.generate(qr, { small: true });
      console.log("\n💡 Alternatively, you can use phone number pairing.");
      console.log("   Set USE_PAIRING_CODE=true in .env and add PAIRING_NUMBER=+1234567890");
    }
    
    if (connection === "close") {
      const statusCode = lastDisconnect?.error?.output?.statusCode;
      const shouldReconnect =
        lastDisconnect?.error instanceof Boom &&
        statusCode !== DisconnectReason.loggedOut;
      
      console.log("❌ Connection closed.");
      console.log("   Status Code:", statusCode);
      console.log("   Reason:", Object.keys(DisconnectReason).find(key => DisconnectReason[key] === statusCode) || "Unknown");
      console.log("   Reconnecting:", shouldReconnect);
      
      if (statusCode === DisconnectReason.loggedOut) {
        console.log("⚠️  Device logged out. Please delete the session database and restart.");
        console.log("   Database location: src/utils/session/auth_info.db");
        return;
      }
      
      if (shouldReconnect) {
        retryCount++;
        
        // Special handling for 405 error (WhatsApp rejection)
        if (statusCode === 405) {
          console.log("\n⚠️  WhatsApp is rejecting the connection (Error 405).");
          console.log("   This usually means:");
          console.log("   - Too many connection attempts (rate limited)");
          console.log("   - Temporary ban from WhatsApp servers");
          console.log("\n💡 Solution:");
          console.log("   1. Wait at least 10-15 minutes before trying again");
          console.log("   2. Clear session: npm run clear-session");
          console.log("   3. Update Baileys: npm install");
          console.log("   4. Restart your router/change IP if issue persists\n");
          return;
        }
        
        if (retryCount > MAX_RETRIES) {
          console.log("\n⛔ Max reconnection attempts reached!");
          console.log("💡 Possible solutions:");
          console.log("   1. Check your internet connection");
          console.log("   2. Delete the session database and restart:");
          console.log("      Location: src/utils/session/auth_info.db");
          console.log("   3. Wait 10-15 minutes before trying again\n");
          return;
        }
        
        const delay = RETRY_DELAY * retryCount; // Exponential backoff
        console.log(`   Retry attempt ${retryCount}/${MAX_RETRIES} in ${delay/1000} seconds...`);
        setTimeout(() => {
          connectToWhatsApp();
        }, delay);
      }
    } else if (connection === "open") {
      retryCount = 0; // Reset retry count on successful connection
      console.log("✅ WhatsApp client connected successfully!");
    }
  });

  sock.ev.on("creds.update", saveCreds);
};

const getClient = () => {
  if (!sock) {
    throw new Error("WhatsApp client is not initialized!");
  }
  return sock;
};

module.exports = { connectToWhatsApp, getClient };
