const path = require('path')
require('dotenv').config({ path: path.join(__dirname, '..', '.env') })
const mongoose = require('mongoose')
const jwt = require('jsonwebtoken')

const uri = process.env.MONGO_URI
const secret = process.env.JWT_SECRET || 'secret'

async function run() {
  try {
    await mongoose.connect(uri, { useNewUrlParser: true, useUnifiedTopology: true })

    const user = await mongoose.connection.db.collection('users').findOne({ role: 'COMPANY_ADMIN' })
    if (!user) {
      console.error('No COMPANY_ADMIN user found')
      process.exit(1)
    }

    const token = jwt.sign({ id: user._id.toString(), role: user.role, company: user.company.toString() }, secret, { expiresIn: process.env.JWT_EXPIRY || '7d' })

    const url = 'http://localhost:5000/api/employees?limit=1000'
    const res = await fetch(url, {
      headers: {
        Authorization: `Bearer ${token}`
      }
    })

    const text = await res.text()
    console.log('Status:', res.status)
    console.log(text)
    process.exit(0)
  } catch (err) {
    console.error('Error calling employees endpoint:', err.message || err)
    process.exit(1)
  }
}

run()
