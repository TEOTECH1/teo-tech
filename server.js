const express = require('express');
const axios = require('axios');
const OpenAI = require('openai');
const app = express();
app.use(express.json());

// TOA KWENYE RENDER ENVIRONMENT VARIABLES
const WHATSAPP_TOKEN = process.env.WHATSAPP_TOKEN;
const VERIFY_TOKEN = process.env.VERIFY_TOKEN;
const PHONE_NUMBER_ID = process.env.PHONE_NUMBER_ID;
const OPENAI_API_KEY = process.env.OPENAI_API_KEY;
const PORT = process.env.PORT || 10000;

const openai = new OpenAI({ apiKey: OPENAI_API_KEY });

// 1. WEBHOOK VERIFICATION - GET
app.get('/webhook', (req, res) => {
  const mode = req.query['hub.mode'];
  const token = req.query['hub.verify_token'];
  const challenge = req.query['hub.challenge'];

  if (mode === 'subscribe' && token === VERIFY_TOKEN) {
    console.log('WEBHOOK_VERIFIED');
    res.status(200).send(challenge);
  } else {
    res.sendStatus(403);
  }
});

// 2. KUPOKEA MESSAGE - POST
app.post('/webhook', async (req, res) => {
  const body = req.body;

  if (body.object === 'whatsapp_business_account') {
    for (const entry of body.entry) {
      const changes = entry.changes?.[0];
      const value = changes?.value;
      const message = value?.messages?.[0];

      if (message && message.type === 'text') {
        const from = message.from;
        const msg_body = message.text.body;
        
        console.log(`Message kutoka ${from}: ${msg_body}`);

        // AMRI MAALUM ZA TEO TECH BOT
        if (msg_body.toLowerCase() === '/start' || msg_body.toLowerCase() === 'mambo') {
          await sendMessage(from, 'Mambo! Karibu kwenye Teo Tech Bot 🤖. Mimi ni msaidizi wako wa WhatsApp. Niulize chochote kwa Kiswahili.');
          return res.status(200).send('EVENT_RECEIVED');
        }

        // PIGA AI IKIWA SIYO AMRI
        const aiReply = await getAIReplyKiswahili(msg_body);
        await sendMessage(from, aiReply);
      }
    }
    res.status(200).send('EVENT_RECEIVED');
  } else {
    res.sendStatus(404);
  }
});

// 3. FUNCTION YA AI KISWAHILI
async function getAIReplyKiswahili(userMessage) {
  try {
    const completion = await openai.chat.completions.create({
      model: "gpt-4o",
      messages: [
        {
          role: "system",
          content: `Wewe ni Teo Tech Bot, msaidizi wa WhatsApp aliyetengenezwa na Teo Lambo kutoka Moshi, Tanzania. 
          Kanuni zako:
          1. Jibu KWA KISWAHILI TU kila mara
          2. Kuwa mfupi, rafiki, na msaada
          3. Kama ni swali la kihesabu, hesabu sahihi
          4. Kama hujui, sema "Samahani, sijui hilo bado"
          5. Usitumie alama ya em dash
          6. Jitambulishe kama Teo Tech Bot ukiombwa`
        },
        { role: "user", content: userMessage }
      ],
      max_tokens: 300,
      temperature: 0.7
    });
    return completion.choices[0].message.content.trim();
  } catch (error) {
    console.error('OpenAI Error:', error.message);
    return "Samahani kaka, Teo Tech Bot imechanganyikiwa kidogo. Jaribu tena baada ya dakika 1.";
  }
}

// 4. FUNCTION YA KUTUMA WHATSAPP
async function sendMessage(to, text) {
  try {
    await axios.post(`https://graph.facebook.com/v18.0/${PHONE_NUMBER_ID}/messages`, {
      messaging_product: 'whatsapp',
      to: to,
      type: 'text',
      text: { body: text }
    }, {
      headers: { 
        'Authorization': `Bearer ${WHATSAPP_TOKEN}`,
        'Content-Type': 'application/json'
      }
    });
    console.log('Jibu limetumwa kwa:', to);
  } catch (error) {
    console.error('WhatsApp Error:', error.response?.data || error.message);
  }
}

app.listen(PORT, () => {
  console.log(`Teo Tech Bot + AI Kiswahili inasikiliza port ${PORT}`);
});
