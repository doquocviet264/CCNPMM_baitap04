const { Client } = require('@elastic/elasticsearch');
require('dotenv').config();

const client = new Client({ node: process.env.ELASTICSEARCH_NODE });

async function checkConnection() {
    try {
        const health = await client.cluster.health({});
        console.log('Elasticsearch connection is healthy:', health);
    } catch (error) {
        console.error('Elasticsearch connection error:', error);
    }
}

checkConnection();

module.exports = client;