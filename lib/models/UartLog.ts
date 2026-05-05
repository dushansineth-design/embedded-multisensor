import { Model, Schema, model, models } from "mongoose";

export type UartType = "TEMP" | "DIST" | "LIGHT";

export interface IUartLog {
  raw: string;
  type: UartType;
  value: number;
  createdAt: Date;
  updatedAt: Date;
}

const UartLogSchema = new Schema<IUartLog>(
  {
    raw: { type: String, required: true },
    type: {
      type: String,
      enum: ["TEMP", "DIST", "LIGHT"],
      required: true,
    },
    value: { type: Number, required: true },
  },
  {
    collection: "uart_logs",
    timestamps: true,
  }
);

const UartLog: Model<IUartLog> = models.UartLog || model<IUartLog>("UartLog", UartLogSchema);

export default UartLog;

