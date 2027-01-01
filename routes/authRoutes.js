const express = require("express");
const router = express.Router();
const { login } = require("../controllers/authController");
const { publicUser } = require("../controllers/userController");
const { loadUser } = require("../middleware/auth");

router.post("/login", login);

router.get("/me", loadUser, (req, res) => res.json(publicUser(req.admin)));

module.exports = router;