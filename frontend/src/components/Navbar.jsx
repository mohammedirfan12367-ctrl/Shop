import React, { useState } from 'react';
import '../stylesheets/navbar.css';
import axios from 'axios'
import toast from 'react-hot-toast';
import { Link, useNavigate } from 'react-router-dom';

const Navbar = () => {
    const [isOpen, setIsOpen] = useState(false);

    const navigate = useNavigate()

    const toggleMenu = () => setIsOpen(!isOpen);

    const handleLogout = async () => {
        try {
            const response = await axios.get("/auth/logout", { withCredentials: true })
            if (response.data.success) {
                toast.success("Logout Successful")
                navigate("/login")

            } else {
                toast.error("Logout Failed")
            }
        } catch (error) {
            const errorMessage =
                error?.response?.data?.message || error?.message || "Something went wrong";
            toast.error(errorMessage);
        }
    }
    return (
        <nav className="navbar">
            <div className="logo">🔧 Repair Shop</div>

            <div className={`nav-links ${isOpen ? 'open' : ''}`}>
                <Link to="/">Home</Link>
                <button className='logout-btn' onClick={handleLogout}>Logout</button>
            </div>

            <div className="hamburger" onClick={toggleMenu}>
                ☰
            </div>
        </nav>
    );
};

export default Navbar;
