import mongoose, { Schema, model } from "mongoose";


const nopatgyiaSchema = new Schema({
    officeManoob : {
        type : String, 
        required : true
    },
    officeFog : {
        type : String,
        required : true
    },
    officeKhafef : {
        type : String, 
        required : true
    }
} , {
    timestamps : true
});

const nopatgyiaModel = mongoose.models.Nopatgyia || model("Nopatgyia" , nopatgyiaSchema);

export default nopatgyiaModel;