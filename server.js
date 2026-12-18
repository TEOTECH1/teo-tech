const express = require('express');
const axios = require('axios');
const app = express();
app.use(express.json());

// Chukua kutoka Render Environment Variables
const WHATSAPP_TOKEN = process.env.WHATSAPP_TOKEN;
const VERIFY_TOKEN = process.env.VERIFY_TOKEN; 
const PHONE_NUMBER_ID = process.env.PHONE_NUMBER_ID;
const PORT = process.env.PORT || 3000;

// 1. ROUTE YA KUTHIBITISHA WEBHOOK - GET
app.get('/webhook', (req, res) => {
  const mode = req.query['hub.mode'];
  const token = req.query['hub.verify_token'];
  const challenge = req.query['hub.challenge'];

  if (mode && token) {
    if (mode === 'subscribe' && token === VERIFY_TOKEN) {
      console.log('WEBHOOK_VERIFIED');
      res.status(200).send(challenge); // Muhimu sana kurudisha challenge
    } else {
      res.sendStatus(403);
    }
  } else {
    res.sendStatus(400);
  }
});

// 2. ROUTE YA KUPOKEA MESSAGE - POST
app.post('/webhook', async (req, res) => {
  const body = req.body;

  if (body.object === 'whatsapp_business_account') {
    body.entry?.forEach(async (entry) => {
      const changes = entry.changes?.[0];
      const value = changes?.value;
      const message = value?.messages?.[0];

      if (message) {
        const from = message.from; // namba ya aliyetuma
        const msg_body = message.text?.body;
        
        console.log(`Message kutoka ${from}: ${msg_body}`);

        // JIBU MESSAGE HAPA
        await sendMessage(from, `Umenitumia: ${msg_body}. Bot ya Teo iko live 🔥`);
      }
    });
    
    res.status(200).send('EVENT_RECEIVED');
  } else {
    res.sendStatus(404);
  }
});

// 3. FUNCTION YA KUTUMA REPLY
async function sendMessage(to, text) {
  try {
    await axios({
      method: 'POST',
      url: `https://graph.facebook.com/v18.0/${PHONE_NUMBER_ID}/messages`,
      headers: {
        'Authorization': `Bearer ${WHATSAPP_TOKEN}`,
        'Content-Type': 'application/json'
      },
      data: {
        messaging_product: 'whatsapp',
        to: to,
        type: 'text',
        text: { body: text }
      }
    });
    console.log('Reply imetumwa kwa:', to);
  } catch (error) {
    console.error('Error kutuma message:', error.response?.data || error.message);
  }
}

app.listen(PORT, () => {
  console.log(`Server inasikiliza port ${PORT}`);
});
