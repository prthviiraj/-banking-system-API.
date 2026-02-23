const accountmodel = require("../models/account.model")

async function creatAccountController(req, res){
    // create a new account using user from req body and send that acount in the responce
    const user = req.user;

    const account = await accountmodel.create({
        user:user._id
    })

    res.status(201).json({
        account
    })
}

module.exports = {
    creatAccountController
}