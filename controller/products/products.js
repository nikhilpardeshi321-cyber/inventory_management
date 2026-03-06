const { Op } = require('sequelize');
const Products = require('../../models/products');
const PDFDocument = require('pdfkit');
const https = require('https');
const http = require('http');
const { URL } = require('url');

async function fetchImageBuffer(imageUrl) {
  if (!imageUrl) return null;
  try {
    const url = new URL(imageUrl);
    const lib = url.protocol === 'http:' ? http : https;
    return await new Promise((resolve, reject) => {
      const req = lib.get(url, (res) => {
        if (res.statusCode && res.statusCode >= 400) {
          resolve(null);
          res.resume();
          return;
        }
        const data = [];
        res.on('data', (chunk) => data.push(chunk));
        res.on('end', () => resolve(Buffer.concat(data)));
      });
      req.on('error', () => resolve(null));
      req.end();
    });
  } catch (_) {
    return null;
  }
}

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

// GET PRODUCT PDF
exports.getProductPdf = async (req, res) => {
  try {
    const { id } = req.params;
    const { seller_id: sellerId } = req.query;
    if (!sellerId) {
      return res.status(400).json({ status: false, message: 'seller_id is required' });
    }
    const product = await Products.findOne({
      where: { id, seller_id: sellerId },
    });
    if (!product) {
      return res.status(404).json({ status: false, message: 'Product not found for this seller' });
    }

    res.setHeader('Content-Type', 'application/pdf');
    res.setHeader('Content-Disposition', `attachment; filename="product-details-${id}.pdf"`);
    res.setHeader('X-Content-Type-Options', 'nosniff');

    const doc = new PDFDocument({ margin: 50 });
    doc.pipe(res);

    doc.fontSize(20).text('Product Details', { align: 'center' });
    doc.moveDown(1);
    doc.fontSize(14).text(`Product Name: ${product.product_name || ''}`);
    doc.moveDown(0.5);
    if (product.product_description) {
      doc.fontSize(12).text(`Product Description: ${product.product_description}`);
      doc.moveDown(0.5);
    }

    const brands = Array.isArray(product.brands) ? product.brands : [];
    doc.moveDown(0.5);
    doc.fontSize(16).text('Brands', { underline: true });
    doc.moveDown(0.5);

    let total = 0;
    for (let i = 0; i < brands.length; i += 1) {
      const b = brands[i] || {};
      const name = b.brand_name || b.name || 'N/A';
      const priceRaw = b.brand_price ?? b.price ?? 0;
      const price = typeof priceRaw === 'string' ? parseFloat(priceRaw) : Number(priceRaw);
      const safePrice = Number.isFinite(price) ? price : 0;
      total += safePrice;

      doc.fontSize(13).text(`Brand Name: ${name}`);
      doc.fontSize(12).text(`Brand Price: ${safePrice.toFixed(2)}`);

      const imageUrl = b.brand_image || b.image || null;
      if (imageUrl) {
        // eslint-disable-next-line no-await-in-loop
        const buf = await fetchImageBuffer(imageUrl);
        if (buf) {
          try {
            doc.moveDown(0.2);
            doc.image(buf, { fit: [120, 120] });
          } catch (_) {
            /* no-op */
          }
        }
      }
      doc.moveDown(0.8);
      if (i < brands.length - 1) {
        doc.moveTo(doc.x, doc.y).lineTo(doc.page.width - doc.page.margins.right, doc.y).stroke();
        doc.moveDown(0.8);
      }
    }

    doc.moveDown(0.8);
    doc.fontSize(14).text(`Total Price: ${total.toFixed(2)}`, { align: 'right' });

    doc.end();
  } catch (err) {
    // eslint-disable-next-line no-console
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
