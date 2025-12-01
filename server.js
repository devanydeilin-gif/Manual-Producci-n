import express from "express";
import cors from "cors";
import bodyParser from "body-parser";
import fetch from "node-fetch";
import dotenv from "dotenv";
dotenv.config();

const app = express();

app.use(cors({
  origin: ["http://127.0.0.1:5500", "http://localhost:5500"],
  methods: ["GET", "POST"],
  allowedHeaders: ["Content-Type"]
}));

app.use(bodyParser.json({ limit: "50mb" }));

const GEMINI_KEY = process.env.GEMINI_API_KEY;
const MODEL = "gemini-1.5-flash";
const URL = `https://generativelanguage.googleapis.com/v1beta/models/${MODEL}:generateContent`;

app.post("/api/gemini-flash-lite", async (req, res) => {
  try {
    const payload = req.body;

    const prompt = `
Eres un experto en carpintería. Devuelve SOLO un JSON válido.
Debes generar el manual del proyecto con este formato:

{
  "project": "",
  "title": "",
  "summary": "",
  "measures": { "frente":0, "fondo":0, "altura":0, "espesor":0 },
  "materials": [],
  "cuts": [],
  "steps": [],
  "notes": ""
}

No incluyas explicaciones. Solo JSON.
Payload del usuario:
${JSON.stringify(payload, null, 2)}
`;

    const apiRes = await fetch(`${URL}?key=${GEMINI_KEY}`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        contents: [
          {
            role: "user",
            parts: [{ text: prompt }]
          }
        ]
      })
    });

    const data = await apiRes.json();

    // Obtener texto desde cualquier part
    const parts = data?.candidates?.[0]?.content?.parts || [];
    console.log("Respuesta Gemini:", JSON.stringify(data, null, 2));

const text = data?.candidates?.[0]?.content?.parts?.[0]?.text;


    if (!text.trim()) {
      return res.status(500).json({
        error: "Gemini no devolvió contenido",
        raw: data
      });
    }

    return res.json({ result: text });

  } catch (err) {
    console.error("Backend error:", err);
    res.status(500).json({ error: "Error en backend" });
  }
});

app.listen(3000, () =>
  console.log("Servidor Flash-Lite listo en http://localhost:3000")
);
