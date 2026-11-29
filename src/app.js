import express from "express";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import swaggerUi from "swagger-ui-express";
import categoriesRoutes from "./routes/categories.routes.js";
import ticketsRoutes from "./routes/tickets.routes.js";
import { errorHandler } from "./middlewares/errorHandler.js";

const app = express();
const __dirname = path.dirname(fileURLToPath(import.meta.url));
const openapiDocument = JSON.parse(
  fs.readFileSync(path.join(__dirname, "docs", "openapi.json"), "utf8")
);

app.use(express.json());
app.use("/api-docs", swaggerUi.serve, swaggerUi.setup(openapiDocument));
app.use("/categories", categoriesRoutes);
app.use("/tickets", ticketsRoutes);
app.use(errorHandler);

export default app;
