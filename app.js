require('dotenv').config();

const express = require('express');
const session = require('express-session');
const connectDB = require('./config/db');
const authMiddleware = require('./middleware/authMiddleware');
const adminMiddleware = require('./middleware/adminMiddleware');

const {
    getUsers,
    getProducts,
    addUser,
    updateUser,
    deleteUser,
    addProduct,
    updateProduct,
    deleteProduct,
    addCategory,
    updateCategory,
    deleteCategory
} = require('./controllers/adminController');

const contactRoutes = require('./routes/contactRoutes');
const Product = require('./models/product');
const Category = require('./models/category');
const app = express();

connectDB();

app.set('view engine', 'ejs');
app.use(express.static('public'));
app.use(express.urlencoded({ extended: true }));
app.use(express.json());

app.use(session({
    secret: process.env.SESSION_SECRET || 'leafora-secret-key',
    resave: false,
    saveUninitialized: false,
    cookie: {
        httpOnly: true,
        maxAge: 24 * 60 * 60 * 1000
    }
}));

app.use((req, res, next) => {
    res.set('Cache-Control', 'no-store, no-cache, must-revalidate, proxy-revalidate');
    res.set('Pragma', 'no-cache');
    res.set('Expires', '0');
    res.set('Surrogate-Control', 'no-store');
    next();
});

const authRoutes = require('./routes/authRoutes.js');
app.use('/', authRoutes);

app.use('/contact', contactRoutes);

app.get('/signup', (req, res) => {
    if (req.session && req.session.userId) {
        return res.redirect('/');
    }
    res.render('signup', { error: req.query.error });
});
// Login page
app.get('/login', (req, res) => {
    if (req.session && req.session.userId) {
        return res.redirect('/');
    }
    res.render('login', { error: req.query.error });
});

// Logout
app.get('/logout', (req, res) => {
    req.session.destroy((err) => {
        if (err) console.log(err);
        res.clearCookie('connect.sid');
        res.redirect('/login');
    });
});

// ===== HOME PAGE (products from MongoDB) =====
app.get('/', authMiddleware, async (req, res) => {
    try {
        const products = await Product.find().sort({ createdAt: -1 });
        res.render('home', { products });
    } catch (err) {
        console.log(err);
        res.render('home', { products: [] });
    }
});

// ===== CATEGORIES PAGE (products from MongoDB) =====
app.get('/categories', async (req, res) => {
    try {
        const products = await Product.find().sort({ createdAt: -1 });
         const categories = await Category.find().sort({ createdAt: 1 });
        res.render('categories', { products, categories });
    } catch (err) {
        console.log(err);
        res.render('categories', { products: [], categories: [] });
    }
});

// ===== ADMIN DASHBOARD (users + products) =====
app.get('/admin/dashboard', adminMiddleware, getUsers);


// ===== ADMIN USER ROUTES =====
app.post('/admin/users/add', adminMiddleware, addUser);
app.post('/admin/users/edit/:id', adminMiddleware, updateUser);
app.post('/admin/users/delete/:id', adminMiddleware, deleteUser);

// Admin category routes
app.post('/admin/add-category', adminMiddleware, addCategory);
app.post('/admin/update-category/:id', adminMiddleware, updateCategory);
app.post('/admin/delete-category/:id', adminMiddleware, deleteCategory);

// ===== ADMIN PRODUCT ROUTES =====
app.post('/admin/add-product', adminMiddleware, addProduct);
app.post('/admin/update-product/:id', adminMiddleware, updateProduct);
app.post('/admin/delete-product/:id', adminMiddleware, deleteProduct);


// ===== PRODUCT DETAIL PAGE =====
app.get('/product/:id', async (req, res) => {
    try {
        const product = await Product.findById(req.params.id);

        if (!product) {
            return res.redirect('/categories');
        }

        const similarProducts = await Product.find({
            category: product.category,
            _id: { $ne: product._id }
        }).limit(4);

        res.render('productdetail', { product, similarProducts });
    } catch (err) {
        console.log(err);
        res.redirect('/categories');
    }
});



const PORT = process.env.PORT || 3000;

app.listen(PORT, () => {
    console.log(`Server running on port ${PORT}`);
});