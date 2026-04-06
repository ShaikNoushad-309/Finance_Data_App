import Transaction from "../models/Transaction.js";

export const createTransaction = async (req, res) => {
    const {amount,type,category,description} = req.body;

    try{
        await Transaction.create({amount,type,category,description});
        return res.status(200).json({success:true,message:"Transaction created successfully"});
    }catch(err){
        return res.status(400).json({success:false,message:`${err.message},ensure you enter valid data lowercased as well`});
    }

};

export const updateTransaction = async (req, res) => {
    const {amount,type,category,description,Id} = req.body;

    try{
        // Find record with specific Id and update the fields inputted
        const transaction = await Transaction.findOne({_id:Id});
        amount && (transaction.amount = amount);
        type && (transaction.type = type);
        category && (transaction.category = category);
        transaction.updatedAt = Date.now();
        description && (transaction.description = description);
        transaction.save();

        return res.status(200).json({success:true,message:"Transaction updated successfully"});
    }catch(err){
        return res.status(400).json({success:false,message:`Error while updating transaction: ${err.message}`});
    }
};

//  fetching records based on role,filters and sorting parameters
export const getTransactions = async (req, res) => {
    try{
    const {role} = req.user;
        console.log("Got GET request at getTransactions");
        console.log("Role:", role);

    const filters = {"deletedAt":null};
    let mySort="-createdAt";
    if(role !== "user"){
        const {from,to,type,category,sort} = req.query;
        if(sort) mySort = sort.toLowerCase();
        if(from) filters.createdAt = { ...filters.createdAt, $gte: new Date(from) };
        if(to)   filters.createdAt = { ...filters.createdAt, $lte: new Date(to) };
        if(type) filters.type = type;
        if(category) filters.category = category;
    }
        // Find record
        if(role === "user" ){
            console.log(filters);
            const transactions = await Transaction.find(filters);
            return res.status(200).json({success:true,message:"Transactions fetched successfully",transactions});
        }
        // if(role === "analyst"){
        //     const {userId} = req.user;
        //     const transactions = await Transaction.find({userId:userId});
        //     return res.status(200).json({success:true,message:"Transactions fetched successfully",transactions});
        // }

        console.log(filters);
        // console.log(typeof filters.startDate);
        const transactions = await Transaction.find(filters).sort(mySort);

        return res.status(200).json({success:true,message:"Transactions fetched successfully",transactions});
    }catch(err){
        return res.status(400).json({success:false,message:`Error while updating transaction: ${err.message}`});
    }
};

export const deleteTransaction = async (req,res)=>{
    const {transactionId} = req.params;
    try{
        // No need to do this,Since implementing soft delete
        // await Transaction.findByIdAndDelete(transactionId);

        await Transaction.findByIdAndUpdate(transactionId,{deletedAt:Date.now()},{new:true});
        return res.status(200).json({success:true,message:"Transaction deleted successfully"});
    }catch(err){
        return res.status(400).json({success:false,message:`Error while deleting transaction: ${err.message}`});
    }
}

export const searchTransactions = async (req, res) => {
    try {
        const { q } = req.query;

        const transactions = await Transaction.find({
            deletedAt: null,
            $or: [
                { category: { $regex: q, $options: "i" } },
                { type:     { $regex: q, $options: "i" } },
                { note:     { $regex: q, $options: "i" } }
            ]
        }).sort("-createdAt");

        return res.status(200).json({
            success: true,
            message: "Search results fetched successfully",
            count: transactions.length,
            transactions
        });
    } catch (err) {
        return res.status(400).json({
            success: false,
            message: `Error while searching transactions: ${err.message}`
        });
    }
};