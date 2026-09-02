const mongoose = require('mongoose');
const dns = require('dns');

// Force Google DNS to bypass network/firewall blocking MongoDB SRV lookups
dns.setServers(['8.8.8.8', '8.8.4.4', '1.1.1.1']);

const connectDB = async () => {
  try {
    const conn = await mongoose.connect(process.env.MONGODB_URI, {
      serverSelectionTimeoutMS: 10000,
    });
    console.log(`✅ MongoDB Connected: ${conn.connection.host}`);
  } catch (error) {
    console.error(`❌ Error connecting to MongoDB: ${error.message}`);
    console.error('Check: 1) Atlas IP Whitelist  2) Network/Firewall  3) Credentials in .env');
    process.exit(1);
  }
};

module.exports = connectDB;
