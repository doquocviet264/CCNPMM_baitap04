// models/Product.js
const mongoose = require('mongoose');

const ProductSchema = new mongoose.Schema({
    name: { type: String, required: true },
    description: { type: String, required: true },
    price: { type: Number, required: true },
    category: { type: mongoose.Schema.Types.ObjectId, ref: 'Category', required: true },
    imageUrl: { type: String },
    views: { type: Number, default: 0 },
    hasPromotion: { type: Boolean, default: false },
}, { timestamps: true });

// Tạo index text cho MongoDB (dùng cho tìm kiếm cơ bản nếu không có Elasticsearch)
ProductSchema.index({ name: 'text', description: 'text' });

module.exports = mongoose.model('Product', ProductSchema);