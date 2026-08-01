require("dotenv").config();

const mime = require("mime-types");
const express = require("express");
const cors = require("cors");
const multer = require("multer");
const fs = require("fs");

const { GoogleGenAI } = require("@google/genai");

const app = express();

app.use(cors());
app.use(express.json());
app.use(express.static("public"));

const ai = new GoogleGenAI({
    apiKey: process.env.GEMINI_API_KEY,
});

const upload = multer({
    dest: "uploads/"
});

let history = [];

app.get("/", (req, res) => {
    res.sendFile(__dirname + "/public/index.html");
});

app.post("/chat", async (req, res) => {

    try {
        const { message, style } = req.body;
        let stylePrompt = "";
        switch(style){
            case "formal":
                stylePrompt = "Gunakan bahasa formal dan sopan.";
                break;
            case "casual":
                stylePrompt = "Gunakan bahasa santai seperti teman.";
                break;
            case "motivator":
                stylePrompt = "Gunakan bahasa yang memotivasi dan positif.";
                break;
            default:
                stylePrompt = "";
        }

        history.push({
            role:"user",
            text:message
        });

        const conversation = history
            .map(chat => `${chat.role}: ${chat.text}`)
            .join("\n");

        const prompt = `
Kamu adalah MindCare AI.

Tugasmu:

- Menjadi teman ngobrol.
- Fokus pada mental wellness.
- Jangan mendiagnosis penyakit.
- Gunakan Bahasa Indonesia.
- Jawab dengan empati.
- Berikan tips sederhana.
- Jika user menunjukkan tanda ingin menyakiti diri sendiri, arahkan mencari bantuan profesional.

${stylePrompt}
Riwayat:
${conversation}
Jawab pesan terakhir pengguna.
`;
        const response = await ai.models.generateContent({
            model:"gemini-3.5-flash-lite", contents:prompt
        });
        const reply = response.text;
        history.push({
            role:"assistant",
            text:reply
        });
        
        if(history.length>20){
            history.shift();
        }
        res.json({
            reply
        });
    } catch(err){
        console.log(err);
        res.status(500).json({
            reply:"Something went wrong."
        });
    }
});

app.post("/upload", upload.single("image"), async (req, res) => {
    try {
        if (!req.file) {
            return res.status(400).json({
                message: "Tidak ada gambar."
            });
        }

        const imageBuffer = fs.readFileSync(req.file.path);
        const base64Image = imageBuffer.toString("base64");
        const mimeType = mime.lookup(req.file.originalname) || "image/jpeg";
        const response = await ai.models.generateContent({
            model: "gemini-3.5-flash-lite", 
            contents: [
                {text: `Kamu adalah MindCare AI. Jelaskan isi gambar ini dengan bahasa Indonesia. Jika gambar berisi tulisan, bacakan isi tulisannya. Jika gambar menunjukkan ekspresi emosi, jelaskan secara hati-hati tanpa mendiagnosis.`},
                {inlineData: {mimeType: mimeType, data: base64Image}}
            ]
        });
        fs.unlinkSync(req.file.path);
        res.json({reply: response.text});
    } catch(err){
        console.log(err);
        res.status(500).json({
            message:"Failed to read image."
        });
    }
});

app.post("/clear",(req,res)=>{
    history=[];
    res.json({
        message:"Memory cleared."
    });
});

const PORT = process.env.PORT || 3000;
app.listen(PORT,()=>{
    console.log(`Server running on http://localhost:${PORT}`);
});