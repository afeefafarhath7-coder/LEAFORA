const User = require('../models/user');
const Product = require('../models/product');
const Category = require('../models/category');
const bcrypt = require('bcrypt');


const adminLogin = async (req, res, next) => {
    try {

        const { email, password } = req.body;

        const adminEmail = process.env.ADMIN_EMAIL;
        const adminPassword = process.env.ADMIN_PASSWORD;

        if (!email || !password) {
            return res.redirect('/admin/login?error=empty');
        }

        if (email !== adminEmail || password !== adminPassword) {
            return res.redirect('/admin/login?error=invalid');
        }
    
        req.session.isAdmin = true;

        res.redirect('/admin/dashboard');

    } catch (error) {
        next(error);
    }
};

// ===== GET USERS (Users മാത്രം) =====
const getUsers = async (req, res, next) => {
    try {
        const users = await User.find().select('name email role');
        const products = await Product.find().sort({ createdAt: -1 });
        const categories = await Category.find().sort({ createdAt: 1 });
        res.render('admindashboard', {
            users,
            products,
            categories,
            error: req.query.error
        });

    } catch (error) {
        next(error);
    }
};


const updateUser = async (req, res, next) => {
    try {
        const { name, email } = req.body;
        const normalizedEmail = email.trim().toLowerCase();

        const existingUser = await User.findOne({
            email: normalizedEmail,
            _id: { $ne: req.params.id }
        });

        if (existingUser) {
            return res.redirect('/admin/dashboard?error=duplicate');
        }

        await User.findByIdAndUpdate(req.params.id, {
            name,
            email: normalizedEmail
        });

        res.redirect('/admin/dashboard');

    } catch (error) {
        next(error);
    }
};


const deleteUser = async (req, res, next) => {
    try {
        await User.findByIdAndDelete(req.params.id);

        res.redirect('/admin/dashboard');
    } catch (error) {
        next(error);
    }
};

const addUser = async (req, res, next) => {
    try {
        const { name, email, password } = req.body;

        if (!name || !email || !password) {
            return res.redirect('/admin/dashboard');
        }

        const normalizedEmail = email.trim().toLowerCase();

        const existingUser = await User.findOne({
            email: normalizedEmail
        });

        if (existingUser) {
            return res.redirect('/admin/dashboard?error=duplicate');
        }

        const hashedPassword = await bcrypt.hash(password, 10);

        const newUser = new User({
            name,
            email: normalizedEmail,
            password: hashedPassword
        });

        await newUser.save();

        res.redirect('/admin/dashboard');

    } catch (error) {
        next(error);
    }
};

// ===== GET CATEGORIES =====
const getCategories = async (req, res, next) => {
    try {
        const categories = await Category.find().sort({ createdAt: 1 });
        const users = await User.find().select('name email role');
        const products = await Product.find().sort({ createdAt: -1 });

        res.render('admindashboard', {
            users,
            products,
            categories,
            error: req.query.error
        });
    } catch (error) {
        next(error);
    }
};

// ===== ADD CATEGORY =====
const addCategory = async (req, res, next) => {
    try {
        const { name, description } = req.body;

        if (!name) {
            return res.redirect('/admin/dashboard');
        }


        const existing = await Category.findOne({ name: name.trim()});
        if (existing) {
            return res.redirect('/admin/dashboard?error=duplicate-category');
        }

        await Category.create({
            name: name.trim(),
            description: description || '',
        });

        res.redirect('/admin/dashboard');
    } catch (error) {
        next(error);
    }
};

// ===== UPDATE CATEGORY =====
const updateCategory = async (req, res, next) => {
    try {
        const { name, description } = req.body;

        await Category.findByIdAndUpdate(req.params.id, {
            name: name.trim(),
            description: description || '',
        });

        res.redirect('/admin/dashboard');
    } catch (error) {
        next(error);
    }
};

// ===== DELETE CATEGORY =====
const deleteCategory = async (req, res, next) => {
    try {
        await Category.findByIdAndDelete(req.params.id);
        res.redirect('/admin/dashboard');
    } catch (error) {
        next(error);
    }
};


// ===== GET ALL PRODUCTS (Products മാത്രം) =====
const getProducts = async (req, res, next) => {
    try {
        const products = await Product.find().sort({ createdAt: -1 });
          const users = await User.find().select('name email role');
          const categories = await Category.find().sort({ createdAt: 1 });
        res.render('admindashboard', {
            users,
            products,
            categories,
            error: req.query.error
        });

    } catch (error) {
        next(error);
    }
};

// ===== ADD PRODUCT =====
const addProduct = async (req, res, next) => {
    try {
        const {
            name, subtitle, price, category, tag,
            image, images, description,
            careLevel, waterNeeds, lightNeeds, delivery, availability
        } = req.body;

        if (!name || !price || !category) {
            return res.redirect('/admin/dashboard');
        }

        const existingProduct = await Product.findOne({
            name: name.trim(),
            category
        });

        if (existingProduct) {
            return res.redirect('/admin/dashboard?error=duplicate-product');
        }

        await Product.create({
            name,
            subtitle: subtitle || '',
            price: Number(price),
            category,
            tag: tag || 'Popular',
            image: image || '/images/default.jpg',
            images: images
                ? images.split(',').map(i => i.trim()).filter(Boolean)
                : [],
            description: description || '',
            careLevel: careLevel || 'Easy Care',
            waterNeeds: waterNeeds || 'Moderate Water',
            lightNeeds: lightNeeds || 'Indirect Light',
            delivery: delivery || 'Fast Delivery',
            availability: availability || 'In Stock'
        });

        res.redirect('/admin/dashboard');
    } catch (error) {
        next(error);
    }
};

// ===== UPDATE PRODUCT =====
const updateProduct = async (req, res, next) => {
    try {
        const {
            name, subtitle, price, category, tag,
            image, images, description,
            careLevel, waterNeeds, lightNeeds, delivery, availability
        } = req.body;

        if (!name || !price || !category) {
            return res.redirect('/admin/dashboard');
        }

        await Product.findByIdAndUpdate(req.params.id, {
            name,
            subtitle: subtitle || '',
            price: Number(price),
            category,
            tag: tag || 'Popular',
            image: image || '/images/default.jpg',
            images: images
                ? images.split(',').map(i => i.trim()).filter(Boolean)
                : [],
            description: description || '',
            careLevel: careLevel || 'Easy Care',
            waterNeeds: waterNeeds || 'Moderate Water',
            lightNeeds: lightNeeds || 'Indirect Light',
            delivery: delivery || 'Fast Delivery',
            availability: availability || 'In Stock'
        });

        res.redirect('/admin/dashboard');
    } catch (error) {
        next(error);
    }
};
// ===== DELETE PRODUCT =====
const deleteProduct = async (req, res, next) => {
    try {
        await Product.findByIdAndDelete(req.params.id);
        res.redirect('/admin/dashboard');
    } catch (error) {
        next(error);
    }
};

const adminLogout = (req, res) => {

    req.session.destroy((error) => {

        if (error) {
            return res.redirect('/admin/dashboard');
        }

        res.clearCookie('connect.sid');

        res.set('Cache-Control', 'no-store, no-cache, must-revalidate, private');
        res.set('Pragma', 'no-cache');
        res.set('Expires', '0');

        return res.redirect('/admin/login');
    });
};

module.exports = {
    adminLogin,
    adminLogout,
    getUsers,
    updateUser,
    deleteUser,
    addUser,
    getProducts,
    addProduct,
    updateProduct,
    deleteProduct,
    getCategories,
    addCategory,
    updateCategory,
    deleteCategory
};