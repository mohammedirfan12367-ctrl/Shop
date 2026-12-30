import axios from "axios";
import React, { useEffect, useState } from "react";
import toast from "react-hot-toast";

const ReorderInsights = () => {
    const [insights, setInsights] = useState([]);

    useEffect(() => {
        const loadInsights = async () => {
            try {
                const response = await axios.get("/insights/reorder");
                setInsights(response.data.insights || []);
            } catch (error) {
                const message = error?.response?.data?.message || "Could not load reorder insights";
                toast.error(message);
            }
        };
        loadInsights();
    }, []);

    return (
        <div style={{ padding: "20px" }}>
            <h1>AI Reorder Insights</h1>
            <p>Explainable 30-day demand forecast. Recommendations are advisory and do not modify stock.</p>
            {insights.length === 0 ? (
                <p>No reorder insights available.</p>
            ) : (
                <table border="1" cellPadding="8" style={{ width: "100%", borderCollapse: "collapse" }}>
                    <thead>
                        <tr>
                            <th>Item</th>
                            <th>Available</th>
                            <th>30-Day Demand</th>
                            <th>Projected 30-Day Demand</th>
                            <th>Suggested Reorder</th>
                            <th>Confidence</th>
                        </tr>
                    </thead>
                    <tbody>
                        {insights.map((insight) => (
                            <tr key={insight.item}>
                                <td>{insight.item}</td>
                                <td>{insight.available}</td>
                                <td>{insight.recent30DayDemand}</td>
                                <td>{insight.projected30DayDemand}</td>
                                <td>{insight.reorderQuantity}</td>
                                <td>{insight.confidence}</td>
                            </tr>
                        ))}
                    </tbody>
                </table>
            )}
        </div>
    );
};

export default ReorderInsights;
