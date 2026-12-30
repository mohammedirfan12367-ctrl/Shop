import axios from 'axios'
import React, { useEffect, useState } from 'react'
import toast from 'react-hot-toast'

const ViewCreditReports = () => {

    const [creditReports, setCreditReports] = useState([])
    const [updatedAmount, setUpdatedAmount] = useState(null)

    useEffect(() => {
        const getCreditReports = async () => {
            try {
                const response = await axios.get('/getcreditreports', { withCredentials: true })
                if (response.data.success) {
                    setCreditReports(response.data.creditReports)
                } else {
                    toast.error("Failed to fetch credit reports")
                }
            } catch (error) {
                const errorMessage =
                    error?.response?.data?.message || error?.message || "Something went wrong";
                toast.error(errorMessage);
            }
        }
        getCreditReports()
    }, [])

    const updateReport = async (reportId) => {
        try {
            const response = await axios.post("/updatereport", { reportId, updatedAmount }, { withCredentials: true });
            if (response.data.success) {
                toast.success("Record updated!");

                // Update the local state
                setCreditReports(prevReports =>
                    prevReports.map(report =>
                        report._id === reportId
                            ? { ...report, amount: updatedAmount }
                            : report
                    )
                );

                setUpdatedAmount(''); // Clear the input
            } else {
                toast.error("Record update failed!");
            }
        } catch (error) {
            const errorMessage =
                error?.response?.data?.message || error?.message || "Something went wrong";
            toast.error(errorMessage);
        }
    };

    const deleteReport = async (reportId) => {
        try {
            const response = await axios.post("/deletereport", { reportId }, { withCredentials: true });

            if (response.data.success) {
                toast.success("Record deleted!");

                // 👇 Filter out the deleted report from local state
                setCreditReports((prevReports) =>
                    prevReports.filter(report => report._id !== reportId)
                );
            } else {
                toast.error("Record delete failed!");
            }
        } catch (error) {
            const errorMessage =
                error?.response?.data?.message || error?.message || "Something went wrong";
            toast.error(errorMessage);
        }
    };



    if (creditReports.length === 0) {
        return (
            <div>
                <h1>No Credit Reports Found</h1>
            </div>
        )
    }

    return (
        <div style={{ padding: "20px" }}>
            <h2>Credit Reports</h2>
            <table border="1" cellPadding="10" cellSpacing="0" style={{ width: "100%", borderCollapse: "collapse" }}>
                <thead style={{ backgroundColor: "#f2f2f2" }}>
                    <tr>
                        <th>#</th>
                        <th>Name</th>
                        <th>Phone</th>
                        <th>Service</th>
                        <th>Taken On</th>
                        <th>Will pay on</th>
                        <th>Amount</th>
                        <th>Update</th>
                        <th>Paid ?</th>
                    </tr>
                </thead>
                <tbody>
                    {creditReports.map((report, index) => (
                        <tr key={report._id}>
                            <td>{index + 1}</td>
                            <td>{report.name}</td>
                            <td>{report.phone}</td>
                            <td>{report.service}</td>
                            <td>{new Date(report.takenOn).toLocaleDateString()}</td>
                            <td>{new Date(report.paymentOn).toLocaleDateString()}</td>
                            <td>{report.amount || 'N/A'}</td>
                            <td>
                                <div>
                                    <input type="number" name='updatedAmount' placeholder='Enter amount' value={updatedAmount} onChange={(e) => setUpdatedAmount(e.target.value)} />
                                    <button onClick={() => updateReport(report._id)}>Update</button> <br />
                                </div>
                            </td>
                            <td>
                                <div>
                                    <button onClick={() => deleteReport(report._id)}>Delete</button>
                                </div>
                            </td>
                        </tr>
                    ))}
                </tbody>
            </table>
        </div>
    )
}

export default ViewCreditReports
