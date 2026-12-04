const mysql = require("mysql2");

const db = mysql.createConnection({
    host: process.env.DB_HOST,
    user: process.env.DB_USER,
    password: process.env.DB_PASSWORD,
    database: process.env.DB_NAME
});

db.connect((err) => {
    if (err) {
        console.error("MYSQL ERROR:", err);
        console.error("ERROR CODE:", err.code);
        console.error("ERROR MESSAGE:", err.message);
        return;
    }

    console.log("MySQL Database Connected!");
});

module.exports = db; 