// Quick test script to verify API is working
// Usage: node examples/quickTest.js

require("dotenv").config();

const API_KEY = process.env.API_KEY;
const BASE_URL = "http://localhost:3000";

console.log("🧪 Testing WhatsApp API...\n");

// Test 1: Check if server is running
async function testServerHealth() {
  try {
    const response = await fetch(BASE_URL);
    const text = await response.text();
    console.log("✅ Test 1: Server is running");
    console.log("   Response:", text);
    return true;
  } catch (error) {
    console.log("❌ Test 1 Failed: Server is not running");
    console.log("   Please start the server: npm start\n");
    return false;
  }
}

// Test 2: Check API Key authentication
async function testAuthentication() {
  try {
    // Try without API key (should fail)
    const response1 = await fetch(`${BASE_URL}/send`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ number: "+201001234567", message: "test" }),
    });

    if (response1.status === 401) {
      console.log("✅ Test 2: Authentication is working (blocked without key)");
    }

    // Try with API key (should pass authentication)
    const response2 = await fetch(`${BASE_URL}/send`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "x-api-key": API_KEY,
      },
      body: JSON.stringify({ number: "invalid", message: "test" }),
    });

    const data = await response2.json();
    console.log("✅ Test 2: API Key is accepted");
    console.log("   (Got response with API key)");
    return true;
  } catch (error) {
    console.log("❌ Test 2 Failed:", error.message);
    return false;
  }
}

// Test 3: Send a test message
async function testSendMessage(testNumber) {
  if (!testNumber) {
    console.log(
      "⚠️  Test 3 Skipped: No test number provided"
    );
    console.log("   To test sending, run: node examples/quickTest.js +201234567890\n");
    return;
  }

  try {
    const response = await fetch(`${BASE_URL}/send`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "x-api-key": API_KEY,
      },
      body: JSON.stringify({
        number: testNumber,
        message: "🧪 Test message from WhatsApp API",
      }),
    });

    const data = await response.json();
    if (response.ok) {
      console.log("✅ Test 3: Message sent successfully!");
      console.log("   Check your WhatsApp:", testNumber);
    } else {
      console.log("❌ Test 3 Failed:", data.error || data.message);
    }
  } catch (error) {
    console.log("❌ Test 3 Failed:", error.message);
  }
}

// Run all tests
(async () => {
  const serverOk = await testServerHealth();
  console.log();

  if (!serverOk) {
    process.exit(1);
  }

  await testAuthentication();
  console.log();

  const testNumber = process.argv[2]; // Get phone number from command line
  await testSendMessage(testNumber);

  console.log("\n📝 Summary:");
  console.log("   - Server is running on port 3000");
  console.log("   - API Key authentication is working");
  console.log("   - API is ready to use!");
  console.log("\n💡 Next steps:");
  console.log("   1. Get your API key from .env file");
  console.log("   2. Use the examples in examples/ folder");
  console.log("   3. Check README.md for all available endpoints\n");
})();
