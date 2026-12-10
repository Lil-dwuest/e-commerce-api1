const express = require("express");

const router = express.Router();

const { 
 LoginAdmin,
 registerAdmin,
 getAllAdmins,
 updateAdminById,
 deleteAdminById,
} = require("../controllers/admin.controller");



router.get("/admins", getAllAdmins);
router.post("/sign-up", registerAdmin);
router.post("/login", LoginAdmin);
router.patch("/:id", updateAdminById );
router.delete("/:id", deleteAdminById)

module.exports = router;