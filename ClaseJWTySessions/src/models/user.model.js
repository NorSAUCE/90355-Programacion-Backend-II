import mongoose from "mongoose";

const userSchema = new mongoose.Schema({

  first_name: {
    type: String,
    required: true
  },

  last_name: {
    type: String,
    required: true
  },

  email: {
    type: String,
    required: true,
    unique: true,
    lowercase:true,
    trim:true
  },

  password: {
    type: String,
    required: true
  },

  role: {
    type: String,
    enum: ["user", "organizer", "admin"],
    default: "user"
  }

});

export default mongoose.model(
  "User",
  userSchema
);
/*Json*
{ "_id":"123",
  "first_name":"Ana",
  "last_name":"Perez",
  "email":"ana@mail.com",
  "password":"hash",
  "role":"user"
}*/