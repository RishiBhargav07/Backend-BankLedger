const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');

const userSchema = new mongoose.Schema({
    username: {
        type: String,
        unique: [true, 'Username must be unique'],
        required: true,
    },
    email:{
        type:String,
        required:true, 
    },
    password:{
        type:String,
        required:true,  
    },
    systemUser:{
        type: Boolean,
        default: false,
        immutable: true,
        select:false
    }
});

userSchema.pre('save', async function() {
    if (!this.isModified('password')) {
        return;
    }

    const hash = await bcrypt.hash(this.password, 10);
    this.password = hash;
});

userSchema.methods.comparePassword = async function(password) {
    return await bcrypt.compare(password, this.password);
}

const userModel = mongoose.model('Users', userSchema);

module.exports = userModel;