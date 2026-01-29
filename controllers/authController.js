import jwt from 'jsonwebtoken';
import Admin from '../models/Admin.js';
import User from '../models/User.js';
import sendEmail from '../utils/sendEmail.js';

// Register User (with OTP)
export const registerUser = async (req, res) => {
    const { name, email, password } = req.body;
    try {
        const userExists = await User.findOne({ email });
        if (userExists) return res.status(400).json({ message: 'User already exists' });

        const otp = Math.floor(100000 + Math.random() * 900000).toString();
        const otpExpires = Date.now() + 10 * 60 * 1000; // 10 mins

        const user = await User.create({
            name,
            email,
            password,
            otp,
            otpExpires
        });

        await sendEmail({
            email: user.email,
            subject: 'Account Verification OTP',
            message: `Your verification code is: ${otp}. It expires in 10 minutes.`
        });

        res.status(201).json({
            message: 'User registered. Please verify your email with the OTP sent.',
            email: user.email
        });
    } catch (error) {
        console.error('Registration Error:', error);
        res.status(500).json({ message: error.message });
    }
};

// Verify OTP
export const verifyOTP = async (req, res) => {
    const { email, otp } = req.body;
    try {
        const user = await User.findOne({ email, otp, otpExpires: { $gt: Date.now() } });
        if (!user) return res.status(400).json({ message: 'Invalid or expired OTP' });

        user.isVerified = true;
        user.otp = undefined;
        user.otpExpires = undefined;
        await user.save();

        res.json({
            _id: user._id,
            name: user.name,
            email: user.email,
            role: user.role,
            token: generateToken(user._id)
        });
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

// Login User/Admin
export const login = async (req, res) => {
    const { email, password, role } = req.body;
    try {
        const Model = role === 'admin' ? Admin : User;
        const user = await Model.findOne({ email });

        if (user && (await user.matchPassword(password))) {
            if (role === 'user' && !user.isVerified) {
                return res.status(401).json({ message: 'Please verify your email first' });
            }
            res.json({
                _id: user._id,
                name: user.name,
                email: user.email,
                role: user.role,
                token: generateToken(user._id)
            });
        } else {
            res.status(401).json({ message: 'Invalid email or password' });
        }
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

const generateToken = (id) => {
    return jwt.sign({ id }, process.env.JWT_SECRET, { expiresIn: process.env.JWT_EXPIRE });
};
