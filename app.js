if(process.env.NODE_ENV !== "production"){
    require("dotenv").config();
}

const express = require("express");
const app = express();
const path=require("path");
const mongoose = require("mongoose");
const dbUrl = process.env.ATLASDB_URL || "mongodb://127.0.0.1:27017/wanderlust";

const Listing = require("./models/listing.js");
const methodOverride=require("method-override");
const ejsMate=require("ejs-mate");
const ExpressError = require("./utils/ExpressError.js");
const session = require('express-session');

const flash = require("connect-flash");
const passport = require("passport");
const LocalStrategy = require("passport-local");
const User = require("./models/user.js");

const listingRouter = require("./routes/listings.js");
const reviewRouter = require("./routes/review.js");
const userRouter = require("./routes/user.js");

// app.get("/", (req, res) => {
//     res.send("Welcome to the Home Page!");
// });
async function main() {
    try {
        await mongoose.connect(dbUrl, {
            serverSelectionTimeoutMS: 5000,
        });
        console.log("connected to mongo db");

        app.listen(8080, () => {
            console.log("server is running on port 8080");
        });
    } catch (err) {
        console.log("Failed to connect to MongoDB.");
        console.log(err);
        process.exit(1);
    }
}
main();

app.set("view engine" , "ejs");
app.set("views" , path.join(__dirname,"views"));
app.use(express.urlencoded({extended :true}));
app.use(express.json()); // Add this line to parse JSON bodies
app.use(methodOverride("_method"));
app.engine("ejs" , ejsMate);
app.use(express.static(path.join(__dirname , "/public")));

const MongoStore = require('connect-mongo');

const store = MongoStore.create({
    mongoUrl: dbUrl,
    // crypto: {
    //     secret: process.env.SECRET
    // },
    touchAfter: 24 * 3600, // time period in seconds
});

store.on("error", (err) => {
    console.log("ERROR IN MONGO SESSION STORE", err);
});

const sessionOptions = {
    store: store,
    secret: process.env.SECRET,
    resave: false,
    saveUninitialized: true,
    cookie: {
        expires: Date.now() + 1000 * 60 * 60 * 24 * 7, // 1 week
        maxAge: 1000 * 60 * 60 * 24 * 7, // 1 week
        httpOnly: true,
        // secure: true, // Uncomment if using HTTPS
    },
};


app.use(session(sessionOptions));
app.use(flash());

app.use(passport.initialize());
app.use(passport.session());
passport.use(new LocalStrategy(User.authenticate()));

passport.serializeUser(User.serializeUser());
passport.deserializeUser(User.deserializeUser());

app.use((req, res, next) => {
    res.locals.success = req.flash("success");
    res.locals.error = req.flash("error");
    res.locals.currUser = req.user;
    next();
});


// app.get("/demouser", async (req, res) => {
//     let fakeUser = new User({
//         email: "student@gmail.com", 
//          username: "testuser" 
//         });
//         let registeredUser = await User.register(fakeUser, "helloworld");
//         res.send(registeredUser);
//     });


app.use("/listings", listingRouter);
app.use("/listings/:id/reviews", reviewRouter);
app.use("/", userRouter);

app.use((req, res, next) => {
    next(new ExpressError('Page Not Found', 404));
});

app.use((err, req, res, next) => {
    const { status = 500, message = 'Something went wrong' } = err;
    if (!res.headersSent) {
        res.status(status).render("error.ejs", { message });
    }
    // res.status(status).send(message);
});



// app.get("/testListing", async (req, res) => {
//     let sampleListing = new Listing({
//         title: "My new villa",
//         description: " by the beach",
//         price: 1200,
//         location: "calculate Goa",
//         country: "India",
//     });

//     await sampleListing.save();
//     console.log(("sample was saved"));
//     res.send("sucessful testing");

// });