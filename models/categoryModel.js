const mongoose = require('mongoose');
//1-create schema
const categoryschema = new mongoose.Schema({
    name: {
        type: String,
        trim:true,      //removing leading and trailing whitespace
        required : [true ,'category required'],
        unique :[true,'category must be unique'],
        minlength:[3,'too short category name'],
        maxlength:[32,'too long category name']
    },
    // A and B ==> shopping.com/a-and-b
    slug :{
        type: String,
        lowercase:true
    },
    image:{
        type:String
    }
},{timestamps : true});

const setImageUrl = (doc)=>{
    if(doc.image){
        const imageUrl = `${process.env.BASE_URL}/cetegories/${doc.image}`;
        doc.image = imageUrl;
    }
};

categoryschema.post('init',(doc)=>{
    setImageUrl(doc);
});

categoryschema.post('save',(doc)=>{
    setImageUrl(doc);
});


//2-create model
const CategoryModel = new mongoose.model("Category" , categoryschema);

module.exports = CategoryModel;

