const mongoose = require("mongoose");

const ledgerSchema = new mongoose.Schema({
  
    account: {
        type: mongoose.Schema.Types.ObjectId,
        ref: "account",
        required: [true, "Ledger must be associated with an account"],
        index: true,
        immutable: true
    },
    amount: {
        type: Number,
        required: [true, "Amount is required for creating a ledger entry"],
        immutable: true
    },
    transaction: {
        type: mongoose.Schema.Types.ObjectId,
        ref: "transaction",
        required: [true, "Transaction is required for creating a ledger entry"],
        immutable: true,
        index: true
    },
    type : {
        type: String,
        enum: {
            values: ["DEBIT", "CREDIT"],
            message: "Type can be either DEBIT or CREDIT"
        },
        required: [true, "Type is required for creating a ledger entry"],
        immutable: true
    }
    
})

function preventLedgermodification(){
    throw new Error("Ledger entries are immutable and cannot be modified or deleted")
}

ledgerSchema.pre("findOneAndUpdate", preventLedgermodification)
ledgerSchema.pre("updateOne", preventLedgermodification)
ledgerSchema.pre("deleteOne", preventLedgermodification)
ledgerSchema.pre("remove", preventLedgermodification)
ledgerSchema.pre("deleteMany", preventLedgermodification)
ledgerSchema.pre("updateMany", preventLedgermodification)
ledgerSchema.pre("findOneAndDelete", preventLedgermodification)
ledgerSchema.pre("findOneAndReplace", preventLedgermodification)

const ledgerModel = mongoose.model("ledger", ledgerSchema)

module.exports = ledgerModel;
