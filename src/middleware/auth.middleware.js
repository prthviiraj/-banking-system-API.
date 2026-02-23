const userModel = require('../models/user.model');
const jwt = require('jsonwebtoken');


async function authMiddleware(req, res, next) {

    const token = req.cookies.token || req.headers.authorization?.split(" ")[1]
    // we can get the token from the cookies or from the authorization header, if the token is not present in both places, we will return an error response

    if (!token){
        return res.status(401).json({
            message: "Unauthorized, token is missing"
        })
    }

    try
    {

        const decoded = jwt.verify(token, process.env.JWT_SECRET)

        const user = await userModel.findById(decoded.userId) //userid is the payload of the token, we can use it to find the user in the database

        req.user = user

        return next()

    }catch(err){
        return res.status(401).json({
            message: "Unauthorized access, invalid token"
        })
    }
}

async function authSystemUserMiddleware(req, res, next) {

    const token = req.cookies.token || req.headers.authorization?.split(" ")[1]
    // we can get the token from the cookies or from the authorization header, if the token is not present in both places, we will return an error response

    if (!token){
        return res.status(401).json({
            message: "Unauthorized, token is missing"
        })
    }

    try
    {

        const decoded = jwt.verify(token, process.env.JWT_SECRET)

        const user = await userModel.findById(decoded.userId).select("+systemUser") //userid is the payload of the token, we can use it to find the user in the database 
        // we need to select the systemUser field because it is not selected by default in the user model, we need this field to check if the user is a system user or not

        if(!user.systemUser){
            return res.status(403).json({
                message: "Forbidden, user is not a system user"
            })
        }
        req.user = user // we attach the user object to the request object so that we can use it in the protected routes

        return next()

    }catch(err){
        return res.status(401).json({
            message: "Unauthorized access, invalid token"
        })
    }
}


module.exports = {
    authMiddleware, authSystemUserMiddleware
}

//what is the purpose of this middleware?
// this middleware is used to protect the routes that require authentication, we will use this middleware to check if the user is authenticated before allowing access to the protected routes, if the user is not authenticated, we will return an error response, if the user is authenticated, we will allow access to the protected routes and we will also attach the user object to the request object so that we can use it in the protected routes