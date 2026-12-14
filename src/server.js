require("dotenv").config();
const path = require("path");
const express = require("express");
const { connectToDatabase } = require("./config/db");
const studentRouters = require("./routers/studentRouters");

const app = express();
const port = Number(process.env.PORT) || 3000;

app.use(express.json());
app.use(express.static(path.join(__dirname, "..", "frontend")));
app.use("/api", studentRouters);

app.use((req, res) => {
  res.status(404).json({ error: "Endpoint not found." });
});

app.use((err, req, res, next) => {
  if (err instanceof SyntaxError || err.type === "entity.parse.failed") {
    return res.status(400).json({ error: "Invalid JSON payload." });
  }

  console.error("SERVER_500_ERROR:", err);
  return res.status(500).json({
    error: err && err.message ? err.message : "Internal server error."
  });
});

async function startServer() {
  try {
    await connectToDatabase();
    app.listen(port, () => {
      console.log(`Server listening on http://localhost:${port}`);
    });
  } catch (err) {
    console.error("Failed to start server:", err.message);
    process.exit(1);
  }
}

startServer().catch((err) => {
  console.error("Unexpected startup error:", err.message);
  process.exit(1);
});
