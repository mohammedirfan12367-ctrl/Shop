import React, { useContext } from 'react';
import '../stylesheets/home.css';
import { authContext } from '../authContext';
import { Link } from 'react-router-dom';

const Home = () => {
    const { isAuthenticated } = useContext(authContext);

    const now = new Date();
    const day = String(now.getDate()).padStart(2, '0');
    const month = String(now.getMonth() + 1).padStart(2, '0');
    const year = now.getFullYear();

    const formattedDate = `${day}/${month}/${year}`;

    return (
        <>
            {
                isAuthenticated ?
                    <div className="home-container">
                        <header className="home-hero">
                            <h1>Welcome to Repair Shop Manager</h1>
                            <p>Manage your vehicle repair shop efficiently and effortlessly.</p>
                        </header>

                        <section className="quick-links">
                            <h2>{formattedDate}</h2>
                            <div className="card-grid">
                                <Link to="/transaction" className="card">Make a transaction</Link>
                                <Link to="/buystock" className="card">Buy Stock</Link>
                                <Link to="/staffsalary" className="card">Staff Salary</Link>
                                <Link to="/orderedstock" className="card">Stock details</Link>
                                <Link to="/viewtransactions" className="card">View Transactions</Link>
                                <Link to="/dailyreport" className="card">Daily Report</Link>
                                <Link to="/pickreport" className="card">Pick Report (view)</Link>
                                <Link to="/futureorder" className="card">Future Order</Link>
                                <Link to="/viewfutureorders" className="card">View future orders</Link>
                                <Link to="/reportcredit" className="card">Report credit</Link>
                                <Link to="/viewcreditreports" className="card">View credit reports</Link>
                                <Link to="/addstockitems" className="card">Add stock items</Link>
                                <Link to="/picktransactiondate" className="card">Pick Date (transaction)</Link>
                                <Link to="/replacement" className="card">Add replacements</Link>
                                <Link to="/viewreplacements" className="card">View replacements</Link>
                                <Link to="/insights" className="card">AI reorder insights</Link>
                            </div>
                        </section>
                    </div>
                    :
                    <div className="not-auth-container">
                        <div className="not-auth-content">
                            <h1>Not Authenticated</h1>
                            <p>Please <Link to="/login">Login</Link> to continue.</p>
                        </div>
                    </div>
            }
        </>
    );
};

export default Home;
