
import express from "express";
import cors from "cors";

import authRouter from "./modules/auth/auth.route.js";
import eventRouter from "./modules/event/event.route.js";
import bookingRouter from "./modules/booking/booking.route.js";
import errorHandler from "./middleware/errorHandler.js";

const app = express();

app.use(cors());
app.use(express.json());

app.get("/", (req, res) => {
  res.status(200).json({
    success: true,
    message: "Welcome to EventHive API",
  });
});

// API Routes
app.use("/api/v1/auth", authRouter);
app.use("/api/v1/events", eventRouter);
app.use("/api/v1/bookings", bookingRouter);

// Global Error Handler
app.use(errorHandler);

export default app;
