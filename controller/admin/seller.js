const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');

const Seller = require('../../models/sellers');

// SELLER LOGIN
exports.loginSeller = async (req, res) => {
  try {
    const { email, password } = req.body;

    if (!email || !password) {
      return res
        .status(400)
        .json({ status: false, message: 'Email and password are required' });
    }

    const seller = await Seller.findOne({ where: { email } });
    if (!seller) {
      return res.status(401).json({ status: false, message: 'Invalid credentials' });
    }

    if (!seller.role || seller.role.toLowerCase() !== 'seller') {
      return res
        .status(403)
        .json({ status: false, message: 'User is not allowed to access seller portal' });
    }

    const isMatch = await bcrypt.compare(password, seller.password);
    if (!isMatch) {
      return res.status(401).json({ status: false, message: 'Invalid credentials' });
    }

    const payload = { id: seller.id, email: seller.email, role: seller.role };
    const token = jwt.sign(payload, process.env.JWT_SECRET || 'secret_key', {
      expiresIn: '1d',
    });

    return res.status(200).json({
      status: true,
      message: 'Seller login successful',
      token,
      role: seller.role,
    });
  } catch (err) {
    console.error(err);
    return res.status(500).json({ status: false, message: 'Something went wrong' });
  }
};

// CREATE SELLER
exports.createSeller = async (req, res) => {
  try {
    const { name, email, mobileNo, country, state, skills, password } = req.body;

    if (!name || !email || !mobileNo || !password) {
      return res.status(400).json({ status: false, message: 'name, email, mobileNo and password are required' });
    }

    const existing = await Seller.findOne({ where: { email } });
    if (existing) {
      return res.status(400).json({ status: false, message: 'Seller with this email already exists' });
    }

    const hashedPassword = await bcrypt.hash(password, 10);
    const parsedSkills = Array.isArray(skills)
      ? skills
      : typeof skills === 'string' && skills.length
        ? [skills]
        : [];

    const seller = await Seller.create({
      name,
      email,
      mobile_no: mobileNo,
      country,
      state,
      skills: parsedSkills,
      password: hashedPassword,
    });


    return res.status(201).json({
        status: true,
        message: 'Seller created successfully',
        data: {
            id: seller.id,
            name: seller.name,
            email: seller.email,
            mobileNo: seller.mobile_no,
            country: seller.country,
            state: seller.state,
            skills: seller.skills,
        },
    });
  } catch (err) {
    console.error(err);
    return res.status(500).json({ status: false, message: 'Something went wrong' });
  }
};

// GET SELLERS WITH PAGINATION + FILTER BY ID
exports.getSellers = async (req, res) => {
  try {
    const page = Math.max(parseInt(req.query.page, 10) || 1);
    const limit = Math.max(parseInt(req.query.limit, 10) || 10);
    const offset = (page - 1) * limit;
    const { id } = req.query;

    const whereClause = {};
    if (id) {
      whereClause.id = id;
    }

    const { rows, count } = await Seller.findAndCountAll({
      where: whereClause,
      offset: id ? 0 : offset,
      limit: id ? undefined : limit,
      order: [['id', 'DESC']],
      attributes: { exclude: ['password'] },
    });

    const data = rows.map((seller) => seller.get({ plain: true }));

    return res.json({
      total: count,
      data: data,
    });
  } catch (err) {
    console.error(err);
    return res.status(500).json({ status: false, message: 'Something went wrong' });
  }
};

// UPDATE SELLER
exports.updateSeller = async (req, res) => {
  try {
    const { name, email, mobileNo, country, state, skills, password } = req.body;

    const seller = await Seller.findByPk(req.params.id);
    if (!seller) {
      return res.status(404).json({ status: false, message: 'Seller not found' });
    }

    if (name !== undefined) seller.name = name;
    if (email !== undefined) seller.email = email;
    if (mobileNo !== undefined) seller.mobile_no = mobileNo;
    if (country !== undefined) seller.country = country;
    if (state !== undefined) seller.state = state;
    if (skills !== undefined) {
      seller.skills = Array.isArray(skills)
        ? skills
        : typeof skills === 'string' && skills.length
          ? [skills]
          : [];
    }
    if (password !== undefined) {
      seller.password = await bcrypt.hash(password, 10);
    }

    await seller.save();

    return res.status(200).json({
        status: true,
        message: 'Seller updated successfully',
    });
  } catch (err) {
    console.error(err);
    return res.status(500).json({ status: false, message: 'Something went wrong' });
  }
};

// DELETE SELLER
exports.deleteSeller = async (req, res) => {
  try {
    const seller = await Seller.findByPk(req.params.id);
    if (!seller) {
      return res.status(404).json({ status: false, message: 'Seller not found' });
    }

    await seller.destroy();

    return res.status(200).json({
        status: true,
        message: 'Seller deleted successfully',
    });
  } catch (err) {
    console.error(err);
    return res.status(500).json({ status: false, message: 'Something went wrong' });
  }
};

