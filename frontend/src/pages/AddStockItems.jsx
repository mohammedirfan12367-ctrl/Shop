import React, { useState } from 'react'
import toast from 'react-hot-toast'
import axios from 'axios'

const AddStockItems = () => {
    const [stockItems, setStockItems] = useState('');

    const handleInputStockItems = async (e) => {
        e.preventDefault();

        try {
            const newItems = stockItems
                .split(',')
                .map(item => item.trim())
                .filter(item => item !== '');

            setStockItems('');

            const response = await axios.post(
                "/addstockitems",
                { stockItems: newItems },  // Corrected here
                { withCredentials: true }
            );

            if (response.data.success) {
                toast.success("Stock items added!");
            } else {
                toast.error("Failed to add stock items");
            }
        } catch (error) {
            const errorMessage = error?.message || "Something went wrong";
            toast.error(errorMessage);
        }
    };


    return (
        <div style={{ padding: '20px' }} className='transaction-container'>
            <form className='transaction-form' onSubmit={handleInputStockItems}>
                <label htmlFor="inputStockItems">Add stock items:</label><br />
                <textarea
                    name="inputStockItems"
                    id="inputStockItems"
                    placeholder="item1, item2, item3..."
                    value={stockItems}
                    onChange={(e) => setStockItems(e.target.value)}

                /><br />
                <button type="submit">Add Items</button>
            </form>

            {/* <h3>Current Stock Items:</h3>
            <ul>
                {localStockList.map((item, index) => (
                    <li key={index}>{item}</li>
                ))}
            </ul> */}
        </div>
    )
}

export default AddStockItems;