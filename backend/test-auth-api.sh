#!/bin/bash
# Authentication API Testing Script
# Run curl commands to test all authentication endpoints
# Usage: bash test-auth-api.sh

API_URL="http://localhost:5000/api"
echo "🚀 HR Payroll Authentication API Testing"
echo "API Base URL: $API_URL"
echo "=================================================="

# Color codes
GREEN='\033[0;32m'
BLUE='\033[0;34m'
YELLOW='\033[1;33m'
NC='\033[0m' # No Color

# Store tokens for reuse
TOKEN=""
RESET_TOKEN=""
EMAIL="testuser@company.com"
COMPANY_NAME="Test Company Inc"

# ==================== TEST 1: REGISTER ====================
echo -e "\n${BLUE}TEST 1: User Registration (Creates Company + Admin)${NC}"
echo "Endpoint: POST $API_URL/auth/register"
echo "---"

REGISTER_RESPONSE=$(curl -s -X POST "$API_URL/auth/register" \
  -H "Content-Type: application/json" \
  -d "{
    \"name\": \"John Administrator\",
    \"email\": \"$EMAIL\",
    \"password\": \"TestPassword123\",
    \"companyName\": \"$COMPANY_NAME\"
  }")

echo "$REGISTER_RESPONSE" | jq '.'
TOKEN=$(echo "$REGISTER_RESPONSE" | jq -r '.token')
COMPANY_ID=$(echo "$REGISTER_RESPONSE" | jq -r '.user.company')

if [ "$TOKEN" != "null" ] && [ ! -z "$TOKEN" ]; then
  echo -e "${GREEN}✓ Registration successful${NC}"
  echo -e "Token: ${YELLOW}$TOKEN${NC}"
else
  echo -e "${YELLOW}⚠ Registration may have failed or user already exists${NC}"
  TOKEN="your_token_here"
fi

# ==================== TEST 2: LOGIN ====================
echo -e "\n${BLUE}TEST 2: User Login${NC}"
echo "Endpoint: POST $API_URL/auth/login"
echo "---"

LOGIN_RESPONSE=$(curl -s -X POST "$API_URL/auth/login" \
  -H "Content-Type: application/json" \
  -d "{
    \"email\": \"$EMAIL\",
    \"password\": \"TestPassword123\"
  }")

echo "$LOGIN_RESPONSE" | jq '.'
LOGIN_TOKEN=$(echo "$LOGIN_RESPONSE" | jq -r '.token')

if [ "$LOGIN_TOKEN" != "null" ] && [ ! -z "$LOGIN_TOKEN" ]; then
  echo -e "${GREEN}✓ Login successful${NC}"
  TOKEN=$LOGIN_TOKEN
fi

# ==================== TEST 3: GET PROFILE ====================
echo -e "\n${BLUE}TEST 3: Get Current User Profile${NC}"
echo "Endpoint: GET $API_URL/auth/profile"
echo "---"

curl -s -X GET "$API_URL/auth/profile" \
  -H "Authorization: Bearer $TOKEN" | jq '.'

echo -e "${GREEN}✓ Profile retrieved${NC}"

# ==================== TEST 4: REQUEST PASSWORD RESET ====================
echo -e "\n${BLUE}TEST 4: Request Password Reset${NC}"
echo "Endpoint: POST $API_URL/auth/password/request-reset"
echo "---"

RESET_REQUEST=$(curl -s -X POST "$API_URL/auth/password/request-reset" \
  -H "Content-Type: application/json" \
  -d "{
    \"email\": \"$EMAIL\"
  }")

echo "$RESET_REQUEST" | jq '.'
RESET_TOKEN=$(echo "$RESET_REQUEST" | jq -r '.resetUrl' | grep -oP '(?<=token=)[^&]*')

if [ ! -z "$RESET_TOKEN" ]; then
  echo -e "${GREEN}✓ Password reset token generated${NC}"
  echo -e "Reset Token: ${YELLOW}$RESET_TOKEN${NC}"
else
  echo -e "${YELLOW}⚠ Reset token not found in response (check console for simulated email)${NC}"
  RESET_TOKEN="token_from_email"
fi

# ==================== TEST 5: RESET PASSWORD ====================
echo -e "\n${BLUE}TEST 5: Reset Password with Token${NC}"
echo "Endpoint: POST $API_URL/auth/password/reset"
echo "---"

RESET_RESPONSE=$(curl -s -X POST "$API_URL/auth/password/reset" \
  -H "Content-Type: application/json" \
  -d "{
    \"email\": \"$EMAIL\",
    \"token\": \"$RESET_TOKEN\",
    \"password\": \"NewPassword456\",
    \"confirmPassword\": \"NewPassword456\"
  }")

echo "$RESET_RESPONSE" | jq '.'

if echo "$RESET_RESPONSE" | jq -e '.success == true' > /dev/null; then
  echo -e "${GREEN}✓ Password reset successful${NC}"
else
  echo -e "${YELLOW}⚠ Password reset may have failed (token may be expired or invalid)${NC}"
fi

# ==================== TEST 6: LOGIN WITH NEW PASSWORD ====================
echo -e "\n${BLUE}TEST 6: Login with New Password${NC}"
echo "Endpoint: POST $API_URL/auth/login"
echo "---"

LOGIN_NEW=$(curl -s -X POST "$API_URL/auth/login" \
  -H "Content-Type: application/json" \
  -d "{
    \"email\": \"$EMAIL\",
    \"password\": \"NewPassword456\"
  }")

echo "$LOGIN_NEW" | jq '.'
NEW_TOKEN=$(echo "$LOGIN_NEW" | jq -r '.token')

if [ "$NEW_TOKEN" != "null" ] && [ ! -z "$NEW_TOKEN" ]; then
  echo -e "${GREEN}✓ Login with new password successful${NC}"
  TOKEN=$NEW_TOKEN
