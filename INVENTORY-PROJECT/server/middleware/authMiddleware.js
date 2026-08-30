import User from "../models/User.js";
import jwt from "jsonwebtoken";

const authMiddleware = async (req, res, next) => {
    try {
        const token = req.headers.authorization.split(" ")[1];
        if(!token){
            return res.status(401).json({success : false, message: "No token provided"});
        }

        let decoded;
        try {
            decoded = jwt.verify(token, process.env.JWT_SECRET);
        } catch (jwtError) {
            if (jwtError.name === "TokenExpiredError") {
                return res.status(401).json({ success: false, message: "Session expired, please log in again" });
            }
            return res.status(401).json({ success: false, message: "Invalid token" });
        }

        const user = await User.findById({_id: decoded.id});

        if(!user) {
            return res.status(401).json({ success: false, message: "User not found"});
        }

        req.user = user;
        next();
    }

    catch(error){
        console.error("Error in authMiddleware", error);
        return res.status(500).json({ success: false, message: "Internal server error in middleware"});
    }
}

export default authMiddleware;