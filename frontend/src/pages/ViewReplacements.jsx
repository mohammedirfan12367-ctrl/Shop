import axios from 'axios';
import React, { useEffect, useState } from 'react';
import toast from 'react-hot-toast';

const ViewReplacements = () => {
    const [replacements, setReplacements] = useState([]);

    const deleteReplacement = async (replacementId) => {
        try {
            const response = await axios.post("/deletereplacement", { replacementId }, { withCredentials: true })
            if (response.data.success) {
                toast.success('Replacement deleted successfully');
            } else {
                toast.error('Error deleting replacement');
            }
        } catch (error) {
            const errorMessage =
                error?.response?.data?.message || error?.message || "Something went wrong";
            toast.error(errorMessage);
        }
    }

    useEffect(() => {
        const getReplacements = async () => {
            try {
                const response = await axios.get("/getreplacements", { withCredentials: true });
                setReplacements(response.data.replacements);
            } catch (error) {
                const errorMessage =
                    error?.response?.data?.message || error?.message || "Something went wrong";
                toast.error(errorMessage);
            }
        };

        getReplacements();
    }, []);

    return (
        <div style={{ padding: '20px' }}>
            <h1>Replacements Data</h1>
            <table border="1" cellPadding="10" cellSpacing="0" style={{ width: '100%', borderCollapse: 'collapse' }}>
                <thead>
                    <tr style={{ backgroundColor: '#f2f2f2' }}>
                        <th>#</th>
                        <th>Replacement ID</th>
                        <th>Item</th>
                        <th>Reason</th>
                        <th>Date</th>
                        <th>Replaced ?</th>
                    </tr>
                </thead>
                <tbody>
                    {replacements && replacements.length > 0 ? (
                        replacements.map((rep, index) => (
                            <tr key={rep._id}>
                                <td>{index + 1}</td>
                                <td>{rep.replacementId}</td>
                                <td>{rep.item}</td>
                                <td>{rep.reason}</td>
                                <td>{new Date(rep.date).toLocaleDateString()}</td>
                                <td><button onClick={() => deleteReplacement(rep._id)}>Delete</button></td>
                            </tr>
                        ))
                    ) : (
                        <tr>
                            <td colSpan="5" style={{ textAlign: 'center' }}>No replacement data found</td>
                        </tr>
                    )}
                </tbody>
            </table>
        </div>
    );
};

export default ViewReplacements;
