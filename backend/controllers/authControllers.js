import jwt from 'jsonwebtoken';
import bcrypt from 'bcrypt';

const cookieOptions = (overrides = {}) => ({
    httpOnly: true,
    maxAge: 24 * 60 * 60 * 1000,
    secure: process.env.NODE_ENV === "production",
    sameSite: process.env.NODE_ENV === "production" ? "Strict" : "Lax",
    ...overrides,
});

export const login = (req, res) => {
    try {
        const { loginId, password } = req.body;
        const configuredLoginId = process.env.ADMIN_LOGIN_ID;
        const configuredPassword = process.env.ADMIN_PASSWORD;
        const configuredPasswordHash = process.env.ADMIN_PASSWORD_HASH;

        if (!process.env.JWT_SECRET) {
            return res.status(500).json({ success: false, message: "Authentication is not configured" });
        }

        if (!configuredLoginId) {
            return res.status(500).json({ success: false, message: "Authentication is not configured" });
        }

        if (loginId !== configuredLoginId) {
            return res.status(401).json({ success: false, message: "Invalid login credentials" });
        }

        let passwordMatches = false;
        if (configuredPasswordHash) {
            passwordMatches = bcrypt.compareSync(password || "", configuredPasswordHash);
        } else if (configuredPassword) {
            passwordMatches = password === configuredPassword;
        }

        if (passwordMatches) {
            const token = jwt.sign({ id: loginId, role: "admin" }, process.env.JWT_SECRET, { expiresIn: '1d' });

            res.cookie('token', token, cookieOptions());
            return res.status(200).json({ success: true, message: "Logged in Successful!" })
        } else {
            return res.status(401).json({ success: false, message: "Invalid login credentials" })
        }

    } catch (error) {
        return res.status(500).json({ success: false, message: "Server error", error })
    }
}

export const logout = (req, res) => {
    try {
        res.cookie('token', '', cookieOptions({ maxAge: 0 }));

        return res.status(200).json({ success: true, message: 'Logout successful' });
    } catch (error) {
        // console.error("Error:", error);
        return res.status(500).json({ success: false, message: 'Server error', error });
    }
};

export const authenticationState = (req, res) => {
    try {
        return res.status(200).json({ success: true, message: "user authenticated" })
    } catch (error) {
        return res.status(500).json({ success: false, message: 'Server error', error });
    }
}