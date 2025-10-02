import "dotenv/config";
import express from "express";
import cors from "cors";
import helmet from "helmet";
import compression from "compression";
import morgan from "morgan";
import mongoose from "mongoose";
import pino from "pino";
import path from "path";
import { fileURLToPath } from "url";
import router, { scheduleSync } from "./routes.js";
import { rateLimit } from "./rateLimit.js";

const logger = pino({ transport: { target: "pino-pretty" } });
const app = express();
const __dirname = path.dirname(fileURLToPath(import.meta.url));

app.use(cors());
app.use(helmet());
app.use(compression());
app.use(express.json());
app.use(morgan(process.env.NODE_ENV === "production" ? "combined" : "dev"));
app.use("/api", rateLimit, router);

const PORT = process.env.PORT || 4000;
const MONGO_URI = process.env.MONGO_URI || "mongodb://localhost:27017/mgnrega";

mongoose
  .connect(MONGO_URI)
  .then(() => logger.info("Mongo connected"))
  .catch((err) => {
    logger.error(err);
    process.exit(1);
  });

app.get("/health", (_req, res) => res.json({ ok: true }));

scheduleSync(() => logger.info("Sync tick"));

// Serve static assets in production
if (process.env.NODE_ENV === "production") {
  // Set static folder
  const clientBuildPath = path.resolve(__dirname, "../../client/dist");
  app.use(express.static(clientBuildPath));

  app.get("*", (req, res) => {
    res.sendFile(path.resolve(clientBuildPath, "index.html"));
  });
}

app.listen(PORT, () => logger.info(`Server listening on ${PORT}`));



