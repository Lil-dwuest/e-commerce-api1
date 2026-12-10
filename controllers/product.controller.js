/*const Joi = require("joi");

const ArticleModel = require("../model/product.model");

const postProduct = async (req, res, next) => {
 const productSchema = Joi.object({
  name: Joi.string().min().required(),
  price: Joi.number().min(0).required(),
  description: Joi.string().optional(),
  category: Joi.string().required(),
  inStock: Joi.boolean().default()
 });

 const { error, value } = productSchema.validate(req.body);

 if (error) {
  return res.status(400).jsom({
   message: error.details[0].message,
  });
 }

 try {
  const { name, price, description, category, inStock } = value

  const newProduct = new ArticleModel({
   name: req.body.name,
   price: req.body.price,
   description: req.body.description,
   category: req.body.category,
   inStock: req.body.inStock,
  });

  await newProduct.save();

  res.status(200).json({
   message: "Product Created",
   data: newProduct
  });
 } catch (error) {
  next(error);
 }
};

const getAllProduct = async (req, res, next) => {
 const { limit = }
}*/

const Joi = require("joi");

const ProductModel = require("../model/product.model");


const postProduct = async (req, res, next) => {
 const productSchema = Joi.object({
  name: Joi.string().min(3).required(),
  price: Joi.number().min(0).required(),
  description: Joi.string().optional(),
  category: Joi.string().required(),
  inStock: Joi.boolean().default(true)
 });

 const { error, value } = productSchema.validate(req.body);

 if (error) {
  return res.status(400).json({
   message: error.details[0].message,
  });
 }

 try {
  const { name, price, description, category, inStock } = value

  const newProduct = new ProductModel({
   name: req.body.name,
   price: req.body.price,
   description: req.body.description,
   category: req.body.category,
   inStock: value.inStock,
  });

  await newProduct.save();

  return res.status(200).json({
   message: "Product Created",
   data: newProduct
  });
 } catch (error) {
  next(error);
 }
};

const getAllProduct = async (req, res, next) => {
 const { limit = 10, page = 1, sort, search, name} = req.query;

 const skip = (page -1) * limit;

 try{
  console.log(req.user);

  //sorting
  let sortOption = {};

  if (sort === 'price') {
   sortOption.price = 1;
  } else {
   sortOption.createdAt = -1;
  }

  //searching
  let filter = {};

  const searchTerm = search || name;

  if (searchTerm) {
   filter.name = {
    $regex: searchTerm,
    $option: 'i'
   };
  }

  //Fetch products
  const products = await ProductModel.find(filter)
  .sort(sortOption)
  .skip(skip)
  .limit(Number(limit));


  res.status(200).json({
   success: true,
   count: products.length,
   data: products
  })
 
 } catch (error) {
  console.error(error);
  next (error);
 };
};

const getProductById = async (req, res, next) => {
 try {
  const products = await ProductModel.findById(req.params.id)

  if (!products) {
   return res.status(404).json({
    message: `product with ${req.params.id} not found`
   });
  }

  return res.status(200).json({
   message: 'product found',
   data: products
  });
 } catch (error) {
  console.error(error);
  next(error);
 }
};

const updateProductById = async (req, res, next) => {
 const productSchema = Joi.object({
  name: Joi.string().min(3).required(),
  price: Joi.number().min(0).required(),
  description: Joi.string().optional(),
  category: Joi.string().required(),
  inStock: Joi.boolean().default(true)
 });

 const { error, value } = productSchema.validate(req.body);

 if (error) {
  return res.status(400).json('Please provide product details');
 }

 try {
  const updatedProduct = await ProductModel.findByIdAndUpdate(
   req.params.id,
   { ...value },
   {
    new: true,
    runValidators: true,
   }
  );

  if (!updatedProduct) {
   return res.status(404).json({
    message: "product not found",
    data: updatedProduct
   });
  }

  return res.status(200).json({
   message: "product updated",
   data: updatedProduct,
  });

 } catch (error) {
  next();
 }
};

const deleteProductById = async (req, res, next) => {
 try {
  const product = await ProductModel.findByIdAndDelete(req.params.id)

  if (!product) {
   return res.status(202).json({
    message: `Product with ${req.params.id} not found`
   })
  }

  res.status(200).json({
    message: `Product with ${req.params.id} deleted`
  });

 } catch (error) {
  next()
 }
}

module.exports = ({
  postProduct,
  getAllProduct,
  getProductById,
  updateProductById,
  deleteProductById
});