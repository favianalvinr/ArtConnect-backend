import bcrypt from "bcrypt";
import jwt from "jsonwebtoken";
import User from "../model/user.js";


// Register controller
export const register = async (req, res) => {
    try {
        const { name, email, password, confirmPassword } = req.body;

        // 1. Cek Kesamaan Password
        if (password !== confirmPassword) {
            return res.status(400).json({ message: "Password dan konfirmasi password tidak cocok." });
        }
        
        // 2. Cek Panjang Password (Minimal 6 karakter)
        if (password.length < 6) {
            return res.status(400).json({ message: "Password harus memiliki minimal 6 karakter." });
        }
        

        const existingUser = await User.findOne({ where: { email } });
        if (existingUser) {
            return res.status(400).json({ message: "Email sudah terdaftar" });
        }
        
        const hashedPassword = await bcrypt.hash(password, 10);

        const newUser = await User.create({
            name,
            email,
            password: hashedPassword,
            authProvider: "local",
        });

        res.status(201).json({ 
            message: "Registrasi berhasil", 
            user: {
                id: newUser.id,
                name: newUser.name,
                email: newUser.email
            } 
        });
    } catch (error) {
        res.status(500).json({ 
            message: "Terjadi kesalahan server", 
            errorDetail: error.message 
        });
    }
};


// Login controller
export const login = async (req, res) => {
    try {
        const { email, password } = req.body;

        const user = await User.findOne({ where: { email } });
        
        if (!user) {
            return res.status(404).json({ message: "User tidak ditemukan, silakan daftar dulu" });
        }
        if (user.authProvider === "local") {
            const isMatch = await bcrypt.compare(password, user.password);
            
            if (!isMatch) {
                return res.status(400).json({ message: "Password salah" });
            }
        }

        const token = jwt.sign(
            { id: user.id, email: user.email, role: user.role },
            process.env.JWT_SECRET,
            { expiresIn: "1h" }
        );

        res.status(200).json({ 
            message: "Login berhasil", 
            token: token, 
            user: {
                id: user.id,
                name: user.name,
                avatar: user.avatar,
                role: user.role
            }
        });

    } catch (error) {
        res.status(500).json({ 
            message: "Terjadi kesalahan server", 
            errorDetail: error.message 
        });
    }

};

export const logout = (req, res) => {
  try {
    // Implementasi logout tergantung pada bagaimana token disimpan di sisi klien.
    // Biasanya, klien hanya perlu menghapus token dari penyimpanan lokalnya.
     res.status(200).json({ message: "Logout berhasil" });
  } catch (error) {
        res.status(500).json({ 
            message: "Terjadi kesalahan server saat logout", 
            errorDetail: error.message 
        });
    }
};