const express = require("express");

const router = express.Router();

const { 
 LoginAdmin,
 registerAdmin,
 getAllAdmins
} = require("../controllers/admin.controller");



router.get("/admins", getAllAdmins);
router.post("/sign-up", registerAdmin);
router.post("/login", LoginAdmin);
router.patch("/:id", LoginAdmin );
router.delete("/:id", LoginAdmin)

module.exports = router;