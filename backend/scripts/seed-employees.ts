/**
 * Seed script to add 20 employees to a company
 * Usage: npx ts-node scripts/seed-employees.ts <adminEmail>
 */

import mongoose from 'mongoose'
import dotenv from 'dotenv'

// Import all models to register schemas
import Company from '../src/models/Company'
import User from '../src/models/User'
import Employee from '../src/models/Employee'
import Department from '../src/models/Department'

dotenv.config()

const MONGO_URI = process.env.MONGO_URI || 'mongodb://localhost:27017/HR-DATABASE'

// Sample employee data
const employeeTemplates = [
  { firstName: 'Chinedu', lastName: 'Okafor', position: 'Senior Software Engineer', department: 0, employmentType: 'FULL_TIME' },
  { firstName: 'Amara', lastName: 'Adeyemi', position: 'Product Manager', department: 0, employmentType: 'FULL_TIME' },
  { firstName: 'Kofi', lastName: 'Mensah', position: 'UX/UI Designer', department: 1, employmentType: 'FULL_TIME' },
  { firstName: 'Zainab', lastName: 'Hassan', position: 'Data Analyst', department: 2, employmentType: 'FULL_TIME' },
  { firstName: 'Tunde', lastName: 'Ayokunle', position: 'HR Specialist', department: 3, employmentType: 'FULL_TIME' },
  { firstName: 'Fatima', lastName: 'Mohammed', position: 'Finance Manager', department: 4, employmentType: 'FULL_TIME' },
  { firstName: 'Kwame', lastName: 'Boateng', position: 'Junior Developer', department: 0, employmentType: 'FULL_TIME' },
  { firstName: 'Aisha', lastName: 'Ibrahim', position: 'Content Writer', department: 5, employmentType: 'FULL_TIME' },
  { firstName: 'Emeka', lastName: 'Nwosu', position: 'QA Engineer', department: 1, employmentType: 'FULL_TIME' },
  { firstName: 'Nadia', lastName: 'Ahmed', position: 'Sales Executive', department: 5, employmentType: 'FULL_TIME' },
  { firstName: 'Victor', lastName: 'Obi', position: 'Backend Developer', department: 0, employmentType: 'FULL_TIME' },
  { firstName: 'Sophia', lastName: 'Mensah', position: 'Marketing Manager', department: 5, employmentType: 'FULL_TIME' },
  { firstName: 'Ibrahim', lastName: 'Yusuf', position: 'Systems Administrator', department: 2, employmentType: 'FULL_TIME' },
  { firstName: 'Leah', lastName: 'Okoro', position: 'Accountant', department: 4, employmentType: 'FULL_TIME' },
  { firstName: 'David', lastName: 'Kimani', position: 'Senior Manager', department: 3, employmentType: 'FULL_TIME' },
  { firstName: 'Grace', lastName: 'Eze', position: 'DevOps Engineer', department: 2, employmentType: 'FULL_TIME' },
  { firstName: 'Rashid', lastName: 'Hassan', position: 'Business Analyst', department: 1, employmentType: 'FULL_TIME' },
  { firstName: 'Nneka', lastName: 'Mbatha', position: 'HR Coordinator', department: 3, employmentType: 'PART_TIME' },
  { firstName: 'Samuel', lastName: 'Owusu', position: 'Frontend Developer', department: 0, employmentType: 'FULL_TIME' },
  { firstName: 'Zara', lastName: 'Ali', position: 'Compliance Officer', department: 4, employmentType: 'FULL_TIME' }
]

const departments = [
  { name: 'Engineering', code: 'ENG' },
  { name: 'Design', code: 'DES' },
  { name: 'IT Operations', code: 'ITO' },
  { name: 'Human Resources', code: 'HR' },
  { name: 'Finance', code: 'FIN' },
  { name: 'Sales & Marketing', code: 'SAM' }
]

async function seedEmployees(adminEmail: string) {
  try {
    console.log(`🔍 Connecting to MongoDB: ${MONGO_URI}`)
    await mongoose.connect(MONGO_URI)
    console.log('✅ Connected to MongoDB\n')

    // Find admin user by email
    console.log(`🔍 Finding admin user: ${adminEmail}`)
    const admin = await User.findOne({ email: adminEmail })
    if (!admin) {
      console.error(`❌ Admin user not found: ${adminEmail}`)
      process.exit(1)
    }
    console.log(`✅ Found admin: ${admin.name} (${admin.email})`)
    
    // Find company
    const company = await Company.findById(admin.company)
    if (!company) {
      console.error(`❌ Company not found for admin`)
      process.exit(1)
    }
    console.log(`✅ Company: ${company.name} (ID: ${company._id})\n`)

    const companyId = company._id

    // Create or find departments
    console.log('📂 Creating departments...')
    const createdDepts: any[] = []
    for (const dept of departments) {
      try {
        let existing = await Department.findOne({ company: companyId, code: dept.code })
        if (!existing) {
          existing = await Department.create({
            company: companyId,
            name: dept.name,
            code: dept.code,
            description: `${dept.name} Department`
          })
          console.log(`  ✅ Created: ${dept.name}`)
        } else {
          console.log(`  ℹ️  Exists: ${dept.name}`)
        }
        createdDepts.push(existing)
      } catch (err: any) {
        // If department already exists, just find and use it
        const existing = await Department.findOne({ company: companyId, name: dept.name })
        if (existing) {
          console.log(`  ℹ️  Exists: ${dept.name}`)
          createdDepts.push(existing)
        } else {
          console.log(`  ⚠️  Failed to create/find: ${dept.name}`)
        }
      }
    }
    console.log()

    // Create employees
    console.log('👥 Creating 20 employees...')
    const createdEmployees: any[] = []
    
    for (let i = 0; i < employeeTemplates.length; i++) {
      const template = employeeTemplates[i]
      const deptIndex = template.department
      const dept = createdDepts[deptIndex]

      // Generate unique email
      const emailBase = `${template.firstName.toLowerCase()}.${template.lastName.toLowerCase()}`
      const email = `${emailBase}${i}@borhs.com`

      // Generate employee ID
      const employeeId = `EMP-${Date.now()}-${i}`.substring(0, 20)

      // Random start date in last 24 months
      const startDate = new Date()
      startDate.setMonth(startDate.getMonth() - Math.floor(Math.random() * 24))

      try {
        const employee = await Employee.create({
          company: companyId,
          firstName: template.firstName,
          lastName: template.lastName,
          email,
          employeeId,
          position: template.position,
          department: dept._id,
          employmentType: template.employmentType,
          startDate,
          phone: `+234${Math.floor(Math.random() * 9000000000 + 1000000000)}`,
          isArchived: false,
          emergencyContacts: []
        })
        createdEmployees.push(employee)
        console.log(`  ✅ ${i + 1}. ${template.firstName} ${template.lastName} - ${template.position}`)
      } catch (err: any) {
        console.log(`  ⚠️  ${i + 1}. ${template.firstName} ${template.lastName} - Error: ${err.message}`)
      }
    }

    console.log(`\n✅ Successfully created ${createdEmployees.length} employees`)
    console.log(`\n📊 Summary:`)
    console.log(`   Company: ${company.name}`)
    console.log(`   Employees: ${createdEmployees.length}`)
    console.log(`   Departments: ${createdDepts.length}`)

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
seedEmployees(adminEmail)
