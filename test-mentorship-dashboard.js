import fetch from 'node-fetch';

async function testMentorshipDashboard() {
    try {
        // 1. Login as alumni
        const loginRes = await fetch('http://localhost:3000/api/auth/login', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ email: 'alumni_mentorship@example.com', password: 'password123', role: 'alumni' })
        });
        
        const loginData = await loginRes.json();
        console.log('Login Response:', loginRes.status, loginData);
        const cookie = loginRes.headers.get('set-cookie');

        // 2. Fetch Requests
        const reqsRes = await fetch('http://localhost:3000/api/mentorship/requests', {
            headers: { 'Cookie': cookie }
        });
        const reqsData = await reqsRes.json();
        console.log('Requests:', reqsRes.status, reqsData);
        
        if (reqsData.length > 0) {
            const reqId = reqsData[0].id;
            console.log('Accepting request:', reqId);
            
            const acceptRes = await fetch(`http://localhost:3000/api/mentorship/requests/${reqId}`, {
                method: 'PUT',
                headers: { 
                    'Content-Type': 'application/json',
                    'Cookie': cookie
                },
                body: JSON.stringify({
                    status: 'accepted',
                    meetingDate: 'Tomorrow',
                    meetingTime: '5:00 PM - 5:30 PM',
                    meetingLink: 'https://meet.google.com/test'
                })
            });
            const acceptData = await acceptRes.text();
            console.log('Accept Response:', acceptRes.status, acceptData);
        }

    } catch (e) {
        console.error(e);
    }
}

testMentorshipDashboard();
