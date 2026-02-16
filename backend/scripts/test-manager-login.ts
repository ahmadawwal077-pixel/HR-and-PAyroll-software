/**
 * Test script for manager login functionality
 * This script ensures department heads have phone numbers set for login
 */

import mongoose from 'mongoose'
import dotenv from 'dotenv'

// Import models
import Employee from '../src/models/Employee'
import Company from '../src/models/Company'

dotenv.config()

const MONGO_URI = process.env.MONGO_URI || 'mongodb://localhost:27017/HR-DATABASE'

async function testManagerLogin() {
  try {
    console.log(`🔍 Connecting to MongoDB: ${MONGO_URI}`)
    await mongoose.connect(MONGO_URI)
    console.log('✅ Connected to MongoDB\n')

    // Find a department head
    console.log(`👔 Looking for a department head...`)
    const head = await Employee.findOne({
      isDepartmentHead: true
    }).populate('company').populate('department')

    if (!head) {
      console.error('❌ No department head found')
      console.log('\nRun seed-department-heads.ts first to assign department heads')
      await mongoose.connection.close()
      process.exit(1)
    }

    console.log(`✅ Found department head: ${head.firstName} ${head.lastName}`)
    console.log(`   Email: ${head.email}`)
    console.log(`   Department: ${(head.department as any)?.name || 'Unknown'}`)
    console.log(`   Company: ${(head.company as any)?.name || 'Unknown'}`)

    // Ensure phone number is set
    if (!head.phone) {
      console.log(`⚠️  Phone number not set. Setting test phone: +1-555-0100`)
      head.phone = '+1-555-0100'
      await head.save()
    }

    console.log(`   Phone: ${head.phone}\n`)

    // Display manager login credentials
    console.log(`🔐 Manager Login Credentials:`)
    console.log(`   Email: ${head.email}`)
    console.log(`   Phone: ${head.phone}`)
    console.log(`\n💡 Use these credentials on the login page:`)
    console.log(`   1. Navigate to http://localhost:5173/login`)
    console.log(`   2. Click "Manager Login" button`)
    console.log(`   3. Enter email: ${head.email}`)
    console.log(`   4. Enter phone: ${head.phone}`)
    console.log(`   5. Click "Sign In"\n`)

    console.log(`✅ Manager login setup complete!`)
    console.log(`   Backend API endpoint: /api/auth/login-manager`)
    console.log(`   Manager dashboard will be available after login\n`)

    await mongoose.connection.close()
    console.log('✅ Database connection closed.')
    process.exit(0)
  } catch (err: any) {
    console.error('❌ Error:', err.message)
    try {
      await mongoose.connection.close()
    } catch (_) {}
    process.exit(1)
  }
}

testManagerLogin()
