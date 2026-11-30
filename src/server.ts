
import "dotenv/config";

import app from "./app.js";
import pool from "./config/db.js";

const PORT = process.env.PORT || 5000;

const startServer = async () => {
  try {
    // Test database connection
    const result = await pool.query("SELECT NOW()");

    console.log("Database connected successfully!");
    console.log("Database Time:", result.rows[0].now);

    // Start Express server
    app.listen(PORT, () => {
      console.log(`EventHive server running on port ${PORT}`);
    });
  } catch (error) {
    console.error("Database connection failed:", error);
    process.exit(1);
  }
};

startServer();
