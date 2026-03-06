const express = require("express")
const mongoose = require("mongoose")
const bodyParser = require("body-parser")
const multer = require("multer")
const cors = require("cors")
const path = require("path")

const app = express()
app.use(bodyParser.json())
app.use(cors())
app.use("/uploads", express.static(path.join(__dirname, "public/uploads")))
app.use(express.static("public"))

// Настройка multer для фото
const storage = multer.diskStorage({
  destination: function(req,file,cb){
    cb(null,"public/uploads/")
  },
  filename: function(req,file,cb){
    cb(null, Date.now() + "-" + file.originalname)
  }
})
const upload = multer({storage: storage})

// Подключение к MongoDB
mongoose.connect("mongodb://localhost/newsDB")
  .then(() => console.log("MongoDB подключена"))
  .catch(err => console.log(err))

// Модель новости
const News = mongoose.model("News",{
  title: String,
  date: String,
  text: String,
  image: String
})

// Получить все новости
app.get("/news", async (req,res)=>{
  const news = await News.find().sort({date:-1})
  res.json(news)
})

// Добавить новость (с фото)
app.post("/news", upload.single("image"), async (req,res)=>{
  const {title, date, text} = req.body
  const image = req.file ? "/uploads/" + req.file.filename : ""
  const newsItem = new News({title,date,text,image})
  await newsItem.save()
  res.json(newsItem)
})

// Запуск сервера
app.listen(3000, ()=>{
  console.log("Server running on http://localhost:3000")
})
