const userModel = require("../models/user.model");
const jwt = require("jsonwebtoken");
const emailService = require("../services/email.service");
 
/** 
* - user register controller
* - POST /api/auth/register
*/
async function userRegisterController(req,res){
    const {email,password,name} = req.body;

    const isExist = await userModel.findOne ({
        email:email
    })

    if(isExist){
        return res.status(422).json({
            message: "User already exists with this email",
            status: "fail"
        })
    }

    const user = await userModel.create({
        email, password, name
    })

    const token = jwt.sign({userId:user._id},process.env.JWT_SECRET, {expiresIn: "4d"})
    // we create a JWT token for the user, we will use this token for authentication and authorization of the user in the future, after 4 days the token will expire and the user will have to login again to get a new token
    // userId is the payload of the token, we can include any information we want in the payload, but we should keep the payload small and only include the necessary information
    
    res.cookie("token",token)
    
    res.status(201).json({
        user: {
            _id:user._id,
            email: user.email,
            name: user.name
        },
        token
    })

    await emailService.sendRegisterationEmail(user.email, user.name);
}

/**
 * - user login controller
 * - POST /api/auth/login
 */
async function userLoginController(req,res){
    const {email, password} = req.body;

    const user = await userModel.findOne({email}).select("+password")

    if(!user){
       return res.status(401).json({
        message: "Invalid email or password",
       })
    }

    const isValidPassword =  user.comparePassword(password)

    if(!isValidPassword){
         return res.status(401).json({
        message: "Invalid email or password",
       })
    }

    const token = jwt.sign({userId:user._id},process.env.JWT_SECRET, {expiresIn: "4d"})
    
    res.cookie("token",token)

       res.status(200).json({
        user: {
            _id:user._id,
            email: user.email,
            name: user.name
        },
        token
    })

}



module.exports = {
   userRegisterController,
   userLoginController
}