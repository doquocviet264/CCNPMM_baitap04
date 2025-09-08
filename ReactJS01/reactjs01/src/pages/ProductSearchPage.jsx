// src/pages/ProductSearchPage.jsx
import React, { useState, useEffect, useCallback } from 'react';
import { searchProducts } from '../api';
import ProductCard from '../components/ProductCard';
import Loader from '../components/Loader';

// Hook debounce đơn giản
const useDebounce = (value, delay) => {
    const [debouncedValue, setDebouncedValue] = useState(value);
    useEffect(() => {
        const handler = setTimeout(() => {
            setDebouncedValue(value);
        }, delay);
        return () => {
            clearTimeout(handler);
        };
    }, [value, delay]);
    return debouncedValue;
};

const ProductSearchPage = () => {
    const [searchTerm, setSearchTerm] = useState('');
    const [filters, setFilters] = useState({
        category: '',
        minPrice: '',
        maxPrice: '',
        hasPromotion: false,
        sortBy: 'relevance',
    });
    const [results, setResults] = useState([]);
    const [loading, setLoading] = useState(false);
    
    const debouncedSearchTerm = useDebounce(searchTerm, 500); // 500ms delay

    const handleFilterChange = (e) => {
        const { name, value, type, checked } = e.target;
        setFilters(prev => ({
            ...prev,
            [name]: type === 'checkbox' ? checked : value,
        }));
    };

    const performSearch = useCallback(async () => {
        const params = {
            q: debouncedSearchTerm,
            category: filters.category || undefined,
            minPrice: filters.minPrice || undefined,
            maxPrice: filters.maxPrice || undefined,
            hasPromotion: filters.hasPromotion || undefined,
            sortBy: filters.sortBy === 'relevance' ? undefined : filters.sortBy,
        };
        
        setLoading(true);
        try {
            const { data } = await searchProducts(params);
            setResults(data.products);
        } catch (error) {
            console.error("Failed to search products:", error);
        } finally {
            setLoading(false);
        }
    }, [debouncedSearchTerm, filters]);

    useEffect(() => {
        performSearch();
    }, [performSearch]);

    return (
        <div>
            <h1>Product Search</h1>
            <div className="filters" style={{ display: 'flex', gap: '10px', marginBottom: '20px', flexWrap: 'wrap' }}>
                <input
                    type="text"
                    placeholder="Search for products..."
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                    style={{ flexGrow: 1, minWidth: '200px' }}
                />
                <input name="category" value={filters.category} onChange={handleFilterChange} placeholder="Category slug" />
                <input name="minPrice" type="number" value={filters.minPrice} onChange={handleFilterChange} placeholder="Min Price" />
                <input name="maxPrice" type="number" value={filters.maxPrice} onChange={handleFilterChange} placeholder="Max Price" />
                <label>
                    <input name="hasPromotion" type="checkbox" checked={filters.hasPromotion} onChange={handleFilterChange} />
                    Has Promotion
                </label>
                <select name="sortBy" value={filters.sortBy} onChange={handleFilterChange}>
                    <option value="relevance">Relevance</option>
                    <option value="latest">Latest</option>
                    <option value="price_asc">Price: Low to High</option>
                    <option value="price_desc">Price: High to Low</option>
                    <option value="views_desc">Most Viewed</option>
                </select>
            </div>

            {loading ? <Loader /> : (
                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(250px, 1fr))', gap: '16px' }}>
                    {results.length > 0 ? results.map((product) => (
                        <ProductCard key={product._id} product={product} />
                    )) : <p>No products found.</p>}
                </div>
            )}
        </div>
    );
};

export default ProductSearchPage;