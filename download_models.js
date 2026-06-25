const fs = require('fs');
const https = require('https');
const path = require('path');

const modelsDir = path.join(__dirname, 'public', 'models');
if (!fs.existsSync(modelsDir)) {
    fs.mkdirSync(modelsDir, { recursive: true });
}

const baseUrl = 'https://raw.githubusercontent.com/justadudewhohacks/face-api.js/master/weights/';
const files = [
    'face_expression_model-weights_manifest.json',
    'face_expression_model-shard1',
    'tiny_face_detector_model-weights_manifest.json',
    'tiny_face_detector_model-shard1'
];

async function download(file) {
    return new Promise((resolve, reject) => {
        const filePath = path.join(modelsDir, file);
        const fileStream = fs.createWriteStream(filePath);
        
        console.log(`Downloading ${file}...`);
        
        https.get(baseUrl + file, (res) => {
            if (res.statusCode !== 200) {
                reject(new Error(`Failed to download ${file}: ${res.statusCode}`));
                return;
            }
            res.pipe(fileStream);
            fileStream.on('finish', () => {
                fileStream.close();
                console.log(`Successfully downloaded ${file}`);
                resolve();
            });
        }).on('error', (err) => {
            fs.unlink(filePath, () => {});
            reject(err);
        });
    });
}

async function run() {
    for (const file of files) {
        try {
            await download(file);
        } catch (e) {
            console.error(e);
        }
    }
}

run();
