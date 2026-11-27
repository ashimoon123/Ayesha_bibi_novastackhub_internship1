require("dotenv").config();
const express = require("express");
const cors = require("cors");
const helmet = require("helmet");
const { connectDatabase } = require("./config/database");
require("./models"); // Registers associations
const errorHandler = require("./middleware/errorHandler");

const authRoutes = require("./routes/authRoutes");
const inquiryRoutes = require("./routes/inquiryRoutes");
const projectRoutes = require("./routes/projectRoutes");
const catalogRoutes = require("./routes/catalogRoutes");
const portalRoutes = require("./routes/portalRoutes");

const app = express();
const PORT = process.env.PORT || 5000;

app.use(helmet());
app.use(cors({ origin: true, credentials: true }));
app.use(express.json());

app.get("/api/health", (req, res) => {
  res.json({ status: "ok", service: "Aurum & Co. Agency API (MySQL Edition)" });
});

app.use("/api/auth", authRoutes);
app.use("/api/inquiries", inquiryRoutes);
app.use("/api/projects", projectRoutes);
app.use("/api", catalogRoutes);
app.use("/api/portal", portalRoutes);

app.use(errorHandler);

async function startServer() {
  try {
    await connectDatabase();
    app.listen(PORT, () => {
      console.log(`Server running on http://localhost:${PORT}`);
    });
  } catch (error) {
    console.error("[MySQL Connection Error]:", error.message);
    console.log("[Notice] Starting Express in standalone mode on http://localhost:" + PORT);
    app.listen(PORT, () => {
      console.log(`Server running in preview/standalone mode on http://localhost:${PORT}`);
    });
  }
}

startServer();
