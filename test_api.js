/**
 * Automated End-to-End API Test Suite
 * Tests all backend routes, security barriers, data isolation, and calculations.
 */

const http = require('http');

const PORT = 5000;
const BASE_URL = `http://localhost:${PORT}/api`;

function request(method, path, body = null, token = null) {
  return new Promise((resolve, reject) => {
    const url = new URL(BASE_URL + path);
    const options = {
      hostname: url.hostname,
      port: url.port,
      path: url.pathname + url.search,
      method: method,
      headers: {
        'Content-Type': 'application/json'
      }
    };

    if (token) {
      options.headers['Authorization'] = `Bearer ${token}`;
    }

    const req = http.request(options, (res) => {
      let rawData = '';
      res.on('data', chunk => rawData += chunk);
      res.on('end', () => {
        try {
          const parsed = JSON.parse(rawData);
          resolve({ status: res.statusCode, data: parsed });
        } catch (e) {
          resolve({ status: res.statusCode, raw: rawData });
        }
      });
    });

    req.on('error', reject);

    if (body) {
      req.write(JSON.stringify(body));
    }
    req.end();
  });
}

function assert(condition, message) {
  if (!condition) {
    throw new Error(`Assertion Failed: ${message}`);
  }
  console.log(`  ✓ ${message}`);
}

