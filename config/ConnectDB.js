import mongoose from "mongoose";


mongoose.connection.on("error", (error) => console.log(error));

mongoose.connection.on("connected", () => console.log("Connected to MongoDB"));

mongoose.connection.on("disconnected", () => console.log("Disconnected from MongoDB"));

const connectDB = () => mongoose.connect(process.env.MONGO_URI);

export default connectDB;