const mariadb = require('mariadb');
const pool = mariadb.createPool({
    host: process.env.DB_HOST,
    user: process.env.DB_USER,
    password: process.env.DB_PASSWORD,
    database: process.env.DB_DATABASE,
    connectionLimit: 5
});

async function init(){
    pool.execute(
        "CREATE TABLE IF NOT EXISTS Users ("+
        "UserID UUID NOT NULL," +
        "Name TEXT NOT NULL," +
        "CardID TEXT," +
        "PasswordHash BINARY(32) NOT NULL" +
        ");"
    )
    pool.execute(
        "CREATE TABLE IF NOT EXISTS Checkin ("+
        "UserID UUID NOT NULL," +
        "Timestamp TIMESTAMP NOT NULL," +
        "Checkin BOOLEAN NOT NULL" +
        ");"
    )
}



module.exports = {
    init
}