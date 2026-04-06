import Transaction from "../models/Transaction.js";

export const getTotalIncome = async (req,res) => {
    try{
        const TotalIncome = await calcTotalIncome();
        return res.status(200).json({success:true,message:"Total income fetched successfully",TotalIncome});
    }catch(err){
        return res.status(400).json({success:false,message:`Error while fetching total income: ${err.message}`});
    }
};

const calcTotalIncome = async ()=>{
    let TotalIncome = 0;
    try {
        const transactions = await Transaction.find({type: "income",deletedAt:null});
        transactions.forEach(transaction => {
            TotalIncome += transaction.amount;
        });
    }finally {
        return TotalIncome;
    }
}

const calcTotalExpenses = async ()=>{
    let TotalExpenses = 0;
    try {
        const transactions = await Transaction.find({type:"expense",deletedAt:null});
        transactions.forEach(transaction => {
            TotalExpenses += transaction.amount;
        });
    }finally {
        return TotalExpenses;
    }
}

export const getTotalExpenses = async (req,res) => {
    try{
        const TotalExpenses = await calcTotalExpenses();
        return res.status(200).json({success:true,message:"Total expenses fetched successfully",TotalExpenses});
    }catch(err){
        return res.status(400).json({success:false,message:`Error while fetching total expenses: ${err.message}`});
    }
}

export const getNetBalance = async (req,res) => {
    try{
        let balance = 0;
        const total_income = await calcTotalIncome();
        const total_expenses = await calcTotalExpenses();
        balance = total_income - total_expenses;
        return res.status(200).json({success:true,message:"Net balance fetched successfully",balance});
    }catch(err){
        return res.status(400).json({success:false,message:`Error while fetching net balance: ${err.message}`});
    }
}

export const categoryWiseTotal = async (req, res) => {
    try {
        const total = await Transaction.aggregate([
            {
                $match: {deletedAt:null},
            },
            {
                $group: {
                    _id: "$category",
                    total: { $sum: "$amount" }
                }
            }
        ]);
        console.log("Unfiltered aggregate:", total);

        console.log("Total: ", total);
        return res.status(200).json({
            success: true,
            message: "Category wise total fetched successfully",
            total
        });
    } catch (err) {
        return res.status(400).json({
            success: false,
            message: `Error while fetching category wise total: ${err.message}`
        });
    }
};

export const recentActivity = async (req,res) => {
  try{
      const records = await Transaction.find({deletedAt:null}).limit(20).sort("-createdAt");
      return res.status(200).json({success:true,message:"Recent activity fetched successfully",records});
  }catch(err){
      return res.status(400).json({success:false,message:`Error while returning recent activity: ${err.message}`});
  }
}

export const monthlyTrends = async (req, res) => {
    try {
        const trends = await Transaction.aggregate([
            {
                $match: { deletedAt: null }  // exclude soft-deleted records
            },
            {
                $group: {
                    _id: {
                        year:  { $year: "$createdAt" },
                        month: { $month: "$createdAt" }
                    },
                    income:   { $sum: { $cond: [{ $eq: ["$type", "income"] },   "$amount", 0] } },
                    expenses: { $sum: { $cond: [{ $eq: ["$type", "expense"] },  "$amount", 0] } }
                }
            },
            {
                $addFields: {
                    net: { $subtract: ["$income", "$expenses"] }
                }
            },
            {
                $sort: { "_id.year": 1, "_id.month": 1 }  // chronological order
            },
            {
                $project: {
                    _id: 0,
                    year:     "$_id.year",
                    month: {
                        $arrayElemAt: [
                            ["", "January", "February", "March", "April", "May", "June",
                                "July", "August", "September", "October", "November", "December"],
                            "$_id.month"
                        ]
                    },
                    income:   1,
                    expenses: 1,
                    net:      1
                }
            }
        ]);

        return res.status(200).json({
            success: true,
            message: "Monthly trends fetched successfully",
            trends
        });
    } catch (err) {
        return res.status(400).json({
            success: false,
            message: `Error while fetching monthly trends: ${err.message}`
        });
    }
};