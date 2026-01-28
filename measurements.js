const express = require("express");
const router = express.Router();
const Measurement = require("../models/Measurement");

const ALLOWED_FIELDS = ["field1", "field2", "field3"];

function parseDateYYYYMMDD(value) {
  if (value === undefined || value === null) return null;
  const trimmed = String(value).trim();
  if (!/^\d{4}-\d{2}-\d{2}$/.test(trimmed)) return null;
  const d = new Date(trimmed);
  if (Number.isNaN(d.getTime())) return null;
  return d;
}

router.get("/", async (req, res) => {
  try {
    const { field, start_date, end_date } = req.query;

    if (!field || !ALLOWED_FIELDS.includes(field)) {
      return res.status(400).json({ error: `Invalid field. Allowed: ${ALLOWED_FIELDS.join(", ")}` });
    }

    const start = parseDateYYYYMMDD(start_date);
    const end = parseDateYYYYMMDD(end_date);
    if (!start || !end) {
      return res.status(400).json({ error: "Invalid date format. Use YYYY-MM-DD" });
    }
    end.setHours(23, 59, 59, 999);

    const data = await Measurement.find({ timestamp: { $gte: start, $lte: end } })
      .sort({ timestamp: 1 })
      .select({ timestamp: 1, [field]: 1, _id: 0 });

    return res.json(data);
  } catch (err) {
    return res.status(500).json({ error: "Server error", details: err.message });
  }
});

router.get("/metrics", async (req, res) => {
  try {
    const { field, start_date, end_date } = req.query;

    if (!field || !ALLOWED_FIELDS.includes(field)) {
      return res.status(400).json({ error: `Invalid field. Allowed: ${ALLOWED_FIELDS.join(", ")}` });
    }

    const start = parseDateYYYYMMDD(start_date);
    const end = parseDateYYYYMMDD(end_date);
    if (!start || !end) {
      return res.status(400).json({ error: "Invalid date format. Use YYYY-MM-DD" });
    }
    end.setHours(23, 59, 59, 999);

    const result = await Measurement.aggregate([
      { $match: { timestamp: { $gte: start, $lte: end } } },
      {
        $group: {
          _id: null,
          avg: { $avg: `$${field}` },
          min: { $min: `$${field}` },
          max: { $max: `$${field}` },
          stdDev: { $stdDevPop: `$${field}` },
          count: { $sum: 1 }
        }
      },
      {
        $project: {
          _id: 0,
          avg: { $round: ["$avg", 4] },
          min: { $round: ["$min", 4] },
          max: { $round: ["$max", 4] },
          stdDev: { $round: ["$stdDev", 4] },
          count: 1
        }
      }
    ]);

    if (!result.length || result[0].count === 0) {
      return res.status(404).json({ error: "No data in this date range" });
    }

    return res.json(result[0]);
  } catch (err) {
    return res.status(500).json({ error: "Server error", details: err.message });
  }
});

module.exports = router;
