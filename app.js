require('dotenv').config();

const express = require('express');
const bodyParser = require('body-parser');
const { sequelize } = require('./config/connection');

const adminRoutes = require('./routes/auth');
const sellerRoutes = require('./routes/seller');
const productRoutes = require('./routes/products');

const app = express();
app.use(bodyParser.json());

// test DB connection on startup
sequelize
  .authenticate()
  .then(() => {
    console.log('Database connection has been established successfully.');
  })
  .catch((err) => {
    console.error(err);
  });

// mount all admin APIs under /admin
app.use('/api/admin', adminRoutes);
// mount seller specific APIs
app.use('/api/seller', sellerRoutes);
// mount product APIs
app.use('/api/products', productRoutes);

const PORT = process.env.PORT || 6000;
// eslint-disable-next-line no-console
app.listen(PORT, () => console.log(`Server running on port ${PORT}`));

