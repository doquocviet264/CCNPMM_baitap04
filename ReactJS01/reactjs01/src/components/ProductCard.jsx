import React from 'react';

const ProductCard = ({ product }) => {
    return (
        <div style={{ border: '1px solid #ccc', padding: '16px', margin: '8px', borderRadius: '8px' }}>
            <img src={product.imageUrl || 'https://via.placeholder.com/150'} alt={product.name} style={{ maxWidth: '100%' }} />
            <h3>{product.name}</h3>
            <p>${product.price}</p>
            <p>{product.description.substring(0, 100)}...</p>
        </div>
    );
};

export default ProductCard;