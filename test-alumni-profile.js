import fetch from 'node-fetch';

async function testAlumniProfile() {
    try {
        // 1. Login as alumni
        const loginRes = await fetch('http://localhost:3000/api/auth/login', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ email: 'alumni_mentorship@example.com', password: 'password123', role: 'alumni' })
        });
        
        const loginData = await loginRes.json();
        const cookie = loginRes.headers.get('set-cookie');

        // 2. Fetch Profile
        const getRes = await fetch('http://localhost:3000/api/alumni/profile', {
            headers: { 'Cookie': cookie }
        });
        const getData = await getRes.json();
        console.log('GET Profile Status:', getRes.status);
        console.log('GET Profile Data:', getData);

        // 3. Update Profile
        const putRes = await fetch('http://localhost:3000/api/alumni/profile', {
            method: 'PUT',
            headers: { 
                'Content-Type': 'application/json',
                'Cookie': cookie 
            },
            body: JSON.stringify({
                department: 'CSE',
                bio: 'Updated bio from script',
                yearsOfExperience: '5',
                githubLink: 'https://github.com/sarahj-updated'
            })
        });
        const putData = await putRes.json();
        console.log('PUT Profile Status:', putRes.status);
        console.log('PUT Profile Data:', putData);

    } catch (e) {
        console.error(e);
    }
}

testAlumniProfile();
