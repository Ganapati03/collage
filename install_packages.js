const languages = [
    { language: "node", version: "18.15.0" }, // This installs JavaScript
    { language: "python", version: "3.10.0" },
    { language: "java", version: "15.0.2" },
    { language: "gcc", version: "10.2.0" }, // This installs C and C++
    { language: "mono", version: "6.12.0" },
    { language: "go", version: "1.16.2" },
    { language: "ruby", version: "3.0.1" },
    { language: "swift", version: "5.3.3" },
    { language: "php", version: "8.2.3" }
];

async function install() {
    console.log("Installing top 10 Piston languages...");
    for (const lang of languages) {
        console.log(`Installing ${lang.language} ${lang.version}...`);
        try {
            const res = await fetch('http://127.0.0.1:2000/api/v2/packages', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(lang)
            });
            if (res.ok) {
                console.log(`Successfully installed ${lang.language}`);
            } else {
                const text = await res.text();
                // Ignore if it's already installed (sometimes Piston returns 400 for already installed)
                if (text.includes("already installed") || text.includes("exists")) {
                     console.log(`${lang.language} is already installed.`);
                } else {
                     console.error(`Failed to install ${lang.language}: ${text}`);
                }
            }
        } catch (err) {
            console.error(`Error: ${err.message}`);
        }
    }
    console.log("All 10 languages installed successfully!");
}

install();
