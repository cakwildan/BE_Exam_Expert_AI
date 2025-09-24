// ExamExpert-AI Collection Test Script
// Script untuk automatic testing dan validation

// Parse response JSON
let response;
try {
    response = pm.response.json();
} catch (e) {
    console.log('Response is not JSON');
}

// Basic response validation
pm.test('Response status code is valid', function () {
    pm.expect(pm.response.code).to.be.oneOf([200, 201, 400, 401, 403, 404, 500]);
});

pm.test('Response time is acceptable', function () {
    pm.expect(pm.response.responseTime).to.be.below(5000);
});

// Validate response structure for successful requests
if (pm.response.code >= 200 && pm.response.code < 300) {
    pm.test('Success response has correct structure', function () {
        pm.expect(response).to.have.property('success');
        pm.expect(response.success).to.be.true;
    });
}

// Authentication specific tests
if (pm.request.url.path.includes('auth/login')) {
    if (pm.response.code === 200) {
        pm.test('Login response contains token', function () {
            pm.expect(response.data).to.have.property('token');
        });
        
        // Automatically save token
        if (response.data && response.data.token) {
            pm.collectionVariables.set('authToken', response.data.token);
            console.log('🔑 Auth token saved automatically');
        }
        
        // Save user ID for future requests
        if (response.data && response.data._id) {
            pm.collectionVariables.set('userId', response.data._id);
            console.log('👤 User ID saved:', response.data._id);
        }
    }
}

// Registration specific tests
if (pm.request.url.path.includes('auth/register')) {
    if (pm.response.code === 201) {
        pm.test('Registration response contains user data', function () {
            pm.expect(response.data).to.have.property('_id');
            pm.expect(response.data).to.have.property('email');
            pm.expect(response.data).to.have.property('role');
        });
        
        // Save user ID and token if available
        if (response.data && response.data._id) {
            pm.collectionVariables.set('userId', response.data._id);
        }
        if (response.data && response.data.token) {
            pm.collectionVariables.set('authToken', response.data.token);
        }
    }
}

// Quiz specific tests
if (pm.request.url.path.includes('quizzes')) {
    if (pm.response.code === 201 && pm.request.method === 'POST') {
        pm.test('Quiz creation returns quiz ID', function () {
            pm.expect(response.data).to.have.property('_id');
        });
        
        // Save quiz ID for future requests
        if (response.data && response.data._id) {
            pm.collectionVariables.set('quizId', response.data._id);
            console.log('📝 Quiz ID saved:', response.data._id);
        }
        
        // Save access code if available
        if (response.data && response.data.accessCode) {
            pm.collectionVariables.set('accessCode', response.data.accessCode);
            console.log('🔐 Access code saved:', response.data.accessCode);
        }
    }
}

// Question specific tests
if (pm.request.url.path.includes('questions')) {
    if (pm.response.code === 200 && pm.request.method === 'POST' && pm.request.url.path.includes('generate')) {
        pm.test('Question generation returns array of questions', function () {
            pm.expect(response.data).to.be.an('array');
            pm.expect(response.data.length).to.be.greaterThan(0);
        });
        
        // Save first question ID for future requests
        if (response.data && response.data.length > 0 && response.data[0]._id) {
            pm.collectionVariables.set('questionId', response.data[0]._id);
            console.log('❓ Question ID saved:', response.data[0]._id);
        }
    }
}

// Teacher registration specific tests
if (pm.request.url.path.includes('teachers/register')) {
    if (pm.response.code === 201) {
        pm.test('Teacher registration returns teacher data', function () {
            pm.expect(response.data).to.have.property('id');
            pm.expect(response.data).to.have.property('status');
        });
        
        // Save teacher ID for admin approval
        if (response.data && response.data.id) {
            pm.collectionVariables.set('teacherId', response.data.id);
            console.log('👨‍🏫 Teacher ID saved:', response.data.id);
        }
    }
}

// Error response validation
if (pm.response.code >= 400) {
    pm.test('Error response has message', function () {
        pm.expect(response).to.have.property('message');
        pm.expect(response.success).to.be.false;
    });
    
    console.log('❌ Error:', response.message);
}

// Log response for debugging
console.log(`📥 ${pm.response.code} ${pm.response.status}`);
if (response) {
    console.log('📊 Response:', JSON.stringify(response, null, 2));
}

// Pagination tests for list endpoints
if (response && response.data && Array.isArray(response.data)) {
    pm.test('List response contains data array', function () {
        pm.expect(response.data).to.be.an('array');
    });
    
    if (response.count !== undefined) {
        pm.test('List response has count property', function () {
            pm.expect(response.count).to.be.a('number');
        });
    }
}

// Performance monitoring
const responseTime = pm.response.responseTime;
if (responseTime > 2000) {
    console.warn(`⚠️ Slow response time: ${responseTime}ms`);
}

// Content-Type validation for JSON responses
if (pm.response.headers.get('Content-Type') && pm.response.headers.get('Content-Type').includes('application/json')) {
    pm.test('Content-Type is application/json', function () {
        pm.expect(pm.response.headers.get('Content-Type')).to.include('application/json');
    });
}
