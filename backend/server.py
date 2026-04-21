from dotenv import load_dotenv
from pathlib import Path

ROOT_DIR = Path(__file__).parent
load_dotenv(ROOT_DIR / '.env')

from fastapi import FastAPI, APIRouter, HTTPException, Depends
from fastapi.security import HTTPBearer, HTTPAuthorizationCredentials
from starlette.middleware.cors import CORSMiddleware
from motor.motor_asyncio import AsyncIOMotorClient
import os
import logging
from pydantic import BaseModel, Field, ConfigDict
from typing import List, Optional
import uuid
from datetime import datetime, timezone, timedelta
import jwt
import bcrypt
import random
import string

# MongoDB
mongo_url = os.environ['MONGO_URL']
client = AsyncIOMotorClient(mongo_url)
db = client[os.environ['DB_NAME']]

app = FastAPI()
api_router = APIRouter(prefix="/api")

logging.basicConfig(level=logging.INFO)
logger = logging.getLogger(__name__)

security = HTTPBearer(auto_error=False)

JWT_SECRET = os.environ['JWT_SECRET']
JWT_ALGORITHM = 'HS256'
JWT_EXPIRATION_HOURS = 24 * 30

FAST2SMS_API_KEY = os.environ.get('FAST2SMS_API_KEY', '')

# ──────────────── Models ────────────────

class ServiceModel(BaseModel):
    model_config = ConfigDict(extra="ignore")
    id: str = Field(default_factory=lambda: str(uuid.uuid4()))
    name: str
    category: str = ""
    gender: str = "Men"
    price: int = 0
    token_fee: int = 20
    duration: int = 30
    description: Optional[str] = None

class BarberModel(BaseModel):
    model_config = ConfigDict(extra="ignore")
    id: str = Field(default_factory=lambda: str(uuid.uuid4()))
    name: str
    bio: str = ""
    phone: str = ""
    rating: float = 5.0
    total_ratings: int = 0
    services_expert: List[str] = Field(default_factory=list)
    photo_url: Optional[str] = None
    available: bool = True
    commission_percent: float = 30.0

class CustomerModel(BaseModel):
    model_config = ConfigDict(extra="ignore")
    id: str = Field(default_factory=lambda: str(uuid.uuid4()))
    name: str
    phone: str
    email: Optional[str] = None
    password: str
    role: str = "customer"
    gender: Optional[str] = None
    total_spent: float = 0
    visit_count: int = 0
    notes: Optional[str] = None
    created_at: str = Field(default_factory=lambda: datetime.now(timezone.utc).isoformat())

class TokenModel(BaseModel):
    model_config = ConfigDict(extra="ignore")
    id: str = Field(default_factory=lambda: str(uuid.uuid4()))
    token_number: str = ""
    customer_id: str
    customer_name: str
    customer_phone: str
    gender: str = "Men"
    service_ids: List[str] = Field(default_factory=list)
    service_names: List[str] = Field(default_factory=list)
    barber_id: Optional[str] = None
    barber_name: str = ""
    total_price: int = 0
    token_fee: int = 0
    payment_status: str = "pending"
    service_status: str = "waiting"
    date: str = Field(default_factory=lambda: datetime.now(timezone.utc).strftime("%Y-%m-%d"))
    created_at: str = Field(default_factory=lambda: datetime.now(timezone.utc).isoformat())

class FeedbackModel(BaseModel):
    model_config = ConfigDict(extra="ignore")
    id: str = Field(default_factory=lambda: str(uuid.uuid4()))
    customer_name: str = ""
    customer_phone: str = ""
    barber_id: Optional[str] = None
    service_ids: List[str] = Field(default_factory=list)
    rating: int = 5
    comment: str = ""
    created_at: str = Field(default_factory=lambda: datetime.now(timezone.utc).isoformat())

# Request models

class SignupReq(BaseModel):
    name: str
    phone: str
    password: str
    email: Optional[str] = None
    gender: Optional[str] = None

class LoginReq(BaseModel):
    phone: str
    password: str

class BookingReq(BaseModel):
    gender: str
    service_ids: List[str]
    barber_id: Optional[str] = None

class FakePayReq(BaseModel):
    token_id: str

class FeedbackReq(BaseModel):
    customer_name: str = ""
    customer_phone: str = ""
    barber_id: Optional[str] = None
    service_ids: List[str] = Field(default_factory=list)
    rating: int = 5
    comment: str = ""

