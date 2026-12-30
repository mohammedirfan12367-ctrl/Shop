import axios from 'axios'
import React, { useState } from 'react'
import toast from 'react-hot-toast'
// import '../stylesheets/creditreport.css'

const ReportCredit = () => {

    const [name, setName] = useState('')
    const [phone, setPhone] = useState('')
    const [service, setService] = useState('')
    const [takenOn, setTakenOn] = useState('')
    const [paymentOn, setPaymentOn] = useState('')
    const [amount, setAmount] = useState('')

    // Refer MakeTransaction.jsx for Items used (in case)

    const reportCredit = async (e) => {
        e.preventDefault()
        try {
            const response = await axios.post("/reportcredit", { name, phone, service, takenOn, paymentOn, amount }, { withCredentials: true })
            if (response.data.success) {
                toast.success("Credit report saved successfully!")
                setName('');
                setPhone('');
                setService('');
                setTakenOn('');
                setPaymentOn('');
                setAmount('');
            } else {
                toast.error("Failed to save credit report")
            }
        } catch (error) {
            const errorMessage =
                error?.response?.data?.message || error?.message || "Something went wrong";
            toast.error(errorMessage);
        }
    }

    return (
        <div className='transaction-container'>
            <form onSubmit={reportCredit} className='transaction-form'>
                <div>
                    <label htmlFor="name">Name:</label>
                    <input type="text" name='name' id='name' placeholder='Enter name of debtor' value={name} onChange={(e) => setName(e.target.value)} />
                </div>
                <div>
                    <label htmlFor="phone">Phone:</label>
                    <input type="number" name="phone" id="phone" placeholder='Enter contact number of debtor' value={phone} onChange={(e) => setPhone(e.target.value)} />
                </div>
                <div>
                    <label htmlFor="service">Service:</label>
                    <textarea name="service" id="service" placeholder='Enter service or reason for credit' value={service} onChange={(e) => setService(e.target.value)}></textarea>
                </div>
                <div>
                    <label htmlFor="takenon">Taken / Serviced on:</label>
                    <input type="date" id='takenon' name='takenon' value={takenOn} onChange={(e) => setTakenOn(e.target.value)} />
                </div>
                <div>
                    <label htmlFor="paymentOn">Payment on:</label>
                    <input type="date" id='paymentOn' name='paymentOn' value={paymentOn} onChange={(e) => setPaymentOn(e.target.value)} />
                </div>
                <div>
                    <label htmlFor="amount">Amount:</label>
                    <input type="number" name="amount" id="amount" placeholder='Enter credit amount' value={amount} onChange={(e) => setAmount(e.target.value)} />
                </div>
                <div>
                    <input type="submit" />
                </div>
            </form>
        </div>
    )
}

export default ReportCredit