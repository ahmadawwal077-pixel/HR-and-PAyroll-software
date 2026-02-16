const path = require('path')
require('dotenv').config({ path: path.join(__dirname, '..', '.env') })
// Use global fetch available in Node 18+

async function run() {
  try {
    const timestamp = Date.now()
    const payload = {
      name: `Test Admin ${timestamp}`,
      email: `tester+${timestamp}@example.com`,
      password: 'Password123!',
      companyName: `Test Company ${timestamp}`
    }

    // Register
    const regRes = await fetch('http://localhost:5000/api/auth/register', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload)
    })

    const regJson = await regRes.json()
    console.log('Register status:', regRes.status)
    console.log(JSON.stringify(regJson, null, 2))

    if (!regJson.token) {
      console.error('Registration did not return a token')
      process.exit(1)
    }

    const token = regJson.token

    // Call employees endpoint
    const empRes = await fetch('http://localhost:5000/api/employees?limit=100', {
      headers: { Authorization: `Bearer ${token}` }
    })
    const empText = await empRes.text()
    console.log('\nEmployees call status:', empRes.status)
    console.log(empText)

    process.exit(0)
  } catch (err) {
    console.error('Error:', err.message || err)
    process.exit(1)
  }
}

run()
