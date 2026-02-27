const path = require('path');

const dotenv = require('dotenv');
const express = require('express');
const morgan = require('morgan');
const cors = require('cors');
var compression = require('compression')

dotenv.config({path : 'config.env'});
const ApiError = require('./utills/apiError');
const globalError = require('./middleware/errorMiddleware');
const dbConnection = require('./config/database');
const mountRoutes = require('./routes')

//connect db
dbConnection();

//express app
const app  = express();

// enable other domains to access your application
app.use(cors());
// app.options('*', cors());

// compress all response
app.use(compression());

//middleware
app.use(express.json());

app.use(express.static(path.join(__dirname,'uploads')));


if(process.env.NODE_ENV === "development"){
    app.use(morgan('dev'));
    console.log(`node : ${process.env.NODE_ENV}`);
}

// mount Routes
mountRoutes(app);

app.use((req,res,next)=>{
    next(new ApiError(`can't found this route ${req.originalUrl}`, 404));
});

// Global error handling middleware for express
app.use(globalError);

const PORT = process.env.PORT || 8000;
const server = app.listen(PORT , ()=>{
    console.log(`App running on PORT ${PORT}`);
});

//handled rejection outside express
process.on('unhandledRejection' , (err)=>{
    console.error(`UnhandledRejection Errors: ${err.name} | ${err.message}`);
    server.close(()=>{
        console.error(`shutting down....`);
        process.exit(1);
    });
});