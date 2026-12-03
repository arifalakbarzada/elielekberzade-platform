import mongoose from "mongoose";
import dotenv from "dotenv";
import connectDB from "../config/db.js";
import PDF from "../models/Pdf.js";

dotenv.config();

const initializePdfOrder = async () => {
    try {
        await connectDB();

        const pdfs = await PDF.find()
            .sort({
                createdAt: -1,
                _id: -1
            })
            .select("_id title order");

        if (pdfs.length === 0) {
            console.log("Heç bir PDF tapılmadı.");
            return;
        }

        const operations = pdfs.map(
            (pdf, index) => ({
                updateOne: {
                    filter: {
                        _id: pdf._id
                    },
                    update: {
                        $set: {
                            order: index + 1
                        }
                    }
                }
            })
        );

        await PDF.bulkWrite(operations);

        console.log(
            `${pdfs.length} PDF üçün order uğurla yaradıldı.`
        );

        pdfs.forEach((pdf, index) => {
            console.log(
                `${index + 1}. ${pdf.title}`
            );
        });
    } catch (error) {
        console.error(
            "PDF order migration error:",
            error
        );
    } finally {
        await mongoose.connection.close();
        console.log("MongoDB connection closed.");
    }
};

initializePdfOrder();