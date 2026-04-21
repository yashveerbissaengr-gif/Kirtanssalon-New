"""
Kirtan's Salon API Tests
Tests for: Auth, Services, Barbers, Bookings, Payments, Tokens, Feedback, Admin
"""
import pytest
import requests
import os
import random
import string

BASE_URL = os.environ.get('REACT_APP_BACKEND_URL', 'https://salon-slots-38.preview.emergentagent.com').rstrip('/')

# Test credentials from test_credentials.md
ADMIN_PHONE = "8830002443"
ADMIN_PASSWORD = "kirtan@admin123"
TEST_CUSTOMER_PHONE = "9999888877"
TEST_CUSTOMER_PASSWORD = "test123"


def random_phone():
    """Generate random 10-digit phone number"""
    return ''.join(random.choices(string.digits, k=10))


@pytest.fixture(scope="module")
def api_client():
    """Shared requests session"""
    session = requests.Session()
    session.headers.update({"Content-Type": "application/json"})
    return session


@pytest.fixture(scope="module")
def test_user_data():
    """Generate unique test user data"""
    return {
        "name": f"TEST_User_{random.randint(1000, 9999)}",
        "phone": random_phone(),
        "password": "testpass123",
        "email": f"test{random.randint(1000, 9999)}@example.com",
        "gender": "Men"
    }


class TestHealthAndInit:
    """Basic API health and initialization tests"""
    
    def test_api_root(self, api_client):
        """Test API root endpoint"""
        response = api_client.get(f"{BASE_URL}/api/")
        assert response.status_code == 200
        data = response.json()
        assert "message" in data
        print(f"API Root: {data}")
    
    def test_init_data(self, api_client):
        """Test data initialization endpoint"""
        response = api_client.post(f"{BASE_URL}/api/init-data")
        assert response.status_code == 200
        data = response.json()
        assert "message" in data
        print(f"Init Data: {data}")


class TestServices:
    """Service endpoints tests"""
    
    def test_get_all_services(self, api_client):
        """Test getting all services"""
        response = api_client.get(f"{BASE_URL}/api/services")
        assert response.status_code == 200
        services = response.json()
        assert isinstance(services, list)
        assert len(services) > 0
        print(f"Total services: {len(services)}")
        
        # Verify service structure
        svc = services[0]
        assert "id" in svc
        assert "name" in svc
        assert "gender" in svc
        assert "price" in svc
        assert "token_fee" in svc
    
    def test_get_men_services(self, api_client):
        """Test filtering services by Men gender"""
        response = api_client.get(f"{BASE_URL}/api/services?gender=Men")
        assert response.status_code == 200
        services = response.json()
        assert isinstance(services, list)
        assert len(services) > 0
        
        # All services should be for Men
        for svc in services:
            assert svc["gender"] == "Men"
        print(f"Men's services: {len(services)}")
    
    def test_get_women_services(self, api_client):
        """Test filtering services by Women gender"""
        response = api_client.get(f"{BASE_URL}/api/services?gender=Women")
        assert response.status_code == 200
        services = response.json()
        assert isinstance(services, list)
        assert len(services) > 0
        
        # All services should be for Women
        for svc in services:
            assert svc["gender"] == "Women"
        print(f"Women's services: {len(services)}")
    
    def test_token_fee_logic(self, api_client):
        """Verify token fee: Men=20, Women=25"""
        men_response = api_client.get(f"{BASE_URL}/api/services?gender=Men")
        women_response = api_client.get(f"{BASE_URL}/api/services?gender=Women")
        
        men_services = men_response.json()
        women_services = women_response.json()
        
        # Men's token fee should be 20
        for svc in men_services:
            assert svc["token_fee"] == 20, f"Men's service {svc['name']} has wrong token_fee: {svc['token_fee']}"
        
        # Women's token fee should be 25
        for svc in women_services:
            assert svc["token_fee"] == 25, f"Women's service {svc['name']} has wrong token_fee: {svc['token_fee']}"
        
        print("Token fee logic verified: Men=20, Women=25")


