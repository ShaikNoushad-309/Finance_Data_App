import jwt from "jsonwebtoken";
import User from "../models/User.js";

const roleMiddleware = (...roles) => {

return async (req, res, next) => {
    const {token} = req.cookies;
    if(!token) return res.status(401).json({success:false,message:"Please login to access this page"});
    try{
        const decodedToken = await jwt.verify(token,process.env.JWT_SECRET);
        const {id} = decodedToken;
        if(!id) return res.json({success:false,message:"Unauthorized user"});

        const user =  await User.findById(id).select("-password");
        // if(user.role !== "admin") return res.status(401).json({success:false,message:"Access denied, only admin can access this page"});

        if(!roles.includes(user.role)) return res.status(401).json({success:false,message:"Access denied, only admin can access this page"});
        req.user = user;
        next();
    }catch(err){
        res.status(401).json({success:false,message:"Please login to access this page"});
    }
}
}

export default roleMiddleware;