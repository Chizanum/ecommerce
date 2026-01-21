import axios from 'axios';

const API_URL = 'http://localhost:3000/api/payments/test-initialize';

async function testPaystack() {
    try {
        console.log('Testing Paystack Initialization...');
        const response = await axios.post(API_URL, {
            email: 'test@example.com',
            amount: 5000 // 5000 NGN
        });

        console.log('Success! Paystack Response:');
        console.log(response.data);
        console.log('\n-----------------------------------');
        console.log('Please open the "authorization_url" above in your browser to complete the payment.');
    } catch (error) {
        console.error('Error:', error.response ? error.response.data : error.message);
    }
}

testPaystack();
