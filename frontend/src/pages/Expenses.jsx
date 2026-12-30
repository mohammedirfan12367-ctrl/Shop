import React, { useState } from 'react'

const Expenses = () => {
    const [expense, setExpense] = useState('')
    const [amount, setAmount] = useState(0)

    const handleOtherExpenses = (e) => {
        e.preventDefault()
    }

    return (
        <div>
            <h1>Other Expenses</h1>
            <form onSubmit={handleOtherExpenses}>
                <div>
                    <label htmlFor="expense">Expense:</label>
                    <input type="text" name='expense' id='expense' placeholder='Enter expense' value={expense} onChange={(e) => setExpense(e.target.value)} />
                </div>
                <div>
                    <label htmlFor="amount"></label>
                    <input type="number" name='amount' id='amount' placeholder='Enter amount' value={amount} onChange={(e) => setAmount(e.target.value)} />
                </div>
                <div>
                    <input type="submit" value="Submit" />
                </div>
            </form>
        </div>
    )
}

export default Expenses