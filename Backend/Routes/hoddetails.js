require('dotenv').config();
const express = require('express');
const cors = require('cors');
const jwt = require('jsonwebtoken');
const pool = require("../db")
const bodyParser = require('body-parser');
const { IoCompassOutline } = require('react-icons/io5');

const router = express.Router();
const secretKey = "efg";

router.use(bodyParser.json());




router.post('/hod-login', async (req, res) => {
  const { hodId, password } = req.body;

  try {
    const result = await pool.query('SELECT * FROM hod_details WHERE hod_id = $1', [hodId]);
    const user = result.rows[0];
    if (!user) return res.status(400).json({ message: 'User not found' });

    const isMatch = (password === user.password);
    if (!isMatch) return res.status(400).json({ message: 'Invalid credentials' });
   
    const token = jwt.sign({ hodId: user.hod_id }, secretKey);
    res.status(200).json({ token,HodDept:user.hod_dept ,HodName:user.hodname});
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Internal server error' });
  }
});


router.post('/bonafide-requests-hod', async (req, res) => {
  const {HodDept,hodId,HodName} = req.body;
  console.log(HodName)
  if(!HodDept || !hodId || !HodName){
    return res.status(410).json({message:"Input is undefined"})
  }
  try{
    const students = await pool.query('select regno from public.studentdetails where dept = $1',[HodDept])
    if(students.rowCount.length === 0){
      res.status(404).json({message:"no data found"})
    }
    for(const student of students.rows){
      const {regno} = student;
      console.log(regno)
      const StaffBona = await pool.query('select staffname,bonafide_name from tut_bonafide where std_reg_no = $1 and acceptance = $2',[regno,true])
     
      if(StaffBona.rows.length > 0){
        for(const details of StaffBona.rows){
          const {staffname,bonafide_name} = details;
          const existing = await pool.query('select 1 from hod_bonafide where std_reg_no = $1 and bonafide_name = $2',[regno,bonafide_name])
          if(existing.rows.length === 0){
            await pool.query('insert into hod_bonafide(staffname,std_reg_no,hodname,hod_id,bonafide_name) values ($1,$2,$3,$4,$5)',[staffname,regno,HodName,hodId,bonafide_name])
           
          }

        }
      }
    }
    const result = await pool.query('select * from hod_bonafide where acceptance = $1',[false])
    if(result.rows.length > 0){
      console.log(result.rows)
      res.status(200).json(result.rows)
    }
  }catch(err){
    return res.status(404).json({message:"error occured"})
  }
});

router.put("/status-check-hod", async (req, res) => {
  const { bonaFideregno } = req.body;

  try {
    const data = await pool.query("UPDATE hod_bonafide SET acceptance = $1 WHERE std_reg_no = $2 ", [true, bonaFideregno]);
    res.status(200).json({message:"accepted successfully"});
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "Error updating status" });
  }
});


router.delete("/table-delete-hod/:bonaFideregno", async (req, res) => {
  const { bonaFideregno } = req.params;

  try {
    await pool.query("DELETE FROM hod_bonafide WHERE std_reg_no = $1", [bonaFideregno]);
    res.status(200).json({ message: "Successfully deleted" });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "Error deleting request" });
  }
});


module.exports = router;