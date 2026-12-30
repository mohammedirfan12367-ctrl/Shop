import axios from 'axios';
import React, { useEffect, useState } from 'react';
import toast from 'react-hot-toast';
// import { stock as stockItems } from './stock.js';

const ViewFutureOrders = () => {
    const [stocksData, setStocksData] = useState([]);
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
                const response = await axios.get("/getfutureorders", {
                    withCredentials: true,
                });
                setStocksData(response.data.futureStocksData || []);
            } catch (error) {
                const errorMessage =
                    error?.response?.data?.message || error?.message || "Something went wrong";
                toast.error(errorMessage);
            }
        };

        getStock();
        fetchStock();
    }, []);

    if (stocksData.length === 0) {
        return (
            <div style={{ padding: '20px' }}>
                <h1>No Future Orders</h1>
            </div>
        );
    }

    return (
        <div style={{ padding: '20px' }}>
            {stocksData.map((stock, index) => {
                let totalSpent = 0;

                return (
                    <div key={stock._id || index} style={{ marginBottom: '40px' }}>
                        <h3>Date: {new Date(stock.createdAt).toLocaleString()}</h3>
                        <table border="2" cellPadding={5}>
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
                                            <td>{total !== '-' ? `₹${total}` : '-'}</td>
                                        </tr>
                                    );
                                })}
                            </tbody>
                        </table>
                        <h3 style={{ marginTop: '10px' }}>
                            Total amount to place order: ₹{totalSpent}
                        </h3>
                        <h3>
                            Expected date to buy: {stock.scheduledDate
                                ? new Date(stock.scheduledDate).toLocaleDateString()
                                : "Not Scheduled"}
                        </h3>
                    </div>
                );
            })}
        </div>
    );
};

export default ViewFutureOrders;