class TestBarbers:
    """Barber endpoints tests"""
    
    def test_get_all_barbers(self, api_client):
        """Test getting all barbers"""
        response = api_client.get(f"{BASE_URL}/api/barbers")
        assert response.status_code == 200
        barbers = response.json()
        assert isinstance(barbers, list)
        assert len(barbers) > 0
        print(f"Total barbers: {len(barbers)}")
        
        # Verify barber structure
        barber = barbers[0]
        assert "id" in barber
        assert "name" in barber
        assert "rating" in barber
        assert "available" in barber
    
    def test_get_single_barber(self, api_client):
        """Test getting a single barber by ID"""
        # First get all barbers
        response = api_client.get(f"{BASE_URL}/api/barbers")
        barbers = response.json()
        barber_id = barbers[0]["id"]
        
        # Get single barber
        response = api_client.get(f"{BASE_URL}/api/barbers/{barber_id}")
        assert response.status_code == 200
        barber = response.json()
        assert barber["id"] == barber_id
        print(f"Barber: {barber['name']}")


class TestAuth:
    """Authentication tests"""
    
    def test_signup_success(self, api_client, test_user_data):
        """Test successful signup"""
        response = api_client.post(f"{BASE_URL}/api/auth/signup", json=test_user_data)
        assert response.status_code == 200
        data = response.json()
        
        assert "token" in data
        assert "customer" in data
        assert data["customer"]["phone"] == test_user_data["phone"]
        assert data["customer"]["name"] == test_user_data["name"]
        assert data["customer"]["role"] == "customer"
        
        # Store token for later tests
        test_user_data["token"] = data["token"]
        test_user_data["id"] = data["customer"]["id"]
        print(f"Signup successful: {data['customer']['name']}")
    
    def test_signup_duplicate_phone(self, api_client, test_user_data):
        """Test signup with duplicate phone fails"""
        response = api_client.post(f"{BASE_URL}/api/auth/signup", json=test_user_data)
        assert response.status_code == 400
        data = response.json()
        assert "already registered" in data["detail"].lower()
        print("Duplicate phone rejected correctly")
    
    def test_login_success(self, api_client, test_user_data):
        """Test successful login"""
        response = api_client.post(f"{BASE_URL}/api/auth/login", json={
            "phone": test_user_data["phone"],
            "password": test_user_data["password"]
        })
        assert response.status_code == 200
        data = response.json()
        
        assert "token" in data
        assert "customer" in data
        assert data["customer"]["phone"] == test_user_data["phone"]
        print(f"Login successful: {data['customer']['name']}")
    
    def test_login_invalid_credentials(self, api_client):
        """Test login with wrong password"""
        response = api_client.post(f"{BASE_URL}/api/auth/login", json={
            "phone": "1234567890",
            "password": "wrongpassword"
        })
        assert response.status_code == 401
        print("Invalid credentials rejected correctly")
    
    def test_admin_login(self, api_client):
        """Test admin login"""
        response = api_client.post(f"{BASE_URL}/api/auth/login", json={
            "phone": ADMIN_PHONE,
            "password": ADMIN_PASSWORD
        })
        assert response.status_code == 200
        data = response.json()
        
        assert data["customer"]["role"] == "admin"
        print(f"Admin login successful: {data['customer']['name']}")
    
    def test_get_me(self, api_client, test_user_data):
        """Test getting current user profile"""
        headers = {"Authorization": f"Bearer {test_user_data['token']}"}
        response = api_client.get(f"{BASE_URL}/api/auth/me", headers=headers)
        assert response.status_code == 200
        data = response.json()
        
        assert data["phone"] == test_user_data["phone"]
        print(f"Profile retrieved: {data['name']}")
    
    def test_update_profile(self, api_client, test_user_data):
        """Test updating user profile"""
        headers = {"Authorization": f"Bearer {test_user_data['token']}"}
        new_email = f"updated{random.randint(1000, 9999)}@example.com"
        
        response = api_client.put(f"{BASE_URL}/api/auth/profile", 
            json={"email": new_email},
            headers=headers
        )
        assert response.status_code == 200
        data = response.json()
        
        assert data["email"] == new_email
        print(f"Profile updated with email: {new_email}")


