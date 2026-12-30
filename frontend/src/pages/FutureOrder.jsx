import axios from 'axios';
import React, { useEffect, useState } from 'react';
import toast from 'react-hot-toast';
import '../stylesheets/buystock.css'
// import { stock } from './stock'

const FutureOrder = () => {

    const [stock, setStock] = useState([])
    const [prices, setPrices] = useState(Array(stock.length).fill(''));
    const [quantities, setQuantities] = useState(Array(stock.length).fill(''));
    const [scheduledDate, setScheduledDate] = useState('')


    const handlePriceChange = (index, value) => {
        const updated = [...prices];
        updated[index] = value;
        setPrices(updated);
    };

    const handleQuantityChange = (index, value) => {
        const updated = [...quantities];
        updated[index] = value;
        setQuantities(updated);
    };

    const handleStockPurchase = async (e) => {
        e.preventDefault();
        try {
            const cleanedPrices = prices.map(x => x === '' ? null : Number(x));
            const cleanedQuantities = quantities.map(x => x === '' ? null : Number(x));

            const response = await axios.post("/futureorder", { prices: cleanedPrices, quantities: cleanedQuantities, scheduledDate }, { withCredentials: true })

            if (response.data.success) {
                toast.success(response.data.message)
                setPrices(Array(stock.length).fill(''));
                setQuantities(Array(stock.length).fill(''));
            } else {
                toast.error(response.data.message)
            }
        } catch (error) {
            const errorMessage =
                error?.response?.data?.message || error?.message || "Something went wrong";
            toast.error(errorMessage);
        }
    };

    useEffect(() => {
        const getStock = async () => {
            try {
                const response = await axios.get('/getstockitems', { withCredentials: true })
                setStock(response.data.stockItems)
            } catch (error) {
                const errorMessage =
                    error?.response?.data?.message || error?.message || "Something went wrong";
                toast.error(errorMessage);
            }
        }
        getStock();
    }, [])

    return (
        <div className="stock-container">
            <h1>Future Order</h1>
            <form className="stock-form" onSubmit={handleStockPurchase}>
                {
                    stock.map((item, index) => (
                        <div className="stock-item" key={item}>
                            <label><strong>{item}</strong></label>
                            <input
                                type="number"
                                placeholder="Enter price per item"
                                value={prices[index]}
                                onChange={(e) => handlePriceChange(index, e.target.value)}
                            />
                            <input
                                type="number"
                                placeholder="Enter quantity"
                                value={quantities[index]}
                                onChange={(e) => handleQuantityChange(index, e.target.value)}
                            />
                        </div>
                    ))
                }
                <div>
                    <label htmlFor="scheduledDate">Expected date to buy (optional):</label>
                    <input
                        type="date"
                        name="scheduledDate"
                        id="scheduledDate"
                        value={scheduledDate}
                        onChange={(e) => setScheduledDate(e.target.value)}
                    />
                </div>

                <button type="submit">Submit</button>
            </form>
        </div>
    );

};

export default FutureOrder;
