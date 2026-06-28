import fetch from 'node-fetch'; // if available, or just native fetch in Node 18+

async function testMentorship() {
    try {
        // 1. Login as student
        const loginRes = await fetch('http://localhost:3000/api/auth/login', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ email: 'student_mentorship@example.com', password: 'password123', role: 'student' })
        });
        
        const loginData = await loginRes.json();
        console.log('Login Response:', loginRes.status, loginData);
        
        const cookie = loginRes.headers.get('set-cookie');
        console.log('Cookie:', cookie);

        // 2. Fetch Alumni
        const alumniRes = await fetch('http://localhost:3000/api/mentorship/alumni');
        const alumniData = await alumniRes.json();
        console.log('Alumni:', alumniData);
        
        if (!alumniData || alumniData.length === 0) {
            console.log('No alumni found');
            return;
        }
        
        const alumniId = alumniData[0].userId;
        console.log('Target Alumni ID:', alumniId);

        // 3. Make Mentorship Request
        const reqRes = await fetch('http://localhost:3000/api/mentorship/requests', {
            method: 'POST',
            headers: { 
                'Content-Type': 'application/json',
                'Cookie': cookie
            },
            body: JSON.stringify({
                alumniId: alumniId,
                topic: 'Resume Review',
                message: 'Testing API'
            })
        });
        
        const reqData = await reqRes.text();
        console.log('Request Response:', reqRes.status, reqData);

    } catch (e) {
        console.error(e);
    }
}

testMentorship();
