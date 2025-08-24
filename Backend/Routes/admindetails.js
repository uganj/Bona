require('dotenv').config();
const express = require('express');
const cors = require('cors');
const jwt = require('jsonwebtoken');
const bcrypt = require('bcrypt');
const bodyParser = require('body-parser');

const router = express.Router();
const secretKey = "efg";
const pool = require("../db")
router.use(bodyParser.json());


router.post('/admin-login', async (req, res) => {
  const { adminId, password } = req.body;

  try {
    const result = await pool.query('SELECT * FROM admin_details WHERE admin_id = $1', [adminId]);
    const user = result.rows[0];

    if (!user) return res.status(400).json({ message: 'User not found' });

    const isMatch = (password === user.password);
    if (!isMatch) return res.status(400).json({ message: 'Invalid credentials' });

    const token = jwt.sign({ adminId: user.admin_id }, secretKey);
    res.status(200).json({ token });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Internal server error' });
  }
});


router.post('/bonafide-requests-admin', async (req, res) => {
  const {adminId} = req.body;
  if(!adminId){
    return res.status(403).json({message:"input is undefined"})
  }
  try{
    const details = await pool.query('select staffname,std_reg_no,bonafide_name from hod_bonafide where acceptance = $1',[true])
   
    if(details.rows.length === 0){
      return res.status(410).json({message:"no data found"})
    }
    for(const detail of details.rows){
      const {staffname,std_reg_no,bonafide_name} = detail;
     
      const existing = await pool.query("select 1 from admin_bonafide where std_reg_no  = $1 and bonafide_name = $2",[std_reg_no,bonafide_name])
      if(existing.rows.length === 0){
        await pool.query('insert into admin_bonafide(staffname,std_reg_no,admin_id,bonafide_name) values($1,$2,$3,$4)',[staffname,std_reg_no,adminId,bonafide_name]);
      }
    }
    const result = await pool.query('select * from admin_bonafide');
    console.log(result.rows)
    if(result.rows.length > 0){
      res.status(200).json(result.rows)
    }
  }catch(err){
    res.status(404).json({message:'error occured'})
  }
});


router.put("/status-check-admin", async (req, res) => {
  const { bonaFideregno } = req.body;

  try {
    await pool.query("UPDATE admin_bonafide SET acceptance = $1 WHERE std_reg_no = $2", [true, bonaFideregno]);
    res.status(200).json({ message: "Successfully accepted" });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "Error updating status" });
  }
});


router.delete("/table-delete-admin/:bonaFideregno", async (req, res) => {
  const { bonaFideregno } = req.params;

  try {
    const del = await pool.query("DELETE FROM admin_bonafide WHERE std_reg_no = $1", [bonaFideregno]);
    if(del.rows.length > 0){
      res.status(200).json({ message: "Successfully deleted" });
    }
    else{
      res.status(201).json({ message: "No remaining rows to  deleted" });
    }
    
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "Error deleting request" });
  }
});

module.exports = router;