import express, { application } from "express";
import { connectDB } from "./lib/db.js";

import "dotenv/config";
import cors from "cors";
import dns from "node:dns";
import User from './models/user.model.js';
import messageRoutes from "./routes/message.route.js"

import clerkWebhooks from "./webhooks/clerk.webhook.js"
import authRoutes from "./routes/auth.route.js";
import job from "./lib/cron.js";
import { clerkMiddleware } from "@clerk/express";
// dns.setServers(["1.1.1.1", "8.8.8.8"]);
 
import fs from 'fs';
import path from 'path';
import clerkWebhook from "./webhooks/clerk.webhook.js"
import { server } from "./lib/socket.js";

// const app = express();
const PORT =process.env.PORT;
const FRONTEND_URL =process.env.FRONTEND_URL;
const publicDir=path.join(process.cwd(),"public");

// Middleware
app.use("/api/webhooks/clerk", express.raw({type:"application/json"}), clerkWebhook)

app.use(express.json())
app.use(cors({origin:FRONTEND_URL,credentials:true}));
app.use(clerkMiddleware());

// GET route
app.get("/health", (req, res) => {
    // const {message,image,video}=req.body;
    res.status(200).json({ok:true});
});

app.get("/api/auth",authRoutes);
app.get("/api/messages",messageRoutes)

//if the public directory exists, serve the static files
//this is for the production build

if(fs.existsSync(publicDir)){
app.use(express.static(publicDir));
app.get("/{*any}", (req,res,next)=>{
    res.sendFile(path.join(publicDir,"index.html"), (err)=>next(err));
})
}
const startServer = async () => {
    try {
        await connectDB();

        server.listen(PORT, () => {
            console.log("Server is running on PORT", PORT);
            job.start();
        });

    } catch (error) {
        console.error("Database connection failed:", error.message);
        process.exit(1);
    }
};

startServer();



