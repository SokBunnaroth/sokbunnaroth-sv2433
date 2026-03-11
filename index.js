const express = require("express");
require('dotenv').config();
const axios=require ("axios");
// const PORT = 4000;
const app = express();
const path = require("path");
const bodyParser = require("body-parser");
const fs = require("fs");
const FormData= require("form-data")


//access to folder public
app.use(express.static(path.join(__dirname,"public")));

// Data support text UNICODE
app.use(bodyParser.urlencoded({ extended: true }));
app.use(bodyParser.json());

///Get welcomem to Node JS
app.get('/',(req,res)=>{
    // res.send("Welcome to NodeJs conncet HTML Form ");
    res.sendFile(path.join(__dirname,'public','index.html'))
})


//start up server node js
//  app.listen(PORT,()=>{
// console.log(`Server is running with
//     http://localhost:${PORT}`);


//  });
 //check Verified BOT_TOKEN and CHAT_ID in .env file
if(!process.env.BOT_TOKEN || !process.env.CHAT_ID){
    console.log("Invalid BOT TOKEN OR CHAT ID");
}else{
    console.log("Successfully Verified BOT TOKEN AND CHAT ID");
    console.log("BOT_TOKEN: ",process.env.BOT_TOKEN);
    console.log("CHAT_ID: ",process.env.CHAT_ID)
};

//check connection Telegram BOT
async function checkTelegram(){
    try{
        const response =await axios.get(

            `https://api.telegram.org/bot${process.env.BOT_TOKEN}/getMe`
        );
        if (response .data.ok){
            console.log("Telegram bot has connected succesfully!");
            console.log("Botname: ",response.data.result.username);
        }
        axios.post(`https://api.telegram.org/bot${process.env.BOT_TOKEN}/sendMessage`,
            {
                chat_id:process.env.CHAT_ID,
                text:'welcome to Telegrambot'
            }
        ).then(()=>console.log("Message send to telegrambot successfully!"))
    }catch(error){
        console.log("NodeJS cannot connected to Telgram Bot");
    }
}

// 📸 Function to send image to Telegram (FIXED VERSION)
async function sendImageToTelegram(imagePath, caption = "") {
  try {
    // Get the absolute file path
    const absolutePath = path.join(__dirname, "public", imagePath);

    // Check if file exists
    if (!fs.existsSync(absolutePath)) {
      console.log("❌ Image file not found:", absolutePath);
      return { success: false, message: "Image file not found" };
    }

    // Create form data
    const formData = new FormData();
    formData.append("chat_id", process.env.CHAT_ID);
    formData.append("photo", fs.createReadStream(absolutePath));
    formData.append("caption", caption);

    // Send photo using multipart/form-data
    const response = await axios.post(
      `https://api.telegram.org/bot${process.env.BOT_TOKEN}/sendPhoto`,
      formData,
      {
        headers: formData.getHeaders(),
      },
    );

    if (response.data.ok) {
      console.log("✅ Image sent to Telegram successfully!");
      return { success: true, message: "Image sent successfully" };
    } else {
      console.log("❌ Failed to send image:", response.data);
      return { success: false, message: "Failed to send image" };
    }
  } catch (error) {
    console.log(
      "❌ Error sending image:",
      error.response?.data || error.message,
    );
    return { success: false, message: "Failed to send image" };
  }
}



//call function checkTelegramBOT
checkTelegram();



//Handle form submission
app.post("/sent",async(req,res)=>{
    const {
        fullname,
        email,
        position,
        description
    }=req.body;
    const message=`
    ************SEND NOTIFICATION************
    FullName:${fullname},
    Email:${email},
    Position:${position},
    Description:${description}
    ******************************************
    `;
    try{
       axios.post(
            `https://api.telegram.org/bot${process.env.BOT_TOKEN}/sendMessage`
            ,
                {
                    chat_id:process.env.CHAT_ID,
                    text:message,
                    parse_mode:"Markdown"
                }
            );
            //create function send texts and images
            await sendImageToTelegram
            ("/Image/3.jpg",
                "Thanks for sending your image");
            return res.send("Input text on form sent to telegram successfully!");
            ;
    }catch(error) {
        res.send("Message sent to Telegram Error!"); }
});
module.exports=app;
