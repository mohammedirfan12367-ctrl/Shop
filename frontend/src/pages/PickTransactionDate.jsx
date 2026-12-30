import axios from 'axios';
import React, { useEffect, useState } from 'react';
import toast from 'react-hot-toast';
import '../stylesheets/maketransaction.css'

const PickTransactionDate = () => {

    const [date, setDate] = useState('')
    const [name, setName] = useState('');
    const [phone, setPhone] = useState('');
    const [service, setService] = useState('');
    const [amount, setAmount] = useState('');
    const [paymentType, setPaymentType] = useState('');

    const [stock, setStock] = useState([])

    const [selectedItems, setSelectedItems] = useState(
        stock.reduce((acc, item) => ({ ...acc, [item]: 0 }), {})
    );

    const increment = (item) => {
        setSelectedItems((prev) => ({
            ...prev,
            [item]: prev[item] + 1,
        }));
    };

    const decrement = (item) => {
        setSelectedItems((prev) => ({
            ...prev,
            [item]: Math.max(0, prev[item] - 1),
        }));
    };

    const makeTransaction = async (e) => {
        e.preventDefault();
        try {
            // Filter out items with quantity > 0
            const usedItems = Object.entries(selectedItems)
                .filter((entry) => entry[1] > 0)
                .map(([item, qty]) => ({ item, qty }));

            const response = await axios.post("/makepickdatetransaction", { date, name, phone, service, paymentType, amount, usedItems }, { withCredentials: true })
            if (response.data.success) {
                toast.success(response.data.message)
            } else {
                toast.error(response.data.error)
            }

            setDate('')
            setName('');
            setPhone('');
            setService('');
            setAmount('');
            setPaymentType('');
            setSelectedItems(stock.reduce((acc, item) => ({ ...acc, [item]: 0 }), {}));
        } catch (error) {
            const errorMessage =
                error?.response?.data?.message || error?.message || "Something went wrong";
            toast.error(errorMessage);
        }
    };

    useEffect(() => {
        const getStock = async () => {
            try {
                const response = await axios.get('/getstockitems', { withCredentials: true });
                const fetchedStock = response.data.stockItems;
                if (Array.isArray(fetchedStock)) {
                    setStock(fetchedStock);
                    setSelectedItems(
                        fetchedStock.reduce((acc, item) => ({ ...acc, [item]: 0 }), {})
                    );
                } else {
                    toast.error("Stock data is invalid");
                }
            } catch (error) {
                const errorMessage =
                    error?.response?.data?.message || error?.message || "Something went wrong";
                toast.error(errorMessage);
            }
        };
        getStock();
    }, []);



    return (
        <div className='transaction-container'>
            <h1>Make a Transaction</h1>
            <form className="transaction-form" onSubmit={makeTransaction}>
                <div>
                    <label htmlFor="transactionDate">Transaction date</label>
                    <input type="date" id='date' name='date' value={date} onChange={(e) => setDate(e.target.value)} />
                </div>
                <div>
                    <label htmlFor="name">Customer Name:</label>
                    <input
                        type="text"
                        id="name"
                        placeholder="Enter customer name"
                        value={name}
                        onChange={(e) => setName(e.target.value)}
                    />
                </div>

                <div>
                    <label htmlFor="phone">Phone:</label>
                    <input
                        type="number"
                        id="phone"
                        placeholder="Enter phone number"
                        value={phone}
                        onChange={(e) => setPhone(e.target.value)}
                    />
                </div>

                <div>
                    <label htmlFor="service">Service:</label>
                    <textarea
                        id="service"
                        placeholder="Enter service"
                        value={service}
                        onChange={(e) => setService(e.target.value)}
                    />
                </div>

                <div>
                    <label>Items Used:</label>
                    <table border="1" cellPadding="5">
                        <thead>
                            <tr>
                                <th>Item</th>
                                <th>Quantity</th>
                                <th>Actions</th>
                            </tr>
                        </thead>
                        <tbody>
                            {stock.map((item) => (
                                <tr key={item}>
                                    <td>{item}</td>
                                    <td>{selectedItems[item]}</td>
                                    <td>
                                        <button type="button" onClick={() => decrement(item)}>-</button>
                                        <button type="button" onClick={() => increment(item)}>+</button>
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>

                <div>
                    <label htmlFor="paymentType">Payment Type:</label>
                    <select
                        id="paymentType"
                        value={paymentType}
                        onChange={(e) => setPaymentType(e.target.value)}
                    >
                        <option value="">Select payment type</option>
                        <option value="upi">UPI</option>
                        <option value="cash">Cash</option>
                        <option value="credit">Credit</option>
                    </select>
                </div>

                <div>
                    <label htmlFor="amount">Amount Paid:</label>
                    <input
                        type="number"
                        id="amount"
                        placeholder="Enter amount"
                        value={amount}
                        onChange={(e) => setAmount(e.target.value)}
                    />
                </div>

                <div>
                    <input type="submit" value="Submit Transaction" />
                </div>
            </form>
        </div>
    );
};

export default PickTransactionDate;