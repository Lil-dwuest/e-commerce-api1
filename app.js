const dns = require('node:dns');

dns.setServers(['8.8.8.8', '8.8.4.4']);

require("dotenv").config();
const express = require('express');
const app = express();
const cors = require('cors');
const PORT = process.env.PORT || 3008;
const connectDB = require("./database/connectDB");
//const port = 3007;

const RequestLogger = require("./middlewares/logger");

const errorHandler = require("./middlewares/errorHandler");

const ProductRoutes = require('./routes/product.route');

const UserRoutes = require("./routes/user.route");
const AdminRoutes = require("./routes/admin.route");

//const AdminRoutes = require("./routes/") 


app.use(cors('*'));
app.use(express.json());
app.use(errorHandler);
app.use(RequestLogger);

app.use('/api/', ProductRoutes);
app.use('/api/users/', UserRoutes);
app.use("/api/admin", AdminRoutes);



connectDB();




app.listen(PORT, () => {
 console.log(`Server is listening on port ${PORT}`)
});