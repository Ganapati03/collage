const fs = require('fs');

async function testApi() {
    try {
        const files = fs.readdirSync('uploads/resumes');
        const pdfFile = files.find(f => f.endsWith('.pdf'));

        const buffer = fs.readFileSync('uploads/resumes/' + pdfFile);
        const boundary = '----WebKitFormBoundary7MA4YWxkTrZu0gW';
        const body = Buffer.concat([
            Buffer.from(`--${boundary}\r\n`),
            Buffer.from(`Content-Disposition: form-data; name="resume"; filename="test.pdf"\r\n`),
            Buffer.from(`Content-Type: application/pdf\r\n\r\n`),
            buffer,
            Buffer.from(`\r\n--${boundary}--\r\n`),
        ]);

        const res = await fetch('http://127.0.0.1:3000/api/resume/upload', {
            method: 'POST',
            headers: {
                'Content-Type': `multipart/form-data; boundary=${boundary}`
            },
            body: body
        });

        const html = await res.text();
        
        // Extract Next.js Error Message from HTML
        const titleMatch = html.match(/<title>(.*?)<\/title>/);
        const nextErrorMatch = html.match(/class="nextjs-toast-errors-body".*?>(.*?)<\/div>/s) || html.match(/data-nextjs-error.*?>(.*?)<\/div>/s);
        
        console.log("Status:", res.status);
        console.log("Title:", titleMatch ? titleMatch[1] : "No Title");
        
        // Sometimes Next.js injects a window.__NEXT_DATA__
        const dataMatch = html.match(/__NEXT_DATA__ = (.*?);/);
        if (dataMatch) {
            const data = JSON.parse(dataMatch[1]);
            console.log("Next Error:", data.err || "No explicit JSON error");
        }
        
        fs.writeFileSync('error_dump.html', html);
        console.log("Dumped full HTML to error_dump.html");

    } catch (err) {
        console.error("Test Script Error:", err);
    }
}

testApi();
