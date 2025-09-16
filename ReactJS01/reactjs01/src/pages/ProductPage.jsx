import React, { useState, useEffect } from 'react';

const productsData = [
  { id: 1, name: "Áo Thun", category: "Quần Áo", price: 200000, views: 150 },
  { id: 2, name: "Quần Jeans", category: "Quần Áo", price: 500000, views: 300 },
  { id: 3, name: "Laptop Dell", category: "Điện Tử", price: 15000000, views: 500 },
  { id: 4, name: "Tai Nghe", category: "Điện Tử", price: 800000, views: 200 },
  { id: 5, name: "Giày Sneaker", category: "Giày Dép", price: 1200000, views: 400 },
];

const ProductPage = () => {
  const [products, setProducts] = useState(productsData);
  const [searchTerm, setSearchTerm] = useState("");
  const [category, setCategory] = useState("");
  const [minPrice, setMinPrice] = useState("");
  const [maxPrice, setMaxPrice] = useState("");
  const [sortBy, setSortBy] = useState("");

  const categories = [...new Set(productsData.map((p) => p.category))];

  useEffect(() => {
    const fetchProducts = async () => {
      try {
        const params = new URLSearchParams({
          ...(searchTerm && { search: searchTerm }),
          ...(category && { category }),
          ...(minPrice && { minPrice }),
          ...(maxPrice && { maxPrice }),
          ...(sortBy && { sortBy }),
        });

        const response = await fetch(`http://localhost:8080/api/products?${params}`);
        if (!response.ok) {
          console.warn('API failed, using sample data');
          filterAndSortProducts();
          return;
        }

        const data = await response.json();

        if (Array.isArray(data.products)) {
          setProducts(data.products);
        } else {
          filterAndSortProducts();
        }

      } catch (error) {
        console.error('Fetch error, using sample data:', error);
        filterAndSortProducts();
      }
    };

    const filterAndSortProducts = () => {
      let filtered = [...productsData];

      // Lọc theo search term
      if (searchTerm) {
        filtered = filtered.filter(product =>
          product.name.toLowerCase().includes(searchTerm.toLowerCase())
        );
      }

      // Lọc theo category
      if (category) {
        filtered = filtered.filter(product => product.category === category);
      }

      // Lọc theo giá
      if (minPrice) {
        filtered = filtered.filter(product => product.price >= Number(minPrice));
      }
      if (maxPrice) {
        filtered = filtered.filter(product => product.price <= Number(maxPrice));
      }

      // Sắp xếp
      if (sortBy === "views") {
        filtered.sort((a, b) => b.views - a.views);
      } else if (sortBy === "price") {
        filtered.sort((a, b) => a.price - b.price);
      } else if (sortBy === "price_desc") {
        filtered.sort((a, b) => b.price - a.price);
      }

      setProducts(filtered);
    };

    fetchProducts();
  }, [searchTerm, category, minPrice, maxPrice, sortBy]);

  return (
    <div className="min-h-screen bg-gradient-to-b from-gray-100 to-gray-200 py-8">
      <div className="container mx-auto px-4">
        <h1 className="text-4xl font-extrabold text-center text-gray-800 mb-8 tracking-tight">
          Danh Sách Sản Phẩm
        </h1>

        {/* Bộ lọc */}
        <div className="bg-white rounded-xl shadow-lg p-6 mb-8">
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            <input
              type="text"
              placeholder="Tìm kiếm sản phẩm..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="border-2 border-gray-300 rounded-lg p-3 focus:outline-none focus:border-blue-500 transition duration-200"
            />
            <select
              value={category}
              onChange={(e) => setCategory(e.target.value)}
              className="border-2 border-gray-300 rounded-lg p-3 focus:outline-none focus:border-blue-500 transition duration-200"
            >
              <option value="">Tất cả thể loại</option>
              {categories.map((cat) => (
                <option key={cat} value={cat}>
                  {cat}
                </option>
              ))}
            </select>
            <input
              type="number"
              placeholder="Giá tối thiểu (VNĐ)"
              value={minPrice}
              onChange={(e) => setMinPrice(e.target.value)}
              className="border-2 border-gray-300 rounded-lg p-3 focus:outline-none focus:border-blue-500 transition duration-200"
            />
            <input
              type="number"
              placeholder="Giá tối đa (VNĐ)"
              value={maxPrice}
              onChange={(e) => setMaxPrice(e.target.value)}
              className="border-2 border-gray-300 rounded-lg p-3 focus:outline-none focus:border-blue-500 transition duration-200"
            />
          </div>
          <div className="mt-4 flex items-center justify-end">
            <label className="mr-3 text-gray-700 font-medium">Sắp xếp theo:</label>
            <select
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value)}
              className="border-2 border-gray-300 rounded-lg p-3 focus:outline-none focus:border-blue-500 transition duration-200"
            >
              <option value="">Mặc định</option>
              <option value="views">Lượt xem (cao nhất)</option>
              <option value="price">Giá (thấp đến cao)</option>
              <option value="price_desc">Giá (cao đến thấp)</option>
            </select>
          </div>
        </div>

        {/* Danh sách sản phẩm */}
        <div className="mb-4 text-gray-600">
          Tìm thấy {products.length} sản phẩm
        </div>
        
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {Array.isArray(products) && products.map((product) => (
            <div
              key={product.id}
              className="bg-white rounded-xl shadow-md overflow-hidden transform hover:scale-105 transition duration-300"
            >
              <div className="h-40 bg-gradient-to-br from-blue-100 to-purple-100 flex items-center justify-center">
                <span className="text-gray-500 font-medium">Hình ảnh sản phẩm</span>
              </div>
              <div className="p-5">
                <h2 className="text-xl font-bold text-gray-800 mb-2">{product.name}</h2>
                <p className="text-gray-600 mb-2">
                  <span className="font-semibold">Thể loại:</span> {product.category}
                </p>
                <p className="text-gray-600 mb-2">
                  <span className="font-semibold">Giá:</span> {product.price.toLocaleString('vi-VN')} VNĐ
                </p>
                <p className="text-gray-600">
                  <span className="font-semibold">Lượt xem:</span> {product.views}
                </p>
              </div>
            </div>
          ))}
        </div>

        {products.length === 0 && (
          <div className="text-center py-12 bg-white rounded-xl shadow-lg mt-6">
            <p className="text-gray-500 text-lg">Không tìm thấy sản phẩm nào</p>
            <p className="text-gray-400 mt-2">Hãy thử thay đổi bộ lọc tìm kiếm</p>
          </div>
        )}
      </div>
    </div>
  );
};

export default ProductPage;