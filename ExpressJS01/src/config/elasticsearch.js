const { Client } = require('@elastic/elasticsearch');

const elasticClient = new Client({
  node: process.env.ELASTICSEARCH_URL || 'http://localhost:9200',
});

// Kiểm tra kết nối
elasticClient.ping()
  .then(() => console.log('Connected to Elasticsearch'))
  .catch(err => console.error('Elasticsearch connection error:', err));

module.exports = elasticClient;