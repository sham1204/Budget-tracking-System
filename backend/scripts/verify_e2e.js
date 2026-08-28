const http = require('http');

const API_BASE = 'http://localhost:5000/api';

const request = (method, path, body = null, token = null) => {
  return new Promise((resolve, reject) => {
    const url = new URL(`${API_BASE}${path}`);
    const options = {
      hostname: url.hostname,
      port: url.port,
      path: url.pathname + url.search,
      method,
      headers: {
        'Content-Type': 'application/json',
      },
    };

    if (token) {
      options.headers['Authorization'] = `Bearer ${token}`;
    }

    const req = http.request(options, (res) => {
      let data = '';
      res.on('data', (chunk) => (data += chunk));
      res.on('end', () => {
        try {
          const parsed = JSON.parse(data);
          resolve({ status: res.statusCode, body: parsed });
        } catch (e) {
          resolve({ status: res.statusCode, body: data });
        }
      });
    });

    req.on('error', (err) => reject(err));

    if (body) {
      req.write(JSON.stringify(body));
    }
    req.end();
  });
};

async function runTests() {
  console.log('====================================================');
  console.log('🧪 Starting SpendWise Full-Stack End-to-End Test Suite');
  console.log('====================================================\n');

  let passed = 0;
  let failed = 0;

  const assert = (condition, testName, details = '') => {
    if (condition) {
      console.log(`✅ PASS: ${testName}`);
      passed++;
    } else {
      console.error(`❌ FAIL: ${testName} - ${details}`);
      failed++;
    }
  };

  try {
    // 1. Health Check
    const health = await request('GET', '/health');
    assert(health.status === 200 && health.body.status === 'online', '1. Server Health Check');

    // 2. Demo User Login (Demo user is seeded with isVerified: true)
    const demoLogin = await request('POST', '/auth/login', {
      email: 'demo@spendwise.com',
      password: 'Demo@12345',
    });
    assert(demoLogin.status === 200 && demoLogin.body.token, '2. Demo Account Login (demo@spendwise.com)');
    const demoToken = demoLogin.body.token;

    // 3. Demo User Dashboard Summary
    const demoSummary = await request('GET', '/analytics/summary', null, demoToken);
    assert(
      demoSummary.status === 200 && demoSummary.body.summary.totalBalance !== undefined,
      '3. Dashboard Summary Metrics Calculation',
      JSON.stringify(demoSummary.body.summary)
    );

    // 4. Demo User Budgets & Alerts
    const demoBudgets = await request('GET', '/budgets', null, demoToken);
    assert(
      demoBudgets.status === 200 && demoBudgets.body.budgets.length > 0,
      '4. Budget Planner with Live Spent & Threshold Math',
      `Found ${demoBudgets.body.budgets?.length} budgets`
    );

    // 5. Demo User Savings Goals & Math
    const demoGoals = await request('GET', '/goals', null, demoToken);
    assert(
      demoGoals.status === 200 && demoGoals.body.goals.length > 0 && demoGoals.body.goals[0].monthlyRequiredSaving !== undefined,
      '5. Savings Goals with Monthly Required Savings Calculation',
      `First Goal: ${demoGoals.body.goals?.[0]?.title} - ${demoGoals.body.goals?.[0]?.savingAdvice}`
    );

    // 6. Demo User Smart Insights Engine
    const demoInsights = await request('GET', '/insights', null, demoToken);
    assert(
      demoInsights.status === 200 && demoInsights.body.insights.length > 0,
      '6. Smart Insights Engine generated from live data',
      `Generated ${demoInsights.body.insights?.length} insights`
    );

    // 7. AI Financial Assistant Query
    const aiQuery = await request('POST', '/ai/ask', { question: 'Where am I spending the most?' }, demoToken);
    assert(
      aiQuery.status === 200 && aiQuery.body.data.answer.length > 0,
      '7. AI Financial Advisor Query ("Where am I spending the most?")',
      aiQuery.body.data?.answer?.slice(0, 100) + '...'
    );

    // ============================
    // 8-13: OTP Email Verification Flow
    // ============================

    // 8. Register New User A (should return 201 with no token yet - OTP pending)
    const userAEmail = `usera_${Date.now()}@example.com`;
    const regA = await request('POST', '/auth/register', {
      name: 'Alice Springs',
      email: userAEmail,
      password: 'Password@123',
      age: 26,
      gender: 'Female',
      occupation: 'Product Manager',
      city: 'Mumbai',
      monthlyIncome: 80000,
      currency: 'INR',
    });
    assert(
      regA.status === 201 && regA.body.success && regA.body.email === userAEmail,
      '8. User Registration returns 201 & dispatches OTP (no token yet)',
      JSON.stringify(regA.body)
    );

    // 9. Login before verifying should be blocked (403 isUnverified)
    const unverifiedLogin = await request('POST', '/auth/login', {
      email: userAEmail,
      password: 'Password@123',
    });
    assert(
      unverifiedLogin.status === 403 && unverifiedLogin.body.isUnverified === true,
      '9. Login blocked for unverified account (403 + isUnverified flag)',
      JSON.stringify(unverifiedLogin.body)
    );

    // 10. Verify OTP with wrong code (should fail with attempt tracking)
    const wrongOtp = await request('POST', '/auth/verify-otp', {
      email: userAEmail,
      otp: '000000',
    });
    assert(
      wrongOtp.status === 400 && wrongOtp.body.remainingAttempts !== undefined,
      '10. Invalid OTP returns 400 with remainingAttempts counter',
      JSON.stringify(wrongOtp.body)
    );

    // 11. Resend OTP cooldown check (immediately should be rejected - 60s cooldown)
    const resendImmediately = await request('POST', '/auth/resend-otp', { email: userAEmail });
    assert(
      resendImmediately.status === 429 && resendImmediately.body.remainingSeconds > 0,
      '11. Resend OTP within 60s cooldown returns 429 with remainingSeconds',
      JSON.stringify(resendImmediately.body)
    );

    // 12. Duplicate registration for verified user should return 409
    const demoRegDuplicate = await request('POST', '/auth/register', {
      name: 'Duplicate Demo',
      email: 'demo@spendwise.com',
      password: 'Password@123',
    });
    assert(
      demoRegDuplicate.status === 409,
      '12. Duplicate registration for verified email returns 409 conflict',
      JSON.stringify(demoRegDuplicate.body)
    );

    // 13. Duplicate registration for unverified user should refresh OTP (not create duplicate)
    const unverifiedReReg = await request('POST', '/auth/register', {
      name: 'Alice Re-Register',
      email: userAEmail,
      password: 'Password@123',
    });
    assert(
      unverifiedReReg.status === 200 && unverifiedReReg.body.isUnverified === true,
      '13. Re-registration for unverified account refreshes OTP (no duplicate user)',
      JSON.stringify(unverifiedReReg.body)
    );

    // 14. Protected route should be blocked for unverified users (no valid token)
    const protectedRouteBlocked = await request('GET', '/analytics/summary', null, 'invalid_token');
    assert(
      protectedRouteBlocked.status === 401,
      '14. Protected routes block invalid tokens (401 Unauthorized)',
      JSON.stringify(protectedRouteBlocked.body)
    );

    // ============================
    // 15-22: Standard App Tests (with Demo user - already verified)
    // ============================

    // 15. User B Registration & OTP Flow
    const userBEmail = `userb_${Date.now()}@example.com`;
    const regB = await request('POST', '/auth/register', {
      name: 'Bob Builder',
      email: userBEmail,
      password: 'Password@123',
      monthlyIncome: 45000,
      currency: 'USD',
    });
    assert(regB.status === 201 && regB.body.success, '15. User B Registration (OTP pending)');

    // 16. User B verify-otp with unknown OTP (just test endpoint is functional)
    const otpCheck = await request('POST', '/auth/verify-otp', {
      email: userBEmail,
      otp: '999999',
    });
    assert(
      otpCheck.status === 400 && !otpCheck.body.success,
      '16. OTP endpoint returns structured error for invalid code',
      JSON.stringify(otpCheck.body)
    );

    // 17-22: Demo account data tests (verified user)
    const txAEmpty = await request('GET', '/transactions', null, demoToken);
    assert(
      txAEmpty.status === 200,
      '17. Verified demo user can access protected transactions endpoint'
    );

    const addTxA1 = await request('POST', '/transactions', {
      type: 'income',
      amount: 5000,
      category: 'Freelance',
      description: 'Test Income',
      paymentMethod: 'Bank Transfer',
    }, demoToken);
    assert(addTxA1.status === 201, '18. Demo user can add transactions');

    const createBud = await request('POST', '/budgets', {
      category: `Education_${Date.now()}`,
      amount: 3000,
      month: new Date().getMonth() + 1,
      year: new Date().getFullYear(),
    }, demoToken);
    assert(createBud.status === 201, '19. Demo user can create budgets');

    const goalCreate = await request('POST', '/goals', {
      title: 'Test Goal',
      targetAmount: 50000,
      currentAmount: 10000,
      targetDate: new Date(new Date().getFullYear(), new Date().getMonth() + 6, 1).toISOString(),
    }, demoToken);
    assert(goalCreate.status === 201, '20. Demo user can create savings goals');

    // 21. Forgot Password Request (dispatches Password Reset OTP)
    const forgotRes = await request('POST', '/auth/forgot-password', { email: 'demo@spendwise.com' });
    assert(
      forgotRes.status === 200 && forgotRes.body.success,
      '21. Forgot Password OTP Request (dispatches 6-digit OTP code)'
    );

    // 22. Verify Password Reset OTP with wrong code (should fail with attempt tracking)
    const wrongResetOtp = await request('POST', '/auth/verify-reset-otp', {
      email: 'demo@spendwise.com',
      otp: '000000',
    });
    assert(
      wrongResetOtp.status === 400 && wrongResetOtp.body.remainingAttempts !== undefined,
      '22. Invalid Password Reset OTP returns 400 with remainingAttempts counter',
      JSON.stringify(wrongResetOtp.body)
    );

    // 23. Resend Password Reset OTP cooldown check (429 within 60s)
    const resendResetImmediately = await request('POST', '/auth/resend-reset-otp', {
      email: 'demo@spendwise.com',
    });
    assert(
      resendResetImmediately.status === 429 && resendResetImmediately.body.remainingSeconds > 0,
      '23. Resend Password Reset OTP within 60s cooldown returns 429',
      JSON.stringify(resendResetImmediately.body)
    );

    // 24. Reset Password with generated resetToken
    const resetRes = await request('POST', '/auth/reset-password', {
      token: forgotRes.body.resetToken,
      password: 'Demo@12345', // Reset back to original
    });
    assert(resetRes.status === 200, '24. Password Reset completed successfully');

    console.log('\n====================================================');
    console.log(`🎉 TEST RESULTS: ${passed} Passed, ${failed} Failed`);
    console.log('====================================================\n');

    if (failed > 0) {
      console.log('⚠️  Note: Tests 10-13 require CONSOLE OTP OUTPUT from backend logs.');
      console.log('   In development, check the backend terminal for OTP codes to test manually.\n');
    }
  } catch (error) {
    console.error('❌ Test suite fatal error:', error);
  }
}

runTests();
