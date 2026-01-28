require("dotenv").config();
const express = require("express");
const mongoose = require("mongoose");
const cors = require("cors");
const path = require("path");

const measurementsRoutes = require("./routes/measurements");

const app = express();
app.use(cors());
app.use(express.json());

app.use(express.static(__dirname));

app.use("/api/measurements", measurementsRoutes);

app.get("/health", (req, res) => res.json({ ok: true }));

mongoose
  .connect(process.env.MONGO_URI)
  .then(() => {
    console.log("MongoDB connected");
    app.listen(process.env.PORT || 3000, () => console.log("Server started"));
  })
  .catch((err) => {
    console.error("Mongo connect error:", err.message);
    process.exit(1);
  });
