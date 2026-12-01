import User from "../models/User";
import { ApiError } from "../utils/ApiError";
import { asyncHandler } from "../utils/asyncHandler";
export const listUsers = asyncHandler(async (req, res) => {
  const page = Math.max(Number(req.query.page) || 1, 1);
  const limit = Math.min(Math.max(Number(req.query.limit) || 10, 1), 100);
  const filter: any = {};
  if (req.query.search)
    filter.$or = [
      { name: { $regex: String(req.query.search), $options: "i" } },
      { email: { $regex: String(req.query.search), $options: "i" } },
    ];
  if (["EMPLOYEE", "AGENT", "ADMIN"].includes(String(req.query.role)))
    filter.role = req.query.role;
  const [users, total] = await Promise.all([
    User.find(filter)
      .select("-password")
      .sort({ createdAt: -1 })
      .skip((page - 1) * limit)
      .limit(limit),
    User.countDocuments(filter),
  ]);
  res.json({
    success: true,
    data: users,
    pagination: { total, page, limit, totalPages: Math.ceil(total / limit) },
  });
});
export const getUser = asyncHandler(async (req, res) => {
  const user = await User.findById(req.params.id).select("-password");
  if (!user) throw new ApiError(404, "User not found");
  res.json({ success: true, data: user });
});
export const changeRole = asyncHandler(async (req, res) => {
  if (!["EMPLOYEE", "AGENT", "ADMIN"].includes(req.body.role))
    throw new ApiError(400, "Invalid role");

  const existingUser = await User.findById(req.params.id);
  if (!existingUser) throw new ApiError(404, "User not found");
  if (req.user?._id === req.params.id)
    throw new ApiError(403, "You cannot change your own role");
  if (existingUser.role === "ADMIN" && req.body.role !== "ADMIN") {
    const activeAdminCount = await User.countDocuments({
      role: "ADMIN",
      isActive: true,
    });
    if (activeAdminCount <= 1)
      throw new ApiError(403, "At least one active Admin account is required");
  }

  const user = await User.findByIdAndUpdate(
    req.params.id,
    { role: req.body.role },
    { new: true, runValidators: true },
  ).select("-password");
  if (!user) throw new ApiError(404, "User not found");
  res.json({ success: true, data: user });
});
export const changeStatus = asyncHandler(async (req, res) => {
  if (typeof req.body.isActive !== "boolean")
    throw new ApiError(400, "isActive must be boolean");

  const existingUser = await User.findById(req.params.id);
  if (!existingUser) throw new ApiError(404, "User not found");
  if (existingUser.role === "ADMIN" && req.body.isActive === false)
    throw new ApiError(403, "Admin accounts cannot be deactivated");

  const user = await User.findByIdAndUpdate(
    req.params.id,
    { isActive: req.body.isActive },
    { new: true, runValidators: true },
  ).select("-password");
  if (!user) throw new ApiError(404, "User not found");
  res.json({ success: true, data: user });
});
