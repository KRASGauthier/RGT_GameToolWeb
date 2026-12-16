import { Schema } from "mongoose";
import { appDB } from "../../../../rgt/middleware/db.js";

export interface IBugCounterDB {
  _id: string;
  sequence_value: number;
}

const bugCounterSchema = new Schema<IBugCounterDB>({
  _id: { type: String, required: true },
  sequence_value: { type: Number, required: true, default: 0 },
});

export const MBugCounter = appDB.main.model<IBugCounterDB>("bugcounter", bugCounterSchema);