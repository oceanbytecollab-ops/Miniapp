"""
Test Suite: Session ID Isolation Bug Fix Verification
Tests that different users (session IDs) have completely separate earnings/progress data
and that watching ads for one user does NOT affect another user's progress.

Bug Context: Previously 'anonymous' was used as fallback userId when Telegram user 
was not available, making all unauthenticated users share the same progress data.
Fix: Now uses unique session IDs stored in localStorage per browser session.
"""
import pytest
import requests
import uuid
import os

BASE_URL = os.environ.get('REACT_APP_BACKEND_URL', '').rstrip('/')

class TestSessionIsolation:
    """Test that different session IDs have completely separate data"""
    
    def test_api_health_check(self):
        """Verify API is accessible"""
        response = requests.get(f"{BASE_URL}/api/")
        assert response.status_code == 200
        data = response.json()
        assert "message" in data
        print("✅ API health check passed")

    def test_new_user_gets_fresh_earnings(self):
        """Test that a brand new user ID gets fresh earnings with 0 balance"""
        # Generate a unique test user ID similar to frontend
        test_user_id = f"session_test_{uuid.uuid4()}"
        
        response = requests.get(f"{BASE_URL}/api/earnings/{test_user_id}")
        assert response.status_code == 200
        
        data = response.json()
        assert data['user_id'] == test_user_id
        assert data['balance'] == 0.0
        assert data['total_ads_watched'] == 0
        assert data['task1_progress'] == 0
        assert data['task2_progress'] == 0
        assert data['task3_progress'] == 0
        print(f"✅ New user {test_user_id[:30]}... gets fresh earnings data")
        
    def test_different_users_have_separate_earnings(self):
        """Test that two different session IDs have completely separate earnings"""
        user1_id = f"session_test_{uuid.uuid4()}"
        user2_id = f"session_test_{uuid.uuid4()}"
        
        # Get initial state for both users
        resp1 = requests.get(f"{BASE_URL}/api/earnings/{user1_id}")
        resp2 = requests.get(f"{BASE_URL}/api/earnings/{user2_id}")
        
        assert resp1.status_code == 200
        assert resp2.status_code == 200
        
        data1 = resp1.json()
        data2 = resp2.json()
        
        # Both should have separate records
        assert data1['user_id'] == user1_id
        assert data2['user_id'] == user2_id
        assert data1['user_id'] != data2['user_id']
        
        print(f"✅ User1: {user1_id[:25]}... and User2: {user2_id[:25]}... have separate records")
        
    def test_watch_ad_only_affects_specific_user(self):
        """CRITICAL: Verify watching an ad for user1 does NOT affect user2's data"""
        user1_id = f"session_test_{uuid.uuid4()}"
        user2_id = f"session_test_{uuid.uuid4()}"
        
        # Initialize both users
        requests.get(f"{BASE_URL}/api/earnings/{user1_id}")
        requests.get(f"{BASE_URL}/api/earnings/{user2_id}")
        
        # Watch ad for user1 only
        watch_response = requests.post(f"{BASE_URL}/api/earnings/watch-ad", json={
            "user_id": user1_id,
            "ad_completed": True,
            "task_number": 1
        })
        
        assert watch_response.status_code == 200
        watch_data = watch_response.json()
        assert watch_data['success'] == True
        
        # Verify user1 got the reward
        resp1 = requests.get(f"{BASE_URL}/api/earnings/{user1_id}")
        data1 = resp1.json()
        
        # Verify user2 was NOT affected
        resp2 = requests.get(f"{BASE_URL}/api/earnings/{user2_id}")
        data2 = resp2.json()
        
        # User1 should have increased balance and progress
        assert data1['balance'] > 0, "User1 should have earned money"
        assert data1['task1_progress'] == 1, "User1 should have task1 progress"
        assert data1['total_ads_watched'] == 1, "User1 should have 1 ad watched"
        
        # User2 should still be at 0
        assert data2['balance'] == 0.0, f"User2 balance should be 0, got {data2['balance']}"
        assert data2['task1_progress'] == 0, f"User2 task1_progress should be 0, got {data2['task1_progress']}"
        assert data2['total_ads_watched'] == 0, f"User2 total_ads_watched should be 0, got {data2['total_ads_watched']}"
        
        print(f"✅ CRITICAL TEST PASSED: User1 earned ${data1['balance']}, User2 still has $0")
        
    def test_multiple_ads_accumulate_for_specific_user(self):
        """Test that multiple ads accumulate only for the user watching them"""
        user1_id = f"session_test_{uuid.uuid4()}"
        user2_id = f"session_test_{uuid.uuid4()}"
        
        # Initialize both users
        requests.get(f"{BASE_URL}/api/earnings/{user1_id}")
        requests.get(f"{BASE_URL}/api/earnings/{user2_id}")
        
        # User1 watches 3 ads
        for i in range(3):
            response = requests.post(f"{BASE_URL}/api/earnings/watch-ad", json={
                "user_id": user1_id,
                "ad_completed": True,
                "task_number": 1
            })
            assert response.status_code == 200
            # Wait for cooldown if needed (5 seconds)
            import time
            if i < 2:
                time.sleep(5.5)
        
        # Verify final states
        resp1 = requests.get(f"{BASE_URL}/api/earnings/{user1_id}")
        resp2 = requests.get(f"{BASE_URL}/api/earnings/{user2_id}")
        
        data1 = resp1.json()
        data2 = resp2.json()
        
        # User1 should have 3 ads watched
        assert data1['task1_progress'] == 3, f"Expected 3 ads, got {data1['task1_progress']}"
        assert data1['balance'] == 0.009, f"Expected $0.009, got ${data1['balance']}"
        
        # User2 should still be at 0
        assert data2['balance'] == 0.0, "User2 should still have 0 balance"
        assert data2['task1_progress'] == 0, "User2 should still have 0 progress"
        
        print(f"✅ User1 accumulated {data1['task1_progress']} ads, User2 still at {data2['task1_progress']}")
        
    def test_anonymous_fallback_no_longer_exists(self):
        """Verify that 'anonymous' user ID doesn't receive shared progress"""
        # The old bug used 'anonymous' as fallback - this test ensures 
        # that any existing 'anonymous' data is isolated
        
        new_session_id = f"session_test_{uuid.uuid4()}"
        
        resp_new = requests.get(f"{BASE_URL}/api/earnings/{new_session_id}")
        resp_anon = requests.get(f"{BASE_URL}/api/earnings/anonymous")
        
        data_new = resp_new.json()
        data_anon = resp_anon.json()
        
        # New session should have fresh data regardless of anonymous user state
        assert data_new['balance'] == 0.0
        assert data_new['task1_progress'] == 0
        assert data_new['user_id'] == new_session_id
        assert data_new['user_id'] != 'anonymous'
        
        print(f"✅ New session ID is unique and NOT linked to 'anonymous' fallback")
        
    def test_session_id_format_validation(self):
        """Verify the session ID format from frontend matches expected pattern"""
        # Frontend generates: 'session_' + crypto.randomUUID()
        # Example: session_a1b2c3d4-e5f6-7890-abcd-ef1234567890
        
        test_session_id = f"session_{uuid.uuid4()}"
        
        # Should be accepted by the API
        response = requests.get(f"{BASE_URL}/api/earnings/{test_session_id}")
        assert response.status_code == 200
        
        data = response.json()
        assert data['user_id'] == test_session_id
        
        print(f"✅ Session ID format 'session_{{uuid}}' is accepted by API")
        
    def test_earnings_endpoint_returns_user_specific_data(self):
        """Verify /api/earnings/{user_id} returns data for specified user only"""
        user1_id = f"session_test_{uuid.uuid4()}"
        
        # Watch an ad to create distinctive data
        requests.get(f"{BASE_URL}/api/earnings/{user1_id}")
        requests.post(f"{BASE_URL}/api/earnings/watch-ad", json={
            "user_id": user1_id,
            "ad_completed": True,
            "task_number": 1
        })
        
        # Fetch earnings for this specific user
        response = requests.get(f"{BASE_URL}/api/earnings/{user1_id}")
        assert response.status_code == 200
        
        data = response.json()
        
        # Validate response structure and user-specificity
        assert data['user_id'] == user1_id, "user_id in response must match request"
        assert 'balance' in data
        assert 'total_ads_watched' in data
        assert 'task1_progress' in data
        assert 'current_task' in data
        assert data['balance'] == 0.003  # $0.003 per ad
        
        print(f"✅ /api/earnings/{user1_id[:20]}... returns correct user-specific data")
        
    def test_watch_ad_endpoint_updates_only_specified_user(self):
        """Verify /api/earnings/watch-ad updates only the user in the request"""
        user1_id = f"session_test_{uuid.uuid4()}"
        user2_id = f"session_test_{uuid.uuid4()}"
        
        # Initialize both users
        requests.get(f"{BASE_URL}/api/earnings/{user1_id}")
        requests.get(f"{BASE_URL}/api/earnings/{user2_id}")
        
        # Watch ad for user1
        response = requests.post(f"{BASE_URL}/api/earnings/watch-ad", json={
            "user_id": user1_id,
            "ad_completed": True,
            "task_number": 2  # Different task to test task-specific tracking
        })
        
        assert response.status_code == 200
        data = response.json()
        
        # Response should contain user1's updated data
        assert data['success'] == True
        assert data['new_balance'] == 0.003
        assert data['task2_progress'] == 1  # Task 2 progress
        
        # Verify user2 was NOT affected
        resp2 = requests.get(f"{BASE_URL}/api/earnings/{user2_id}")
        data2 = resp2.json()
        
        assert data2['balance'] == 0.0
        assert data2['task2_progress'] == 0
        
        print(f"✅ watch-ad endpoint correctly updates only the specified user")


