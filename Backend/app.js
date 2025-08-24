const express = require('express')
const app = express();
const CORS = require('cors');
const EmailDetails = require("./Routes/EmailDetailsRoute")
const StudentDetail = require("./Routes/StudentDetail")
const FormatDetails = require("./Routes/FormateDetails");
const StaffDetails = require('./Routes/staffdetails')
const HodDetails = require("./Routes/hoddetails")
const AdminDetails = require("./Routes/admindetails")
const StatusDetails = require("./Routes/StatusRoute")
app.use(express.json());
app.use(CORS());

app.use(EmailDetails);
app.use(StudentDetail);
app.use(FormatDetails);
app.use(StaffDetails);
app.use(HodDetails);
app.use(AdminDetails);
app.use(StatusDetails)
const PORT = 5000;
app.listen(PORT,()=>{
    console.log(`The server running on http://localhost:${PORT}`);
})