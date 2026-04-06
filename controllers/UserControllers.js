import User from "../models/User.js";


export const getUsers = async (req, res) => {
    try{
        const users = await User.find({deletedAt:null});
        return res.status(200).json({success:true,message:"Users fetched successfully",users});
    }catch(err){
        return res.status(400).json({success:false,message:`Error while fetching users: ${err.message}`});
    }
}

export const getDeletedUsers = async (req, res) => {
    try{
        const users = await User.find({deletedAt:{$ne:null}});
        return res.status(200).json({success:true,message:"Users fetched successfully",users});
    }catch(err){
        return res.status(400).json({success:false,message:`Error while fetching users: ${err.message}`});
    }
}

export const getActiveUsers = async (req, res) => {
    try{
        const users = await User.find({deletedAt:null,isActive:true});
        return res.status(200).json({success:true,message:"Users fetched successfully",users});
    }catch(err){
        return res.status(400).json({success:false,message:`Error while fetching users: ${err.message}`});
    }
}

export const getInActiveUsers = async (req, res) => {
    try{
        const users = await User.find({deletedAt:{$ne:null},isActive:false});
        return res.status(200).json({success:true,message:"Users fetched successfully",users});
    }catch(err){
        return res.status(400).json({success:false,message:`Error while fetching users: ${err.message}`});
    }
}

export const toggleAccount = async (req, res) => {
    const {userId} = req.params;
    try{
        const user = await User.findById(userId);
        user.isActive = !user.isActive;
        user.save();
        return res.status(200).json({success:true,message:"Account status toggled successfully"});
    }catch(err){
        return res.status(400).json({success:false,message:`Error while toggling account status(active/inActive): ${err.message}`});
    }
}

// ==== Implementing safe delete of user account =========
export const deleteUser = async (req, res) => {
    const {userId} = req.params;
    try{
        const user = await User.findById(userId);
        // user.isActive = false;
        user.deletedAt = Date.now();
        user.save();
        return res.status(200).json({success:true,message:"Account safely deleted successfully"});
    }catch(err){
        return res.status(400).json({success:false,message:`Error while safe deleting account: ${err.message}`});
    }
}

//  Facilitating admin to change roles of the users
export const updateUserRole = async (req, res) => {
    const {userId} = req.params;
    try{
        const user = await User.findById(userId);
        // user.isActive = false;
        if(user.role === "admin") return res.status(400).json({success:false,message:"Admin cannot be promoted to another role"});
        if(user.role === "user") user.role = "analyst";
        else user.role = "admin";
        user.save();
        return res.status(200).json({success:true,message:"Promoted the role to next stage successfully"});
    }catch(err){
        return res.status(400).json({success:false,message:`Error while updating the user role: ${err.message}`});
    }
}

export const recoverUser = async (req, res) => {
    const {userId} = req.params;
    try{
        const user = await User.findById(userId);
        // user.isActive = false;
        if(user.deletedAt === null) return res.status(400).json({success:false,message:"Account is not deleted"});
        user.deletedAt = null;
        user.save();
        return res.status(200).json({success:true,message:"Account recovered successfully"});
    }catch(err){
        return res.status(400).json({success:false,message:`Error while recovering account: ${err.message}`});
    }
}
