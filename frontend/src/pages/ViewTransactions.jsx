import React, { useEffect, useState } from 'react'
import axios from 'axios'
import toast from 'react-hot-toast'
import '../stylesheets/viewtransactions.css'

const ViewTransactions = () => {

    const [transactions, setTransactions] = useState([])
    const [paymentType, setPaymentType] = useState('cash')


    useEffect(() => {
        const fetchTransactions = async () => {
            try {
                const response = await axios.get("/gettransactions", { withCredentials: true })
                setTransactions(response.data.transactions)
            } catch (error) {
                const errorMessage =
                    error?.response?.data?.message || error?.message || "Something went wrong";
                toast.error(errorMessage);
            }
        }
        fetchTransactions()
    }, [])


    return (
        <div className="view-transactions-container">
            <h1>All transactions</h1>
            <div className="table-wrapper">
                <table>
                    <thead>
                        <tr>
                            <th>Name</th>
                            <th>Phone</th>
                            <th>Service</th>
                            <th>Payment Type</th>
                            <th>Items Used</th>
                            <th>Amount</th>
                            <th>Date</th>
                        </tr>
                    </thead>
                    <tbody>
                        {transactions.map((transaction, index) => (
                            <tr key={index}>
                                <td>{transaction.name}</td>
                                <td>{transaction.phone}</td>
                                <td>{transaction.service}</td>
                                <td>{transaction.paymentType}</td>
                                <td>
                                    {transaction.usedItems && transaction.usedItems.length > 0 ? (
                                        <ul style={{ paddingLeft: '16px', margin: 0 }}>
                                            {transaction.usedItems.map((usedItem, idx) => (
                                                <li key={idx}>{usedItem.item} ({usedItem.qty})</li>
                                            ))}
                                        </ul>
                                    ) : (
                                        "-"
                                    )}
                                </td>
                                <td>{transaction.amount}</td>
                                <td>{new Date(transaction.createdAt).toLocaleString()}</td>
                            </tr>
                        ))}
                    </tbody>
                </table>
            </div>
            <div>
                <h1>Filter transactions</h1>
                <div>
                    <label htmlFor="paymentType">Payment Type:</label>
                    <select name="paymentType" id="paymentType" value={paymentType} onChange={(e) => setPaymentType(e.target.value)}>
                        <option value="cash">Cash</option>
                        <option value="upi">UPI</option>
                        <option value="credit">Credit</option>
                    </select>
                </div>
                <div>
                    <h2>{paymentType ? `${paymentType} transactions:` : "No payment type selected"}</h2>
                    <div className="table-wrapper">
                        <table>
                            <thead>
                                <tr>
                                    <th>Name</th>
                                    <th>Phone</th>
                                    <th>Service</th>
                                    <th>Payment Type</th>
                                    <th>Items Used</th>
                                    <th>Amount</th>
                                    <th>Date</th>
                                </tr>
                            </thead>
                            <tbody>
                                {transactions
                                    .filter(transaction => paymentType ? transaction.paymentType === paymentType : true)
                                    .map((transaction, index) => (
                                        <tr key={index}>
                                            <td>{transaction.name}</td>
                                            <td>{transaction.phone}</td>
                                            <td>{transaction.service}</td>
                                            <td>{transaction.paymentType}</td>
                                            <td>
                                                {transaction.usedItems && transaction.usedItems.length > 0 ? (
                                                    <ul style={{ paddingLeft: '16px', margin: 0 }}>
                                                        {transaction.usedItems.map((usedItem, idx) => (
                                                            <li key={idx}>{usedItem.item} ({usedItem.qty})</li>
                                                        ))}
                                                    </ul>
                                                ) : "-"}
                                            </td>
                                            <td>{transaction.amount}</td>
                                            <td>{new Date(transaction.createdAt).toLocaleString()}</td>
                                        </tr>
                                    ))}
                            </tbody>
                        </table>
                        <h3>Total {paymentType} transactions: {transactions.filter(transaction => transaction.paymentType === paymentType).length}</h3>
                        <h3>Total amount: ₹{transactions.filter(transaction => transaction.paymentType === paymentType).reduce((sum, t) => sum + t.amount, 0)}</h3>
                    </div>
                </div>
            </div>
        </div>
    );

}

export default ViewTransactions