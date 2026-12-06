const jwt = require('jsonwebtoken');
const UserModel = require('../model/user.model');
const AdminModel = require('../model/admin.model');

const requireAuth = async (req, res, next) => {
 const authHeader = req.header('Authorization');

 if (!authHeader || !authHeader.startsWith('Bearer '))
  return res.status(401).json({error: "Access denied, no token"});

 const token = authHeader.replace('Bearer ', '');

 try {
  const payload = jwt.verify(token, process.env.JWT_SECRET);

  //Check if token belongs to an Admin
  if (payload.adminId) {
   const admin = await AdminModel.findById(payload.adminId);
   if (!admin) {
   return res.status(404).json({ message: 'Admin not Found' });
   }
   req.user = admin;
   req.isAdmin = true; // Marks this request as an authenticated admin
    return next();
  }

  //Otherwise, check if token belongs to a regular User
  const user = await UserModel.findById(payload.userId);

  if (!user) {
   return res.status(404).json({message: 'User not Found'})
  }

  req.user = user; 
  req.isAdmin = user.role === 'admin';
  next();
 } catch (err) {
  res.status(401).json({error: 'Invalid or expired token'});
 }
};

const requireAdmin = (req, res, next) => {
 if (req.isAdmin) {
  return next();
 }
 
 return res.status(403).json({ error: 'Access denied, admins only' });
};

module.exports = { requireAuth, requireAdmin };