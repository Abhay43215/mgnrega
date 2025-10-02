import mongoose from "mongoose";

const HistoricalSchema = new mongoose.Schema(
  {
    district_id: { type: String, index: true },
    metric_name: { type: String, index: true },
    values_array: [Number],
    years_array: [Number],
  },
  { timestamps: true }
);

HistoricalSchema.index({ district_id: 1, metric_name: 1 }, { unique: true });

export default mongoose.model("HistoricalComparison", HistoricalSchema);



