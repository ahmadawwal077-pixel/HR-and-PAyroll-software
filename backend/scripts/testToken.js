const token = process.argv[2]

async function run() {
  if (!token) {
    console.error('Usage: node testToken.js <token>')
    process.exit(1)
  }

  try {
    console.log('Testing /api/employees with token...\n')

    const res = await fetch('http://localhost:5000/api/employees?limit=100', {
      headers: {
        Authorization: `Bearer ${token}`
      }
    })

    const text = await res.text()
    console.log('Status:', res.status)
    const json = JSON.parse(text)

    if (json.success) {
      console.log('\n✅ SUCCESS\n')
      console.log('Total employees:', json.pagination.total)
      if (json.data && json.data.length > 0) {
        console.log('\nEmployees:')
        json.data.forEach(emp => {
          console.log(`  • ${emp.firstName} ${emp.lastName}`)
          console.log(`    ID: ${emp.employeeId}`)
          console.log(`    Email: ${emp.email}`)
          console.log(`    Dept: ${emp.department?.name || 'N/A'}`)
          console.log('')
        })
      } else {
        console.log('No employees in this company')
      }
    } else {
      console.log('\n❌ Error:', json.message)
    }

    process.exit(0)
  } catch (err) {
    console.error('Error:', err.message || err)
    process.exit(1)
  }
}

run()
