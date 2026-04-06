import jwt from "jsonwebtoken";


const authMiddleware = async (req, res, next) => {
    // console.log("Cookies in Middleware: ",req.cookies);
    try{
        const {token} = req.cookies;
        console.log("Token: ",token);
        if(!token) return res.status(401).json({success:false,message:"Please login to access this page"});
        const decodedToken = await jwt.verify(token,process.env.JWT_SECRET);
        const {id} = decodedToken;
        console.log("Id in Middleware:",id);
        if(!id) return res.json({success:false,message:"Please login to access this page"});
        req.user = {userId:id};
        next();
    }catch(err){
        res.status(401).json({success:false,message:"Please login to access this page"});
    }
}

export default authMiddleware;