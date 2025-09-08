// controllers/productController.js
const Product = require('../models/Product');
const Category = require('../models/Category');
const esClient = require('../config/elastic');

// ... (thêm hàm searchProducts ở bước sau)

// @desc    Lấy sản phẩm theo danh mục với phân trang
// @route   GET /api/products/category/:categorySlug
// @access  Public
exports.getProductsByCategory = async (req, res) => {
    try {
        const { categorySlug } = req.params;
        const page = parseInt(req.query.page) || 1;
        const limit = parseInt(req.query.limit) || 10;
        const skip = (page - 1) * limit;

        const category = await Category.findOne({ slug: categorySlug });
        if (!category) {
            return res.status(404).json({ msg: 'Category not found' });
        }

        const products = await Product.find({ category: category._id })
            .sort({ createdAt: -1 })
            .skip(skip)
            .limit(limit);

        const totalProducts = await Product.countDocuments({ category: category._id });
        const totalPages = Math.ceil(totalProducts / limit);

        res.json({
            products,
            currentPage: page,
            totalPages,
            totalProducts,
        });
    } catch (err) {
        console.error(err.message);
        res.status(500).send('Server Error');
    }
};
// ... (hàm getProductsByCategory ở trên)

// @desc    Tìm kiếm và lọc sản phẩm
// @route   GET /api/products/search
// @access  Public
exports.searchProducts = async (req, res) => {
    try {
        const { q, category, minPrice, maxPrice, hasPromotion, sortBy, page = 1, limit = 10 } = req.query;

        const elasticQuery = {
            bool: {
                must: [],
                filter: [],
            },
        };

        // 1. Fuzzy Search
        if (q) {
            elasticQuery.bool.must.push({
                multi_match: {
                    query: q,
                    fields: ['name^3', 'description'], // Ưu tiên tên sản phẩm hơn
                    fuzziness: 'AUTO',
                },
            });
        } else {
             elasticQuery.bool.must.push({ match_all: {} });
        }


        // 2. Filtering
        if (category) {
            elasticQuery.bool.filter.push({ term: { 'category.slug.keyword': category } });
        }
        if (minPrice || maxPrice) {
            const priceRange = {};
            if (minPrice) priceRange.gte = parseFloat(minPrice);
            if (maxPrice) priceRange.lte = parseFloat(maxPrice);
            elasticQuery.bool.filter.push({ range: { price: priceRange } });
        }
        if (hasPromotion) {
            elasticQuery.bool.filter.push({ term: { hasPromotion: hasPromotion === 'true' } });
        }

        // 3. Sorting
        let sort = [{ _score: { order: 'desc' } }]; // Mặc định sắp xếp theo độ liên quan
        if (sortBy) {
            if (sortBy === 'price_asc') sort = [{ price: { order: 'asc' } }];
            if (sortBy === 'price_desc') sort = [{ price: { order: 'desc' } }];
            if (sortBy === 'views_desc') sort = [{ views: { order: 'desc' } }];
            if (sortBy === 'latest') sort = [{ createdAt: { order: 'desc' } }];
        }

        const { body } = await esClient.search({
            index: 'products', // Tên index trong Elasticsearch
            from: (page - 1) * limit,
            size: limit,
            body: {
                query: elasticQuery,
                sort: sort,
            },
        });
        
        const hits = body.hits.hits;
        const total = body.hits.total.value;
        const products = hits.map(item => item._source);

        res.json({
            products,
            totalProducts: total,
            totalPages: Math.ceil(total / limit),
            currentPage: parseInt(page),
        });

    } catch (err) {
        console.error('Elasticsearch error:', err.meta ? err.meta.body : err);
        res.status(500).send('Server Error');
    }
};

// Hàm tiện ích để đồng bộ dữ liệu từ MongoDB sang Elasticsearch
// Bạn có thể tạo một route riêng để gọi hàm này khi cần
exports.syncMongoToElastic = async (req, res) => {
    try {
        console.log('Starting data sync to Elasticsearch...');
        const products = await Product.find().populate('category', 'name slug');

        if (products.length === 0) {
            return res.status(200).send('No products to sync.');
        }

        const body = products.flatMap(doc => {
            const productObject = doc.toObject();
            return [
                { index: { _index: 'products', _id: productObject._id.toString() } },
                {
                    ...productObject,
                    // Đảm bảo dữ liệu category được phẳng hóa để filter
                    category: {
                        _id: productObject.category._id,
                        name: productObject.category.name,
                        slug: productObject.category.slug,
                    }
                }
            ];
        });

        const { body: bulkResponse } = await esClient.bulk({ refresh: true, body });

        if (bulkResponse.errors) {
            console.error('Failed to sync some documents.');
        } else {
            console.log(`${products.length} documents synced successfully.`);
        }

        res.status(200).send('Sync completed.');
    } catch (err) {
        console.error('Sync error:', err);
        res.status(500).send('Failed to sync data.');
    }
};