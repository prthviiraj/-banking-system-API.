const mongoose = require('mongoose');

function connectToDB(){
    mongoose.connect(process.env.MONGO_URI)
    .then(() => {
        console.log("Connected to MongoDB");
    })
    .catch(err=> {
        console.log("Error connecting to DB", err);
        process.exit(1) // if there is an error connecting to the database, we exit the process and turn off the server
    })
}

module.exports = connectToDB;