const express = require('express');

const {
 postProduct,
 getAllProduct,
 getProductById,
 updateProductById,
 deleteProductById
} = require("../controllers/product.controller");

const { requireAuth, requireAdmin } = require('../middlewares/requireAuth');

const router = express.Router()

router.post("/products", requireAuth, requireAdmin, postProduct);

router.get("/products", getAllProduct);

router.get("/products/:id", getProductById);

router.patch("/products/:id", requireAuth, requireAdmin, updateProductById);

router.delete("/products/:id", requireAuth, requireAdmin, deleteProductById);

module.exports = router