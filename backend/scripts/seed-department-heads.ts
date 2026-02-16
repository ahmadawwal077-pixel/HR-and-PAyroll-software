/**
 * Seed script to assign one employee per department as department head
 * Usage: npx ts-node scripts/seed-department-heads.ts
 */

import mongoose from 'mongoose'
import dotenv from 'dotenv'

// Import models
import Company from '../src/models/Company'
import User from '../src/models/User'
import Employee from '../src/models/Employee'
import Department from '../src/models/Department'

dotenv.config()

const MONGO_URI = process.env.MONGO_URI || 'mongodb://localhost:27017/HR-DATABASE'

async function seedDepartmentHeads() {
  try {
    console.log(`🔍 Connecting to MongoDB: ${MONGO_URI}`)
    await mongoose.connect(MONGO_URI)
    console.log('✅ Connected to MongoDB\n')

    // Get all departments
    console.log(`🔍 Fetching all departments...`)
    const departments = await Department.find({})
    console.log(`✅ Found ${departments.length} departments\n`)

    // For each department, assign the first/highest-level employee as head
    console.log(`👔 Assigning department heads...`)
    let assigned = 0

    for (const dept of departments) {
      try {
        // Get one employee from this department (prefer higher salary/senior positions)
        const seniorPositions = [
          'Senior Manager',
          'Manager',
          'Senior Software Engineer',
          'Senior Engineer',
          'Lead',
          'Director',
          'Head'
        ]

        let head = null

        // First try to find employee with senior position
        for (const pos of seniorPositions) {
          head = await Employee.findOne({
            department: dept._id,
            position: { $regex: pos, $options: 'i' }
          }).sort({ createdAt: -1 })

          if (head) break
        }

        // If no senior found, just get the first employee
        if (!head) {
          head = await Employee.findOne({
            department: dept._id
          }).sort({ createdAt: 1 })
        }

        if (head) {
          // Update employee to mark as department head
          head.isDepartmentHead = true
          await head.save()

          const companyName = (await Company.findById(head.company))?.name || 'Unknown Company'
          console.log(`  ✅ [${companyName}] ${dept.name}: ${head.firstName} ${head.lastName} (${head.position})`)
          assigned++
        } else {
          const companyName = (await Company.findById(dept.company))?.name || 'Unknown Company'
          console.log(`  ⚠️  [${companyName}] ${dept.name}: No employees found`)
        }
      } catch (err: any) {
        console.log(`  ⚠️  ${dept.name}: Error - ${err.message}`)
      }
    }

    console.log(`\n✅ Successfully assigned ${assigned} department heads`)

    console.log(`\n📊 Summary:`)
    console.log(`   Total Departments: ${departments.length}`)
    console.log(`   Heads Assigned: ${assigned}`)

    await mongoose.connection.close()
    console.log('\n✅ Done! Database connection closed.')
    process.exit(0)
  } catch (err: any) {
    console.error('❌ Error:', err.message)
    try {
      await mongoose.connection.close()
    } catch (_) {}
    process.exit(1)
  }
}

seedDepartmentHeads()