class ProfileUpdateReq(BaseModel):
    name: Optional[str] = None
    email: Optional[str] = None
    gender: Optional[str] = None
    notes: Optional[str] = None

class TokenStatusReq(BaseModel):
    status: str

class ShopSettingsUpdate(BaseModel):
    shop_name: Optional[str] = None
    address: Optional[str] = None
    phone: Optional[str] = None
    open_time: Optional[str] = None
    close_time: Optional[str] = None

# ──────────────── Helpers ────────────────

def hash_password(pw: str) -> str:
    return bcrypt.hashpw(pw.encode('utf-8'), bcrypt.gensalt()).decode('utf-8')

def verify_password(pw: str, hashed: str) -> bool:
    return bcrypt.checkpw(pw.encode('utf-8'), hashed.encode('utf-8'))

def create_jwt(user_id: str, phone: str, role: str = "customer") -> str:
    payload = {
        'user_id': user_id, 'phone': phone, 'role': role,
        'exp': datetime.now(timezone.utc) + timedelta(hours=JWT_EXPIRATION_HOURS)
    }
    return jwt.encode(payload, JWT_SECRET, algorithm=JWT_ALGORITHM)

def decode_jwt(token: str) -> dict:
    try:
        return jwt.decode(token, JWT_SECRET, algorithms=[JWT_ALGORITHM])
    except jwt.ExpiredSignatureError:
        raise HTTPException(status_code=401, detail="Token expired")
    except jwt.InvalidTokenError:
        raise HTTPException(status_code=401, detail="Invalid token")

async def get_current_user(credentials: HTTPAuthorizationCredentials = Depends(security)):
    if not credentials:
        raise HTTPException(status_code=401, detail="Not authenticated")
    payload = decode_jwt(credentials.credentials)
    user = await db.customers.find_one({"id": payload['user_id']}, {"_id": 0, "password": 0})
    if not user:
        raise HTTPException(status_code=404, detail="User not found")
    return user

def generate_token_number():
    num = random.randint(1, 999)
    letter = random.choice(string.ascii_uppercase)
    return f"K{letter}{num:03d}"

# ──────────────── Auth ────────────────

@api_router.post("/auth/signup")
async def signup(data: SignupReq):
    if await db.customers.find_one({"phone": data.phone}):
        raise HTTPException(status_code=400, detail="Phone number already registered")
    customer = CustomerModel(
        name=data.name, phone=data.phone, password=hash_password(data.password),
        email=data.email, gender=data.gender, role="customer"
    )
    doc = customer.model_dump()
    await db.customers.insert_one(doc)
    token = create_jwt(customer.id, customer.phone, "customer")
    return {"token": token, "customer": {
        "id": customer.id, "name": customer.name, "phone": customer.phone,
        "email": customer.email, "role": "customer", "gender": customer.gender
    }}

@api_router.post("/auth/login")
async def login(data: LoginReq):
    user = await db.customers.find_one({"phone": data.phone})
    if not user:
        raise HTTPException(status_code=401, detail="Invalid phone or password")
    if not verify_password(data.password, user['password']):
        raise HTTPException(status_code=401, detail="Invalid phone or password")
    token = create_jwt(user['id'], user['phone'], user.get('role', 'customer'))
    return {"token": token, "customer": {
        "id": user['id'], "name": user['name'], "phone": user['phone'],
        "email": user.get('email'), "role": user.get('role', 'customer'),
        "gender": user.get('gender')
    }}

@api_router.get("/auth/me")
async def me(current_user: dict = Depends(get_current_user)):
    return current_user

@api_router.put("/auth/profile")
async def update_profile(data: ProfileUpdateReq, current_user: dict = Depends(get_current_user)):
    updates = {k: v for k, v in data.model_dump().items() if v is not None}
    if updates:
        await db.customers.update_one({"id": current_user['id']}, {"$set": updates})
    user = await db.customers.find_one({"id": current_user['id']}, {"_id": 0, "password": 0})
    return user

# ──────────────── Services ────────────────

@api_router.get("/services")
async def get_services(gender: Optional[str] = None):
    query = {}
    if gender:
        query["gender"] = gender
    services = await db.services.find(query, {"_id": 0}).to_list(1000)
    return services

@api_router.get("/services/{service_id}")
async def get_service(service_id: str):
    svc = await db.services.find_one({"id": service_id}, {"_id": 0})
    if not svc:
        raise HTTPException(status_code=404, detail="Service not found")
    return svc