class TestBookingFlow:
    """Complete booking flow tests"""
    
    def test_create_booking_men(self, api_client, test_user_data):
        """Test creating a booking for Men's services"""
        # Get Men's services
        services_response = api_client.get(f"{BASE_URL}/api/services?gender=Men")
        services = services_response.json()
        service_ids = [services[0]["id"], services[1]["id"]]  # Select 2 services
        
        headers = {"Authorization": f"Bearer {test_user_data['token']}"}
        response = api_client.post(f"{BASE_URL}/api/bookings", json={
            "gender": "Men",
            "service_ids": service_ids,
            "barber_id": None
        }, headers=headers)
        
        assert response.status_code == 200
        data = response.json()
        
        assert "token_id" in data
        assert "token_number" in data
        assert data["token_number"].startswith("K")  # K-series format
        assert "total_price" in data
        assert "token_fee" in data
        assert data["token_fee"] == len(service_ids) * 20  # Men's token fee
        
        # Store for payment test
        test_user_data["booking_token_id"] = data["token_id"]
        test_user_data["booking_token_number"] = data["token_number"]
        
        print(f"Booking created: {data['token_number']}, Token Fee: Rs.{data['token_fee']}")
    
    def test_fake_payment(self, api_client, test_user_data):
        """Test fake payment processing"""
        headers = {"Authorization": f"Bearer {test_user_data['token']}"}
        response = api_client.post(f"{BASE_URL}/api/payments/fake", json={
            "token_id": test_user_data["booking_token_id"]
        }, headers=headers)
        
        assert response.status_code == 200
        data = response.json()
        
        assert data["success"] == True
        assert "token_number" in data
        assert "message" in data
        print(f"Payment successful: {data['message']}")
    
    def test_duplicate_payment_fails(self, api_client, test_user_data):
        """Test that paying twice fails"""
        headers = {"Authorization": f"Bearer {test_user_data['token']}"}
        response = api_client.post(f"{BASE_URL}/api/payments/fake", json={
            "token_id": test_user_data["booking_token_id"]
        }, headers=headers)
        
        assert response.status_code == 400
        data = response.json()
        assert "already paid" in data["detail"].lower()
        print("Duplicate payment rejected correctly")
    
    def test_get_my_tokens(self, api_client, test_user_data):
        """Test getting user's tokens"""
        headers = {"Authorization": f"Bearer {test_user_data['token']}"}
        response = api_client.get(f"{BASE_URL}/api/tokens/my", headers=headers)
        
        assert response.status_code == 200
        tokens = response.json()
        assert isinstance(tokens, list)
        assert len(tokens) > 0
        
        # Find our token
        our_token = next((t for t in tokens if t["id"] == test_user_data["booking_token_id"]), None)
        assert our_token is not None
        assert our_token["payment_status"] == "paid"
        print(f"User has {len(tokens)} tokens")


class TestTokenQueue:
    """Token queue management tests"""
    
    def test_get_token_queue(self, api_client):
        """Test getting today's token queue"""
        response = api_client.get(f"{BASE_URL}/api/tokens/queue")
        assert response.status_code == 200
        tokens = response.json()
        assert isinstance(tokens, list)
        print(f"Queue has {len(tokens)} tokens")
    
    def test_update_token_status(self, api_client, test_user_data):
        """Test updating token status"""
        token_id = test_user_data["booking_token_id"]
        
        # Update to in_progress
        response = api_client.put(f"{BASE_URL}/api/tokens/{token_id}/status", json={
            "status": "in_progress"
        })
        assert response.status_code == 200
        print("Token status updated to in_progress")
        
        # Update to completed
        response = api_client.put(f"{BASE_URL}/api/tokens/{token_id}/status", json={
            "status": "completed"
        })
        assert response.status_code == 200
        print("Token status updated to completed")
    
    def test_invalid_status_rejected(self, api_client, test_user_data):
        """Test that invalid status is rejected"""
        token_id = test_user_data["booking_token_id"]
        
        response = api_client.put(f"{BASE_URL}/api/tokens/{token_id}/status", json={
            "status": "invalid_status"
        })
        assert response.status_code == 400
        print("Invalid status rejected correctly")


