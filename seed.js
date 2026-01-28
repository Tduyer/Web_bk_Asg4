require("dotenv").config();
const mongoose = require("mongoose");
const Measurement = require("./models/Measurement");

function rand(min, max) {
  return Math.random() * (max - min) + min;
}

async function run() {
  await mongoose.connect(process.env.MONGO_URI);

  await Measurement.deleteMany({});

  const start = new Date("2024-10-01T00:00:00Z");
  const docs = [];

  for (let i = 0; i < 20 * 24; i++) {
    const ts = new Date(start.getTime() + i * 60 * 60 * 1000);
    docs.push({
      timestamp: ts,
      field1: Number(rand(15, 30).toFixed(2)),
      field2: Number(rand(30, 90).toFixed(2)),
      field3: Number(rand(350, 650).toFixed(2))
    });
  }

  await Measurement.insertMany(docs);
  console.log("Seed done:", docs.length);

  await mongoose.disconnect();
}

run().catch((e) => {
  console.error(e);
  process.exit(1);
});
