import axios from 'axios'
import React from 'react'
import { useState } from 'react'
import toast from 'react-hot-toast'

const Replacement = () => {

    const [item, setItem] = useState('')
    const [reason, setReason] = useState('')
    const [date, setDate] = useState('')
    const [replacementId, setReplacementId] = useState('')

    const handleReplacement = async (e) => {
        e.preventDefault();
        try {
            const response = await axios.post("/savereplacementdata", { item, reason, date, replacementId }, { withCredentials: true })
            if (response.data.success) {
                toast.success("Replacement data saved successfully!")
                setItem('')
                setReason('')
                setDate('')
                setReplacementId('')
            } else {
                toast.error("Error while saving replacement data!")
            }
        } catch (error) {
            const errorMessage =
                error?.response?.data?.message || error?.message || "Something went wrong";
            toast.error(errorMessage);
        }
    }

    return (
        <div className='transaction-container'>
            <form onSubmit={handleReplacement} className='transaction-form'>
                <div>
                    <label htmlFor="item">Item:</label>
                    <input type="text" name='item' id='item' placeholder='Enter item name' value={item} onChange={(e) => setItem(e.target.value)} />
                </div>
                <div>
                    <label htmlFor="reason">Reason:</label>
                    <textarea name="reason" id="reason" placeholder='Enter reason for replacement' value={reason} onChange={(e) => setReason(e.target.value)} />
                </div>
                <div>
                    <label htmlFor="date">replacement date:</label>
                    <input type="date" value={date} onChange={(e) => setDate(e.target.value)} />
                </div>
                <div>
                    <label htmlFor="replacementId">Replacement ID:</label>
                    <input type="text" name='replacementId' id='replacementId' placeholder='Enter replacement ID' value={replacementId} onChange={(e) => setReplacementId(e.target.value)} />
                </div>
                <div>
                    <input type="submit" />
                </div>
            </form>
        </div>
    )
}

export default Replacement