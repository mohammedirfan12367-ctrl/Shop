import mongoose from 'mongoose'

const replacementSchema = new mongoose.Schema({
    item: {
        type: String
    },
    reason: {
        type: String
    },
    date: {
        type: Date
    },
    replacementId: {
        type: String
    }
})

const replacementModel = mongoose.model('replacement', replacementSchema)

export default replacementModel;