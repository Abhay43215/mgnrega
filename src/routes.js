import { Router } from "express";
import District from "./models.district.js";
import MgnregaData from "./models.mgnrega.js";
import HistoricalComparison from "./models.historical.js";
import axios from "axios";
import nodeCron from "node-cron";
import pino from "pino";
import { cacheGet, cacheSet } from "./cache.js";

const logger = pino({ transport: { target: "pino-pretty" } });
const router = Router();

router.get("/states", async (_req, res) => {
  const states = await District.aggregate([
    { $group: { _id: "$state_name", code: { $first: "$state_code" } } },
    { $project: { _id: 0, state_name: "$_id", state_code: "$code" } },
    { $sort: { state_name: 1 } },
  ]);
  res.json(states);
});

router.get("/districts/:state", async (req, res) => {
  const { state } = req.params;
  const key = `districts:${state}`;
  const cached = await cacheGet(key);
  if (cached) {
    return res.json(JSON.parse(cached));
  }
  const districts = await District.find({
    state_name: new RegExp(`^${state}$`, "i"),
  }).sort({ district_name: 1 });
  await cacheSet(key, districts, 86400);
  res.json(districts);
});

router.get("/district/:id/performance", async (req, res) => {
  const { id } = req.params;
  const { year } = req.query;
  const key = `perf:${id}:${year || "latest"}`;
  const cached = await cacheGet(key);
  if (cached) {
    return res.json(JSON.parse(cached));
  }
  const query = { district_id: id };
  if (year) {
    query.year = Number(year);
  }
  const data = await MgnregaData.find(query).sort({ year: -1 }).limit(1);
  if (!data.length) {
    return res.status(404).json({ message: "No data" });
  }
  await cacheSet(key, data[0], 3600);
  res.json(data[0]);
});

router.get("/district/:id/historical", async (req, res) => {
  const { id } = req.params;
  const key = `hist:${id}`;
  const cached = await cacheGet(key);
  if (cached) {
    return res.json(JSON.parse(cached));
  }
  const records = await HistoricalComparison.find({ district_id: id });
  await cacheSet(key, records, 3600);
  res.json(records);
});

router.get("/district/:id/compare", async (req, res) => {
  const { id } = req.params;
  const { year } = req.query;
  const yr = Number(year) || new Date().getFullYear();
  const district = await MgnregaData.findOne({ district_id: id, year: yr });
  if (!district) {
    return res.status(404).json({ message: "No data" });
  }
  const d = await District.findOne({ district_id: id });
  const stateAgg = await MgnregaData.aggregate([
    { $match: { year: yr, ...(d ? { state_name: d.state_name } : {}) } },
    {
      $group: {
        _id: null,
        job_cards_issued: { $avg: "$job_cards_issued" },
        active_workers: { $avg: "$active_workers" },
        person_days_generated: { $avg: "$person_days_generated" },
        avg_wage_rate: { $avg: "$avg_wage_rate" },
        expenditure: { $avg: "$expenditure" },
        assets_created: { $avg: "$assets_created" },
        households_100days: { $avg: "$households_100days" },
      },
    },
  ]);
  const nationalAgg = await MgnregaData.aggregate([
    { $match: { year: yr } },
    {
      $group: {
        _id: null,
        job_cards_issued: { $avg: "$job_cards_issued" },
        active_workers: { $avg: "$active_workers" },
        person_days_generated: { $avg: "$person_days_generated" },
        avg_wage_rate: { $avg: "$avg_wage_rate" },
        expenditure: { $avg: "$expenditure" },
        assets_created: { $avg: "$assets_created" },
        households_100days: { $avg: "$households_100days" },
      },
    },
  ]);
  res.json({
    district,
    stateAverage: stateAgg[0] || null,
    nationalAverage: nationalAgg[0] || null,
  });
});

router.post("/location/detect", async (req, res) => {
  try {
    const { lat, lon } = req.body || {};
    if (!(lat && lon)) {
      return res.status(400).json({ message: "lat/lon required" });
    }
    const url = `${process.env.GEOCODER_BASE}/reverse?format=jsonv2&lat=${lat}&lon=${lon}&zoom=6&addressdetails=1`;
    const { data } = await axios.get(url, { headers: { "User-Agent": "mgnrega-app" } });
    const name =
      data?.address?.county || data?.address?.state_district || data?.address?.district;
    const state = data?.address?.state;
    if (!name) {
      return res.status(404).json({ message: "District not found" });
    }
    const district = await District.findOne({
      $or: [
        { district_name: new RegExp(`^${name}$`, "i") },
        { district_name: new RegExp(name, "i") },
      ],
      state_name: new RegExp(`^${state}$`, "i"),
    });
    if (!district) {
      return res.status(404).json({ message: "District not mapped" });
    }
    res.json({
      district_id: district.district_id,
      district_name: district.district_name,
      state_name: district.state_name,
    });
  } catch (err) {
    logger.error(err);
    res.status(500).json({ message: "Detection failed" });
  }
});

export const scheduleSync = (fn) => {
  nodeCron.schedule("0 2 * * *", async () => {
    try {
      logger.info("Starting scheduled sync");
      // Perform sync operations here
      // Example: Update data from external API
      await fn();
      logger.info("Scheduled sync completed");
    } catch (error) {
      logger.error("Scheduled sync failed:", error);
    }
  }, { timezone: "Asia/Kolkata" });
};

export default router;



