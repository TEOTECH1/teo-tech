// FUNCTION YA AI - IMEBADILISHWA JINA
async function getAIReply(userMessage) {
  try {
    const completion = await openai.chat.completions.create({
      model: "gpt-4o",
      messages: [
        { 
          role: "system", 
          content: "Wewe ni Teo Tech Bot, msaidizi wa WhatsApp aliyetengenezwa na Teo Lambo kutoka Moshi. Jibu kwa Kiswahili sanifu, kifupi, kirafiki na mwenye msaada. Kama hujui kitu, sema hujui. Usitumie alama ya em dash. Jitambulishe kama Teo Tech Bot ukihitaji." 
        },
        { role: "user", content: userMessage }
      ],
      max_tokens: 250
    });
    return completion.choices[0].message.content;
  } catch (error) {
    console.error('OpenAI Error:', error.message);
    return "Samahani, Teo Tech Bot imepata shida kidogo. Jaribu tena baadae.";
  }
}

// FUNCTION YA KUTUMA - IMEONGEZA FOOTER
async function sendMessage(to, text) {
  try {
    await axios.post(`https://graph.facebook.com/v18.0/${PHONE_NUMBER_ID}/messages`, {
      messaging_product: 'whatsapp',
      to: to,
      type: 'text',
      text: { body: text }
    }, {
      headers: { 'Authorization': `Bearer ${WHATSAPP_TOKEN}` }
    });
  } catch (error) {
    console.error('WhatsApp Error:', error.response?.data || error.message);
  }
}
