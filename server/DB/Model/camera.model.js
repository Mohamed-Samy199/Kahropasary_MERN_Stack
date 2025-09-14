import mongoose, { Schema, Types, model } from "mongoose";


const cameraSchema = new Schema({
    name : {
        type : String,
        required: [true, 'name is required'],
    },
    kilo: {
        type : Number,
        required : true
    },
    cameraIp : {
        type : String,
        required : true
    },
    fual : Number,
    fualOutsideGenerator : Number,
    fuelPercentageInGenerator : Number,
    isGeneratorOn  : {
        type : Boolean,
        default : false
    },
    company: String,
    leader: String,
    soldiers: [
        {
            soldierId: { type: Types.ObjectId, ref: "Soldier", unique: true },
            cameraId: { type: Types.ObjectId, ref: "Camera" } 
        }
    ],
    generatorLog: [
        {
            action: String, // "start" أو "stop"
            timestamp: Date,
            duration: Number, // المدة بالدقائق
            fuelConsumed: Number, // كمية الوقود المستهلكة باللترات
        },
    ],
    // إضافة حقل لتسجيل مستوى الوقود عند بداية التشغيل
    fuelAtStart: Number,
    phone: String,
    openingTime : { type: String, default: null },
    closingTime : { type: String, default: null },
    createBy: { type: Types.ObjectId, ref: "User", required: true },

}, {
    timestamps: true
});


const cameraModel = mongoose.model.Camera || model("Camera" , cameraSchema);
export default cameraModel;