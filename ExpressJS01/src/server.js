require('dotenv').config();

//import các ngôn ngôn cán dùng
const express = require('express'); //commonjs
const configViewEngine = require('./config/viewEmgine');
const apiRoutes = require('./routes/api');
const connection = require('./config/database');
const cors = require('cors');
const { getHomepage } = require('./controllers/homeController');
const app = express();
const productRoutes = require('./routes/productRoutes');
const { initElasticsearchIndex } = require('./controllers/productController');
//cấu hình port, nếu tim thay port trong env, khong thi tra ve 8888
const port = process.env.PORT || 8888;

app.use(cors());//config cors
app.use(express.json()); //config req.body cho json
app.use(express.urlencoded({ extended: true })); // for form data
configViewEngine(app); //config template engine
app.use(async (req, res, next) => {
  await initElasticsearchIndex();
  next();
});
const webAPI = express.Router();
webAPI.get("/", getHomepage);
app.use("/api", webAPI);
//khai báo route cho API
app.use('/v1/api/', apiRoutes);
app.use('/api/products', productRoutes);
(async () => {
    try {
        //kết nối database using mongoose
        await connection();

        //lắng nghe port trong env
        app.listen(port, () => {
            console.log(`Backend Nodejs App listening on port ${port}`);
        });
    } catch (error) {
        console.log(">> Error connect to DB: ", error);
    }
})();