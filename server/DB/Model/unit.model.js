import mongoose, { Schema, model } from "mongoose";
import { unitConnection } from "../connection.js";

// Define schema
const unitSchema = new Schema({
  _id: { 
    type: Number, // Custom _id type as Number
    required: true
  },
  name: {
    type: String,
    required: [true, "User name is required"]
  },
  mil_no: {
    type: String,  // Use String to support possible leading zeros
    required: [true, "User mil_no is required"],
    unique: true
  },
  company_id: { 
    type: String, 
    default: null 
  },
  rank_id: { 
    type: String, 
    default: null 
  },
  type_id: { 
    type: String, 
    default: null 
  },
  image: { 
    type: String, 
    default: null 
  }
}, {
  timestamps: true,
  toJSON: { virtuals: true },
  toObject: { virtuals: true }
});

const unitConnections = await unitConnection();
// Define the model and associate it with the 'api_person' collection in 'quiz' DB
const unitModel = unitConnections.model('api_person', unitSchema, 'api_person'); // 'api_person' is the collection name in the 'quiz' database

export default unitModel;
