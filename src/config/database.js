const mongoose = require('mongoose');



async function connectDB() {

try{
    await mongoose.connect(process.env.MONGO_URI)
   console.log('MongoDB connected to the database');
    }
catch(err){
        console.error(err.message);
    }
}

module.exports = connectDB; 