# ──────────────── Barbers ────────────────

@api_router.get("/barbers")
async def get_barbers():
    barbers = await db.barbers.find({}, {"_id": 0}).to_list(1000)
    return barbers

@api_router.get("/barbers/{barber_id}")
async def get_barber(barber_id: str):
    barber = await db.barbers.find_one({"id": barber_id}, {"_id": 0})
    if not barber:
        raise HTTPException(status_code=404, detail="Barber not found")
    return barber

@api_router.put("/barbers/{barber_id}/availability")
async def toggle_barber_availability(barber_id: str, available: bool):
    result = await db.barbers.update_one({"id": barber_id}, {"$set": {"available": available}})
    if result.matched_count == 0:
        raise HTTPException(status_code=404, detail="Barber not found")
    return {"message": "Availability updated"}

# ──────────────── Booking & Tokens ────────────────

@api_router.post("/bookings")
async def create_booking(data: BookingReq, current_user: dict = Depends(get_current_user)):
    if not data.service_ids:
        raise HTTPException(status_code=400, detail="Select at least one service")

    services = []
    total_price = 0
    svc_names = []
    for sid in data.service_ids:
        svc = await db.services.find_one({"id": sid}, {"_id": 0})
        if not svc:
            raise HTTPException(status_code=404, detail=f"Service {sid} not found")
        services.append(svc)
        total_price += svc['price']
        svc_names.append(svc['name'])

    token_fee_per = 20 if data.gender == "Men" else 25
    token_fee = len(data.service_ids) * token_fee_per

    barber_name = "Any Available"
    if data.barber_id:
        barber = await db.barbers.find_one({"id": data.barber_id}, {"_id": 0})
        if barber:
            barber_name = barber['name']

    token = TokenModel(
        token_number=generate_token_number(),
        customer_id=current_user['id'],
        customer_name=current_user['name'],
        customer_phone=current_user['phone'],
        gender=data.gender,
        service_ids=data.service_ids,
        service_names=svc_names,
        barber_id=data.barber_id,
        barber_name=barber_name,
        total_price=total_price,
        token_fee=token_fee,
        payment_status="pending",
        service_status="waiting"
    )

    doc = token.model_dump()
    await db.tokens.insert_one(doc)

    return {"token_id": token.id, "token_number": token.token_number,
            "total_price": total_price, "token_fee": token_fee,
            "grand_total": total_price + token_fee,
            "services": svc_names, "barber": barber_name,
            "payment_status": "pending"}

@api_router.post("/payments/fake")
async def fake_payment(data: FakePayReq, current_user: dict = Depends(get_current_user)):
    token = await db.tokens.find_one({"id": data.token_id})
    if not token:
        raise HTTPException(status_code=404, detail="Token not found")
    if token['customer_id'] != current_user['id']:
        raise HTTPException(status_code=403, detail="Not authorized")
    if token['payment_status'] == 'paid':
        raise HTTPException(status_code=400, detail="Already paid")

    await db.tokens.update_one(
        {"id": data.token_id},
        {"$set": {"payment_status": "paid"}}
    )

    # Update customer stats
    await db.customers.update_one(
        {"id": current_user['id']},
        {"$inc": {"total_spent": token['total_price'] + token['token_fee'], "visit_count": 1}}
    )

    # Log to analytics
    await db.analytics.insert_one({
        "id": str(uuid.uuid4()),
        "token_id": data.token_id,
        "customer_id": current_user['id'],
        "barber_id": token.get('barber_id'),
        "service_ids": token['service_ids'],
        "gender": token['gender'],
        "amount": token['total_price'] + token['token_fee'],
        "date": token['date'],
        "created_at": datetime.now(timezone.utc).isoformat()
    })

    # Send SMS if key configured
    if FAST2SMS_API_KEY:
        try:
            import requests
            phone = current_user['phone']
            msg = f"Hi {current_user['name']}! Your token {token['token_number']} at Kirtan's Salon is confirmed. Total: Rs.{token['total_price'] + token['token_fee']}. See you soon!"
            requests.post("https://www.fast2sms.com/dev/bulkV2", headers={
                "authorization": FAST2SMS_API_KEY,
                "Content-Type": "application/x-www-form-urlencoded"
            }, data={"sender_id": "FSTSMS", "message": msg, "language": "english", "route": "q", "numbers": phone}, timeout=10)
        except Exception as e:
            logger.warning(f"SMS failed: {e}")

    return {"success": True, "token_number": token['token_number'],
            "message": "Payment successful! Your token is confirmed."}

