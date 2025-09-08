import React, { useState, useEffect, useCallback, useRef } from 'react';
import { useInView } from 'react-intersection-observer';
import { fetchProductsByCategory } from '../api';
import ProductCard from '../components/ProductCard';
import Loader from '../components/Loader';

const ProductListPage = () => {
    const [products, setProducts] = useState([]);
    const [page, setPage] = useState(1);
    const [loading, setLoading] = useState(false);
    const [hasMore, setHasMore] = useState(true);
    const { ref, inView } = useInView({
        threshold: 1.0, // Kích hoạt khi phần tử hiển thị 100%
    });

    const categorySlug = 'electronics'; // Ví dụ: lấy sản phẩm từ danh mục 'electronics'

    const loadMoreProducts = useCallback(async () => {
        if (loading || !hasMore) return;
        setLoading(true);
        try {
            const { data } = await fetchProductsByCategory(categorySlug, page);
            setProducts((prev) => [...prev, ...data.products]);
            setPage((prev) => prev + 1);
            setHasMore(data.currentPage < data.totalPages);
        } catch (error) {
            console.error("Failed to fetch products:", error);
        } finally {
            setLoading(false);
        }
    }, [page, loading, hasMore, categorySlug]);

    useEffect(() => {
        if (inView && hasMore) {
            loadMoreProducts();
        }
    }, [inView, loadMoreProducts, hasMore]);
    
    // Tải dữ liệu lần đầu
    useEffect(() => {
      loadMoreProducts();
    }, []); // eslint-disable-line react-hooks/exhaustive-deps


    return (
        <div>
            <h1>Products in {categorySlug}</h1>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(250px, 1fr))', gap: '16px' }}>
                {products.map((product) => (
                    <ProductCard key={product._id} product={product} />
                ))}
            </div>
            
            {/* Element để trigger việc load thêm */}
            {hasMore && (
                <div ref={ref} style={{ height: '50px' }}>
                    {loading && <Loader />}
                </div>
            )}
            {!hasMore && <p style={{ textAlign: 'center' }}>You have seen it all!</p>}
        </div>
    );
};

export default ProductListPage;