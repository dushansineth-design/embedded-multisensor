import { Model, Schema, model, models } from "mongoose";

export interface IDeviceState {
  bulb1: boolean;
  bulb2: boolean;
  fan1: boolean;
  fan2: boolean;
  updatedAt: Date;
  createdAt: Date;
}

const DeviceStateSchema = new Schema<IDeviceState>(
  {
    bulb1: { type: Boolean, default: false },
    bulb2: { type: Boolean, default: false },
    fan1: { type: Boolean, default: false },
    fan2: { type: Boolean, default: false },
  },
  {
    collection: "device_states",
    timestamps: true,
  }
);

const DeviceState: Model<IDeviceState> =
  models.DeviceState || model<IDeviceState>("DeviceState", DeviceStateSchema);

export default DeviceState;