class TestTaskProgressIsolation:
    """Test that task progress is isolated per user"""
    
    def test_different_task_numbers_are_tracked_separately_per_user(self):
        """Test that task1, task2, task3 progress is tracked separately per user"""
        user1_id = f"session_test_{uuid.uuid4()}"
        user2_id = f"session_test_{uuid.uuid4()}"
        
        # Initialize users
        requests.get(f"{BASE_URL}/api/earnings/{user1_id}")
        requests.get(f"{BASE_URL}/api/earnings/{user2_id}")
        
        # User1 works on task1
        requests.post(f"{BASE_URL}/api/earnings/watch-ad", json={
            "user_id": user1_id,
            "ad_completed": True,
            "task_number": 1
        })
        
        import time
        time.sleep(5.5)
        
        # User2 works on task2
        requests.post(f"{BASE_URL}/api/earnings/watch-ad", json={
            "user_id": user2_id,
            "ad_completed": True,
            "task_number": 2
        })
        
        # Check final states
        resp1 = requests.get(f"{BASE_URL}/api/earnings/{user1_id}")
        resp2 = requests.get(f"{BASE_URL}/api/earnings/{user2_id}")
        
        data1 = resp1.json()
        data2 = resp2.json()
        
        # User1 should have task1 progress only
        assert data1['task1_progress'] == 1
        assert data1['task2_progress'] == 0
        
        # User2 should have task2 progress only
        assert data2['task1_progress'] == 0
        assert data2['task2_progress'] == 1
        
        print(f"✅ Task progress correctly isolated: User1 has task1={data1['task1_progress']}, User2 has task2={data2['task2_progress']}")


if __name__ == "__main__":
    pytest.main([__file__, "-v", "--tb=short"])
