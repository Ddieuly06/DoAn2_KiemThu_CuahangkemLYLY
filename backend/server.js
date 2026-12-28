const express = require("express");
const cors = require("cors");
const { sql, poolPromise } = require("./db");

const app = express();

app.use(cors());
app.use(express.json());

// 1. Kiểm tra kết nối Database
app.get("/api/test", async (req, res) => {
    try {
        const pool = await poolPromise;
        const result = await pool.request().query("SELECT DB_NAME() AS DatabaseName");
        res.status(200).json({ success: true, message: "Ket noi SQL thanh cong!", data: result.recordset });
    } catch (err) {
        res.status(500).json({ success: false, message: err.message });
    }
});

// 2. API Đăng nhập (Bảng TBL_TaiKhoan)
app.post("/api/login", async (req, res) => {
    try {
        const { TaiKhoan, MatKhau } = req.body;
        if (!TaiKhoan || !MatKhau) {
            return res.status(400).json({ success: false, message: "Vui long nhap day du TaiKhoan va MatKhau" });
        }
        const pool = await poolPromise;
        const result = await pool.request()
            .input("TaiKhoan", sql.NVarChar, TaiKhoan)
            .input("MatKhau", sql.NVarChar, MatKhau)
            .query("SELECT MaTK, TaiKhoan, PerID, MaNV FROM TBL_TaiKhoan WHERE TaiKhoan = @TaiKhoan AND MatKhau = @MatKhau");

        if (result.recordset.length > 0) {
            res.status(200).json({ success: true, message: "Dang nhap thanh cong", data: result.recordset[0] });
        } else {
            res.status(401).json({ success: false, message: "Sai tai khoan hoac mat khau" });
        }
    } catch (err) {
        res.status(500).json({ success: false, message: err.message });
    }
});

// 3. Lấy danh sách tất cả sản phẩm (Bảng SanPham)
app.get("/api/sanpham", async (req, res) => {
    try {
        const pool = await poolPromise;
        const result = await pool.request().query("SELECT * FROM SanPham");
        res.status(200).json({ success: true, data: result.recordset });
    } catch (err) {
        res.status(500).json({ success: false, message: err.message });
    }
});

// 4. Lấy chi tiết 1 sản phẩm theo MaSP
app.get("/api/sanpham/:id", async (req, res) => {
    try {
        const pool = await poolPromise;
        const result = await pool.request()
            .input("MaSP", sql.VarChar, req.params.id)
            .query("SELECT * FROM SanPham WHERE MaSP = @MaSP");

        if (result.recordset.length > 0) {
            res.status(200).json({ success: true, data: result.recordset[0] });
        } else {
            res.status(404).json({ success: false, message: "Khong tim thay san pham" });
        }
    } catch (err) {
        res.status(500).json({ success: false, message: err.message });
    }
});

// 5. Thêm mới sản phẩm (Bảng SanPham)
app.post("/api/sanpham", async (req, res) => {
    try {
        const { MaSP, TenSP, MaLH, DonGiaBan, SoLuong, MoTa, HinhAnh } = req.body;
        if (!MaSP || !TenSP || !MaLH || DonGiaBan == null) {
            return res.status(400).json({ success: false, message: "Thieu thong tin bat buoc (MaSP, TenSP, MaLH, DonGiaBan)" });
        }
        const pool = await poolPromise;
        await pool.request()
            .input("MaSP", sql.VarChar, MaSP)
            .input("TenSP", sql.NVarChar, TenSP)
            .input("MaLH", sql.VarChar, MaLH)
            .input("DonGiaBan", sql.Float, DonGiaBan)
            .input("SoLuong", sql.Int, SoLuong || 0)
            .input("MoTa", sql.NVarChar, MoTa || "")
            .input("HinhAnh", sql.NVarChar, HinhAnh || "")
            .query("INSERT INTO SanPham (MaSP, TenSP, MaLH, DonGiaBan, SoLuong, MoTa, HinhAnh) VALUES (@MaSP, @TenSP, @MaLH, @DonGiaBan, @SoLuong, @MoTa, @HinhAnh)");

        res.status(201).json({ success: true, message: "Them san pham thanh cong" });
    } catch (err) {
        res.status(500).json({ success: false, message: err.message });
    }
});

// 6. Cập nhật thông tin sản phẩm
app.put("/api/sanpham/:id", async (req, res) => {
    try {
        const { TenSP, DonGiaBan, SoLuong, MoTa } = req.body;
        const pool = await poolPromise;
        const result = await pool.request()
            .input("MaSP", sql.VarChar, req.params.id)
            .input("TenSP", sql.NVarChar, TenSP)
            .input("DonGiaBan", sql.Float, DonGiaBan)
            .input("SoLuong", sql.Int, SoLuong)
            .input("MoTa", sql.NVarChar, MoTa || "")
            .query("UPDATE SanPham SET TenSP = @TenSP, DonGiaBan = @DonGiaBan, SoLuong = @SoLuong, MoTa = @MoTa WHERE MaSP = @MaSP");

        if (result.rowsAffected[0] > 0) {
            res.status(200).json({ success: true, message: "Cap nhat san pham thanh cong" });
        } else {
            res.status(404).json({ success: false, message: "Khong tim thay MaSP de cap nhat" });
        }
    } catch (err) {
        res.status(500).json({ success: false, message: err.message });
    }
});

// 7. Xóa sản phẩm
app.delete("/api/sanpham/:id", async (req, res) => {
    try {
        const pool = await poolPromise;
        const result = await pool.request()
            .input("MaSP", sql.VarChar, req.params.id)
            .query("DELETE FROM SanPham WHERE MaSP = @MaSP");

        if (result.rowsAffected[0] > 0) {
            res.status(200).json({ success: true, message: "Xoa san pham thanh cong" });
        } else {
            res.status(404).json({ success: false, message: "Khong tim thay MaSP de xoa" });
        }
    } catch (err) {
        res.status(500).json({ success: false, message: err.message });
    }
});
setInterval(() => {}, 1000 * 60 * 60);

const server = app.listen(3001, "0.0.0.0", () => {
    console.log("Server dang chay tai http://localhost:3001");
});
