const fs = require('fs');
const { PDFParse } = require('pdf-parse');

async function testPdf() {
    try {
        // Find any pdf in the uploads folder
        const files = fs.readdirSync('uploads/resumes');
        const pdfFile = files.find(f => f.endsWith('.pdf'));
        if (!pdfFile) {
            console.log("No PDF found to test.");
            return;
        }

        console.log("Testing PDF:", pdfFile);
        const buffer = fs.readFileSync('uploads/resumes/' + pdfFile);
        
        console.log("Parsing...");
        const parser = new PDFParse({ data: new Uint8Array(buffer) });
        const data = await parser.getText();
        
        console.log("Success! Extracted text length:", data.text.length);
        console.log("Snippet:", data.text.substring(0, 100));
    } catch (err) {
        console.error("PDF Parsing Error:", err);
    }
}

testPdf();
