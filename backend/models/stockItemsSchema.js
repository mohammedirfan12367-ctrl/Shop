import mongoose from 'mongoose'

const stockItemsSchema = new mongoose.Schema({
    stock: {
        type: Array
    }
})

const stockItemsModel = mongoose.model('stockItems', stockItemsSchema)

export default stockItemsModel