const express=require("express");
const path=require('path')//buildin for ejs


const {connectToMongoDB}=require("./connect")

const urlRoute = require("./routes/url");
const StaticRoute =require("./routes/staticRouter")
const userRoute = require("./routes/user")  ///auth route (11.00)

const URL = require("./models/url");

const app=express();
const PORT=8001;

connectToMongoDB('mongodb://localhost:27017/short-url')
.then(()=> console.log('mongodb connected'))

app.set("view engine", "ejs");///ejs
app.set("views", path.resolve("./views"));

app.get("/test", async (req,res)=>{
    const allUrls=await URL.find({});
    return res.render("home");
});


app.use(express.json());//middleware (15.00-16.00 min )
app.use(express.urlencoded({ extended: false }))

app.use("/url", urlRoute);
app.use("/", StaticRoute);///ejs
app.use("/user",userRoute); /// auth route (11 min)

app.get('/:shortId', async(req, res)=>{
    const shortId= req.params.shortId;
     const entry =await URL.findOneAndUpdate(
    {
        shortId
    },
    {
        $push:{
        visitHistory: { timestamp: Date.now() },            },
    }
);
 if (!entry) {
         // If no record is found, show a 404 page or error message
         return res.status(404).send(`Short URL '${shortId}' not found`);
         // Or: return res.render("404", { shortId });
  }

res.redirect(entry.redirectURL);
});

app.listen(PORT, ()=>console.log(`server statred at port : ${PORT}`));