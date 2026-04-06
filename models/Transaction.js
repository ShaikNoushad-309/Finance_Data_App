import mongoose from "mongoose";

const transactionSchema = new mongoose.Schema({
    amount:{type:Number,default:0},
    type:{
        type:String,
        required:true,
        enum:["income","expense"],
        default:"income",
        trim:true,
    },
    category:{
        type:String,
        enum:["sales","purchase","salary","other","maintenance","clientPayments"],
        required:true,
        trim:true,
        default:"sales"},
    description:{type:String,default:"No description"},
    // userId:{type:String,default:"",unique:true},
    deletedAt:{type:Date,default:null}
},{timestamps:true});

let Transaction;

try {
    Transaction = mongoose.model('Transaction');
} catch {
    Transaction = mongoose.model('Transaction', transactionSchema);
}

export default Transaction;

// const Transaction = mongoose.model("Transaction",transactionSchema);

// export default Transaction;