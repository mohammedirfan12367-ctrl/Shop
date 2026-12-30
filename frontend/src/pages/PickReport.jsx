import React, { useEffect, useState } from 'react';
import axios from 'axios';
import toast from 'react-hot-toast';
import '../stylesheets/pickreport.css';
// import { stock as stockItems } from './stock.js';
import { staff } from './staff.js';

const PickReport = () => {
    const [selectedDate, setSelectedDate] = useState('');
    const [data, setData] = useState({ stockPurchased: [], transactions: [], staffSalaries: [] });
    const [paymentType, setPaymentType] = useState('cash');

    const [stockItems, setStockItems] = useState([])

    const handleDateChange = async (e) => {
        const date = e.target.value;
        setSelectedDate(date);
        try {
            const response = await axios.post("/pickreport", { date }, { withCredentials: true });
            setData({
                stockPurchased: response.data.stockPurchased,
                transactions: response.data.transactions,
                staffSalaries: response.data.staffSalaries
            });
        } catch (error) {
            const errMsg = error?.response?.data?.message || "Error fetching report";
            toast.error(errMsg);
        }
    };

    const totals = new Array(staff.length).fill(0);
    data.staffSalaries.forEach(entry => {
        entry.salaries.forEach((amt, i) => {
            totals[i] += amt;
        });
    });

    const totalStockPurchased = data.stockPurchased.reduce((sum, stock) => {
        return sum + stockItems.reduce((innerSum, _, i) => {
            const price = stock.prices[i];
            const qty = stock.quantities[i];
            return price != null && qty != null ? innerSum + price * qty : innerSum;
        }, 0);
    }, 0);

    const totalTransactionAmount = data.transactions.reduce((sum, t) => sum + t.amount, 0);
    const totalSalaryPaid = totals.reduce((sum, val) => sum + val, 0);
    const totalEarned = totalTransactionAmount - totalStockPurchased - totalSalaryPaid;

    const generatePDF = async () => {
        const [{ default: jsPDF }, { default: autoTable }] = await Promise.all([
            import('jspdf'),
            import('jspdf-autotable'),
        ]);
        const doc = new jsPDF();
        doc.setFontSize(16);
        doc.text("Picked Daily Report", 14, 15);
        doc.setFontSize(12);

        if (data.stockPurchased.length > 0) {
            data.stockPurchased.forEach((stock) => {
                const rows = stockItems.map((item, i) => {
                    const price = stock.prices[i] ?? '-';
                    const qty = stock.quantities[i] ?? '-';
                    const total = price !== '-' && qty !== '-' ? price * qty : '-';
                    return [item, price, qty, total];
                });

                autoTable(doc, {
                    startY: doc.lastAutoTable ? doc.lastAutoTable.finalY + 10 : 25,
                    head: [[`Stock Purchased on ${new Date(stock.createdAt).toLocaleString()}`]]
                });

                autoTable(doc, {
                    startY: doc.lastAutoTable.finalY + 2,
                    head: [['Item', 'Price', 'Quantity', 'Total']],
                    body: rows
                });
            });
        }

        if (data.transactions.length > 0) {
            autoTable(doc, {
                startY: doc.lastAutoTable.finalY + 10,
                head: [['Transactions']]
            });

            const transRows = data.transactions.map((t) => [
                t.name,
                t.phone,
                t.service,
                `${t.amount}`,
                t.paymentType,
                new Date(t.createdAt).toLocaleString(),
                t.usedItems.map(u => `${u.item}: ${u.qty}`).join(', ')
            ]);

            autoTable(doc, {
                startY: doc.lastAutoTable.finalY + 2,
                head: [['Name', 'Phone', 'Service', 'Amount', 'Payment Type', 'Date', 'Used Items']],
                body: transRows
            });
        }

        if (data.staffSalaries.length > 0) {
            autoTable(doc, {
                startY: doc.lastAutoTable.finalY + 10,
                head: [['Staff Salaries']]
            });

            const staffRows = [];
            data.staffSalaries.forEach((entry) => {
                entry.salaries.forEach((amount, i) => {
                    staffRows.push([
                        staff[i],
                        `${amount}`,
                        new Date(entry.createdAt).toLocaleString()
                    ]);
                });
            });

            autoTable(doc, {
                startY: doc.lastAutoTable.finalY + 2,
                head: [['Staff', 'Amount', 'Date']],
                body: staffRows
            });
        }

        autoTable(doc, {
            startY: (doc.lastAutoTable?.finalY || 25) + 10,
            head: [['Total Expenses Summary']]
        });

        autoTable(doc, {
            startY: doc.lastAutoTable.finalY + 2,
            head: [['Description', 'Count', 'Amount (₹)']],
            body: [
                ['Total Stock Purchased', data.stockPurchased.length, totalStockPurchased],
                ['Total Transactions', data.transactions.length, totalTransactionAmount],
                ['Total Staff Salary', '-', totalSalaryPaid],
                ['Total Earned', '-', totalEarned]
            ]
        });

        doc.save('Picked_Daily_Report.pdf');
    };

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
        getStock()
    }, [])

    return (
        <div className="pick-report-container">
            <h2>Pick a Date to View Report</h2>
            <label htmlFor="report-date">Select Date:</label>
            <input id="report-date" type="date" value={selectedDate} onChange={handleDateChange} />
            {selectedDate && (
                <>
                    <button onClick={generatePDF} style={{ marginTop: '20px', padding: '10px 20px' }}>
                        Download Report as PDF
                    </button>

                    <h3 style={{ marginTop: '30px' }}>Stock Purchased</h3>
                    {data.stockPurchased.length === 0 ? <p>No stock purchased.</p> :
                        data.stockPurchased.map((stock, idx) => (
                            <table key={idx} border="2" cellPadding={5} style={{ marginBottom: '20px' }}>
                                <thead>
                                    <tr>
                                        <th>Item</th>
                                        <th>Price</th>
                                        <th>Quantity</th>
                                        <th>Total</th>
                                        <th>Date</th>
                                    </tr>
                                </thead>
                                <tbody>
                                    {stockItems.map((item, i) => {
                                        const price = stock.prices[i];
                                        const qty = stock.quantities[i];
                                        const total = price != null && qty != null ? price * qty : '-';
                                        return (
                                            <tr key={i}>
                                                <td>{item}</td>
                                                <td>{price ?? '-'}</td>
                                                <td>{qty ?? '-'}</td>
                                                <td>{total}</td>
                                                {i === 0 && (
                                                    <td rowSpan={stockItems.length}>{new Date(stock.createdAt).toLocaleString()}</td>
                                                )}
                                            </tr>
                                        );
                                    })}
                                </tbody>
                            </table>
                        ))}

                    <h1>Transactions</h1>
                    {data.transactions.length === 0 ? <p>No transactions on this date.</p> :
                        data.transactions.map((t, idx) => (
                            <div key={idx} className="transaction-card">
                                <p><strong>Name:</strong> {t.name}</p>
                                <p><strong>Phone:</strong> {t.phone}</p>
                                <p><strong>Service:</strong> {t.service}</p>
                                <p><strong>Amount:</strong> ₹{t.amount}</p>
                                <p><strong>Payment Type:</strong> {t.paymentType}</p>
                                <p><strong>Date:</strong> {new Date(t.createdAt).toLocaleString()}</p>
                                <p><strong>Used Items:</strong></p>
                                <ul>
                                    {t.usedItems.map((u, i) => (
                                        <li key={i}>{u.item}: {u.qty}</li>
                                    ))}
                                </ul>
                            </div>
                        ))
                    }

                    <h3>Filter transactions</h3>
                    <label htmlFor="paymentType">Payment Type:</label>
                    <select
                        id="paymentType"
                        value={paymentType}
                        onChange={(e) => setPaymentType(e.target.value)}
                        style={{ marginLeft: '10px' }}
                    >
                        <option value="cash">Cash</option>
                        <option value="upi">UPI</option>
                        <option value="credit">Credit</option>
                    </select>

                    {data.transactions.length === 0 ? <p>No transactions.</p> :
                        data.transactions
                            .filter(t => t.paymentType === paymentType)
                            .map((t, idx) => (
                                <div key={idx} className="transaction-card">
                                    <p><strong>Name:</strong> {t.name}</p>
                                    <p><strong>Phone:</strong> {t.phone}</p>
                                    <p><strong>Service:</strong> {t.service}</p>
                                    <p><strong>Amount:</strong> ₹{t.amount}</p>
                                    <p><strong>Payment Type:</strong> {t.paymentType}</p>
                                    <p><strong>Date:</strong> {new Date(t.createdAt).toLocaleString()}</p>
                                    <p><strong>Used Items:</strong></p>
                                    <ul>
                                        {t.usedItems.map((u, i) => (
                                            <li key={i}>{u.item}: {u.qty}</li>
                                        ))}
                                    </ul>
                                </div>
                            ))}

                    <h3>Staff Salaries</h3>
                    {data.staffSalaries.length === 0 ? <p>No salaries paid.</p> :
                        <table border="2" cellPadding={5}>
                            <thead>
                                <tr>
                                    <th>Staff</th>
                                    <th>Amount</th>
                                    <th>Date</th>
                                </tr>
                            </thead>
                            <tbody>
                                {data.staffSalaries.map((entry, idx) => (
                                    entry.salaries.map((amount, i) => (
                                        <tr key={`${idx}-${i}`}>
                                            <td>{staff[i]}</td>
                                            <td>₹{amount}</td>
                                            <td>{new Date(entry.createdAt).toLocaleString()}</td>
                                        </tr>
                                    ))
                                ))}
                            </tbody>
                        </table>}

                    <h3>Total Paid Summary</h3>
                    <ul>
                        {totals.map((total, i) => (
                            <li key={i}>{staff[i]}: ₹{total}</li>
                        ))}
                    </ul>

                    <h3>Total Expenses Summary</h3>
                    <table border="2" cellPadding={5}>
                        <thead>
                            <tr>
                                <th>Description</th>
                                <th>Count</th>
                                <th>Amount (₹)</th>
                            </tr>
                        </thead>
                        <tbody>
                            <tr>
                                <td>Total Stock Purchased</td>
                                <td>{data.stockPurchased.length}</td>
                                <td>{totalStockPurchased}</td>
                            </tr>
                            <tr>
                                <td>Total Transactions</td>
                                <td>{data.transactions.length}</td>
                                <td>{totalTransactionAmount}</td>
                            </tr>
                            <tr>
                                <td>Total Staff Salary</td>
                                <td>-</td>
                                <td>{totalSalaryPaid}</td>
                            </tr>
                            <tr>
                                <td>Total Earned</td>
                                <td>-</td>
                                <td>{totalEarned}</td>
                            </tr>
                        </tbody>
                    </table>
                </>
            )}
        </div>
    );
};

export default PickReport;
