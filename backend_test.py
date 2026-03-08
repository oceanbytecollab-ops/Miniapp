import requests
import sys
import json
from datetime import datetime

class TennisAPITester:
    def __init__(self, base_url="https://prediction-hub-90.preview.emergentagent.com"):
        self.base_url = base_url
        self.tests_run = 0
        self.tests_passed = 0
        self.created_tournament_id = None
        self.created_round_id = None
        self.created_match_id = None
        self.created_vip_user_id = None

    def run_test(self, name, method, endpoint, expected_status, data=None, params=None):
        """Run a single API test"""
        url = f"{self.base_url}/api/{endpoint}"
        headers = {'Content-Type': 'application/json'}

        self.tests_run += 1
        print(f"\n🔍 Testing {name}...")
        print(f"   URL: {url}")
        
        try:
            if method == 'GET':
                response = requests.get(url, headers=headers, params=params)
            elif method == 'POST':
                response = requests.post(url, json=data, headers=headers)
            elif method == 'PUT':
                response = requests.put(url, json=data, headers=headers)
            elif method == 'DELETE':
                response = requests.delete(url, headers=headers)

            success = response.status_code == expected_status
            if success:
                self.tests_passed += 1
                print(f"✅ Passed - Status: {response.status_code}")
                
                # Try to parse JSON response
                try:
                    response_data = response.json()
                    if isinstance(response_data, list):
                        print(f"   Response: List with {len(response_data)} items")
                    elif isinstance(response_data, dict):
                        if 'id' in response_data:
                            print(f"   Response: {response_data.get('id', 'No ID')}")
                        elif 'message' in response_data:
                            print(f"   Response: {response_data['message']}")
                        else:
                            print(f"   Response: {list(response_data.keys())}")
                    return success, response_data
                except:
                    print(f"   Response: Non-JSON or empty")
                    return success, {}
            else:
                print(f"❌ Failed - Expected {expected_status}, got {response.status_code}")
                try:
                    error_data = response.json()
                    print(f"   Error: {error_data}")
                except:
                    print(f"   Error: {response.text}")
                return False, {}

        except Exception as e:
            print(f"❌ Failed - Error: {str(e)}")
            return False, {}

    def test_basic_api(self):
        """Test basic API endpoint"""
        success, response = self.run_test(
            "Basic API Root",
            "GET",
            "",
            200
        )
        return success

    def test_tournaments_crud(self):
        """Test tournament CRUD operations"""
        print("\n=== TOURNAMENT TESTS ===")
        
        # Get empty tournaments list
        success, tournaments = self.run_test(
            "Get tournaments (empty)",
            "GET",
            "tournaments",
            200
        )
        if not success:
            return False

        # Create tournament
        tournament_data = {
            "name": "Test Tournament",
            "image_url": "https://example.com/test.jpg",
            "year": 2026
        }
        success, tournament = self.run_test(
            "Create tournament",
            "POST",
            "tournaments",
            200,
            data=tournament_data
        )
        if success and tournament.get('id'):
            self.created_tournament_id = tournament['id']
            print(f"   Created tournament ID: {self.created_tournament_id}")
        else:
            return False

        # Get tournaments list (should have 1)
        success, tournaments = self.run_test(
            "Get tournaments (with data)",
            "GET",
            "tournaments",
            200
        )
        if not success or len(tournaments) == 0:
            print("❌ Failed - No tournaments found after creation")
            return False

        # Get specific tournament
        success, tournament = self.run_test(
            "Get specific tournament",
            "GET",
            f"tournaments/{self.created_tournament_id}",
            200
        )
        if not success:
            return False

        return True

    def test_rounds_crud(self):
        """Test rounds CRUD operations"""
        print("\n=== ROUNDS TESTS ===")
        
        if not self.created_tournament_id:
            print("❌ Cannot test rounds without tournament ID")
            return False

        # Get empty rounds list
        success, rounds = self.run_test(
            "Get rounds (empty)",
            "GET",
            "rounds",
            200,
            params={"tournament_id": self.created_tournament_id}
        )
        if not success:
            return False

        # Create round
        round_data = {
            "tournament_id": self.created_tournament_id,
            "name": "1° Turno",
            "order": 1
        }
        success, round_obj = self.run_test(
            "Create round",
            "POST",
            "rounds",
            200,
            data=round_data
        )
        if success and round_obj.get('id'):
            self.created_round_id = round_obj['id']
            print(f"   Created round ID: {self.created_round_id}")
        else:
            return False

        # Get rounds list (should have 1)
        success, rounds = self.run_test(
            "Get rounds (with data)",
            "GET",
            "rounds",
            200,
            params={"tournament_id": self.created_tournament_id}
        )
        if not success or len(rounds) == 0:
            print("❌ Failed - No rounds found after creation")
            return False

        return True

    def test_matches_crud(self):
        """Test matches CRUD operations"""
        print("\n=== MATCHES TESTS ===")
        
        if not self.created_tournament_id or not self.created_round_id:
            print("❌ Cannot test matches without tournament and round IDs")
            return False

        # Get empty matches list
        success, matches = self.run_test(
            "Get matches (empty)",
            "GET",
            "matches",
            200,
            params={"round_id": self.created_round_id}
        )
        if not success:
            return False

        # Create match
        match_data = {
            "tournament_id": self.created_tournament_id,
            "round_id": self.created_round_id,
            "player1": "Player A",
            "player2": "Player B",
            "prediction": "Player A to win 2-1"
        }
        success, match = self.run_test(
            "Create match",
            "POST",
            "matches",
            200,
            data=match_data
        )
        if success and match.get('id'):
            self.created_match_id = match['id']
            print(f"   Created match ID: {self.created_match_id}")
        else:
            return False

        # Get matches list (should have 1)
        success, matches = self.run_test(
            "Get matches (with data)",
            "GET",
            "matches",
            200,
            params={"round_id": self.created_round_id}
        )
        if not success or len(matches) == 0:
            print("❌ Failed - No matches found after creation")
            return False

        return True

    def test_admin_login(self):
        """Test admin login"""
        print("\n=== ADMIN TESTS ===")
        
        # Test correct password
        admin_data = {"password": "Ownato123!"}
        success, response = self.run_test(
            "Admin login (correct password)",
            "POST",
            "admin/login",
            200,
            data=admin_data
        )
        if not success or not response.get('success'):
            return False

        # Test incorrect password
        admin_data = {"password": "wrongpassword"}
        success, response = self.run_test(
            "Admin login (incorrect password)",
            "POST",
            "admin/login",
            401,
            data=admin_data
        )
        # For this test, success means we got 401 as expected
        return not success if response else False

    def test_vip_users_crud(self):
        """Test VIP users CRUD operations"""
        print("\n=== VIP USERS TESTS ===")
        
        # Get VIP users list (empty)
        success, vip_users = self.run_test(
            "Get VIP users (empty)",
            "GET",
            "vip-users",
            200
        )
        if not success:
            return False

        # Create VIP user
        vip_data = {
            "telegram_id": "123456789",
            "username": "testuser"
        }
        success, vip_user = self.run_test(
            "Create VIP user",
            "POST",
            "vip-users",
            200,
            data=vip_data
        )
        if success and vip_user.get('id'):
            self.created_vip_user_id = vip_user['id']
            print(f"   Created VIP user ID: {self.created_vip_user_id}")
        else:
            return False

        # Check VIP status
        success, vip_status = self.run_test(
            "Check VIP status",
            "GET",
            f"vip-users/check/{vip_data['telegram_id']}",
            200
        )
        if not success or not vip_status.get('is_vip'):
            print("❌ Failed - VIP status check failed")
            return False

        # Try to create duplicate VIP user (should fail)
        success, response = self.run_test(
            "Create duplicate VIP user (should fail)",
            "POST",
            "vip-users",
            400,
            data=vip_data
        )
        # For this test, success means we got 400 as expected
        return not success

    def test_settings(self):
        """Test settings endpoints"""
        print("\n=== SETTINGS TESTS ===")
        
        # Get settings
        success, settings = self.run_test(
            "Get settings",
            "GET",
            "settings",
            200
        )
        if not success:
            return False

        # Update settings
        settings_data = {
            "telegram_bot_token": "test_bot_token",
            "telegram_channel_id": "test_channel_id"
        }
        success, updated_settings = self.run_test(
            "Update settings",
            "PUT",
            "settings",
            200,
            data=settings_data
        )
        return success

    def test_notifications(self):
        """Test Telegram notifications (will fail without proper token)"""
        print("\n=== NOTIFICATIONS TESTS ===")
        
        notification_data = {
            "message": "Test notification from API test"
        }
        success, response = self.run_test(
            "Send notification (expected to fail - no token)",
            "POST",
            "notify",
            400,  # Expected to fail
            data=notification_data
        )
        # For this test, success means we got expected failure
        return not success

    def cleanup_created_resources(self):
        """Clean up created test resources"""
        print("\n=== CLEANUP ===")
        
        # Delete match
        if self.created_match_id:
            self.run_test(
                "Delete match",
                "DELETE",
                f"matches/{self.created_match_id}",
                200
            )

        # Delete round
        if self.created_round_id:
            self.run_test(
                "Delete round",
                "DELETE",
                f"rounds/{self.created_round_id}",
                200
            )

        # Delete VIP user
        if self.created_vip_user_id:
            self.run_test(
                "Delete VIP user",
                "DELETE",
                f"vip-users/{self.created_vip_user_id}",
                200
            )

        # Delete tournament
        if self.created_tournament_id:
            self.run_test(
                "Delete tournament",
                "DELETE",
                f"tournaments/{self.created_tournament_id}",
                200
            )

