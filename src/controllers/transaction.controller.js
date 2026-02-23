const transactionModel = require("../models/transaction.model")
const ledgerModel = require("../models/ledger.model")
const accountModel = require("../models/account.model")
const emailService = require("../services/email.service")
const mongoose = require("mongoose")    

/** 
 * - Create a new transaction
 * the 10 step transfer flow: 
       * 1. valid request
       * 2. valid idempotency key
       * 3. check account status
       * 4. Derive sender balance from ledger
       * 5. create transaction with status PENDING
       * 6. create debit ledger entry
       * 7. create CREDIT ledger entry
       * 8. Mark traction complete
       * 9. commit mongoDB session
       * 10. send email notification
 */

async function createTransaction(req, res){
  
    /**
     * - 1. valid request
     */
    const {fromAccount, toAccount, amount, idempotencyKey} = req.bod
    
    if(!fromAccount || !toAccount || !amount || !idempotencyKey){
        return res.status(400).json({
            message: "All fields are required"
        })
    }

    const fromUserAccount = await accountModel.findOne({
        _id: fromAccount,
    })

    const toUserAccount = await accountModel.findOne({
        _id: toAccount,
    })

    if(!fromUserAccount || !toUserAccount){
        return res.status(400).json({
            message: "Account not found"
        })
    }
    /**
     * - 2. valid idempotency key
     */

    const isTransactionAlreadyExists = await transactionModel.findOne({
        idempotencyKey: idempotencyKey
    })

    if(isTransactionAlreadyExists){
        if(isTransactionAlreadyExists.status === "COMPLETED"){
            return res.status(400).json({
                message: "Transaction already processed"
            })
        }
        if(isTransactionAlreadyExists.status === "PENDING"){
            return res.status(400).json({
                message: "Transaction already exists ",
            })
        }
        if(isTransactionAlreadyExists.status === "FAILED"){
            return res.status(400).json({
                message: "Transaction processing has failed",
            })
        }
        if(isTransactionAlreadyExists.status === "RESERVED"){
            return res.status(400).json({
                message: "Transaction is reserved",
            })
        }
    }

     /**
     * - 3. check account status
     */

     if(fromUserAccount.status !="ACTIVE" || toUserAccount.status !="ACTIVE"){
        return res.status(400).json({
            message: "Account is not active"
        })
     }
   
    /**
     * 4. Derive sender balance from ledger
     */
   const balance = await fromUserAccount.getbalance()

   if (balance < amount){
    return res.status(400).json({
        message: `Insufficient balance. Current balance is ${balance}. required amount is ${amount}`
    })
   }

   /**
    * 5. create transaction with status PENDING
    */

   const session = await mongoose.startSession()
   session.startTransaction()

   const transaction = await transactionModel.create({
    fromAccount,
    toAccount,
    amount,
    idempotencyKey,
    status: "PENDING"
   }, {session})

   const debitLedgerEntry = await ledgerModel.create({
    account: fromAccount,
    amount: amount,
    type: "DEBIT",
    transaction: transaction._id,
   }, {session})

   const creditLedgerEntry = await ledgerModel.create({
    account: toAccount,
    amount: amount,
    type: "CREDIT",
    transaction: transaction._id,
   }, {session})

   transaction.status = "COMPLETED"
   await transaction.save({ session })

   await session.commitTransaction()
   session.endSession()

   /** 
    * 10. Send email notification
    */

   await emailService.sendtransactionEmail(req.user.email, req.user.name, amount, toAccount)

   return res.status(201).json({
    message: "Transaction created successfully",
    transaction: transaction
   })
   
}

async function createInitialFundsTransaction(req, res){
    // this function will be used to create initial funds transaction from system user, this transaction will be used to add initial funds to the user's account when the user is created, this transaction will be created by the system user, we will use the same createTransaction function to create this transaction, but we will pass the system user's account as the fromAccount and the user's account as the toAccount, and we will also pass a unique idempotency key for this transaction, we can use the user's id and a timestamp to create a unique idempotency key for this transaction

    const {toAccount, amount, idempotencyKey} = req.body

    if(!toAccount || !amount || !idempotencyKey){
        return res.status(400).json({
            message: "All fields are required"
        })
    }

    const toUserAccount = await accountModel.findOne({
        _id: toAccount,
    })

    if(!toUserAccount){
        return res.status(400).json({
            message: "Account not found"
        })
    }

    const fromUserAccount = await accountModel.findOne({
        user: req.user._id
    })

    if(!fromUserAccount){
        return res.status(400).json({
            message: "System user account not found"
        })
    }


    const session = await mongoose.startSession()
    session.startTransaction()

    const transaction = await transactionModel.create({
        fromAccount: fromUserAccount._id,
        toAccount,
        amount,
        idempotencyKey,
        status: "PENDING"
    }, {session})
    
    const debitLedgerEntry = await ledgerModel.create({
        account: fromUserAccount._id,
        amount: amount,
        type: "DEBIT",
        transaction: transaction._id,
    }, {session})

    const creditLedgerEntry = await ledgerModel.create({
        account: toAccount,
        amount: amount,
        type: "CREDIT",
        transaction: transaction._id,
    }, {session})

    transaction.status = "COMPLETED"
    await transaction.save({ session })

    await session.commitTransaction()
    session.endSession()

    return res.status(201).json({
        message: "Initial funds transaction created successfully",
        transaction: transaction
    })
}

module.exports = {
    createTransaction,
    createInitialFundsTransaction
}