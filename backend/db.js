const sql = require("mssql/msnodesqlv8");

const config = {
    connectionString: "Driver={ODBC Driver 17 for SQL Server};Server=DODIEULY\\SQLEXPRESS;Database=DoAn2_QuanLyBanHang_Kem;Trusted_Connection=yes;TrustServerCertificate=yes;"
};

const poolPromise = new sql.ConnectionPool(config)
    .connect()
    .then(pool => {
        console.log("Ket noi SQL Server thanh cong!");
        return pool;
    })
    .catch(err => {
        console.log("Loi ket noi SQL:", err.message);
        throw err;
    });

module.exports = { sql, poolPromise };