class TestFeedback:
    """Feedback system tests"""
    
    def test_submit_feedback(self, api_client):
        """Test submitting feedback"""
        # Get a barber ID
        barbers_response = api_client.get(f"{BASE_URL}/api/barbers")
        barbers = barbers_response.json()
        barber_id = barbers[0]["id"]
        
        response = api_client.post(f"{BASE_URL}/api/feedback", json={
            "customer_name": "TEST_Feedback_User",
            "customer_phone": "9876543210",
            "barber_id": barber_id,
            "rating": 5,
            "comment": "Excellent service! Very professional."
        })
        
        assert response.status_code == 200
        data = response.json()
        assert "message" in data
        print(f"Feedback submitted: {data['message']}")
    
    def test_get_all_feedback(self, api_client):
        """Test getting all feedback"""
        response = api_client.get(f"{BASE_URL}/api/feedback")
        assert response.status_code == 200
        feedback = response.json()
        assert isinstance(feedback, list)
        print(f"Total feedback: {len(feedback)}")


class TestAdminEndpoints:
    """Admin dashboard endpoints tests"""
    
    def test_admin_stats(self, api_client):
        """Test admin statistics endpoint"""
        response = api_client.get(f"{BASE_URL}/api/admin/stats")
        assert response.status_code == 200
        stats = response.json()
        
        assert "total_customers" in stats
        assert "total_tokens" in stats
        assert "today_tokens" in stats
        assert "total_revenue" in stats
        assert "best_services" in stats
        assert "top_barbers" in stats
        assert "weekly_revenue" in stats
        
        print(f"Admin Stats: Customers={stats['total_customers']}, Revenue=Rs.{stats['total_revenue']}")
    
    def test_admin_customers(self, api_client):
        """Test admin customers list"""
        response = api_client.get(f"{BASE_URL}/api/admin/customers")
        assert response.status_code == 200
        customers = response.json()
        assert isinstance(customers, list)
        print(f"Total customers: {len(customers)}")
    
    def test_barber_stats(self, api_client):
        """Test barber statistics endpoint"""
        # Get a barber ID
        barbers_response = api_client.get(f"{BASE_URL}/api/barbers")
        barbers = barbers_response.json()
        barber_id = barbers[0]["id"]
        
        response = api_client.get(f"{BASE_URL}/api/admin/barber-stats/{barber_id}")
        assert response.status_code == 200
        stats = response.json()
        
        assert "today_services" in stats
        assert "today_revenue" in stats
        assert "commission" in stats
        assert "rating" in stats
        
        print(f"Barber Stats: Services={stats['today_services']}, Revenue=Rs.{stats['today_revenue']}")


class TestShopSettings:
    """Shop settings tests"""
    
    def test_get_shop_settings(self, api_client):
        """Test getting shop settings"""
        response = api_client.get(f"{BASE_URL}/api/shop-settings")
        assert response.status_code == 200
        settings = response.json()
        
        assert "shop_name" in settings
        assert "address" in settings
        assert "phone" in settings
        assert settings["phone"] == "8830002443"  # Contact number from requirements
        
        print(f"Shop: {settings['shop_name']}, Phone: {settings['phone']}")


class TestWomenBookingFlow:
    """Test Women's booking flow with correct token fee"""
    
    def test_create_women_booking(self, api_client):
        """Test creating a booking for Women's services with correct token fee"""
        # Create a new user for this test
        user_data = {
            "name": "TEST_Women_User",
            "phone": random_phone(),
            "password": "testpass123",
            "gender": "Women"
        }
        
        signup_response = api_client.post(f"{BASE_URL}/api/auth/signup", json=user_data)
        assert signup_response.status_code == 200
        token = signup_response.json()["token"]
        
        # Get Women's services
        services_response = api_client.get(f"{BASE_URL}/api/services?gender=Women")
        services = services_response.json()
        service_ids = [services[0]["id"], services[1]["id"]]  # Select 2 services
        
        headers = {"Authorization": f"Bearer {token}"}
        response = api_client.post(f"{BASE_URL}/api/bookings", json={
            "gender": "Women",
            "service_ids": service_ids,
            "barber_id": None
        }, headers=headers)
        
        assert response.status_code == 200
        data = response.json()
        
        # Women's token fee should be 25 per service
        expected_token_fee = len(service_ids) * 25
        assert data["token_fee"] == expected_token_fee, f"Expected {expected_token_fee}, got {data['token_fee']}"
        
        print(f"Women's booking created: Token Fee = Rs.{data['token_fee']} (2 services x Rs.25)")


if __name__ == "__main__":
    pytest.main([__file__, "-v"])
