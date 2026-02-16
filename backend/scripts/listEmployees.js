const path = require('path')
require('dotenv').config({ path: path.join(__dirname, '..', '.env') })
const mongoose = require('mongoose')

const uri = process.env.MONGO_URI
if (!uri) {
  console.error('MONGO_URI not set in .env')
  process.exit(1)
}

async function run() {
  try {
    await mongoose.connect(uri, { useNewUrlParser: true, useUnifiedTopology: true })
    console.log('Connected to MongoDB')

    const docs = await mongoose.connection.db
      .collection('employees')
      .find({}, { projection: { employeeId: 1, company: 1, isArchived: 1, createdAt: 1 } })
      .sort({ createdAt: -1 })
      .limit(20)
      .toArray()

    console.log(JSON.stringify(docs, null, 2))
    process.exit(0)
  } catch (err) {
    console.error('Error querying employees:', err.message || err)
    process.exit(1)
  }
}

run()
