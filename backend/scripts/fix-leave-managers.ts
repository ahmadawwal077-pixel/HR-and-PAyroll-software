import dotenv from 'dotenv'
import mongoose from 'mongoose'
import Employee from '../src/models/Employee'
import LeaveRequest from '../src/models/LeaveRequest'
import User from '../src/models/User'

dotenv.config()

async function fixLeaveAndManagerRelationships() {
  try {
    await mongoose.connect(process.env.MONGO_URI as string)
    console.log('Connected to database\n')

    // Find Fatima and Bashir
    const fatima = await Employee.findOne({ email: 'fatima.mohammed5@borhs.com' }).populate('manager')
    const bashir = await Employee.findOne({ firstName: 'Bashir', lastName: 'Sulaiman' })

    console.log('=== INITIAL STATE ===')
    console.log('Fatima Employee ID:', fatima?._id.toString())
    console.log('Fatima Manager:', fatima?.manager ? 'Set' : 'NOT SET')
    console.log('Bashir Employee ID:', bashir?._id.toString())
    console.log()

    if (!fatima || !bashir) {
      console.log('Error: Could not find Fatima or Bashir')
      process.exit(1)
    }

    // Step 1: Check if Fatima has a manager User ID 
    const fatimaUser = await User.findOne({ email: 'fatima.mohammed5@borhs.com' })
    console.log('=== USER RECORDS ===')
    console.log('Fatima User ID:', fatimaUser?._id.toString())

    // Step 2: Set Fatima's manager to Bashir in Employee record if not already set
    if (!fatima.manager || fatima.manager.toString() !== bashir._id.toString()) {
      await Employee.updateOne(
        { _id: fatima._id },
        { manager: bashir._id }
      )
      console.log(`\nUpdated Fatima's manager to Bashir in Employee record`)
    }

    // Step 3: Fix all leave requests from Fatima without a manager
    const leavesBefore = await LeaveRequest.find({ employee: fatima._id }).lean()
    console.log(`\nFatima's leave requests before fix: ${leavesBefore.length}`)
    leavesBefore.forEach((l: any) => {
      console.log(`  - ${l._id}: status=${l.status}, manager=${l.manager || 'NULL'}`)
    })

    const fixResult = await LeaveRequest.updateMany(
      { employee: fatima._id, manager: null },
      { $set: { manager: bashir._id } }
    )
    console.log(`\nFixed ${fixResult.modifiedCount} leave requests (set manager to Bashir)`)

    // Verify
    const leavesAfter = await LeaveRequest.find({ employee: fatima._id }).lean()
    console.log(`\nFatima's leave requests after fix: ${leavesAfter.length}`)
    leavesAfter.forEach((l: any) => {
      console.log(`  - ${l._id}: status=${l.status}, manager=${l.manager}`)
    })

    console.log('\n✓ Fix complete!')
    process.exit(0)
  } catch (err) {
    console.error('Error:', err)
    process.exit(1)
  }
}

fixLeaveAndManagerRelationships()

