import mongoose from "mongoose";

const DistrictSchema = new mongoose.Schema(
  {
    district_id: { type: String, index: true, unique: true },
    district_name: { type: String, index: true },
    state_name: { type: String, index: true },
    state_code: { type: String },
  },
  { timestamps: true }
);

export default mongoose.model("District", DistrictSchema);



