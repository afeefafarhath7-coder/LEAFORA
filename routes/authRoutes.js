const express = require('express');
const router = express.Router();

const { signup, login, logout } = require('../controllers/authController');
const { adminLogin,
        adminLogout,
        getUsers,
       updateUser,
       deleteUser,
       addUser
      } = require('../controllers/adminController');

router.get('/signup', (req, res) => {
    res.render('signup', {
        error: req.query.error
    });
});
router.post('/signup', signup);

router.get('/login', (req, res) => {
    res.render('login', {
        error: req.query.error
    });
});

router.post('/login', login);


router.get('/logout', logout);


router.get('/admin/login', (req, res) => {
    res.render('adminlogin', {
        error: req.query.error
    });
});


router.post('/admin/login', adminLogin);


router.get('/admin/logout', adminLogout);


router.post('/admin/users/edit/:id', updateUser);


router.post('/admin/users/delete/:id', deleteUser);


router.post('/admin/users/add', addUser);

module.exports = router;