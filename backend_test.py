import requests
import sys
from datetime import datetime

class EAsociatieAPITester:
    def __init__(self, base_url="https://f3c0788a-39d6-4d59-aa81-0ba9e7e4b6ea.preview.emergentagent.com"):
        self.base_url = base_url
        self.token = None
        self.tests_run = 0
        self.tests_passed = 0
        self.user_data = None

    def run_test(self, name, method, endpoint, expected_status, data=None, headers=None):
        """Run a single API test"""
        url = f"{self.base_url}/{endpoint}"
        default_headers = {'Content-Type': 'application/json'}
        
        if self.token:
            default_headers['Authorization'] = f'Bearer {self.token}'
        
        if headers:
            default_headers.update(headers)

        self.tests_run += 1
        print(f"\n🔍 Testing {name}...")
        print(f"   URL: {url}")
        
        try:
            if method == 'GET':
                response = requests.get(url, headers=default_headers, timeout=10)
            elif method == 'POST':
                response = requests.post(url, json=data, headers=default_headers, timeout=10)

            print(f"   Response status: {response.status_code}")
            success = response.status_code == expected_status
            
            if success:
                self.tests_passed += 1
                print(f"✅ {name} - Passed")
                try:
                    return True, response.json() if response.content else {}
                except:
                    return True, {"raw_response": response.text}
            else:
                print(f"❌ {name} - Failed - Expected {expected_status}, got {response.status_code}")
                try:
                    error_data = response.json() if response.content else {"error": "No response content"}
                    print(f"   Error details: {error_data}")
                except:
                    print(f"   Raw response: {response.text}")
                return False, {}

        except Exception as e:
            print(f"❌ {name} - Failed - Error: {str(e)}")
            return False, {}

    def test_health_endpoint(self):
        """Test basic health endpoint"""
        return self.run_test("Health Check", "GET", "health", 200)

    def test_api_health_endpoint(self):
        """Test API health endpoint"""
        return self.run_test("API Health Check", "GET", "api/health", 200)

    def test_admin_login(self):
        """Test admin login"""
        login_data = {
            "email": "admin@easociatie.ro",
            "password": "admin123"
        }
        success, response = self.run_test(
            "Admin Login",
            "POST",
            "api/v1/auth/login",
            200,
            data=login_data
        )
        if success and 'data' in response and 'token' in response['data']:
            self.token = response['data']['token']
            self.user_data = response['data']['user']
            print(f"   Admin token acquired: {self.token[:20]}...")
            return True
        return False

    def test_owner_login(self):
        """Test owner login"""
        login_data = {
            "email": "proprietar@exemplu.ro", 
            "password": "password123"
        }
        success, response = self.run_test(
            "Owner Login",
            "POST",
            "api/v1/auth/login", 
            200,
            data=login_data
        )
        if success and 'data' in response:
            print(f"   Owner login successful for: {response['data']['user']['firstName']}")
            return True
        return False

    def test_invalid_login(self):
        """Test invalid login credentials"""
        login_data = {
            "email": "invalid@test.com",
            "password": "wrongpassword"
        }
        success, response = self.run_test(
            "Invalid Login",
            "POST", 
            "api/v1/auth/login",
            401,
            data=login_data
        )
        return success

    def test_get_user_profile(self):
        """Test get current user profile"""
        if not self.token:
            print("❌ Get User Profile - Skipped (no token)")
            return False
            
        success, response = self.run_test(
            "Get User Profile",
            "GET",
            "api/v1/auth/me",
            200
        )
        if success and 'data' in response:
            user = response['data']['user']
            associations = response['data']['associations']
            print(f"   User: {user['firstName']} {user['lastName']} ({user['role']})")
            print(f"   Associations: {len(associations)} found")
            return True
        return False

    def test_apartments_endpoint(self):
        """Test apartments endpoint"""
        if not self.token:
            print("❌ Get Apartments - Skipped (no token)")
            return False
            
        # Using mock association ID
        association_id = "assoc-001"
        success, response = self.run_test(
            "Get Apartments",
            "GET",
            f"api/v1/associations/{association_id}/apartments",
            200
        )
        if success and 'data' in response:
            apartments = response['data']
            print(f"   Apartments found: {len(apartments)}")
            return True
        return False

    def test_logout(self):
        """Test logout"""
        if not self.token:
            print("❌ Logout - Skipped (no token)")
            return False
            
        success, response = self.run_test(
            "Logout",
            "POST",
            "api/v1/auth/logout",
            200
        )
        if success:
            self.token = None
            print("   Token cleared")
            return True
        return False

def main():
    print("🚀 Starting eAsociație Backend API Tests...")
    print("=" * 50)
    
    tester = EAsociatieAPITester()
    
    # Test basic endpoints
    tester.test_health_endpoint()
    tester.test_api_health_endpoint()
    
    # Test authentication flow
    if tester.test_admin_login():
        tester.test_get_user_profile()
        tester.test_apartments_endpoint() 
        tester.test_logout()
    
    # Test owner login separately
    tester.test_owner_login()
    
    # Test invalid credentials
    tester.test_invalid_login()
    
    # Print results
    print("\n" + "=" * 50)
    print(f"📊 Backend Tests Summary:")
    print(f"   Total tests: {tester.tests_run}")
    print(f"   Passed: {tester.tests_passed}")
    print(f"   Failed: {tester.tests_run - tester.tests_passed}")
    print(f"   Success rate: {(tester.tests_passed/tester.tests_run)*100:.1f}%")
    
    return 0 if tester.tests_passed == tester.tests_run else 1

if __name__ == "__main__":
    sys.exit(main())