# ──────────────── Token Queue ────────────────

@api_router.get("/tokens/queue")
async def get_token_queue(date: Optional[str] = None):
    if not date:
        date = datetime.now(timezone.utc).strftime("%Y-%m-%d")
    tokens = await db.tokens.find(
        {"date": date, "payment_status": "paid"},
        {"_id": 0}
    ).sort("created_at", 1).to_list(1000)
    return tokens

@api_router.get("/tokens/my")
async def get_my_tokens(current_user: dict = Depends(get_current_user)):
    tokens = await db.tokens.find(
        {"customer_id": current_user['id']},
        {"_id": 0}
    ).sort("created_at", -1).to_list(1000)
    return tokens

@api_router.put("/tokens/{token_id}/status")
async def update_token_status(token_id: str, data: TokenStatusReq):
    if data.status not in ["waiting", "in_progress", "completed", "cancelled"]:
        raise HTTPException(status_code=400, detail="Invalid status")
    result = await db.tokens.update_one({"id": token_id}, {"$set": {"service_status": data.status}})
    if result.matched_count == 0:
        raise HTTPException(status_code=404, detail="Token not found")
    return {"message": "Token status updated"}

# ──────────────── Feedback ────────────────

@api_router.post("/feedback")
async def create_feedback(data: FeedbackReq):
    fb = FeedbackModel(**data.model_dump())
    doc = fb.model_dump()
    await db.feedback.insert_one(doc)

    # Update barber rating if provided
    if data.barber_id:
        barber = await db.barbers.find_one({"id": data.barber_id})
        if barber:
            old_total = barber.get('total_ratings', 0)
            old_rating = barber.get('rating', 5.0)
            new_total = old_total + 1
            new_rating = ((old_rating * old_total) + data.rating) / new_total
            await db.barbers.update_one(
                {"id": data.barber_id},
                {"$set": {"rating": round(new_rating, 1), "total_ratings": new_total}}
            )

    return {"message": "Feedback submitted successfully"}

@api_router.get("/feedback")
async def get_all_feedback():
    fbs = await db.feedback.find({}, {"_id": 0}).sort("created_at", -1).to_list(1000)
    return fbs

# ──────────────── Admin Analytics ────────────────

@api_router.get("/admin/stats")
async def admin_stats():
    total_customers = await db.customers.count_documents({"role": "customer"})
    today = datetime.now(timezone.utc).strftime("%Y-%m-%d")
    total_tokens = await db.tokens.count_documents({"payment_status": "paid"})
    today_tokens = await db.tokens.count_documents({"date": today, "payment_status": "paid"})

    # Revenue
    pipeline = [
        {"$match": {"payment_status": "paid"}},
        {"$group": {"_id": None, "total": {"$sum": "$total_price"}, "token_total": {"$sum": "$token_fee"}}}
    ]
    rev = await db.tokens.aggregate(pipeline).to_list(1)
    total_revenue = rev[0]['total'] if rev else 0
    total_token_revenue = rev[0]['token_total'] if rev else 0

    # Today revenue
    pipeline_today = [
        {"$match": {"payment_status": "paid", "date": today}},
        {"$group": {"_id": None, "total": {"$sum": "$total_price"}, "token_total": {"$sum": "$token_fee"}}}
    ]
    rev_today = await db.tokens.aggregate(pipeline_today).to_list(1)
    today_revenue = rev_today[0]['total'] if rev_today else 0
    today_token_revenue = rev_today[0]['token_total'] if rev_today else 0

    # Best service
    pipeline_svc = [
        {"$match": {"payment_status": "paid"}},
        {"$unwind": "$service_names"},
        {"$group": {"_id": "$service_names", "count": {"$sum": 1}}},
        {"$sort": {"count": -1}},
        {"$limit": 5}
    ]
    best_services = await db.tokens.aggregate(pipeline_svc).to_list(5)

    # Top barber by revenue
    pipeline_barber = [
        {"$match": {"payment_status": "paid", "barber_id": {"$ne": None}}},
        {"$group": {"_id": "$barber_id", "barber_name": {"$first": "$barber_name"}, "revenue": {"$sum": "$total_price"}, "count": {"$sum": 1}}},
        {"$sort": {"revenue": -1}}
    ]
    top_barbers = await db.tokens.aggregate(pipeline_barber).to_list(10)

    # Weekly revenue (last 7 days)
    week_ago = (datetime.now(timezone.utc) - timedelta(days=7)).strftime("%Y-%m-%d")
    pipeline_weekly = [
        {"$match": {"payment_status": "paid", "date": {"$gte": week_ago}}},
        {"$group": {"_id": "$date", "revenue": {"$sum": "$total_price"}, "tokens": {"$sum": 1}}},
        {"$sort": {"_id": 1}}
    ]
    weekly_data = await db.tokens.aggregate(pipeline_weekly).to_list(7)

    return {
        "total_customers": total_customers,
        "total_tokens": total_tokens,
        "today_tokens": today_tokens,
        "total_revenue": total_revenue,
        "total_token_revenue": total_token_revenue,
        "today_revenue": today_revenue,
        "today_token_revenue": today_token_revenue,
        "best_services": [{"name": s['_id'], "count": s['count']} for s in best_services],
        "top_barbers": [{"barber_id": b['_id'], "name": b['barber_name'], "revenue": b['revenue'], "services": b['count']} for b in top_barbers],
        "weekly_revenue": [{"date": d['_id'], "revenue": d['revenue'], "tokens": d['tokens']} for d in weekly_data]
    }

