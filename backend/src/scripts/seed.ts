import "dotenv/config";
import mongoose from "mongoose";
import User, { UserRole } from "../models/User";

interface SeedUser {
  name: string;
  email: string;
  password: string;
  role: UserRole;
}

async function seed() {
  if (!process.env.MONGODB_URI) {
    throw new Error("MONGODB_URI is required");
  }

  await mongoose.connect(process.env.MONGODB_URI);

  const users: SeedUser[] = [
    {
      name: "System Admin",
      email: "admin@tickets.local",
      password: process.env.SEED_ADMIN_PASSWORD || "",
      role: "ADMIN",
    },
    {
      name: "Support Agent",
      email: "agent@tickets.local",
      password: process.env.SEED_AGENT_PASSWORD || "",
      role: "AGENT",
    },
    {
      name: "Nirmal Employee",
      email: "employee@tickets.local",
      password: process.env.SEED_EMPLOYEE_PASSWORD || "",
      role: "EMPLOYEE",
    },
  ];

  if (users.some((user) => !user.password)) {
    throw new Error(
      "SEED_ADMIN_PASSWORD, SEED_AGENT_PASSWORD, and SEED_EMPLOYEE_PASSWORD are required",
    );
  }

  for (const data of users) {
    let user = await User.findOne({ email: data.email }).select("+password");

    if (!user) {
      user = new User(data);
    } else {
      user.name = data.name;
      user.role = data.role;
      user.isActive = true;

      if (!(await user.comparePassword(data.password))) {
        user.password = data.password;
      }
    }

    await user.save();
  }

  console.log("Seeded admin, agent, and employee users");
  await mongoose.disconnect();
}

seed().catch(async (error: unknown) => {
  const message = error instanceof Error ? error.message : "Seed failed";
  console.error(message);
  await mongoose.disconnect();
  process.exit(1);
});
