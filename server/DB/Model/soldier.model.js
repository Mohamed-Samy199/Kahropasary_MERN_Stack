import mongoose, { Schema, Types, model } from "mongoose";

const soldierSchema = new Schema({
        name: {type : String, required: true},
        phone: {type : String, required: true},
        currentCamera: { type: Types.ObjectId, ref: "Camera" }
}, {
    timestamps: true,
});



const soldierModel = mongoose.models.Soldier || model('Soldier', soldierSchema);
export default soldierModel;