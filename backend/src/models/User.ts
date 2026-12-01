import mongoose, { Document } from "mongoose";
import bcrypt from "bcryptjs";
export type UserRole = "EMPLOYEE" | "AGENT" | "ADMIN";
export interface IUser extends Document {
  name: string;
  email: string;
  password: string;
  role: UserRole;
  isActive: boolean;
  comparePassword(candidate: string): Promise<boolean>;
}
const userSchema = new mongoose.Schema<IUser>(
  {
    name: { type: String, required: true, trim: true },
    email: {
      type: String,
      required: true,
      unique: true,
      lowercase: true,
      trim: true,
    },
    password: { type: String, required: true, select: false },
    role: {
      type: String,
      enum: ["EMPLOYEE", "AGENT", "ADMIN"],
      default: "EMPLOYEE",
    },
    isActive: { type: Boolean, default: true },
  },
  { timestamps: true },
);
userSchema.pre("save", async function (next) {
  if (this.isModified("password"))
    this.password = await bcrypt.hash(this.password, 12);
  next();
});
userSchema.methods.comparePassword = function (candidate: string) {
  return bcrypt.compare(candidate, this.password);
};
export default mongoose.model<IUser>("User", userSchema);
