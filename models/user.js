const mongoose = require("mongoose");
const bcrypt = require('bcrypt'); 

const Schema = mongoose.Schema;

const userSchema = new Schema({
   email: {
     type: String,
     require: true
   },
   password: {
    type: String,
    require: true
   },
   createdEvents: [
        {
            type: Schema.Types.ObjectId,
            ref: 'Event'
        }
   ],
   date:{
        type: Date,
        required: true
    }
});

module.exports = mongoose.model('User', userSchema);