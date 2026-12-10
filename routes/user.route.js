const express = require("express");
const {registerUser, LoginUser, getAllUsers, updateUserById, deleteUserById } = require('../controllers/user.controller');

const router = express.Router();

router.get("/users", getAllUsers);
router.post('/sign-up', registerUser);
router.post('/login', LoginUser);

router.patch("/:id", updateUserById );
router.delete("/:id", deleteUserById );

module.exports = router;