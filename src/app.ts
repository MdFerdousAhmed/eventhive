
import express from "express";
import cors from "cors";

import authRouter from "./modules/auth/auth.route.js";
import errorHandler from "./middleware/errorHandler.js";

const app = express();

app.use(cors());
app.use(express.json());

app.get("/", (req, res) => {
  res.status(200).json({
    success: true,
    message: "Welcome to EventHive API!",
    data: null,
  });
});

// Auth routes
app.use("/api/v1/auth", authRouter);

// Error handler must be last
app.use(errorHandler);

export default app;
