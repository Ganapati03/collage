import mongoose, { Schema, Document, Model } from "mongoose";

export interface ISystemConfig extends Document {
  openRouterApiKey?: string;
  openRouterModel?: string;
  smtpEmail?: string;
  smtpPassword?: string;
  totalTokensUsed?: number;
  createdAt: Date;
  updatedAt: Date;
}

const SystemConfigSchema: Schema = new Schema(
  {
    openRouterApiKey: {
      type: String,
      default: "",
    },
    openRouterModel: {
      type: String,
      default: "meta-llama/llama-3-8b-instruct",
    },
    smtpEmail: {
      type: String,
      default: "",
    },
    smtpPassword: {
      type: String,
      default: "",
    },
    totalTokensUsed: {
      type: Number,
      default: 0,
    },
  },
  {
    timestamps: true,
  }
);

// We ensure there's only a single config document by defining a custom static method
SystemConfigSchema.statics.getSingleton = async function () {
  let config = await this.findOne();
  if (!config) {
    config = await this.create({});
  }
  return config;
};

// Interface to type the custom static method
interface ISystemConfigModel extends Model<ISystemConfig> {
  getSingleton(): Promise<ISystemConfig>;
}

const SystemConfig =
  (mongoose.models.SystemConfig as ISystemConfigModel) ||
  mongoose.model<ISystemConfig, ISystemConfigModel>("SystemConfig", SystemConfigSchema);

export default SystemConfig;
