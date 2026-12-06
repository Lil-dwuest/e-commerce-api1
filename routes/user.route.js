const express = require("express");
const {registerUser, LoginUser, getAllUsers } = require('../controllers/user.controller');

const router = express.Router();

router.get("/users", getAllUsers);
router.post('/sign-up', registerUser);
router.post('/login', LoginUser);

router.patch("/:id", LoginUser );
router.delete("/:id", LoginUser );

module.exports = router;