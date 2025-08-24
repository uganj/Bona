const express = require('express')
const CORS = require('cors');
const bcrypt = require('bcrypt');
const nodemailer = require('nodemailer')
const jwt = require('jsonwebtoken')
const bodyParser = require("body-parser");
require('dotenv').config()
const client = require("../db")
const router = express.Router();
const secretKey = "abc";
router.use(bodyParser.json())
router.use(CORS());
const otpStorage = new Map();
const generateOTP = ()=>{
    return Math.floor(100000+Math.random()*900000).toString();
}


const sendOtpMail = async(toEmail,otp) =>{
    console.log("Sending OTP to:", toEmail); 
    console.log("OTP:", otp);
    const transporter = nodemailer.createTransport({
        service:'gmail',
        auth:{
            user:process.env.USER_EMAIL,
            pass:process.env.USER_PASS
        },
        logger:true,
        debug:true
    })
    
    const mailOptions = {
        from:process.env.USER_EMAIL,
        to:toEmail,
        subject:'Reset password OTP',
        text:`Your OTP : ${otp}`
    }
    await transporter.sendMail(mailOptions)
   
}
router.post("/signup",async(req,res)=>{
    try{
        const {name,email,password} = req.body;
        if(!name || !email || !password){
            res.status(410).json({message:"error"})
        }
        const hasPassword = await bcrypt.hash(password,10);
        const data = await client.query('insert into public.details (name,email,password) values ($1,$2,$3) RETURNING *',[name,email,hasPassword])
        console.log(data.rows[0]);
        res.status(201).json({message:"success",user:data.rows[0]});

    }
    catch(err){
        console.log(err);
        res.status(409).json({message:"user already exits"});
    }

})
router.post("/login",async(req,res)=>{
    try{
        const {email,password} = req.body;
        if(!email || !password){
            res.send(404).json({message:"error occured"})
        }
        const Query = "select * from public.details where email = $1";
        const value = [email];
        const data = await client.query(Query,value);
        const user = data.rows[0];
        const validatePass = await bcrypt.compare(password,user.password);
       if(!validatePass){
        console.log("not match")
       }
       if(validatePass){
        const expiresAt = Math.floor(Date.now()/1000)+60*60*24*90;
        const token = jwt.sign({email:user.email,exp:expiresAt},secretKey);
        res.status(201).send({token})
        console.log(token)
       }
       

    }catch(err){
        return res.status(404).json({ message: "User not found" });

    }
})
router.post('/send-email',async(req,res)=>{
    const {toEmail} = req.body;
    try{
        const otp = generateOTP();
        const expireAt = Date.now()+5*60*1000;
        otpStorage.set(toEmail,{otp,expireAt});
        await sendOtpMail(toEmail,otp)
        
        res.status(200).send("otp send successfully")
        console.log(`otp send from ${toEmail}:${otp}`);
    }
    catch(err){
        return res.status(500).json({meassage:'error sending otp'})
    }
})

router.post('/verify-pass',(req,res)=>{
    const {otp ,email} = req.body;
   console.log(email)
    try{
        if(!otp){
            return res.status(201).json({message:"Enter the otp"})
        }
        const storageData = otpStorage.get(email);
        if(!storageData){
            res.status(404).json({message:"There is not otp"})
        }
        const {otp: storedOtp,expireAt} = storageData;
        if(otp !== storedOtp){
            return res.status(404).json({message:"enter the correct otp"});
        }
        if(Date.now() > expireAt){
            otpStorage.delete(email);
            return res.status(410).json({message:"Expires"});
        }
        otpStorage.delete(email);
        return res.send(200).json({message:"OTP verified successfully"})

    }catch(err){
        console.log(err)
    }
})
router.post('/update-pass',async(req,res)=>{
    const {email,changePass} = req.body;
    try{
        if(!email || !changePass){
            return res.status(404).json({message:"error occured"})
        }
        const querie = 'update public.details set password = $1 where email = $2 RETURNING *'
        const hashPassword = await bcrypt.hash(changePass,10);
        const values = [hashPassword,email]
        const data = await client.query(querie,values)
        console.log(data.rows[0]);
        res.status(200).json({message:'Updated sucessfully',user:data.rows[0]});
    }
    catch(err){
        return res.status(404).json({message:'error'})
    }
})
router.post("/email-check",async(req,res)=>{
    const {email_id} = req.body;
    try{
        const data = await client.query('select email from public.details where email = $1',[email_id])
        if(data.rows.length > 0){
            return res.status(200).json({message:"User exits"})
        }
        else{
            return res.status(404).json({message:"User not exits"})
        }
    }catch(err){
        return res.status(500).json("some error")
    }
})
module.exports = router;