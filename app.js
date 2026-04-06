import express from "express";
import cors from "cors";
import connectDB from "./config/ConnectDB.js";
import authRoutes from "./routes/authRoutes.js";
import transactionRoutes from "./routes/transactionRoutes.js";
import userRoutes from "./routes/userRoutes.js";
import dashboardRoutes from "./routes/dashboardRoutes.js";
import dotenv from "dotenv";
import cookieParser from "cookie-parser";

//  Loading env variables into process.env
dotenv.config();

const app = express();
const port = process.env.PORT || 3000;

app.use(express.json());
app.use(cookieParser());

// Connecting database for storing data
connectDB();
const allowedOrigins = [
    "http://localhost:5173",
    "http://localhost:5174",
    "http://localhost:3002",
    // All front-end url's that are to be allowd by cors
]

app.use(cors(
    {origin: allowedOrigins,credentials:true}
));

app.get("/", (req, res) => {
    res.send("This is the root route of the server");
});

app.get("/health", (req, res) => {
    res.json({success:true,message:"Checking health,Server is running fine"});
});

//  Routes categorized based on use cases
app.use("/api/auth",authRoutes);
app.use("/api/records",transactionRoutes);
app.use("/api/users",userRoutes);
app.use("/api/summary",dashboardRoutes);



app.listen(port, () => {
    console.log(`Server is running on port ${port}`);
});

