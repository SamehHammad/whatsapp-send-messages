// Example: How to send messages using the API
const API_KEY = "YOUR_API_KEY_HERE"; // Get this from .env file
const BASE_URL = "http://localhost:3000";

// Example 1: Send message to private number
async function sendPrivateMessage(number, message) {
  try {
    const response = await fetch(`${BASE_URL}/send`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "x-api-key": API_KEY,
      },
      body: JSON.stringify({
        number: number,
        message: message,
      }),
    });

    const data = await response.json();
    console.log("✅ Response:", data);
    return data;
  } catch (error) {
    console.error("❌ Error:", error.message);
  }
}

// Example 2: Send message to channel
async function sendChannelMessage(channelLink, message) {
  try {
    const response = await fetch(`${BASE_URL}/channel/send`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "x-api-key": API_KEY,
      },
      body: JSON.stringify({
        link: channelLink,
        message: message,
      }),
    });

    const data = await response.json();
    console.log("✅ Response:", data);
    return data;
  } catch (error) {
    console.error("❌ Error:", error.message);
  }
}

// Example 3: Check if number is on WhatsApp
async function checkNumber(number) {
  try {
    const response = await fetch(`${BASE_URL}/isOnWhatsApp`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "x-api-key": API_KEY,
      },
      body: JSON.stringify({ number }),
    });

    const data = await response.json();
    console.log("✅ Response:", data);
    return data;
  } catch (error) {
    console.error("❌ Error:", error.message);
  }
}

// Example usage:
(async () => {
  // Send to private number
  await sendPrivateMessage("+201001234567", "مرحبا! هذه رسالة من API");

  // Send to channel
  await sendChannelMessage(
    "https://whatsapp.com/channel/0029VaXXXXXXX",
    "رسالة للقناة"
  );

  // Check if number exists
  await checkNumber("+201001234567");
})();
