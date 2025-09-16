const mongoose = require('mongoose');
const elasticClient = require('../config/elasticsearch');

const productSchema = new mongoose.Schema({
  name: { type: String, required: true },
  category: { type: String, required: true },
  price: { type: Number, required: true },
  views: { type: Number, default: 0 }
});

// Tự động index sản phẩm vào Elasticsearch khi tạo mới
productSchema.post('save', async function(doc) {
  try {
    await elasticClient.index({
      index: 'products',
      id: doc._id.toString(),
      body: {
        name: doc.name,
        category: doc.category,
        price: doc.price,
        views: doc.views
      }
    });
  } catch (error) {
    console.error('Error indexing product to Elasticsearch:', error);
  }
});

// Tự động cập nhật index khi sản phẩm được update
productSchema.post('findOneAndUpdate', async function(doc) {
  if (doc) {
    try {
      await elasticClient.update({
        index: 'products',
        id: doc._id.toString(),
        body: {
          doc: {
            name: doc.name,
            category: doc.category,
            price: doc.price,
            views: doc.views
          }
        }
      });
    } catch (error) {
      console.error('Error updating product in Elasticsearch:', error);
    }
  }
});

// Tự động xóa index khi sản phẩm bị xóa
productSchema.post('findOneAndDelete', async function(doc) {
  if (doc) {
    try {
      await elasticClient.delete({
        index: 'products',
        id: doc._id.toString()
      });
    } catch (error) {
      console.error('Error deleting product from Elasticsearch:', error);
    }
  }
});

module.exports = mongoose.model('Product', productSchema);