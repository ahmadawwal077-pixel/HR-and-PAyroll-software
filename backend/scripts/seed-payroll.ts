/**
 * Seed script to add payroll/salary records to all employees
 * Usage: npx ts-node scripts/seed-payroll.ts <adminEmail>
 */

import mongoose from 'mongoose'
import dotenv from 'dotenv'

// Import all models to register schemas
import Company from '../src/models/Company'
import User from '../src/models/User'
import Employee from '../src/models/Employee'
import Salary from '../src/models/Salary'

dotenv.config()

const MONGO_URI = process.env.MONGO_URI || 'mongodb://localhost:27017/HR-DATABASE'

// Salary ranges based on position (in USD)
const salaryRanges: Record<string, { base: number; allowance: number }> = {
  'Senior Software Engineer': { base: 85000, allowance: 15000 },
  'Senior Manager': { base: 95000, allowance: 20000 },
  'Product Manager': { base: 75000, allowance: 12000 },
  'Development Manager': { base: 80000, allowance: 14000 },
  'UX/UI Designer': { base: 60000, allowance: 8000 },
  'Data Analyst': { base: 65000, allowance: 10000 },
  'HR Specialist': { base: 50000, allowance: 7000 },
  'HR Manager': { base: 65000, allowance: 10000 },
  'HR Coordinator': { base: 35000, allowance: 4000 },
  'Finance Manager': { base: 70000, allowance: 12000 },
  'Accountant': { base: 45000, allowance: 6000 },
  'Junior Developer': { base: 40000, allowance: 5000 },
  'Backend Developer': { base: 70000, allowance: 10000 },
  'Frontend Developer': { base: 65000, allowance: 9000 },
  'Content Writer': { base: 35000, allowance: 4000 },
  'QA Engineer': { base: 50000, allowance: 7000 },
  'Sales Executive': { base: 45000, allowance: 10000 }, // Commission-based
  'Systems Administrator': { base: 55000, allowance: 8000 },
  'DevOps Engineer': { base: 75000, allowance: 12000 },
  'Marketing Manager': { base: 60000, allowance: 10000 },
  'Business Analyst': { base: 55000, allowance: 8000 },
  'Marketing Coordinator': { base: 30000, allowance: 3000 },
  'Compliance Officer': { base: 60000, allowance: 9000 }
}

// Default salary if position not found
const defaultSalary = { base: 50000, allowance: 6000 }

async function seedPayroll(adminEmail: string) {
  try {
    console.log(`🔍 Connecting to MongoDB: ${MONGO_URI}`)
    await mongoose.connect(MONGO_URI)
    console.log('✅ Connected to MongoDB\n')

    // Find admin user
    console.log(`🔍 Finding admin user: ${adminEmail}`)
    const admin = await User.findOne({ email: adminEmail })
    if (!admin) {
      console.error(`❌ Admin user not found: ${adminEmail}`)
      process.exit(1)
    }

    // Find company
    const company = await Company.findById(admin.company)
    if (!company) {
      console.error(`❌ Company not found`)
      process.exit(1)
    }
    console.log(`✅ Found company: ${company.name}\n`)

    const companyId = company._id

    // Get all employees
    console.log(`🔍 Fetching all employees...`)
    const employees = await Employee.find({ company: companyId, isArchived: false })
    console.log(`✅ Found ${employees.length} employees\n`)

    // Get existing salaries to check what's already created
    const existingSalaries = await Salary.find({ company: companyId })
    const employeeIdsWithSalary = new Set(existingSalaries.map(s => s.employee.toString()))

    // Create payroll for each employee
    console.log(`💰 Creating payroll records...`)
    let created = 0
    let skipped = 0

    for (const emp of employees) {
      // Skip if salary already exists
      if (employeeIdsWithSalary.has(emp._id.toString())) {
        console.log(`  ⏭️  ${emp.firstName} ${emp.lastName} - Already has salary`)
        skipped++
        continue
      }

      // Get salary range based on position
      const position = emp.position || 'Unknown'
      const range = salaryRanges[position] || defaultSalary

      // Calculate deductions (rough estimate: 15% for taxes, insurance, etc.)
      const deduction = Math.round(range.base * 0.15)

      try {
        const salary = await Salary.create({
          employee: emp._id,
          company: companyId,
          baseSalary: range.base,
          allowances: range.allowance,
          deductions: deduction,
          currency: 'USD',
          effectiveDate: new Date()
        })

        const totalGross = range.base + range.allowance
        const totalNet = totalGross - deduction

        console.log(
          `  ✅ ${emp.firstName} ${emp.lastName} - ${position}` +
          `\n     💵 Gross: $${totalGross.toLocaleString()} | Net: $${totalNet.toLocaleString()}`
        )
        created++
      } catch (err: any) {
        console.log(`  ⚠️  ${emp.firstName} ${emp.lastName} - Error: ${err.message}`)
      }
    }

    console.log(`\n✅ Successfully created ${created} payroll records`)
    if (skipped > 0) {
      console.log(`⏭️  Skipped ${skipped} employees (already have salary)`)
    }

    console.log(`\n📊 Summary:`)
    console.log(`   Company: ${company.name}`)
    console.log(`   Total Employees: ${employees.length}`)
    console.log(`   Payroll Created: ${created}`)
    console.log(`   Payroll Skipped: ${skipped}`)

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

// Get email from command line or use default
const adminEmail = process.argv[2] || 'ahmadauwal077@gmail.com'
seedPayroll(adminEmail)
