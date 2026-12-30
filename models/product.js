const mongoose = require('mongoose');

const productSchema = new mongoose.Schema({
    name: { type: String, required: true },
    subtitle: { type: String, default: '' },
    price: { type: Number, required: true },
    category: { type: String, required: true },
    tag: { type: String, default: 'Popular' },
    image: { type: String, default: '/images/default.jpg' },
    images: [{ type: String }],                          
    description: { type: String, default: '' },          
    careLevel: { type: String, default: 'Easy Care' },   
    waterNeeds: { type: String, default: 'Moderate Water' },
    lightNeeds: { type: String, default: 'Indirect Light' },
    delivery: { type: String, default: 'Fast Delivery' },
    availability: { type: String, default: 'In Stock' } 
}, { timestamps: true });

module.exports = mongoose.model('Product', productSchema);