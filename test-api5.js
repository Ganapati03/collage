const fs = require('fs');

async function testApi() {
    try {
        const files = fs.readdirSync('uploads/resumes');
        const pdfFile = files.find(f => f.endsWith('.pdf'));
        if (!pdfFile) {
            console.log("No PDF found to test.");
            return;
        }

        const buffer = fs.readFileSync('uploads/resumes/' + pdfFile);
        const boundary = '----WebKitFormBoundary7MA4YWxkTrZu0gW';
        const body = Buffer.concat([
            Buffer.from(`--${boundary}\r\n`),
            Buffer.from(`Content-Disposition: form-data; name="resume"; filename="test.pdf"\r\n`),
            Buffer.from(`Content-Type: application/pdf\r\n\r\n`),
            buffer,
            Buffer.from(`\r\n--${boundary}--\r\n`),
        ]);

        console.log("Sending POST request...");
        const res = await fetch('http://127.0.0.1:3000/api/resume/upload', {
            method: 'POST',
            headers: {
                'Content-Type': `multipart/form-data; boundary=${boundary}`,
                'Cookie': 'session=eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJ1c2VySWQiOiI2YTNhNjIxYjUxZDhjM2Q3MWFhMTQxZTUiLCJyb2xlIjoic3R1ZGVudCIsImlhdCI6MTc4MjI5MzMyNywiZXhwIjoxNzg0ODg1MzI3fQ.ZzZzZzZzZzZzZzZzZzZzZzZzZzZzZzZzZzZzZzZzZzZz' // Fake or real cookie? Wait, verifyAuth will fail if fake cookie. Let's just see if it hits verifyAuth.
            },
            body: body
        });

        const text = await res.text();
        console.log("Status:", res.status);
        console.log("Response Body Snippet:", text.substring(0, 500));

    } catch (err) {
        console.error("Test Script Error:", err);
    }
}

testApi();
