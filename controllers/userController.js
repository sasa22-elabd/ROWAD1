const bcrypt = require("bcryptjs");
const { DataTypes } = require("sequelize");
const { sequelize, Admin } = require("../models");
const { parsePermissions, SECTIONS } = require("../middleware/auth");

const publicUser = (u) => ({
  id: u.id,
  name: u.name || "",
  email: u.email,
  role: u.role,
  isActive: u.isActive !== false,
  permissions: parsePermissions(u.permissions),
});

// بيضيف الأعمدة الجديدة لجدول admins من غير ما يمسح أي بيانات
async function prepareUsers() {
  const query = sequelize.getQueryInterface();
  const columns = await query.describeTable("admins");
  const added = {
    name: { type: DataTypes.STRING, allowNull: true },
    role: { type: DataTypes.STRING, defaultValue: "staff" },
    permissions: { type: DataTypes.TEXT, allowNull: true },
    isActive: { type: DataTypes.BOOLEAN, defaultValue: true },
  };
  for (const [name, definition] of Object.entries(added)) {
    if (!columns[name]) await query.addColumn("admins", name, definition);
  }
  // الحسابات القديمة تبقى هي المدير
  if (!(await Admin.count({ where: { role: "owner" } }))) {
    await Admin.update({ role: "owner", isActive: true }, { where: {} });
  }
}

function cleanPermissions(input) {
  const result = {};
  for (const section of Object.values(SECTIONS)) {
    const actions = ["view", "add", "edit", "delete"].filter((a) => input?.[section]?.includes(a));
    if (actions.length && !actions.includes("view")) actions.unshift("view");
    if (actions.length) result[section] = actions;
  }
  return JSON.stringify(result);
}

async function saveUser(req, res) {
  try {
    const user = req.params.id ? await Admin.findByPk(req.params.id) : Admin.build();
    if (!user) return res.status(404).json({ message: "المستخدم غير موجود" });

    const body = req.body || {};
    const email = String(body.email || "").trim().toLowerCase();
    const password = String(body.password || "");
    const role = body.role === "owner" ? "owner" : "staff";
    const isActive = body.isActive !== false;

    if (!/^\S+@\S+\.\S+$/.test(email)) return res.status(400).json({ message: "اكتب بريد إلكتروني صحيح" });
    if ((!req.params.id || password) && password.length < 8) {
      return res.status(400).json({ message: "كلمة المرور لازم 8 حروف على الأقل" });
    }
    if (user.id === req.admin.id && (role !== "owner" || !isActive)) {
      return res.status(400).json({ message: "مينفعش توقف حسابك أو تشيل منه صلاحية المدير" });
    }

    // البريد القديم بيفضل زي ما هو لو متغيرش
    if (email !== String(user.email || "").toLowerCase()) user.email = email;
    user.name = String(body.name || "").trim();
    user.role = role;
    user.isActive = isActive;
    user.permissions = cleanPermissions(body.permissions);
    if (password) user.password = await bcrypt.hash(password, 10);
    await user.save();

    res.status(req.params.id ? 200 : 201).json(publicUser(user));
  } catch (err) {
    if (err.name === "SequelizeUniqueConstraintError") {
      return res.status(400).json({ message: "البريد ده مستخدم بالفعل" });
    }
    console.error(err);
    res.status(500).json({ message: "تعذر حفظ المستخدم" });
  }
}

async function listUsers(req, res) {
  const users = await Admin.findAll({ order: [["id", "ASC"]] });
  res.json(users.map(publicUser));
}

async function deleteUser(req, res) {
  const user = await Admin.findByPk(req.params.id);
  if (!user) return res.status(404).json({ message: "المستخدم غير موجود" });
  if (user.id === req.admin.id) return res.status(400).json({ message: "مينفعش تحذف حسابك" });
  await user.destroy();
  res.json({ message: "تم حذف المستخدم" });
}

module.exports = { prepareUsers, publicUser, listUsers, saveUser, deleteUser };
