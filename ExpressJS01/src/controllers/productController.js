const Product = require('../models/Product');
const elasticClient = require('../config/elasticsearch');

const seedProducts = async () => {
  try {
    const count = await Product.countDocuments();
    if (count === 0) {
      const sampleProducts = [
        { name: "Áo Thun Đen", category: "Quần Áo", price: 200000, views: 150 },
        { name: "Quần Jeans Xanh", category: "Quần Áo", price: 500000, views: 300 },
        { name: "Laptop Dell XPS", category: "Điện Tử", price: 15000000, views: 500 },
        { name: "Tai Nghe Bluetooth", category: "Điện Tử", price: 800000, views: 200 },
        { name: "Giày Sneaker Trắng", category: "Giày Dép", price: 1200000, views: 400 },
        { name: "Áo Khoác Hoodie", category: "Quần Áo", price: 700000, views: 250 },
        { name: "Điện Thoại iPhone", category: "Điện Tử", price: 20000000, views: 600 },
        { name: "Sandal Nữ", category: "Giày Dép", price: 300000, views: 180 },
      ];
      
      const products = await Product.insertMany(sampleProducts);
      
      // Index tất cả sản phẩm vào Elasticsearch
      const body = products.flatMap(product => [
        { index: { _index: 'products', _id: product._id.toString() } },
        {
          name: product.name,
          category: product.category,
          price: product.price,
          views: product.views
        }
      ]);

      await elasticClient.bulk({ refresh: true, body });
      console.log('Dữ liệu mẫu đã được thêm vào database và Elasticsearch.');
    }
  } catch (error) {
    console.error('Lỗi khi thêm dữ liệu mẫu:', error.message);
  }
};

exports.initSeed = async (req, res, next) => {
  await seedProducts();
  next();
};

exports.getProducts = async (req, res) => {
  try {
    const { search, category, minPrice, maxPrice, sortBy, page = 1, limit = 10 } = req.query;

    let elasticQuery = {
      index: 'products',
      from: (page - 1) * limit,
      size: parseInt(limit)
    };

    // Xây dựng query cho Elasticsearch
    const mustClauses = [];
    const filterClauses = [];

    // Tìm kiếm full-text
    if (search) {
      mustClauses.push({
        multi_match: {
          query: search,
          fields: ['name^3', 'category^2'], // Boost điểm cho name và category
          fuzziness: 'AUTO' // Tìm kiếm gần đúng
        }
      });
    }

    // Lọc theo category
    if (category) {
      filterClauses.push({
        term: { category: category.toLowerCase() }
      });
    }

    // Lọc theo khoảng giá
    if (minPrice || maxPrice) {
      const priceRange = {};
      if (minPrice) priceRange.gte = parseFloat(minPrice);
      if (maxPrice) priceRange.lte = parseFloat(maxPrice);
      
      filterClauses.push({
        range: { price: priceRange }
      });
    }

    // Xây dựng body query
    if (mustClauses.length > 0 || filterClauses.length > 0) {
      elasticQuery.body = {
        query: {
          bool: {
            must: mustClauses,
            filter: filterClauses
          }
        }
      };
    }

    // Sắp xếp
    if (sortBy === 'views') {
      elasticQuery.body = elasticQuery.body || {};
      elasticQuery.body.sort = [{ views: { order: 'desc' } }];
    } else if (sortBy === 'price') {
      elasticQuery.body = elasticQuery.body || {};
      elasticQuery.body.sort = [{ price: { order: 'asc' } }];
    }

    // Thực hiện tìm kiếm
    const result = await elasticClient.search(elasticQuery);

    // Lấy thông tin chi tiết từ MongoDB
    const productIds = result.hits.hits.map(hit => hit._id);
    const products = await Product.find({
      _id: { $in: productIds }
    });

    res.status(200).json({
      products,
      total: result.hits.total.value,
      page: parseInt(page),
      totalPages: Math.ceil(result.hits.total.value / limit)
    });

  } catch (error) {
    console.error('Elasticsearch search error:', error);
    res.status(500).json({ message: 'Lỗi server', error: error.message });
  }
};

exports.createProduct = async (req, res) => {
  try {
    const { name, category, price, views } = req.body;
    const product = new Product({ name, category, price, views: views || 0 });
    await product.save();
    res.status(201).json(product);
  } catch (error) {
    res.status(400).json({ message: 'Lỗi khi tạo sản phẩm', error: error.message });
  }
};

// Tạo index và mapping cho Elasticsearch
exports.initElasticsearchIndex = async () => {
  try {
    const indexExists = await elasticClient.indices.exists({ index: 'products' });
    
    if (!indexExists) {
      await elasticClient.indices.create({
        index: 'products',
        body: {
          mappings: {
            properties: {
              name: { type: 'text', analyzer: 'standard' },
              category: { type: 'keyword' },
              price: { type: 'float' },
              views: { type: 'integer' }
            }
          }
        }
      });
      console.log('Elasticsearch index created');
    }
  } catch (error) {
    console.error('Error creating Elasticsearch index:', error);
  }
};