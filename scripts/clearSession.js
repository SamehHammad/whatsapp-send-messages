// scripts/clearSession.js
const fs = require("fs");
const path = require("path");

const sessionPath = path.join(__dirname, "..", "src", "utils", "session");

try {
  if (fs.existsSync(sessionPath)) {
    fs.rmSync(sessionPath, { recursive: true, force: true });
    console.log("✅ Session cleared successfully!");
    console.log("   You can now restart the application to scan a new QR code.");
  } else {
    console.log("ℹ️  No session found. Nothing to clear.");
  }
} catch (error) {
  console.error("❌ Error clearing session:", error.message);
  console.log("\n💡 Please manually delete the folder:");
  console.log("   " + sessionPath);
}
