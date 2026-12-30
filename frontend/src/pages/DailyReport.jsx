import React, { useEffect, useState } from 'react';
import axios from 'axios';
import toast from 'react-hot-toast';
import '../stylesheets/dailyreport.css'
// import { stock as stockItems } from './stock.js'
import { staff } from './staff.js'

const DailyReport = () => {
    // const staff = ["Md Irfan", "Md Subhan", "Md Nadeem", "Md Nouman"];
    // const stockItems = ['Oil', 'Brake', 'Light', 'Tire', 'Battery', 'Indicator'];

    const now = new Date();
    const day = String(now.getDate()).padStart(2, '0');
    const month = String(now.getMonth() + 1).padStart(2, '0');
    const year = now.getFullYear();

    const formattedDate = `${day}/${month}/${year}`;

    const [stockItems, setStockItems] = useState([])

    const [stockPurchased, setStockPurchased] = useState([]);
    const [transactions, setTransactions] = useState([]);
    const [staffSalaries, setStaffSalaries] = useState([]);
    const [paymentType, setPaymentType] = useState('cash')

    // Calculate total paid per staff
    const totals = new Array(staff.length).fill(0);
    staffSalaries.forEach(entry => {
        entry.salaries.forEach((amount, index) => {
            totals[index] += amount;
        });
    });

    const totalStockPurchased = stockPurchased.reduce((sum, stock) => {
        return sum + stockItems.reduce((innerSum, _, i) => {
            const price = stock.prices[i];
            const qty = stock.quantities[i];
            if (price != null && qty != null) {
                return innerSum + price * qty;
            }
            return innerSum;
        }, 0);
    }, 0);

    const totalTransactionAmount = transactions.reduce((sum, t) => sum + t.amount, 0);

    const totalSalaryPaid = totals.reduce((sum, val) => sum + val, 0);

    const totalEarned = totalTransactionAmount - totalStockPurchased - totalSalaryPaid;

    useEffect(() => {
        const fetchDailyReport = async () => {
            try {
                const response = await axios.get("/getdailyreport", { withCredentials: true });
                setStockPurchased(response.data.stockPurchased);
                setTransactions(response.data.transactions);
                setStaffSalaries(response.data.staffSalaries);
            } catch (error) {
                const errorMessage = error?.response?.data?.message || error?.message || "Something went wrong";
                toast.error(errorMessage);
            }
        };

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
        fetchDailyReport();
    }, []);

    // const generatePDF = () => {
    //     const doc = new jsPDF();
    //     doc.setFontSize(16);
    //     doc.text("Daily Report", 14, 15);
    //     doc.setFontSize(12);

    //     // 1. Stock Purchased Table
    //     if (stockPurchased.length > 0) {
    //         stockPurchased.forEach((stock, index) => {
    //             const rows = stockItems.map((item, i) => {
    //                 const price = stock.prices[i] ?? '-';
    //                 const qty = stock.quantities[i] ?? '-';
    //                 const total = price !== '-' && qty !== '-' ? price * qty : '-';
    //                 return [item, price, qty, total];
    //             });

    //             autoTable(doc, {
    //                 startY: doc.lastAutoTable ? doc.lastAutoTable.finalY + 10 : 25,
    //                 head: [[`Stock Purchased on ${new Date(stock.createdAt).toLocaleString()}`]],
    //             });
    //             autoTable(doc, {
    //                 startY: doc.lastAutoTable.finalY + 2,
    //                 head: [['Item', 'Price', 'Quantity', 'Total']],
    //                 body: rows
    //             });
    //         });
    //     }

    //     // 2. Transactions Table
    //     if (transactions.length > 0) {
    //         autoTable(doc, {
    //             startY: doc.lastAutoTable.finalY + 10,
    //             head: [['Transactions']],
    //         });

    //         const transRows = transactions.map((t) => [
    //             t.name,
    //             t.phone,
    //             t.service,
    //             `${t.amount}`,
    //             t.paymentType,
    //             new Date(t.createdAt).toLocaleString(),
    //             t.usedItems.map(u => `${u.item}: ${u.qty}`).join(', ')
    //         ]);

    //         autoTable(doc, {
    //             startY: doc.lastAutoTable.finalY + 2,
    //             head: [['Name', 'Phone', 'Service', 'Amount', 'Payment Type', 'Date', 'Used Items']],
    //             body: transRows
    //         });
    //     }

    //     // 3. Staff Salaries Table
    //     if (staffSalaries.length > 0) {
    //         autoTable(doc, {
    //             startY: doc.lastAutoTable.finalY + 10,
    //             head: [['Staff Salaries']],
    //         });

    //         const staffRows = [];
    //         staffSalaries.forEach((entry) => {
    //             entry.salaries.forEach((amount, i) => {
    //                 staffRows.push([
    //                     staff[i],
    //                     `${amount}`,
    //                     new Date(entry.createdAt).toLocaleString()
    //                 ]);
    //             });
    //         });

    //         autoTable(doc, {
    //             startY: doc.lastAutoTable.finalY + 2,
    //             head: [['Staff', 'Amount', 'Date']],
    //             body: staffRows
    //         });
    //     }

    //     // 4. Total Expenses Summary with Counts
    //     const upiCount = transactions.filter(t => t.paymentType === "upi").length;
    //     const cashCount = transactions.filter(t => t.paymentType === "cash").length;
    //     const creditCount = transactions.filter(t => t.paymentType === "credit").length;

    //     const upiTotal = transactions.filter(t => t.paymentType === "upi").reduce((sum, t) => sum + t.amount, 0);
    //     const cashTotal = transactions.filter(t => t.paymentType === "cash").reduce((sum, t) => sum + t.amount, 0);
    //     const creditTotal = transactions.filter(t => t.paymentType === "credit").reduce((sum, t) => sum + t.amount, 0);

    //     autoTable(doc, {
    //         startY: (doc.lastAutoTable?.finalY || 25) + 10,
    //         head: [['Total Expenses Summary']],
    //     });

    //     autoTable(doc, {
    //         startY: doc.lastAutoTable.finalY + 2,
    //         head: [['Description', 'Count', 'Amount (₹)']],
    //         body: [
    //             ['Total Stock Purchased', stockPurchased.length, totalStockPurchased],
    //             ['Total Transactions', transactions.length, totalTransactionAmount],
    //             ['Total Staff Salary', '-', totalSalaryPaid],
    //             ['UPI Payments', upiCount, upiTotal],
    //             ['Cash Payments', cashCount, cashTotal],
    //             ['Credit Payments', creditCount, creditTotal],
    //             ['Total Earned Today', '-', totalEarned],
    //         ]
    //     });

    //     doc.save('Daily_Report.pdf');
    // };

    const generatePDF = async () => {
        const [{ default: jsPDF }, { default: autoTable }] = await Promise.all([
            import('jspdf'),
            import('jspdf-autotable'),
        ]);
        const doc = new jsPDF();
        doc.setFontSize(16);
        doc.text("Daily Report", 14, 15);
        doc.setFontSize(12);

        // Helper function to safely get next Y position
        const getNextY = (offset = 10, defaultY = 25) => {
            return doc.lastAutoTable ? doc.lastAutoTable.finalY + offset : defaultY;
        };

        // 1. Stock Purchased Table
        if (stockPurchased.length > 0) {
            stockPurchased.forEach((stock) => {
                const rows = stockItems.map((item, i) => {
                    const price = stock.prices[i] ?? '-';
                    const qty = stock.quantities[i] ?? '-';
                    const total = price !== '-' && qty !== '-' ? price * qty : '-';
                    return [item, price, qty, total];
                });

                autoTable(doc, {
                    startY: getNextY(),
                    head: [[`Stock Purchased on ${new Date(stock.createdAt).toLocaleString()}`]],
                });

                autoTable(doc, {
                    startY: getNextY(2),
                    head: [['Item', 'Price', 'Quantity', 'Total']],
                    body: rows
                });
            });
        }

        // 2. Transactions Table
        if (transactions.length > 0) {
            autoTable(doc, {
                startY: getNextY(),
                head: [['Transactions']],
            });

            const transRows = transactions.map((t) => [
                t.name,
                t.phone,
                t.service,
                `${t.amount}`,
                t.paymentType,
                new Date(t.createdAt).toLocaleString(),
                t.usedItems.map(u => `${u.item}: ${u.qty}`).join(', ')
            ]);

            autoTable(doc, {
                startY: getNextY(2),
                head: [['Name', 'Phone', 'Service', 'Amount', 'Payment Type', 'Date', 'Used Items']],
                body: transRows
            });
        }

        // 3. Staff Salaries Table
        if (staffSalaries.length > 0) {
            autoTable(doc, {
                startY: getNextY(),
                head: [['Staff Salaries']],
            });

            const staffRows = [];
            staffSalaries.forEach((entry) => {
                entry.salaries.forEach((amount, i) => {
                    staffRows.push([
                        staff[i],
                        `${amount}`,
                        new Date(entry.createdAt).toLocaleString()
                    ]);
                });
            });

            autoTable(doc, {
                startY: getNextY(2),
                head: [['Staff', 'Amount', 'Date']],
                body: staffRows
            });
        }

        // 4. Total Expenses Summary with Counts
        const upiCount = transactions.filter(t => t.paymentType === "upi").length;
        const cashCount = transactions.filter(t => t.paymentType === "cash").length;
        const creditCount = transactions.filter(t => t.paymentType === "credit").length;

        const upiTotal = transactions.filter(t => t.paymentType === "upi").reduce((sum, t) => sum + t.amount, 0);
        const cashTotal = transactions.filter(t => t.paymentType === "cash").reduce((sum, t) => sum + t.amount, 0);
        const creditTotal = transactions.filter(t => t.paymentType === "credit").reduce((sum, t) => sum + t.amount, 0);

        autoTable(doc, {
            startY: getNextY(),
            head: [['Total Expenses Summary']],
        });

        autoTable(doc, {
            startY: getNextY(2),
            head: [['Description', 'Count', 'Amount (₹)']],
            body: [
                ['Total Stock Purchased', stockPurchased.length, totalStockPurchased],
                ['Total Transactions', transactions.length, totalTransactionAmount],
                ['Total Staff Salary', '-', totalSalaryPaid],
                ['UPI Payments', upiCount, upiTotal],
                ['Cash Payments', cashCount, cashTotal],
                ['Credit Payments', creditCount, creditTotal],
                ['Total Earned Today', '-', totalEarned],
            ]
        });

        doc.save('Daily_Report.pdf');
    };


    return (
        <div className="daily-report-container" style={{ padding: '20px' }}>
            <h1>Date: {formattedDate}</h1>
            <button onClick={generatePDF} style={{ marginBottom: '20px', padding: '10px 20px' }}>
                Download Report as PDF
            </button>

            {/* UI for Stock Purchased */}
            <h1>Stock Purchased</h1>
            {stockPurchased.length === 0 ? <p>No stock purchased today.</p> :
                stockPurchased.map((stock, idx) => (
                    <table key={idx} border="2px solid black" cellPadding={5} style={{ marginBottom: '20px' }}>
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
                                            <td rowSpan={stockItems.length}>
                                                {new Date(stock.createdAt).toLocaleString()}
                                            </td>
                                        )}
                                    </tr>
                                );
                            })}
                        </tbody>
                    </table>
                ))
            }

            {/* UI for Transactions */}
            <h1>Transactions</h1>
            {transactions.length === 0 ? <p>No transactions today.</p> :
                transactions.map((t, idx) => (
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

            {/* UI for Staff Salaries */}
            <h1>Staff Salaries</h1>
            {staffSalaries.length === 0 ? (
                <p>No staff salaries paid today.</p>
            ) : (
                <table border="2px solid black" cellPadding={5}>
                    <thead>
                        <tr>
                            <th>Staff</th>
                            <th>Amount</th>
                            <th>Date</th>
                        </tr>
                    </thead>
                    <tbody>
                        {staffSalaries.map((entry, idx) => (
                            entry.salaries.map((amount, staffIdx) => (
                                <tr key={`${idx}-${staffIdx}`}>
                                    <td>{staff[staffIdx]}</td>
                                    <td>₹{amount}</td>
                                    <td>{new Date(entry.createdAt).toLocaleString()}</td>
                                </tr>
                            ))
                        ))}
                    </tbody>
                </table>
            )}
            <h3>Total Paid Today</h3>
            <ul className="total-paid-list">
                {totals.map((total, i) => (
                    <li key={i}>{staff[i]}: ₹{total}</li>
                ))}
            </ul>

            <div className="total-expenses">
                <h1>Total Expenses Summary</h1>
                <table className="expenses-table">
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
                            <td>{stockPurchased.length}</td>
                            <td>{totalStockPurchased}</td>
                        </tr>
                        <tr>
                            <td>Total from Transactions</td>
                            <td>{transactions.length}</td>
                            <td>{totalTransactionAmount}</td>
                        </tr>
                        <tr>
                            <td>Total Staff Salary</td>
                            <td>-</td>
                            <td>{totalSalaryPaid}</td>
                        </tr>
                        <tr>
                            <td>UPI Payments</td>
                            <td>{transactions.filter(t => t.paymentType === "upi").length}</td>
                            <td>{transactions.filter(t => t.paymentType === "upi").reduce((sum, t) => sum + t.amount, 0)}</td>
                        </tr>
                        <tr>
                            <td>Cash Payments</td>
                            <td>{transactions.filter(t => t.paymentType === "cash").length}</td>
                            <td>{transactions.filter(t => t.paymentType === "cash").reduce((sum, t) => sum + t.amount, 0)}</td>
                        </tr>
                        <tr>
                            <td>Credit Payments</td>
                            <td>{transactions.filter(t => t.paymentType === "credit").length}</td>
                            <td>{transactions.filter(t => t.paymentType === "credit").reduce((sum, t) => sum + t.amount, 0)}</td>
                        </tr>
                        <tr>
                            <td>Total Earned Today</td>
                            <td>-</td>
                            <td>{totalEarned}</td>
                        </tr>
                    </tbody>
                </table>
            </div>


        </div>
    );
};

export default DailyReport;
