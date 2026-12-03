import mongoose from "mongoose";

const connectDB = async () => {
    try {
        console.log("MongoDB-yə qoşulmağa çalışıram...");

        await mongoose.connect(process.env.MONGO_URI, {
            serverSelectionTimeoutMS: 10000,
        });

        console.log("MongoDB connected");
    } catch (error) {
        console.error("MongoDB connection error:");
        console.error(error);
        throw error;
    }
};

export default connectDB;