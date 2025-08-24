require("dotenv").config();
const express = require("express");
const client = require("../db")
const bodyParser = require("body-parser");
const router = express.Router();

router.use(bodyParser.json())



router.post("/save-selection", async (req, res) => {
    const { selection,regno,name,fathername,year,dept,branch} = req.body;

    if (!selection || !regno || !name ||!year || !fathername || !dept || !branch) {
        return res.status(400).json({ error: "Selection is required" });
    }

    const date = new Date();
    let fromm = date.getFullYear();
    let too = fromm + 1;
    let academic = `${fromm}-${too}`; 
    
   
    let years = year.split("-");
    let startYear = Number(years[0]); 
    
  
    let calYear = (fromm - startYear) ;
    console.log(calYear)
    if (calYear === 4) {
        calYear = 0; 
    }
    
 
    let studyYear = "";
    if(calYear === 0){
        studyYear = "First Year";
    }
    if (calYear === 1) {
        studyYear = "First Year";
    } else if (calYear === 2) {
        studyYear = "Second Year";
    } else if (calYear === 3) {
        studyYear = "Third Year";
    } else if (calYear === 0) {
        studyYear = "Fourth Year";
    }
    

    let content = `  This is to certify that ${name} S/o ${fathername} is a bonafide student of 
    this college, studying in ${studyYear} ${branch} Degree in ${dept} during the 
    academic year ${academic}.
    
    This certificate is issued to enable him to apply for the ${selection}.`;
  
    
    try {
        
        const result = await client.query(
            "INSERT INTO formatval (b_name,regno,content) VALUES ($1,$2,$3) RETURNING *",
            [selection,regno,content]
        );
        const data = await client.query("select content from formatval where regno = $1",[regno])
        console.log(data.rows[0])
        res.status(200).json(data.rows[0]);
        
    } catch (error) {
        console.error(error);
        res.status(500).json({ error: "Database error" });
    }

});
router.post("/get-content",async(req,res)=>{
    const {reg_number} = req.body;
    if(!reg_number){
        return res.status(408).json({message:"input is undefined"});
    }
    try{
        const result = await client.query('select * from public.formatval where regno = $1',[reg_number]);
        if(result.rows.length > 0){
            console.log(result.rows[0])
            return res.status(200).json(result.rows[0])
        
        }
        else {
            return res.status(404).json({ message: "No data found" });
          }
    }catch(err){
        return res.status(404).json({message:"error found"})
    }
})
module.exports = router;