def main():
    print("🎾 Tennis Predictions API Testing")
    print("=" * 50)
    
    tester = TennisAPITester()
    
    # Run all tests
    test_results = []
    
    test_results.append(("Basic API", tester.test_basic_api()))
    test_results.append(("Admin Login", tester.test_admin_login()))
    test_results.append(("Tournaments CRUD", tester.test_tournaments_crud()))
    test_results.append(("Rounds CRUD", tester.test_rounds_crud()))
    test_results.append(("Matches CRUD", tester.test_matches_crud()))
    test_results.append(("VIP Users CRUD", tester.test_vip_users_crud()))
    test_results.append(("Settings", tester.test_settings()))
    test_results.append(("Notifications", tester.test_notifications()))
    
    # Cleanup
    tester.cleanup_created_resources()
    
    # Print results
    print("\n" + "=" * 50)
    print("📊 TEST RESULTS")
    print("=" * 50)
    
    passed = 0
    total = len(test_results)
    
    for test_name, result in test_results:
        status = "✅ PASSED" if result else "❌ FAILED"
        print(f"{test_name:<20} {status}")
        if result:
            passed += 1
    
    print(f"\n🎯 Tests passed: {tester.tests_passed}/{tester.tests_run} individual tests")
    print(f"🎯 Test suites passed: {passed}/{total}")
    
    return 0 if passed == total else 1

if __name__ == "__main__":
    sys.exit(main())