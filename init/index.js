const mongoose = require("mongoose");
const initData = require("./data.js");
const Listing = require("../models/listing.js");
const MONGO_URL = "mongodb://127.0.0.1:27017/wanderlust";

main()
    .then(() => {
        console.log("Connected to MongoDB");
    })
    .catch((err) => {
        console.error("MongoDB connection error:", err);
    });

async function main() {
    await mongoose.connect(MONGO_URL);
}

const initDB = async () => {
    try {
        await Listing.deleteMany({});
        const transformedData = initData.data.map((obj) => ({ ...obj, owner: "693ec025c7c1dec86812c53b" }));
        await Listing.insertMany(transformedData);
        console.log("Data was initialized");
    } catch (err) {
        console.error("Error initializing database:", err);
    }
};

initDB();
