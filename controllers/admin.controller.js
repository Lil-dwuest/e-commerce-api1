const AdminModel = require('../model/admin.model');

const Joi = require("joi");
const jwt = require("jsonwebtoken");
const bcrypt = require("bcrypt");

const registerAdmin = async (req, res, next) => {
 const registerSchema = Joi.object({
  name: Joi.string().min(2).required(),
  email: Joi.string().email().required(),
  password: Joi.string().required()
 });

 const {error} = registerSchema.validate(req.body);
 if (error) {
  return res.status(400).json({message: error.details[0].message})
 }

 try {
  const {email, password, name} = req.body

  const existingAdmin = await AdminModel.findOne({email: email});
  
  if (existingAdmin) {
    return res.status(400).json({message: "Admin already exist"})
  }

  const salt = await bcrypt.genSalt(12);
  const hashed = await bcrypt.hash(password, salt);

  const Admin = new AdminModel({
   email: email,
   password: hashed,
   name: name
  })

  await Admin.save();

  return res.status(200).json({
   message: "Admin registered successfully",
   user: "Admin"
  })
 } catch (error) {
  next(error);
 }
 
};

const LoginAdmin = async (req, res, next) => {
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

   const admin = await AdminModel.findOne({email: email})

   if (!admin) {
    return res.status(404).json({message: 'Admin does not exist'})
   }

   const isMatch = await bcrypt.compare (password, admin.password);
   if (!isMatch) throw new Error('Invalid  credentials');

   const token = jwt.sign(
    {adminId: admin._id, name: admin.name }, //payload
    process.env.JWT_SECRET, // secret
    { expiresIn: '7d' } //options
   );

   const resAdmin = {
    _id: admin._id,
    email: admin.email,
    name: admin.name,
   }

   return res.status(200).json({
    message: "Logged In",
    user: resAdmin,
    token
   })
  } catch (error) {
   next(error);
  }
 };

 const getAllAdmins = async (req, res, next) => {
  try {
    const admins = await AdminModel.find({}).select('-password');

    return res.status(200).json({
      message: 'Admins retrieved successfully',
      total: admins.length,
      admins
    });

  } catch (error) {
    next(error);
  }
};

const updateAdminById = async (req, res, next) => {
  const adminSchema = Joi.object({
    name: Joi.string().min(2).required(),
    email: Joi.string().email().required(),
    password: Joi.string().min(6).required()
  });

  const { error, value } = adminSchema.validate(req.body);

  if (error) {
    return res.status(400).json({
      message: error.details[0].message
    });
  }

  try {
    const updatedAdmin = await AdminModel.findByIdAndUpdate(
      req.params.id,
      { ...value },
      {
        new: true,
        runValidators: true,
      }
    );

    if (!updatedAdmin) {
      return res.status(404).json({
        message: "Admin not found"
      });
    }

    return res.status(200).json({
      message: "Admin updated successfully",
      data: updatedAdmin,
    });

  } catch (error) {
    next(error);
  }
};



const deleteAdminById = async (req, res, next) => {
  try {
    //const { id } = req.params;
    const id = await AdminModel.findByIdAndDelete(req.params.id);

    if (!id) {
      return res.status(404).json({
        message: "Admin not found"
      });
    }

    res.status(200).json({
      message: "Admin deleted successfully"
    });

  } catch (error) {
    next(error);
  }
};

module.exports = { 
  LoginAdmin, 
  registerAdmin,
  getAllAdmins,
  updateAdminById,
  deleteAdminById,
}

console.log({
  LoginAdmin: typeof LoginAdmin,
  registerAdmin: typeof registerAdmin,
  getAllAdmins: typeof getAllAdmins,
  deleteAdminById: typeof deleteAdminById
});