const jose = require('jose');
const dotenv = require('dotenv');
dotenv.config();

async function testApi() {
  const secret = new TextEncoder().encode(process.env.JWT_SECRET || 'fallback_secret');
  
  // Create an officer token
  const token = await new jose.SignJWT({ 
      id: 'mock_officer_id', 
      role: 'officer', 
      email: 'officer@test.com' 
    })
    .setProtectedHeader({ alg: 'HS256' })
    .setExpirationTime('2h')
    .sign(secret);

  console.log("Generated Token:", token);

  const res = await fetch('http://localhost:3000/api/officer/students', {
    headers: {
      'Cookie': `session=${token}`
    }
  });

  console.log("Status:", res.status);
  const text = await res.text();
  console.log("Raw Response Body:", text);
}

testApi().catch(console.error);
