import "dotenv/config";

import app from "./app.js";
import connectDB from "./config/db.js";
import { ensureAppointmentIndexes } from "./models/appointment.model.js";

const PORT = process.env.PORT || 5000;

const startServer = async () => {
  await connectDB();
  await ensureAppointmentIndexes();

  app.listen(PORT, () => {
    console.log(`MediBook Server running on port ${PORT}`);
  });
};

startServer();