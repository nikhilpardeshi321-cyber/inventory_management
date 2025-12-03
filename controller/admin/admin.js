const jwt = require('jsonwebtoken');
const bcrypt = require('bcryptjs');

const Admin = require('../../models/Admin');

// CREATE ADMIN
// POST /admin/create
exports.createAdmin = async (req, res) => {
  try {
    const { name, email, role, password } = req.body;

    if (!name || !email || !password) {
      return res.status(400).json({ message: 'name, email and password are required' });
    }

    const existing = await Admin.findOne({ where: { email } });
    if (existing) {
      return res.status(400).json({ message: 'Admin with this email already exists' });
    }

    const hashedPassword = await bcrypt.hash(password, 10);

    const admin = await Admin.create({
      name,
      email,
      role,
      password: hashedPassword,
    });

    return res.status(201).json({
      id: admin.id,
      name: admin.name,
      email: admin.email,
      role: admin.role,
      createdAt: admin.created_at,
      updatedAt: admin.updated_at,
    });
  } catch (err) {
    // eslint-disable-next-line no-console
    console.error('Create admin error:', err);
    return res.status(500).json({ message: 'Server error' });
  }
};

// LOGIN ADMIN
exports.login = async (req, res) => {
  try {
    const { email, password } = req.body;
    if (!email || !password) {
      return res.status(400).json({ status: false, message: 'Email and password are required' });
    }

    const admin = await Admin.findOne({ where: { email } });
    if (!admin) {
      return res.status(401).json({ status: false, message: 'Invalid credentials' });
    }

    // Ensure only users with role 'admin' can login here
    if (!admin.role || admin.role.toLowerCase() !== 'admin') {
      return res
        .status(403)
        .json({ status: false, message: 'User is not allowed to access admin portal' });
    }

    const isMatch = await bcrypt.compare(password, admin.password);
    if (!isMatch) {
      return res.status(401).json({ status: false, message: 'Invalid credentials' });
    }

    const payload = { id: admin.id, email: admin.email, role: admin.role };
    const token = jwt.sign(payload, process.env.JWT_SECRET || 'secret_key', {
      expiresIn: '1d',
    });

    return res.json({
      status: true,
      message: 'Admin login successful',
      token: token,
      role: admin.role,
    });
  } catch (err) {
    console.error(err);
    return res.status(500).json({ status: false, message: 'Something went wrong' });
  }
};

