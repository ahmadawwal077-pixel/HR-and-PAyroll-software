const path = require('path')
require('dotenv').config({ path: path.join(__dirname, '..', '.env') })
const mongoose = require('mongoose')

async function run() {
  try {
    const uri = process.env.MONGO_URI
    if (!uri) {
      console.error('MONGO_URI not set')
      process.exit(1)
    }

    await mongoose.connect(uri)
    console.log('Connected to MongoDB\n')

    // Find employees EMP-001 and EMP-002
    const emps = await mongoose.connection.db
      .collection('employees')
      .find({ employeeId: { $in: ['EMP-001', 'EMP-002'] } }, { projection: { employeeId: 1, company: 1, firstName: 1, lastName: 1 } })
      .toArray()

    console.log('===== EMPLOYEES FOUND =====')
    emps.forEach(e => {
      console.log(`• ${e.employeeId} - ${e.firstName} ${e.lastName}`)
      console.log(`  Company ID: ${e.company}\n`)
    })

    if (emps.length > 0) {
      const companyId = emps[0].company.toString()

      // Find users in that company
      const users = await mongoose.connection.db
        .collection('users')
        .find({ company: new mongoose.Types.ObjectId(companyId) }, { projection: { email: 1, role: 1 } })
        .toArray()

      console.log(`\n===== USERS IN COMPANY ${companyId.substring(0, 8)}... =====`)
      users.forEach(u => {
        console.log(`• ${u.email} (${u.role})`)
      })

      console.log('\n⚠️  You need to LOGIN with one of these accounts to see EMP-001 and EMP-002')
    }

    process.exit(0)
  } catch (err) {
    console.error('Error:', err.message || err)
    process.exit(1)
  }
}

run()
