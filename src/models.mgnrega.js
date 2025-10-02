import mongoose from "mongoose";

const MgnregaSchema = new mongoose.Schema(
  {
    district_id: { type: String, index: true },
    year: { type: Number, index: true },
    job_cards_issued: Number,
    active_workers: Number,
    person_days_generated: Number,
    avg_wage_rate: Number,
    expenditure: Number,
    assets_created: Number,
    households_100days: Number,
    last_updated: Date,
  },
  { timestamps: true }
);

MgnregaSchema.index({ district_id: 1, year: 1 }, { unique: true });

export default mongoose.model("MgnregaData", MgnregaSchema);



