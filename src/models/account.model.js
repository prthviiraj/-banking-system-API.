const mongoose = require('mongoose');
const ledgerModel = require('./ledger.model');

const accountSchema = new mongoose.Schema({
    user: {  
        // what is user collection - user collection is a collection that stores the user information, and the user field in the account collection is used to store the reference to the user document in the user collection, to establish a relationship between the account and user collections
        type: mongoose.Schema.Types.ObjectId, // type is set to ObjectId to store the reference to the user document in the user collection
        ref: "user",  // ref is used to establish a relationship between the account and user collection
        required: [ true, "Account must be associated with a user" ],
        index: true // index is used to improve the performance of queries that filter by user field, to find the account associated with a specific user more efficiently
    },
    status: {
        type: String,
        enum : {  // enum is used to restrict the values of status field to either ACTIVE, FROZEN or CLOSED
            values: ["ACTIVE", "FROZEN", "CLOSED"],
            message: "Status can be either ACTIVE, FOZEN or CLOSED",         
        },
          default: "ACTIVE"
    },
    currency: {
        type: String,
        required: [ true, "Currency is required for creating an account"],
        default: "INR"
    }
},{
    timestamps: true
})

//why it is 1 in the index - the value of 1 in the index indicates that the index should be created in ascending order based on the user and status fields. This means that the database will sort the indexed data in ascending order, which can improve query performance when filtering by these fields.
accountSchema.index({user:1, status:1}) // compound index is used to improve the performance of queries that filter by both user and status fields, to find accounts associated with a specific user and having a specific status more efficiently

//why we are using aggregation pipeline - we are using aggregation pipeline to calculate the balance of the account by summing up the total credit and debit amounts from the ledger collection, and then subtracting the total debit amount from the total credit amount to get the balance
//methods keyword is used to add a custom method to the schema, which can be used to perform operations on the documents in the collection
accountSchema.methods.getBalance = async function(){
    const balanceData = await ledgerModel.aggregate([
        { $match: {account: this._id} },
        { $group: {
            _id:null,
            totalDebit: {
                $sum: {
                    $cond: [
                        {$eq: ["$type", "DEBIT"]},
                        "$amount",
                        0
                    ]
                }
            },
            totalCredit: {
                $sum: {
                    $cond: [
                        {$eq: ["$type", "CREDIT"]},
                        "$amount",
                        0
                    ]
                }
            }
            }  
        },
        {
            $project: {
                _id: 0,
                balance: { $subtract: ["$totalCredit", "$totalDebit"]}
            }
        }
    ])

    if(balanceData.length === 0) {
        return 0
    }

    return balanceData[ 0 ].balance
}

const accountModel = mongoose.model("account", accountSchema)

module.exports = accountModel;