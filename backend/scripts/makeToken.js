const path = require('path')
require('dotenv').config({ path: path.join(__dirname, '..', '.env') })
const mongoose = require('mongoose')
const jwt = require('jsonwebtoken')

const uri = process.env.MONGO_URI
const secret = process.env.JWT_SECRET || 'secret'

async function run() {
  try {
    await mongoose.connect(uri, { useNewUrlParser: true, useUnifiedTopology: true })

    const emailArg = process.argv[2]
    let user
    if (emailArg) {
      user = await mongoose.connection.db.collection('users').findOne({ email: emailArg })
    } else {
      user = await mongoose.connection.db.collection('users').findOne({ role: 'COMPANY_ADMIN' }, { sort: { createdAt: -1 } })
    }

    if (!user) {
      console.error('User not found')
      process.exit(1)
    }

    const payload = { id: user._id.toString(), role: user.role, company: user.company.toString() }
    const token = jwt.sign(payload, secret, { expiresIn: process.env.JWT_EXPIRY || '7d' })
    console.log(token)
    process.exit(0)
  } catch (err) {
    console.error('Error creating token:', err.message || err)
    process.exit(1)
  }
}

run()
