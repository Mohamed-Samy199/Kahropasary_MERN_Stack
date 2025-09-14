import { Router } from "express";
import { auth, roles } from "../../Middelware/authuntication.js";
import { asyncHandle } from "../../Utils/errorHandle.js";
import { addNopatgyia, nopatgyiaModule, updateNopatgyia } from "./Nopatgia.controller.js";


const nopatgyiaRouter = Router();

nopatgyiaRouter.get("/" , auth(Object.values(roles)) , asyncHandle(nopatgyiaModule));
nopatgyiaRouter.post("/", auth(Object.values(roles)) , asyncHandle(addNopatgyia));
nopatgyiaRouter.patch("/:nopatgyiaId/:officeManoob/:officeFog/:officeKhafef", auth(Object.values(roles)) , asyncHandle(updateNopatgyia));


export default nopatgyiaRouter;