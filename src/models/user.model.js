const mongoose = require('mongoose');
const bcrypt = require('bcrypt');

const userSchema = new mongoose.Schema({
    email: {
        type: String,
        required: [true, "Email is required for creating a user"],
        trim: true,
        lowercase: true,
        match: [/^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}$/, "Please provide a valid email address"],
        unique: [true, "Email already exists "]
    },
    name: {
        type: String,
        required: [true, "Name is required for creating a user"],
        trim: true,
    },
    password: {
        type: String,
        required: [true, "Password is required for creating a user"],
        minlength: [6, "Password must be at least 6 characters long"],
        select: false  
        // when we query the user collection, the password field will not be returned by default, we have to explicitly select it if we want to get the password field in the query result
    },
    systemUser: {
        type: Boolean,
        default: false,
        immutable: true,
        select: false
    }
}, {
    timestamps: true         
    // time of creation and updation of the document will be automatically added to the document by mongoose, we don't have to do it manually
})



userSchema.pre("save", async function(next){  
    // this middleware will be executed before saving the user document to the database, we will use this middleware to hash the password before saving the user document to the database, we will use bcrypt library to hash the password
    if(!this.isModified("password")){
        return 
        // if the password field is not modified, we don't need to hash the password again, we can just move to the next middleware
    }

    const hash = await bcrypt.hash(this.password, 5)
    this.password = hash 
     // we hash the password and store the hashed password in the database, we don't store the plain text password in the database for security reasons
     // 10 is the salt rounds, it determines the cost of hashing the password, the higher the salt rounds, the more secure the hashed password will be, but it will also take more time to hash the password, we can adjust the salt rounds according to our needs, 10 is a good default value for salt rounds
    
    return
})

 // this method will be used to compare the plain text password provided by the user during login with the hashed password stored in the database, we will use bcrypt's compare method to compare the two passwords
userSchema.methods.comparePassword = async function (password) {     
    
    return await bcrypt.compare(password, this.password)
    // this.password is the hashed password stored in the database, password is the plain text password provided by the user during login, we compare the two passwords and return true if they match, false otherwise
}

const userModel = mongoose.model("user", userSchema)

module.exports = userModel;