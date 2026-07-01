const User = require("../models/User");
const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");
const registerUser = async (req, res) => {

    try {

        const { name, email, password } = req.body;

        if (!name || !email || !password) {
            return res.status(400).json({
                success: false,
                message: "All fields are required."
            });
        }

        const existingUser = await User.findOne({ email });

        if (existingUser) {
            return res.status(409).json({
                success: false,
                message: "Email already registered."
            });
        }

        // Hash Password
        const hashedPassword = await bcrypt.hash(password, 10);

        const newUser = await User.create({
            name,
            email,
            password: hashedPassword
        });

       res.status(201).json({
    success: true,
    message: "User registered successfully.",
    data: {
        id: newUser._id,
        name: newUser.name,
        email: newUser.email,
        createdAt: newUser.createdAt
    }
});

    } catch (error) {

        res.status(500).json({
            success: false,
            message: error.message
        });

    }

};
const loginUser = async (req, res) => {

    try {

        const { email, password } = req.body;

        if (!email || !password) {

            return res.status(400).json({
                success:false,
                message:"Email and Password are required."
            });

        }

        const user = await User.findOne({ email });

        if (!user) {

            return res.status(404).json({
                success:false,
                message:"User not found."
            });

        }

        const isPasswordMatch = await bcrypt.compare(
            password,
            user.password
        );

        if (!isPasswordMatch) {

            return res.status(401).json({
                success:false,
                message:"Invalid email or password."
            });

        }

        const token = jwt.sign(

            {
                id:user._id
            },

            process.env.JWT_SECRET,

            {
                expiresIn:"7d"
            }

        );

        res.status(200).json({

            success:true,

            message:"Login successful.",

            token,

            data:{
                id:user._id,
                name:user.name,
                email:user.email
            }

        });

    } catch (error) {

        res.status(500).json({

            success:false,

            message:error.message

        });

    }

};

const getProfile = async (req, res) => {

    try {

        const user = await User.findById(req.user.id)
            .select("-password");

        res.status(200).json({

            success:true,

            data:user

        });

    } catch (error) {

        res.status(500).json({

            success:false,

            message:error.message

        });

    }

};
module.exports = {
  registerUser,loginUser,getProfile
};

