const express = require("express");
const mongoose = require("mongoose");

const app = express();
const PORT = 3000;

app.use(express.json());

/* -----------------------------------------
   CONNECT TO MONGODB
------------------------------------------ */
mongoose
  .connect("mongodb+srv://sajdakhan869_db_user:Sajdakhan%40869@cluster0.irlopfr.mongodb.net/userdb")
  .then(() => console.log("MongoDB Connected"))
  .catch((err) => console.log("DB Error:", err));

/* -----------------------------------------
   IMPORT USER MODEL
------------------------------------------ */
const User = require("./models/User");

/* -----------------------------------------
   BASIC AUTH MIDDLEWARE
------------------------------------------ */
function basicAuth(req, res, next) {
  const authHeader = req.headers.authorization;

  if (!authHeader) {
    return res.status(401).json({ message: "Missing Authorization Header" });
  }

  const base64Credentials = authHeader.split(" ")[1];
  const credentials = Buffer.from(base64Credentials, "base64").toString("ascii");
  const [username, password] = credentials.split(":");

  const ADMIN_USER = "admin";
  const ADMIN_PASS = "admin123";

  if (username === ADMIN_USER && password === ADMIN_PASS) {
    return next();
  }

  return res.status(401).json({ message: "Invalid Username or Password" });
}

/* -----------------------------------------
   ROUTES (PROTECTED WITH BASIC AUTH)
------------------------------------------ */

// Home Route
app.get("/", (req, res) => {
  res.send("Hello API — User Management System is Running!");
});

/* ------------------ CREATE USER ------------------ */
app.post("/users", basicAuth, async (req, res) => {
  try {
    const user = await User.create(req.body);
    res.json({
      message: "User created successfully",
      user: user,
    });
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
});

/* ------------------ GET ALL USERS ------------------ */
app.get("/users", basicAuth, async (req, res) => {
  const users = await User.find();
  res.json(users);
});

/* ------------------ GET SINGLE USER ------------------ */
app.get("/users/:id", basicAuth, async (req, res) => {
  try {
    const user = await User.findById(req.params.id);

    if (!user)
      return res.status(404).json({ message: "User not found" });

    res.json(user);
  } catch (err) {
    res.status(400).json({ error: "Invalid User ID" });
  }
});

/* ------------------ UPDATE USER ------------------ */
app.put("/users/:id", basicAuth, async (req, res) => {
  try {
    const user = await User.findByIdAndUpdate(
      req.params.id,
      req.body,
      { new: true }
    );

    if (!user)
      return res.status(404).json({ message: "User not found" });

    res.json({
      message: "User updated successfully",
      user: user,
    });
  } catch (err) {
    res.status(400).json({ error: "Invalid User ID" });
  }
});

/* ------------------ DELETE USER ------------------ */
app.delete("/users/:id", basicAuth, async (req, res) => {
  try {
    const user = await User.findByIdAndDelete(req.params.id);

    if (!user)
      return res.status(404).json({ message: "User not found" });

    res.json({
      message: "User deleted successfully",
      user: user,
    });
  } catch (err) {
    res.status(400).json({ error: "Invalid User ID" });
  }
});

/* -----------------------------------------
   START SERVER
------------------------------------------ */
app.listen(PORT, () => {
  console.log("Server running on port " + PORT);
});
