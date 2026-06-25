async function test() {
    const res = await fetch('http://127.0.0.1:2000/api/v2/execute', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
            language: "javascript",
            version: "*",
            files: [{ content: "console.log('it works');" }]
        })
    });
    console.log(await res.text());
}
test();
