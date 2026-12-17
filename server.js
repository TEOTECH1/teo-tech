
const express = require("express");

const app = express();
app.use(express.json());

const VERIFY_TOKEN = process.env.VERIFY_TOKEN;
const ACCESS_TOKEN = process.env.ACCESS_TOKEN;
const PHONE_NUMBER_ID = process.env.PHONE_NUMBER_ID;
const GRAPH_API_VERSION = process.env.GRAPH_API_VERSION;

app.get("/", (req, res) => {
  res.send("TEO TECH BOT is running!");
});

// Verify WhatsApp webhook
app.get("/webhook", (req, res) => {
  const mode = req.query["hub.mode"];
  const token = req.query["hub.verify_token"];
  const challenge = req.query["hub.challenge"];

  if (mode === "subscribe" && token === VERIFY_TOKEN) {
    return res.status(200).send(challenge);
  }

  return res.sendStatus(403);
});

// Receive WhatsApp messages
app.post("/webhook", async (req, res) => {
  console.log("WEBHOOK RECEIVED:", JSON.stringify(req.body));

  res.sendStatus(200);

  try {
    const entries = req.body.entry || [];

    for (const entry of entries) {
      for (const change of entry.changes || []) {
        const value = change.value || {};
        const messages = value.messages || [];

        for (const message of messages) {
          if (message.type !== "text") continue;

          const sender = message.from;
          const incomingText = message.text.body;

          console.log("MESSAGE FROM:", sender);
          console.log("MESSAGE:", incomingText);

          const response = await fetch(
            `https://graph.facebook.com/${GRAPH_API_VERSION}/${PHONE_NUMBER_ID}/messages`,
            {
              method: "POST",
              headers: {
                Authorization: `Bearer ${ACCESS_TOKEN}`,
                "Content-Type": "application/json"
              },
              body: JSON.stringify({
                messaging_product: "whatsapp",
                recipient_type: "individual",
                to: sender,
                type: "text",
                text: {
                  body: "Karibu TEO TECH! 👋 Asante kwa kutuandikia. Tunawezaje kukusaidia leo?"
                }
              })
            }
          );

          const result = await response.json();
          console.log("WHATSAPP API RESPONSE:", result);
        }
      }
    }
  } catch (error) {
    console.error("WEBHOOK ERROR:", error);
  }
});

const PORT = process.env.PORT || 3000;

app.listen(PORT, () => {
  console.log("TEO TECH BOT is running on port " + PORT);
});
