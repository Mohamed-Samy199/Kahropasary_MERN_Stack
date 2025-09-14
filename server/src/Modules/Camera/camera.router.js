import { Router } from "express";
import { asyncHandle } from "../../Utils/errorHandle.js";
import { addSoldier,addSoldierOnPoint, cameraMedule, createCamera, deleteSoldier, generateFuelReportExcel, 
    generateFuelReportForCameraPDF, generateFuelReportPDF, generateSoldierReportPDF, getAllSoldier, getCameraDetails, getGeneratorLogs, 
    getGeneratorUpdates, startGenerator, stopGenerator, updateCamera, updateFualOfCamera, updateSoldier, updateSoldierOnPoint } from "./camera.controller.js";
import { auth, roles } from "../../Middelware/authuntication.js";


const cameraRouter = Router();

cameraRouter.get("/" , asyncHandle(cameraMedule));
cameraRouter.get("/get-generator-updates/:cameraId", auth(Object.values(roles)) , asyncHandle(getGeneratorUpdates));
cameraRouter.get("/:_id/:name", asyncHandle(getCameraDetails));
cameraRouter.post("/add-camera", auth(Object.values(roles)) , asyncHandle(createCamera));
cameraRouter.put("/update-camera/:_id", asyncHandle(updateCamera));


cameraRouter.patch("/update-fual-camera/:cameraId/:fual/:fualOutsideGenerator", auth(Object.values(roles)) , asyncHandle(updateFualOfCamera));
cameraRouter.patch("/start-generator/:cameraId", auth(Object.values(roles)) , asyncHandle(startGenerator));
cameraRouter.patch("/stop-generator/:cameraId", auth(Object.values(roles)) , asyncHandle(stopGenerator));
cameraRouter.get("/start/stop/generator/:cameraId", auth(Object.values(roles)) , asyncHandle(getGeneratorLogs));

cameraRouter.patch("/generator/:cameraId" , asyncHandle(generateFuelReportForCameraPDF));
cameraRouter.patch("/generator" , asyncHandle(generateFuelReportPDF));
cameraRouter.post("/generator/exal" , asyncHandle(generateFuelReportExcel));

 
cameraRouter.post("/add-soldier/:name/:phone", auth(Object.values(roles)) , asyncHandle(addSoldier));
cameraRouter.get("/soldiers" , auth(Object.values(roles)) , asyncHandle(getAllSoldier));
cameraRouter.post("/soldier/point/:soldierId/:cameraId", auth(Object.values(roles)) , asyncHandle(addSoldierOnPoint));
cameraRouter.patch("/update-soldier/:soldierId",  asyncHandle(updateSoldier));
cameraRouter.delete("/delete-soldier/:soldierId", auth(Object.values(roles)) , asyncHandle(deleteSoldier));
cameraRouter.patch("/update-solider/point/:cameraId/:soldierId/:newCamera" , auth(Object.values(roles)) , asyncHandle(updateSoldierOnPoint));



cameraRouter.get("/generate-pdf" , asyncHandle(generateSoldierReportPDF))

export default cameraRouter; 