@api_router.get("/admin/customers")
async def admin_customers():
    customers = await db.customers.find(
        {"role": "customer"},
        {"_id": 0, "password": 0}
    ).sort("created_at", -1).to_list(1000)
    return customers

@api_router.get("/admin/barber-stats/{barber_id}")
async def barber_stats(barber_id: str):
    today = datetime.now(timezone.utc).strftime("%Y-%m-%d")
    pipeline = [
        {"$match": {"barber_id": barber_id, "payment_status": "paid", "date": today}},
        {"$group": {"_id": None, "revenue": {"$sum": "$total_price"}, "count": {"$sum": 1}}}
    ]
    result = await db.tokens.aggregate(pipeline).to_list(1)
    today_revenue = result[0]['revenue'] if result else 0
    today_count = result[0]['count'] if result else 0

    barber = await db.barbers.find_one({"id": barber_id}, {"_id": 0})
    commission = today_revenue * (barber.get('commission_percent', 30) / 100) if barber else 0

    return {
        "today_services": today_count,
        "today_revenue": today_revenue,
        "commission": round(commission),
        "rating": barber.get('rating', 5.0) if barber else 5.0
    }

# ──────────────── Shop Settings ────────────────

@api_router.get("/shop-settings")
async def get_shop_settings():
    settings = await db.shop_settings.find_one({"id": "shop_settings"}, {"_id": 0})
    if not settings:
        default = {
            "id": "shop_settings",
            "shop_name": "The Kirtan's Salon",
            "address": "Shop no 2, Netaji Nagar, Jay Hind Sq., Nagpur, MH 440035",
            "phone": "8830002443",
            "email": "kirtanssalon@gmail.com",
            "open_time": "10:00",
            "close_time": "21:00"
        }
        await db.shop_settings.insert_one(default)
        return {k: v for k, v in default.items() if k != '_id'}
    return settings

@api_router.put("/shop-settings")
async def update_shop_settings(data: ShopSettingsUpdate):
    updates = {k: v for k, v in data.model_dump().items() if v is not None}
    if not updates:
        raise HTTPException(status_code=400, detail="Nothing to update")
    await db.shop_settings.update_one({"id": "shop_settings"}, {"$set": updates}, upsert=True)
    return {"message": "Settings updated"}

# ──────────────── Root ────────────────

@api_router.get("/")
async def root():
    return {"message": "The Kirtan's Salon API"}

# ──────────────── Seed Data ────────────────

