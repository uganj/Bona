const express = require('express');

const {Client} = require('pg');
const router = express.Router();
require('dotenv').config();


const client = new Client({
    user:process.env.DB_USER,
    host:process.env.DB_HOST,
    database:process.env.STDB_NAME,
    password:process.env.DB_PASSWORD,
    port:process.env.DB_PORT
})
client.connect()
.then(()=>{
    console.log('studentpersonaldetails database connected')
}).catch((err)=>{
    console.error("studentpersonaldetails database disconnected",err)
})
router.post("/student-details",async (req,res)=>{
    const {regno,fatherName,email,dept,sec,name,number,date,year} = req.body;
    if(!regno || !fatherName || !email || !dept || !sec || !name || !number || !date || !year){
        return res.status(400).json({message:'Data not recieved'})
    }
    
    try{
        
        const query = `
        INSERT INTO public.studentdetails 
        (regno, fathername, email, dept, sec, name, phoneno, dob, year) 
        VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9) 
        RETURNING *`;
        
        const values = [regno,fatherName,email,dept,sec,name,number,date,year]

        const data = await client.query(query,values)
        console.log(data.rows[0]);
        res.status(201).json({message:"data stored",user:data.rows[0]})
    }
    catch(err){
        console.log(err);
        res.status(500).json({message:"Data not stored"})
    }
})
module.exports = router
