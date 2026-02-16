const fs = require('fs')
const path = require('path')

async function run() {
  try {
    const tokenFile = path.join(__dirname, 'token.txt')
    const token = fs.readFileSync(tokenFile, 'utf-8').trim()

    console.log('')
    console.log('===== TESTING EMPLOYEES API =====')
    console.log('Token:', token.substring(0, 50) + '...')
    console.log('')

    const res = await fetch('http://localhost:5000/api/employees?limit=100', {
      headers: {
        Authorization: `Bearer ${token}`
      }
    })

    console.log('Response Status:', res.status)
    const text = await res.text()
    const json = JSON.parse(text)

    if (json.success) {
      console.log('')
      console.log('✅ SUCCESS - Employees found:')
      console.log(`   Total: ${json.pagination.total}`)
      if (json.data && json.data.length > 0) {
        json.data.forEach(emp => {
          console.log(`   - ${emp.firstName} ${emp.lastName} (ID: ${emp.employeeId})`)
        })
      }
    } else {
      console.log('❌ Error:', json.message)
      console.log('Full response:', JSON.stringify(json, null, 2))
    }

    process.exit(0)
  } catch (err) {
    console.error('Error:', err.message || err)
    process.exit(1)
  }
}

run()
