import morgan from "morgan";
import authRouter from "./Modules/Auth/auth.router.js";
import { globalErrorHandle } from "./Utils/errorHandle.js";
import cors from "cors"
import chalk from "chalk";
import compression from "compression";
import cameraRouter from "./Modules/Camera/camera.router.js";
import DBConnect  from "../DB/connection.js";
import nopatgyiaRouter from "./Modules/Nopatgia/nopatgyia.router.js";


const initApp = (app, express) => {
    
    app.use(cors({}));
    app.use(express.json());
    app.use((req, res, next) => {
        console.log(chalk.red(req.header('origin')));
        next()
    })


    if (process.env.MOOD == "DEV") {
        app.use(morgan("dev"))
    } else {
        app.use(morgan("combined"))
    }

    // static file access
    app.get("/", (req, res) => {
        res.send("Camera");
    });
    // app.get("/persons" , (req , res , next) => {
    //     const query = `select * from api_person`
    //     connectionMysql.execute(query , (err , result , fields) => {
    //         return res.json({message : "Done" , result})
    //     })
    // })

    app.use("/auth", authRouter);
    app.use("/camera" , cameraRouter);
    app.use("/nopatgyia" , nopatgyiaRouter);
    


    app.all("*", (req, res, next) => {
        return res.status(404).json({ message: "In-valid Router - can not access this endPoint " + req.originalUrl });
    })

    
    app.use(compression());
    app.use(globalErrorHandle);
    DBConnect();
}

export default initApp;