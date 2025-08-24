const express = require('express');

const client = require("../db")
const router = express.Router();
require('dotenv').config();

router.post("/student-details",async (req,res)=>{
    const {regno,fatherName,email,dept,sec,name,number,date,year,branch,tutor} = req.body;
    console.log(tutor)
    if(!regno || !fatherName || !email || !dept || !sec || !name || !number || !date || !year || !branch || !tutor ){
        return res.status(400).json({message:'Data not recieved'})
    }
    
    try{
        const localDate = new Date(date)
        const formattedDate = localDate.toISOString().slice(0,16);
        console.log(formattedDate)
        const query = `
        INSERT INTO public.studentdetails 
        (regno, fathername, email, dept, sec, name, phoneno, dob, year,branch,tutor) 
        VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9,$10, $11) 
        RETURNING *`;
        
        const values = [regno,fatherName,email,dept,sec,name,number,formattedDate,year,branch,tutor]

        const data = await client.query(query,values)
      
        res.status(201).json({message:"data stored",user:data.rows[0]})
    }
    catch(err){
        console.log(err);
        res.status(500).json({message:"Data not stored"})
    }
})
router.post("/student-details-update",async (req,res)=>{
    const {regno,fatherName,email,dept,sec,name,number,date,year,branch,tutor} = req.body;

    if(!regno || !fatherName || !email || !dept || !sec || !name || !number || !date || !year || !branch || !tutor ){
        return res.status(400).json({message:'Data not recieved'})
    }
    
    try{
      
        const query = `
        update public.studentdetails 
        set fathername = $1,email = $2,dept = $3,sec = $4,name = $5,phoneno = $6,dob = $7,year = $8,branch = $9,tutor = $10 where regno = $11 RETURNING * `;
        
        const values = [fatherName,email,dept,sec,name,number,date,year,branch,tutor,regno]

        const data = await client.query(query,values)
        
      
        res.status(201).json({message:"data stored",user:data.rows[0]})
    }
    catch(err){
        console.log(err);
        res.status(500).json({message:"Data not stored"})
    }
})
router.get("/student-details/:fetchEmail",async(req,res)=>{
    const {fetchEmail} = req.params;
  
    if(!fetchEmail){
        return res.status(410).json({message:"input is undefined"})
    }
    try{
        const check = await client.query("select * from public.studentdetails where email = $1 ",[fetchEmail])
       
        if(check.rows.length>0){
            console.log(check.rows[0])
            return res.status(200).json(check.rows[0]);
        }
       
    }catch(err){
        return res.status(404).json({message:"error occured"})
    }
})
router.post("/regno-details",async(req,res)=>{
    const {staffname} = req.body;
   console.log(staffname)
    if(!staffname){
        return res.status(410).json({message:"input is undefined"});
    }
    try{
        const getDetails = await client.query(`select regno from public.studentdetails where tutor = $1`,[staffname]);
        if(getDetails.rows.length > 0){
           console.log(getDetails.rows)
            res.status(200).json(getDetails.rows);
        }
        
    }
    catch(err){
        return res.status(404).json({message:"error occured"})
    }
})
router.post("/get-details",async(req,res)=>{
    const {HodName} = req.body;
    if(!HodName){
        return res.status(410).json({message:"input is undefined"})
    }
    try{
        const hodDetails = await client.query('select regno from public.studentdetails where hod = $1',[HodName]);
        if(hodDetails.rows.length > 0){
            console.log(hodDetails.rows)
            res.status(200).json(hodDetails.rows);
        }
    }
    catch(err){
        return res.status(404).json({message:"error occured"})
    }
})
module.exports = router
