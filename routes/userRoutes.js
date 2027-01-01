const express = require("express");
const router = express.Router();
const { listUsers, saveUser, deleteUser } = require("../controllers/userController");
const { requireOwner } = require("../middleware/auth");

router.use(requireOwner);
router.get("/", listUsers);
router.post("/", saveUser);
router.put("/:id", saveUser);
router.delete("/:id", deleteUser);

module.exports = router;