async function runTests() {
  console.log('====================================================');
  console.log('Starting Automated System Verification Tests...');
  console.log('====================================================');

  // 1. Health check
  console.log('\n[Test 1] Health Check');
  const healthRes = await request('GET', '/health');
  assert(healthRes.status === 200, 'Health endpoint responds with status 200');

  // 2. Authentication: User A Registration & Login
  console.log('\n[Test 2] User Authentication & Validation');
  const userAEmail = `tester_${Date.now()}@college.edu`;
  const regRes = await request('POST', '/auth/register', {
    name: 'Test Student A',
    email: userAEmail,
    password: 'password123'
  });
  assert(regRes.status === 201, 'User A registered successfully');
  assert(!!regRes.data.token, 'Registration returns JWT token');
  const tokenA = regRes.data.token;
  const userAId = regRes.data.user.id;

  // Duplicate email registration should fail with 409
  const dupRes = await request('POST', '/auth/register', {
    name: 'Duplicate Student',
    email: userAEmail,
    password: 'password123'
  });
  assert(dupRes.status === 409, 'Duplicate email registration rejected with HTTP 409');

  // Invalid login should fail
  const badLogin = await request('POST', '/auth/login', {
    email: userAEmail,
    password: 'wrong_password'
  });
  assert(badLogin.status === 401, 'Invalid password rejected with HTTP 401');

  // Correct login
  const loginRes = await request('POST', '/auth/login', {
    email: userAEmail,
    password: 'password123'
  });
  assert(loginRes.status === 200, 'Valid login returns status 200');

  // 3. User B Creation for Isolation Testing
  console.log('\n[Test 3] User B Creation & Access Isolation Testing');
  const userBEmail = `userB_${Date.now()}@college.edu`;
  const regB = await request('POST', '/auth/register', {
    name: 'Test Student B',
    email: userBEmail,
    password: 'password456'
  });
  assert(regB.status === 201, 'User B registered');
  const tokenB = regB.data.token;

  // 4. Income CRUD for User A
  console.log('\n[Test 4] Income CRUD & Validations');
  const invalidIncome = await request('POST', '/income', {
    source: 'Salary',
    amount: -500, // Invalid negative amount
    date: '2026-10-01'
  }, tokenA);
  assert(invalidIncome.status === 400, 'Negative income amount rejected with HTTP 400');

  const addIncomeRes = await request('POST', '/income', {
    source: 'Monthly Stipend',
    amount: 30000,
    date: '2026-10-01',
    description: 'College project stipend'
  }, tokenA);
  assert(addIncomeRes.status === 201, 'Income created successfully for User A');
  const incomeAId = addIncomeRes.data.data.id;

  // User B tries to delete User A's income -> MUST FAIL with 404
  const breachIncome = await request('DELETE', `/income/${incomeAId}`, null, tokenB);
  assert(breachIncome.status === 404, 'User B cannot delete User A income (HTTP 404)');

  // Update Income
  const updateIncome = await request('PUT', `/income/${incomeAId}`, {
    source: 'Updated Stipend',
    amount: 35000,
    date: '2026-10-01',
    description: 'Increased stipend'
  }, tokenA);
  assert(updateIncome.status === 200, 'User A updated own income');
  assert(updateIncome.data.data.amount === 35000, 'Updated amount is 35000');

  // 5. Expense CRUD for User A
  console.log('\n[Test 5] Expense CRUD & Category Constraints');
  const invalidCatExpense = await request('POST', '/expenses', {
    category: 'NonExistentCategory',
    amount: 1000,
    date: '2026-10-05'
  }, tokenA);
  assert(invalidCatExpense.status === 400, 'Disallowed category rejected with HTTP 400');

  const addExpenseRes = await request('POST', '/expenses', {
    category: 'Shopping',
    amount: 8000,
    date: '2026-10-05',
    description: 'Shopping spree'
  }, tokenA);
  assert(addExpenseRes.status === 201, 'Expense created successfully for User A');
  const expenseAId = addExpenseRes.data.data.id;

  // Add more expenses
  await request('POST', '/expenses', { category: 'Food', amount: 5000, date: '2026-10-08', description: 'Food delivery' }, tokenA);
  await request('POST', '/expenses', { category: 'Entertainment', amount: 4000, date: '2026-10-10', description: 'Concerts' }, tokenA);
  await request('POST', '/expenses', { category: 'Bills', amount: 3000, date: '2026-10-02', description: 'Utilities' }, tokenA);

  // Total Expenses for User A = 8000 + 5000 + 4000 + 3000 = 20000.
  // Income = 35000. Balance = 35000 - 20000 = 15000.

  // 6. Savings Goals
  console.log('\n[Test 6] Savings Goals API');
  const goalRes = await request('POST', '/goals', {
    month: '2026-10',
    target_amount: 18000
  }, tokenA);
  assert(goalRes.status === 200, 'Savings goal of ₹18,000 saved');

  const getGoalRes = await request('GET', '/goals/current?month=2026-10', null, tokenA);
  assert(getGoalRes.status === 200, 'Current goal retrieved');
  assert(getGoalRes.data.monthlyIncome === 35000, 'Monthly income is 35000');
  assert(getGoalRes.data.monthlyExpenses === 20000, 'Monthly expenses is 20000');
  assert(getGoalRes.data.monthlySavings === 15000, 'Monthly savings = 35000 - 20000 = 15000');
  assert(getGoalRes.data.remainingTarget === 3000, 'Remaining target = 18000 - 15000 = 3000');

  // 7. Dashboard Summaries
  console.log('\n[Test 7] Dashboard Summary Computations');
  const dashRes = await request('GET', '/dashboard/summary', null, tokenA);
  assert(dashRes.status === 200, 'Dashboard summary returns HTTP 200');
  assert(dashRes.data.data.totalIncome === 35000, 'Total income correct');
  assert(dashRes.data.data.totalExpenses === 20000, 'Total expenses correct');
  assert(dashRes.data.data.currentBalance === 15000, 'Current balance = 35000 - 20000 = 15000');
  assert(dashRes.data.data.recentTransactions.length > 0, 'Recent transactions returned');

  // 8. Expense Analysis & Visualizations Data
  console.log('\n[Test 8] Expense Analysis API');
  const analysisRes = await request('GET', '/analysis?month=2026-10', null, tokenA);
  assert(analysisRes.status === 200, 'Analysis endpoint returns 200');
  assert(analysisRes.data.hasData === true, 'hasData is true');
  assert(analysisRes.data.summary.highestCategory.category === 'Shopping', 'Highest spending category is Shopping (₹8000)');
  assert(analysisRes.data.categoryData.length >= 4, 'Category data for Recharts PieChart populated');
  assert(analysisRes.data.monthlyComparison.length === 6, '6-month data for Recharts BarChart generated');

  // 9. Recommendation Engine
  console.log('\n[Test 9] Smart Savings Recommendations Engine');
  const recRes = await request('GET', '/recommendations?month=2026-10', null, tokenA);
  assert(recRes.status === 200, 'Recommendations endpoint returns 200');
  assert(recRes.data.additionalSavingsNeeded === 3000, 'Additional savings needed is 3000');
  assert(recRes.data.recommendations.length > 0, 'Generated actionable recommendations');
  assert(recRes.data.recommendations[0].suggestedReduction > 0, 'Suggested reduction amount is positive');
  assert(recRes.data.projectedSavings >= 15000, 'Projected savings improves');
  console.log('  Top recommendation generated:', recRes.data.recommendations[0].title, '- Cut:', recRes.data.recommendations[0].suggestedReduction);

  // 10. Unified Transactions
  console.log('\n[Test 10] Unified Transactions & Filters');
  const txRes = await request('GET', '/transactions?month=2026-10', null, tokenA);
  assert(txRes.status === 200, 'Unified transactions retrieved');
  assert(txRes.data.count === 5, '5 transactions found for User A (1 income, 4 expenses)');

  // 11. Clean Up / Deletion Test
  console.log('\n[Test 11] Deletion & Foreign Key Cascades');
  const delExp = await request('DELETE', `/expenses/${expenseAId}`, null, tokenA);
  assert(delExp.status === 200, 'User A deleted expense record');

  console.log('\n====================================================');
  console.log('ALL 11 TEST PHASES PASSED WITH 100% SUCCESS! ✓');
  console.log('====================================================');
}

runTests()
  .then(() => process.exit(0))
  .catch((err) => {
    console.error('\n❌ Test Suite Failed:', err);
    process.exit(1);
  });