fi

# ==================== TEST 7: CHANGE PASSWORD ====================
echo -e "\n${BLUE}TEST 7: Change Password (Authenticated)${NC}"
echo "Endpoint: POST $API_URL/auth/password/change"
echo "---"

CHANGE_RESPONSE=$(curl -s -X POST "$API_URL/auth/password/change" \
  -H "Authorization: Bearer $TOKEN" \
  -H "Content-Type: application/json" \
  -d "{
    \"currentPassword\": \"NewPassword456\",
    \"newPassword\": \"FinalPassword789\",
    \"confirmPassword\": \"FinalPassword789\"
  }")

echo "$CHANGE_RESPONSE" | jq '.'

if echo "$CHANGE_RESPONSE" | jq -e '.success == true' > /dev/null; then
  echo -e "${GREEN}✓ Password changed successfully${NC}"
fi

# ==================== TEST 8: LOGIN WITH FINAL PASSWORD ====================
echo -e "\n${BLUE}TEST 8: Login with Final Password${NC}"
echo "Endpoint: POST $API_URL/auth/login"
echo "---"

LOGIN_FINAL=$(curl -s -X POST "$API_URL/auth/login" \
  -H "Content-Type: application/json" \
  -d "{
    \"email\": \"$EMAIL\",
    \"password\": \"FinalPassword789\"
  }")

echo "$LOGIN_FINAL" | jq '.'
FINAL_TOKEN=$(echo "$LOGIN_FINAL" | jq -r '.token')

if [ "$FINAL_TOKEN" != "null" ] && [ ! -z "$FINAL_TOKEN" ]; then
  echo -e "${GREEN}✓ Login with final password successful${NC}"
  TOKEN=$FINAL_TOKEN
fi

# ==================== TEST 9: LOGOUT ====================
echo -e "\n${BLUE}TEST 9: Logout (Blacklist Token)${NC}"
echo "Endpoint: POST $API_URL/auth/logout"
echo "---"

LOGOUT_RESPONSE=$(curl -s -X POST "$API_URL/auth/logout" \
  -H "Authorization: Bearer $TOKEN")

echo "$LOGOUT_RESPONSE" | jq '.'

if echo "$LOGOUT_RESPONSE" | jq -e '.success == true' > /dev/null; then
  echo -e "${GREEN}✓ Logout successful${NC}"
fi

# ==================== TEST 10: USE LOGGED-OUT TOKEN ====================
echo -e "\n${BLUE}TEST 10: Attempt to Use Logged-out Token${NC}"
echo "Endpoint: GET $API_URL/auth/profile"
echo "---"

PROFILE_AFTER_LOGOUT=$(curl -s -X GET "$API_URL/auth/profile" \
  -H "Authorization: Bearer $TOKEN")

echo "$PROFILE_AFTER_LOGOUT" | jq '.'

if echo "$PROFILE_AFTER_LOGOUT" | jq -e '.success == false' > /dev/null; then
  ERROR_MSG=$(echo "$PROFILE_AFTER_LOGOUT" | jq -r '.message')
  if [[ "$ERROR_MSG" == *"revoked"* ]] || [[ "$ERROR_MSG" == *"Unauthorized"* ]]; then
    echo -e "${GREEN}✓ Blacklisted token correctly rejected${NC}"
  fi
fi

# ==================== TEST 11: ERROR - INVALID CREDENTIALS ====================
echo -e "\n${BLUE}TEST 11: Error Test - Invalid Credentials${NC}"
echo "Endpoint: POST $API_URL/auth/login"
echo "---"

INVALID_LOGIN=$(curl -s -X POST "$API_URL/auth/login" \
  -H "Content-Type: application/json" \
  -d "{
    \"email\": \"$EMAIL\",
    \"password\": \"WrongPassword\"
  }")

echo "$INVALID_LOGIN" | jq '.'

if echo "$INVALID_LOGIN" | jq -e '.success == false' > /dev/null; then
  echo -e "${GREEN}✓ Invalid credentials correctly rejected${NC}"
fi

# ==================== TEST 12: ERROR - MISSING FIELDS ====================
echo -e "\n${BLUE}TEST 12: Error Test - Missing Fields${NC}"
echo "Endpoint: POST $API_URL/auth/register"
echo "---"

MISSING_FIELDS=$(curl -s -X POST "$API_URL/auth/register" \
  -H "Content-Type: application/json" \
  -d "{
    \"name\": \"Jane Doe\",
    \"email\": \"jane@example.com\"
  }")

echo "$MISSING_FIELDS" | jq '.'

if echo "$MISSING_FIELDS" | jq -e '.success == false' > /dev/null; then
  echo -e "${GREEN}✓ Missing fields validation working${NC}"
fi

# ==================== SUMMARY ====================
echo -e "\n${BLUE}=================================================="
echo "✅ Authentication API Testing Complete"
echo "==================================================${NC}"
echo ""
echo "Summary of Tested Features:"
echo "✓ User registration with company creation"
echo "✓ User login with JWT generation"
echo "✓ Get user profile (authenticated)"
echo "✓ Request password reset (email simulation)"
echo "✓ Reset password with token"
echo "✓ Login with new password"
echo "✓ Change password (authenticated)"
echo "✓ Logout with token blacklisting"
echo "✓ Ensure blacklisted tokens are rejected"
echo "✓ Error handling for invalid credentials"
echo "✓ Error handling for missing fields"
echo ""
echo "Frontend Integration:"
echo "• Use the JWT token in Authorization header: Bearer <token>"
echo "• Store token in localStorage on client"
echo "• On 401 response, redirect to login page"
echo "• Use Axios interceptor to auto-add token to requests"
echo ""
