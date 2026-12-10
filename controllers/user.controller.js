const UserModel = require('../model/user.model');

const Joi = require("joi");
const jwt = require("jsonwebtoken");
const bcrypt = require("bcrypt");

const registerUser = async (req, res, next) => {
 
 const registerSchema = Joi.object({
  name: Joi.string().min(2).required(),
  email: Joi.string().email().required().lowercase().trim(),
  password: Joi.string().required()
 });

 const {error} = registerSchema.validate(req.body);
 if (error) {
  return res.status(400).json({message: error.details[0].message})
 }
 
 try {
  const {email, password, name} = req.body

  const existingUser = await UserModel.findOne({email: email});
  
  if (existingUser) {
   return res.status(400).json({message: "User already exist"})
  }

  const salt = await bcrypt.genSalt(12);
  const hashed = await bcrypt.hash(password, salt);

  const user = new UserModel({
   email: email,
   password: hashed,
   name: name,
  })

  await user.save();

  return res.status(200).json({
   message: "User registered successfully",
   user: user,
  })
 } catch (error) {
  next(error);
 }
};

const LoginUser = async (req, res, next) => {
 const LoginSchema = Joi.object({
   email: Joi.string().email().required(),
   password: Joi.string().required()
 });

 const {error} = LoginSchema.validate(req.body);
 if (error) {
  return res.status(400).json({message: error.details[0].message})
 }

 try {
  const {email, password} = req.body

  const user = await UserModel.findOne({ email: email });

  if (!user) {
   return res.status(404).json({message: 'User does not exist'})
  }

  const isMatch = await bcrypt.compare(password, user.password);
  if (!isMatch) throw new Error('Invalid credentials');

  const token = jwt.sign(
   {userId: user._id, name: user.name }, //payload
   process.env.JWT_SECRET, // secret
   { expiresIn: '7d' } //options
  );

  const resUser = {
    _id: user._id,
    email: user.email,
    name: user.name, 
  }

  return res.status(200).json({
   message: "Logged In",
   user: resUser,
   token
  })
 } catch (error) {
  next(error);
 }
};

const getAllUsers = async (req, res, next) => {
 try {
  const users = await UserModel.find({}).select('-password');

  return res.status(200).json({
   message: 'Users retrieved successfully',
   total: users.length,
   users
  });
 } catch (error) {
    next(error);
 }
};

const updateUserById = async (req, res, next) => {
  const userSchema = Joi.object({
    name: Joi.string().min(2).required(),
    email: Joi.string().email().required(),
    password: Joi.string().min(6).required()
  });

  const { error, value } = userSchema.validate(req.body);

  if (error) {
    return res.status(400).json({
      message: error.details[0].message
    });
  }

  try {
    const updatedUser = await UserModel.findByIdAndUpdate(
      req.params.id,
      { ...value },
      {
        new: true,
        runValidators: true,
      }
    );

    if (!updatedUser) {
      return res.status(404).json({
        message: "User not found"
      });
    }

    return res.status(200).json({
      message: "User updated successfully",
      data: updatedUser,
    });

  } catch (error) {
    next(error);
  }
};



const deleteUserById = async (req, res, next) => {
  try {
    //const { id } = req.params;
    const id = await UserModel.findByIdAndDelete(req.params.id);

    if (!id) {
      return res.status(404).json({
        message: "User not found"
      });
    }

    res.status(200).json({
      message: "User deleted successfully"
    });

  } catch (error) {
    next(error);
  }
};



module.exports = { LoginUser, registerUser, getAllUsers, updateUserById, deleteUserById };