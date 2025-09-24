// ExamExpert-AI Collection Pre-request Script
// Script untuk setup automatic testing

// Set default headers untuk semua request
pm.request.headers.add({
    key: 'Accept',
    value: 'application/json'
});

// Auto-set authorization header jika authToken tersedia
const authToken = pm.collectionVariables.get('authToken');
if (authToken && !pm.request.headers.has('Authorization')) {
    pm.request.headers.add({
        key: 'Authorization',
        value: `Bearer ${authToken}`
    });
}

// Helper function untuk generate random data
const generateRandomEmail = () => {
    const timestamp = Date.now();
    return `user${timestamp}@example.com`;
};

const generateRandomName = () => {
    const names = ['John Doe', 'Jane Smith', 'Bob Johnson', 'Alice Brown', 'Charlie Davis'];
    return names[Math.floor(Math.random() * names.length)];
};

const generateAccessCode = () => {
    return Math.random().toString(36).substring(2, 8).toUpperCase();
};

// Set variabel untuk request yang membutuhkan data random
pm.collectionVariables.set('randomEmail', generateRandomEmail());
pm.collectionVariables.set('randomName', generateRandomName());
pm.collectionVariables.set('randomAccessCode', generateAccessCode());

// Log informasi request
console.log(`📤 ${pm.request.method} ${pm.request.url.toString()}`);
if (pm.request.body && pm.request.body.mode === 'raw') {
    console.log(`📝 Body: ${pm.request.body.raw}`);
}
