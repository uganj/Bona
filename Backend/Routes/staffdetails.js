require('dotenv').config();
const express = require('express');

const jwt = require('jsonwebtoken');

const pool = require("../db")
const bodyParser = require('body-parser');
const router = express.Router()
const secretKey = "efg"
router.use(bodyParser.json())
router.post('/tut-login', async (req, res) => {
    const { staffId, password } = req.body;
   
    try{
        const result = await pool.query('SELECT * FROM tut_details WHERE staff_id = $1', [staffId]);
        const user = result.rows[0];
    if (!user) return res.status(400).json({ message: 'User not found' });

    const isMatch = (password === user.password);
   
    if (!isMatch) return res.status(400).json({ message: 'Invalid credentials' });
    
    const token = jwt.sign({ staffId: user.staff_id }, secretKey);
 
    res.status(201).json({ token, staffname:user.staffname });
    }catch(err){
        res.status(404).json({message:"error"});
        console.log(err);
    }
    
});

router.post('/bonafide-requests', async (req, res) => {
   const {staffname,staffId} = req.body;
   if(!staffname || !staffId){
    return res.status(410).json({message:"input is not defined"})
   }
   try{
    const students  = await pool.query('select regno,name from public.studentdetails where tutor = $1',[staffname])
   
    if(students.rows.length === 0){
        return res.status(404).json({message:"No data found"})
    }
    for(const student of students.rows){
        
        const {regno,name} = student;
       
        const bonafideDetails = await pool.query('select b_name from public.formatval where regno = $1',[regno])
        if(bonafideDetails.rows.length > 0){
           for(const bonafide of bonafideDetails.rows){
            const {b_name} = bonafide;
            const existing = await pool.query('select 1 from tut_bonafide where std_reg_no = $1 and bonafide_name = $2',[regno,name])
            if(existing.rows.length === 0){
                await pool.query('insert into tut_bonafide(staffname,std_reg_no,staff_id,bonafide_name,std_name) values ($1,$2,$3,$4,$5)',[staffname,regno,staffId,b_name,name])
            }
            
           }
        }
    }
    const result = await pool.query('select * from tut_bonafide where acceptance = $1',[false])
    if(result.rows.length > 0){
        res.status(200).json(result.rows);
    }
   }catch(err){
    return res.status(404).json({message:"error occured success"})
   }
});
router.put("/status-check",async(req,res)=>{
    const {bonaFideregno} = req.body;
   
    try{
        const result = await pool.query("update public.tut_bonafide set acceptance = $1 where std_reg_no = $2 RETURNING *",[true,bonaFideregno]);
        if(result.rowCount > 0){
            
            res.status(200).json({message:"accepted successfully"});
        }
        else{
            res.status(404).json({ message: "No matching record found to update" });
        }
        

    }catch(err){
        return res.status(404).json({message:"error"})
    }
})
router.delete("/table-delete/:bonaFideregno",async(req,res)=>{
    const{bonaFideregno} = req.params;
    try{
        const data = await pool.query('delete from public.tut_bonafide where std_reg_no = $1',[bonaFideregno])
        if(data.rows.length > 0){
            res.status(200).json({message:"successfully deleted"});
        }
        else{
            res.status(201).json({message:"no rows to be deleted"});
        }
        
    }catch(err){
        return res.status(404).json({message:"error"})
    }
})

module.exports = router;
