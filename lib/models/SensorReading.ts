import { Model, Schema, model, models } from "mongoose";

export interface ISensorReading {
  temp: number;
  dist: number;
  light: number;
  createdAt: Date;
  updatedAt: Date;
}

const SensorReadingSchema = new Schema<ISensorReading>(
  {
    temp: { type: Number, required: true },
    dist: { type: Number, required: true },
    light: { type: Number, required: true },
  },
  {
    collection: "sensor_readings",
    timestamps: true,
  }
);

const SensorReading: Model<ISensorReading> =
  models.SensorReading || model<ISensorReading>("SensorReading", SensorReadingSchema);

export default SensorReading;

