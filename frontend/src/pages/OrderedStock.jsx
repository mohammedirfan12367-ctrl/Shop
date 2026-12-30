import axios from 'axios';
import React, { useEffect, useState } from 'react';
import toast from 'react-hot-toast';
// import { stock as stockItems } from './stock.js';

const OrderedStock = () => {
    const [stocksData, setStocksData] = useState([]);
    const [usedStockQuantity, setUsedStockQuantity] = useState([]);

    const [stockItems, setStockItems] = useState([])

    useEffect(() => {

        const getStock = async () => {
            try {
                const response = await axios.get('/getstockitems', { withCredentials: true })
                setStockItems(response.data.stockItems)
            } catch (error) {
                const errorMessage =
                    error?.response?.data?.message || error?.message || "Something went wrong";
                toast.error(errorMessage);
            }
        }

        const fetchStock = async () => {
            try {
                const response = await axios.get("/getstock", {
                    withCredentials: true,
                });
                setStocksData(response.data.stocksData);
            } catch {
                toast.error("Failed to load stock");
            }
        };

        const fetchUsedStockQuantity = async () => {
            try {
                const response = await axios.get("/getusedstockquantity", {
                    withCredentials: true,
                });
                setUsedStockQuantity(response.data.usedStockQuantity);
            } catch {
                toast.error("Failed to load used stock");
            }
        };

        getStock();
        fetchUsedStockQuantity();
        fetchStock();
    }, []);

    const totalQuantitySum = stocksData.reduce((acc, item) => {
        item.quantities.forEach((val, idx) => {
            acc[idx] = (acc[idx] || 0) + (val || 0);
        });
        return acc;
    }, []);

    return (
        <div style={{ padding: '20px' }}>
            <h1>Current Stock Summary:</h1>
            <table border="2px solid black" cellPadding={5}>
                <thead>
                    <tr>
                        <th>Item</th>
                        <th>Total Quantity</th>
                        <th>Used Quantity</th>
                        <th>Available Quantity</th>
                    </tr>
                </thead>
                <tbody>
                    {stockItems.map((item, index) => {
                        const total = totalQuantitySum?.[index] ?? 0;
                        const used = usedStockQuantity?.[index] ?? 0;
                        const available = total - used;

                        return (
                            <tr key={index}>
                                <td>{item}</td>
                                <td>{total}</td>
                                <td>{used}</td>
                                <td>{available >= 0 ? available : 0}</td>
                            </tr>
                        );
                    })}
                </tbody>
            </table>

            <hr style={{ margin: '40px 0' }} />

            {stocksData.map((stock, index) => {
                let totalSpent = 0;

                return (
                    <div key={stock._id || index} style={{ marginBottom: '40px' }}>
                        <h3>Date: {new Date(stock.createdAt).toLocaleString()}</h3>
                        <table border="2px solid black" cellPadding={5}>
                            <thead>
                                <tr>
                                    <th>Item</th>
                                    <th>Price per piece</th>
                                    <th>Quantity</th>
                                    <th>Total amount</th>
                                </tr>
                            </thead>
                            <tbody>
                                {stockItems.map((item, i) => {
                                    const price = stock.prices?.[i];
                                    const quantity = stock.quantities?.[i];
                                    const total = price != null && quantity != null ? price * quantity : '-';
                                    if (typeof total === 'number') {
                                        totalSpent += total;
                                    }
                                    return (
                                        <tr key={i}>
                                            <td>{item}</td>
                                            <td>{price != null ? price : '-'}</td>
                                            <td>{quantity != null ? quantity : '-'}</td>
                                            <td>{total !== '-' ? total : '-'}</td>
                                        </tr>
                                    );
                                })}
                            </tbody>
                        </table>
                        <h3 style={{ marginTop: '10px' }}>Total Spent: ₹{totalSpent}</h3>
                    </div>
                );
            })}
        </div>
    );
};

export default OrderedStock;