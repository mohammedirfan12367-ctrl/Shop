import mongoose from 'mongoose';

const creditReportSchema = new mongoose.Schema({

    name: {
        type: String,
        required: true,
    },
    phone: {
        type: Number,
        required: true
    },
    service: {
        type: String,
        required: true
    },
    takenOn: {
        type: Date,
        required: true
    },
    paymentOn: {
        type: Date,
        required: true
    },
    amount: {
        type: Number,
        required: true
    }
}, {
    timestamps: true,
});

creditReportSchema.index({ takenOn: -1, paymentOn: 1 });
const creditReportModel = mongoose.model('creditReport', creditReportSchema);

export default creditReportModel;
