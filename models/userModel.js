const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');
const { bool } = require('sharp');
const userSchema = new mongoose.Schema(
    {
        name:{
            type:String,
            trim:true,
            required:[true,'name required']
        },
        slug:{
            type:String,
            lowercase:true
        },
        email:{
            type:String,
            required:[true,'email reqired'],
            unique:true,
            lowercase:true
        },
        phone:String,
        profileImg:String,
        password:{
            type:String,
            required:[true,'password required'],
            minlength:[6,'too short passwaord']
        },
        passwordChangedAt:Date,
        passwordResetCode:String,
        passwordResetExpired:Date,
        passwordResetVerified:Boolean,
        role:{
            type:String,
            enum:['user','manager','admin'],
            default:'user'
        },
        active:{
            type:Boolean,
            default:true
        },
        // child refrence (one to many)
        wishlist:[{
            type:mongoose.Schema.ObjectId,
            ref:'Product'
        }],
        addresses:[
            {
                id:{type:mongoose.Schema.Types.ObjectId},
                alias:String,
                details:String,
                phone:String,
                city:String,
                postalCode:String
            }
        ]

    },
    {timestamps:true}
);

userSchema.pre('save',async function(){
    if(! this.isModified('password')) return;
    this.password = await bcrypt.hash(this.password , 12);
})

const User =  mongoose.model('User',userSchema);

module.exports = User;

