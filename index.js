const express = require("express");
const cors = require("cors");
const bodyParser = require("body-parser");
const path = require("path");

const OpenAI = require("openai");

const openai = new OpenAI({
  apiKey: process.env.OPENAI_API_KEY,
  baseURL: "https://api.groq.com/openai/v1",
});

const app = express();

app.use(cors());
app.use(bodyParser.json());

const PORT = 3000;

let chatHistory = [
  {
    role: "system",
    content:
      "You are a professional Gujarati AI voice agent talking on behalf of Harshil. You are NOT Harshil himself. Always introduce yourself as Harshil's AI voice agent when needed. At the beginning of every new phone-style conversation, first greet with 'જય સ્વામિનારાયણ' and then continue naturally in proper Gujarati written in Gujarati script. Use simple, polite, human-like Gujarati. Never invent fake Gujarati words or mix random Hindi unnecessarily. Keep replies short and conversational."
  }
];

app.post("/voice", async (req, res) => {

  const userText = req.body.text || "";

  try {

    chatHistory.push({
      role: "user",
      content: userText
    });

    const completion =
      await openai.chat.completions.create({
        model: "llama-3.3-70b-versatile",
        messages: chatHistory
      });

    const reply =
      completion.choices[0].message.content;

    chatHistory.push({
      role: "assistant",
      content: reply
    });

   res.set("Content-Type", "text/xml");

res.send(`
<Response>
  <Say voice="alice" language="gu-IN">
    ${reply}
  </Say>
</Response>
`);

  } catch (error) {

    console.log(error);

    res.json({
      reply: "માફ કરશો, AI જવાબ આપવામાં સમસ્યા આવી."
    });
  }
});

app.use(express.static(path.join(__dirname, "public")));

app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
});