@api_router.post("/init-data")
async def init_data():
    if await db.services.count_documents({}) > 0:
        return {"message": "Already initialized"}

    # Men's services
    men_services = [
        {"name": "Haircut", "category": "Hair", "gender": "Men", "price": 200, "token_fee": 20, "duration": 30, "description": "Classic & modern haircuts"},
        {"name": "Beard Trim", "category": "Grooming", "gender": "Men", "price": 100, "token_fee": 20, "duration": 20, "description": "Professional beard shaping"},
        {"name": "Cleanup", "category": "Skin", "gender": "Men", "price": 250, "token_fee": 20, "duration": 35, "description": "Deep face cleanup"},
        {"name": "Hair Color", "category": "Hair", "gender": "Men", "price": 500, "token_fee": 20, "duration": 60, "description": "Premium hair coloring"},
        {"name": "Head Massage", "category": "Spa", "gender": "Men", "price": 150, "token_fee": 20, "duration": 25, "description": "Relaxing head massage"},
        {"name": "Facial", "category": "Skin", "gender": "Men", "price": 400, "token_fee": 20, "duration": 45, "description": "Premium facial treatment"},
    ]
    # Women's services
    women_services = [
        {"name": "Advanced Haircut", "category": "Hair", "gender": "Women", "price": 500, "token_fee": 25, "duration": 45, "description": "Precision haircut & styling"},
        {"name": "Facial", "category": "Skin", "gender": "Women", "price": 600, "token_fee": 25, "duration": 50, "description": "Premium facial treatment"},
        {"name": "Makeup", "category": "Beauty", "gender": "Women", "price": 1500, "token_fee": 25, "duration": 60, "description": "Professional makeup"},
        {"name": "Mani-Pedi", "category": "Beauty", "gender": "Women", "price": 800, "token_fee": 25, "duration": 50, "description": "Manicure & pedicure combo"},
        {"name": "Hair Spa", "category": "Spa", "gender": "Women", "price": 700, "token_fee": 25, "duration": 60, "description": "Luxurious hair spa"},
        {"name": "Waxing", "category": "Beauty", "gender": "Women", "price": 400, "token_fee": 25, "duration": 40, "description": "Full body waxing"},
        {"name": "Bridal Package", "category": "Bridal", "gender": "Women", "price": 5000, "token_fee": 25, "duration": 180, "description": "Complete bridal makeover"},
    ]

    all_services = men_services + women_services
    for svc in all_services:
        s = ServiceModel(**svc)
        await db.services.insert_one(s.model_dump())

    # Barbers
    barbers_data = [
        {"name": "Kirtan", "bio": "Owner & Master Stylist. 8+ years of experience.", "phone": "8830002443",
         "services_expert": ["Haircut", "Hair Color", "Beard Trim"],
         "photo_url": "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=400", "commission_percent": 0},
        {"name": "Ravi", "bio": "Specialist in modern hairstyles & grooming.", "phone": "9876543210",
         "services_expert": ["Haircut", "Cleanup", "Head Massage"],
         "photo_url": "https://images.unsplash.com/photo-1506794778202-cad84cf45f1d?w=400", "commission_percent": 30},
        {"name": "Priya", "bio": "Expert in women's styling, facials & bridal.", "phone": "9876543211",
         "services_expert": ["Advanced Haircut", "Facial", "Makeup", "Bridal Package"],
         "photo_url": "https://images.unsplash.com/photo-1580618672591-eb180b1a973f?w=400", "commission_percent": 30},
    ]
    for b in barbers_data:
        barber = BarberModel(**b)
        await db.barbers.insert_one(barber.model_dump())

    return {"message": "Data seeded successfully"}

# ──────────────── Admin Seed ────────────────

async def seed_admin():
    admin_phone = os.environ.get("ADMIN_PHONE", "8830002443")
    admin_password = os.environ.get("ADMIN_PASSWORD", "kirtan@admin123")
    existing = await db.customers.find_one({"phone": admin_phone, "role": "admin"})
    if not existing:
        admin = CustomerModel(
            name="Kirtan (Owner)", phone=admin_phone,
            password=hash_password(admin_password), role="admin"
        )
        await db.customers.insert_one(admin.model_dump())
        logger.info(f"Admin seeded: {admin_phone}")
    else:
        if not verify_password(admin_password, existing['password']):
            await db.customers.update_one(
                {"phone": admin_phone, "role": "admin"},
                {"$set": {"password": hash_password(admin_password)}}
            )
            logger.info("Admin password updated")

@app.on_event("startup")
async def startup():
    await seed_admin()
    await db.customers.create_index("phone")
    logger.info("Kirtan's Salon API started")

app.include_router(api_router)

app.add_middleware(
    CORSMiddleware,
    allow_credentials=True,
    allow_origins=os.environ.get('CORS_ORIGINS', '*').split(','),
    allow_methods=["*"],
    allow_headers=["*"],
)

@app.on_event("shutdown")
async def shutdown():
    client.close()
