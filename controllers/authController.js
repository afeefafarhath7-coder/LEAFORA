

const User = require('../models/user.js');
const bcrypt = require('bcrypt');

const signup = async (req, res, next) => {
    try {
        const { name, email, password, confirmPassword } = req.body;

        
        
          if (!name || !email || !password || !confirmPassword) {
         return res.status(400).send('All fields are required');
            }
         const normalizedEmail = email.trim().toLowerCase();
    
  
        if (password !== confirmPassword) {
        return res.redirect('/signup?error=mismatch');
        }     


    
        const existingUser = await User.findOne({
            email: normalizedEmail
        });

        if (existingUser) {
            return res.redirect('/signup?error=exists');
        }

        
        const hashedPassword = await bcrypt.hash(password, 10);

    
        const newUser = new User({
            name,
            email: normalizedEmail,
            password: hashedPassword
        });

        await newUser.save();

        res.redirect('/login');

    } catch (error) {
        next(error);
    }
};




const login = async (req, res, next) => {
    try {
        const { email, password } = req.body;

        const user = await User.findOne({
            email: email.trim().toLowerCase()
        });

        if (!user) {
            return res.redirect('/login?error=invalid');
        }

        const isMatch = await bcrypt.compare(password, user.password);

        if (!isMatch) {
            return res.redirect('/login?error=invalid');
        }
        req.session.userId = user._id;
        req.session.userName = user.name;
        req.session.userEmail = user.email;
        res.redirect('/');

    } catch (error) {
        next(error);
    }
};

const logout = (req, res) => {
    req.session.destroy((err) => {
        if (err) {
            return res.redirect('/');
        }

        res.clearCookie('connect.sid');
        res.redirect('/login');
    });
};


module.exports = { signup, login, logout };
