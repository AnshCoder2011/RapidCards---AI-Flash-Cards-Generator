import jwt from "jsonwebtoken";
import asyncHandler from "express-async-handler";
import User from "../models/User.js";

export const protect = asyncHandler(async (req, res, next) => {
  let token = null;

  // Check for Bearer token
  if (
    req.headers.authorization &&
    req.headers.authorization.startsWith("Bearer")
  ) {
    token = req.headers.authorization.split(" ")[1];

    try {
      const decoded = jwt.verify(token, process.env.JWT_SECRET);

      // Fetch user and attach to req
      const user = await User.findById(decoded.id).select("-password");

      if (!user) {
        res.status(404);
        throw new Error("User not found");
      }

      req.user = user;
      next();
    } catch (error) {
      res.status(401);
      throw new Error("Not authorized, token invalid");
    }
  }

  // If token was never set
  if (!token) {
    res.status(401);
    throw new Error("Not authorized, no token provided");
  }
});
