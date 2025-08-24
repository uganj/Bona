const express = require('express');
const router = express.Router();
const pool = require("../db");

router.post("/bonafide-status", async (req, res) => {
  const { email } = req.body;

  if (!email) {
    return res.status(408).json({ message: "Input is undefined" });
  }

  try {
    console.log(email);

  
    const studentdet = await pool.query("SELECT * FROM public.studentdetails WHERE email = $1", [email]);
    if (studentdet.rows.length === 0) {
      return res.status(404).json({ message: "Student not found" });
    }

    const student = studentdet.rows[0];
    console.log(student.regno);
    // 2. Get all bonafide names for this student
    const bonafidename = await pool.query('SELECT * FROM public.formatval WHERE regno = $1', [student.regno]);
    const bonafideNames = bonafidename.rows;

    if (bonafideNames.length === 0) {
      return res.status(404).json({ message: "Bonafide not found" });
    }

    // 3. Loop through each bonafide name and insert/update
    for (const bonafide of bonafideNames) {
      const data = await pool.query(
        'SELECT 1 FROM public.bonafides WHERE std_reg = $1 AND bonafide_name = $2',
        [student.regno, bonafide.b_name]
      );

      if (data.rows.length === 0) {
        console.log(`Inserting new bonafide record: ${bonafide.b_name}`);
        await pool.query(
          'INSERT INTO bonafides (std_reg, student_name, bonafide_name, tutor_name, email) VALUES ($1, $2, $3, $4, $5)',
          [student.regno, student.name, bonafide.b_name, student.tutor, email]
        );
      } else {
        console.log(`Updating existing bonafide record: ${bonafide.b_name}`);

        const tutStat = await pool.query(
          'SELECT * FROM tut_bonafide WHERE bonafide_name = $1 AND std_reg_no = $2',
          [bonafide.b_name, student.regno]
        );
        const hodStat = await pool.query(
          'SELECT * FROM hod_bonafide WHERE bonafide_name = $1 AND std_reg_no = $2',
          [bonafide.b_name, student.regno]
        );
        const AdmStat = await pool.query(
          'SELECT * FROM admin_bonafide WHERE bonafide_name = $1 AND std_reg_no = $2',
          [bonafide.b_name, student.regno]
        );

        const tut = tutStat.rows[0] || {};
        const HOD = hodStat.rows[0] || {};
        const Admin = AdmStat.rows[0] || {};

        await pool.query(
          'UPDATE bonafides SET tutor_status = $1, hod_status = $2, admin_status = $3 WHERE std_reg = $4 AND bonafide_name = $5',
          [
            tut?.acceptance ?? false,
            HOD?.acceptance ?? false,
            Admin?.acceptance ?? false,
            student.regno,
            bonafide.b_name
          ]
        );
      }
    }

    // 4. Return all bonafides for the student
    const result = await pool.query('SELECT * FROM public.bonafides WHERE std_reg = $1', [student.regno]);
    if (result.rows.length > 0) {
      console.log(result.rows);
      return res.status(200).json(result.rows);
    } else {
      return res.status(404).json({ message: "No bonafide records found" });
    }
  } catch (err) {
    console.error(err);
    return res.status(500).json({ message: "An error occurred while processing the request" });
  }
});

module.exports = router;
