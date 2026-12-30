import mongoose from 'mongoose';

const staffSalarySchema = new mongoose.Schema({
    salaries: {
        type: [Number]
    }
}, {
    timestamps: true,
});

const staffSalaryModel = mongoose.model('staffsalary', staffSalarySchema);

export default staffSalaryModel;
