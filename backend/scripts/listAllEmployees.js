const path = require('path')
require('dotenv').config({ path: path.join(__dirname, '..', '.env') })
const mongoose = require('mongoose')

async function run() {
  try {
    await mongoose.connect(process.env.MONGO_URI)

    const allEmps = await mongoose.connection.db
      .collection('employees')
      .find({}, { projection: { employeeId: 1, firstName: 1, lastName: 1, company: 1, createdAt: 1 } })
      .sort({ createdAt: -1 })
      .limit(15)
      .toArray()

    console.log('\n===== RECENT 15 EMPLOYEES =====\n')
    allEmps.forEach(e => {
      const d = new Date(e.createdAt).toLocaleString()
      const compId = e.company.toString()
      console.log(`${e.employeeId} - ${e.firstName} ${e.lastName}`)
      console.log(`  Company: ${compId}`)
      console.log(`  Created: ${d}\n`)
    })

    // Group by company
    const byCompany = {}
    allEmps.forEach(e => {
      const cid = e.company.toString()
      if (!byCompany[cid]) byCompany[cid] = []
      byCompany[cid].push(e.employeeId)
    })

    console.log('===== EMPLOYEES BY COMPANY =====')
    Object.entries(byCompany).forEach(([company, empIds]) => {
      console.log(`\nCompany ${company}:`)
      console.log(`  Employees: ${empIds.join(', ')}`)
    })

    process.exit(0)
  } catch (err) {
    console.error('Error:', err.message || err)
    process.exit(1)
  }
}

run()
