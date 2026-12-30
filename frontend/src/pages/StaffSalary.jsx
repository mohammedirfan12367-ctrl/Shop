import React, { useState } from 'react';
import axios from 'axios'
import toast from 'react-hot-toast'
import '../stylesheets/staffsalary.css'
import {staff} from './staff.js'

const StaffSalary = () => {
    // const staff = ["Md Irfan", "Md Subhan", "Md Nadeem", "Md Nouman"];

    const [salaries, setSalaries] = useState(Array(staff.length).fill(''));

    const handleSalaryChange = (index, value) => {
        const updated = [...salaries];
        updated[index] = value;
        setSalaries(updated);
    };

    const handleStaffSalary = async (e) => {
        e.preventDefault();
        try {
            const cleanedSalaries = salaries.map(s => s === '' ? null : Number(s));
            const response = await axios.post("/poststaffsalaries", { salaries: cleanedSalaries }, { withCredentials: true })
            if (response.data.success) {
                toast.success("Salary Paid")
            }
        } catch (error) {
            const errorMessage =
                error?.response?.data?.message || error?.message || "Something went wrong";
            toast.error(errorMessage);
        }
    };
    return (
        <div className="salary-container">
            <h1>Staff Salary</h1>
            <form className="salary-form" onSubmit={handleStaffSalary}>
                {staff.map((employee, index) => (
                    <div className="salary-input-group" key={employee}>
                        <label>{employee}</label>
                        <input
                            type="number"
                            placeholder="Enter daily salary"
                            value={salaries[index]}
                            onChange={(e) => handleSalaryChange(index, e.target.value)}
                        />
                    </div>
                ))}
                <button type="submit">Submit</button>
            </form>
        </div>
    );

};

export default StaffSalary;
