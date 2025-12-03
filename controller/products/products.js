const { Op } = require('sequelize');
const Products = require('../../models/products');

// CREATE PRODUCT
exports.createProduct = async (req, res) => {
  try {
    const {
      seller_id: sellerId,
      product_name: productName,
      product_description: productDescription,
      brands
    } = req.body;

    if (!sellerId || !productName || !brands) {
      return res.status(400).json({ status: false, message: 'seller_id, product_name and brands are required' });
    }

    const product = await Products.create({
      seller_id: sellerId,
      product_name: productName,
      product_description: productDescription,
      brands,
    });

    return res.status(201).json({
      status: true,
      message: 'Product created successfully',
      data: product,
    });
  } catch (err) {
    console.error(err);
    return res.status(500).json({ status: false, message: 'Something went wrong' });
  }
};

// GET PRODUCTS
exports.getProducts = async (req, res) => {
  try {
    const { id, seller_id: sellerId } = req.query;
    const page = parseInt(req.query.page, 10) || 1;
    const limit = parseInt(req.query.limit, 10) || 10;
    const offset = (page - 1) * limit;

    const where = {};
    if (id) where.id = id;
    if (sellerId) where.seller_id = sellerId;

    const { rows, count } = await Products.findAndCountAll({
      where,
      offset,
      limit,
      order: [['id', 'DESC']],
    });

    return res.status(200).json({
      status: true,
      total: count,
      page,
      limit,
      data: rows,
    });
  } catch (err) {
    console.error(err);
    return res.status(500).json({ status: false, message: 'Something went wrong' });
  }
};

// UPDATE PRODUCT
exports.updateProduct = async (req, res) => {
  try {
    const { id } = req.params;
    const {
      seller_id: sellerId,
      product_name: productName,
      product_description: productDescription,
      brands,
    } = req.body;

    if (!sellerId) {
      return res.status(400).json({
        status: false,
        message: 'seller_id is required to update a product',
      });
    }

    const product = await Products.findOne({
      where: {
        id,
        seller_id: sellerId,
      },
    });

    if (!product) {
      return res.status(404).json({
        status: false,
        message: 'Product not found for this seller',
      });
    }

    if (productName !== undefined) product.product_name = productName;
    if (productDescription !== undefined) product.product_description = productDescription;
    if (brands !== undefined) product.brands = brands;

    await product.save();

    return res.status(200).json({
      status: true,
      message: 'Product updated successfully',
      data: product,
    });
  } catch (err) {
    console.error(err);
    return res.status(500).json({ status: false, message: 'Something went wrong' });
  }
};

// DELETE PRODUCT
exports.deleteProduct = async (req, res) => {
  try {
    const { id } = req.params;
    const { seller_id: sellerId } = req.body;

    if (!sellerId) {
      return res.status(400).json({
        status: false,
        message: 'seller_id is required to delete a product',
      });
    }

    const product = await Products.findOne({
      where: {
        id,
        seller_id: sellerId,
      },
    });

    if (!product) {
      return res.status(404).json({
        status: false,
        message: 'Product not found for this seller',
      });
    }

    if(product){
      await product.destroy();
      return res.status(200).json({
        status: true,
        message: 'Product deleted successfully',
      });
    }
  } catch (err) {
    console.error(err);
    return res.status(500).json({ status: false, message: 'Something went wrong' });
  }
};


