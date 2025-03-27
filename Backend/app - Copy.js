const express = require('express')
const app = express();
const CORS = require('cors');
const EmailDetails = require("./Routes/EmailDetailsRoute")
const StudentDetail = require("./Routes/StudentDetail")
app.use(express.json());
app.use(CORS());

app.use(EmailDetails);
app.use(StudentDetail);
const PORT = 5000;
app.listen(PORT,()=>{
    console.log(`The server running on http://localhost:${PORT}`);
})