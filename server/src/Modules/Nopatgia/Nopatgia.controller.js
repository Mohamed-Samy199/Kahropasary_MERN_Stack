import nopatgyiaModel from "../../../DB/Model/nopatgia.model.js"

export const nopatgyiaModule = async (req, res, next) => {
    const nopatgyia = await nopatgyiaModel.find({});
    return res.status(200).json({ message: "Done", nopatgyia })
}
export const addNopatgyia = async (req, res, next) => {
    const { officeManoob, officeFog, officeKhafef } = req.body;

    if (!officeManoob || !officeFog || !officeKhafef) {
        return next(new Error("not register all data", { cause: 401 }))
    }
    const nopatgia = await nopatgyiaModel.create({ officeManoob, officeFog, officeKhafef });
    if (!nopatgia) {
        return next(new Error("can not update nopatgia", { cause: 400 }))
    }
    return res.status(200).json({ message: "Done", nopatgia });
}
export const updateNopatgyia = async (req, res, next) => {
    // const {} = req.params;
    const {nopatgyiaId ,  officeManoob, officeFog, officeKhafef } = req.params;
console.log(req.body);
    if (!officeManoob || !officeFog || !officeKhafef) {
        return next(new Error("not register all data", { cause: 401 }))
    }
    const nopatgia = await nopatgyiaModel.findByIdAndUpdate(nopatgyiaId, { officeManoob, officeFog, officeKhafef } , {new : true});
    if (!nopatgia) {
        return next(new Error("can not update nopatgia", { cause: 400 }))
    }
    return res.status(200).json({ message: "Done", nopatgia });
}