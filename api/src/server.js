// src/server.js : le seul fichier qui écoute un port
import "dotenv/config";
import app from "./app.js";

const PORT = process.env.PORT ?? 3000;
app.listen(PORT, () => console.log(`API Finder sur http://localhost:${PORT}`));
