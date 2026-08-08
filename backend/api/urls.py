from django.urls import path, include
from rest_framework.routers import DefaultRouter
from rest_framework_simplejwt.views import TokenRefreshView
from .views import (
    RegisterView, LoginView, ProfileView, FoodItemViewSet,
    InventoryItemViewSet, ConsumptionLogViewSet, ResourceViewSet,
    FoodImageViewSet, DashboardView, TrackingView, ChatView,
    AIConsumptionAnalyzerView, AIMealOptimizationView,
    AIExpirationPredictionView, AIWasteEstimationView, OCRProcessImageView,
    AdminAnalyticsView
)

router = DefaultRouter()
router.register(r'food-items', FoodItemViewSet, basename='fooditem')
router.register(r'inventory', InventoryItemViewSet, basename='inventory')
router.register(r'logs', ConsumptionLogViewSet, basename='log')
router.register(r'resources', ResourceViewSet, basename='resource')
router.register(r'images', FoodImageViewSet, basename='image')

urlpatterns = [
    path('auth/register/', RegisterView.as_view(), name='register'),
    path('auth/register', RegisterView.as_view(), name='register-no-slash'),
    path('auth/login/', LoginView.as_view(), name='login'),
    path('auth/login', LoginView.as_view(), name='login-no-slash'),
    path('auth/token/refresh/', TokenRefreshView.as_view(), name='token-refresh'),
    path('auth/profile/', ProfileView.as_view(), name='profile'),
    path('dashboard/', DashboardView.as_view(), name='dashboard'),
    path('tracking/', TrackingView.as_view(), name='tracking'),
    path('chat/', ChatView.as_view(), name='chat'),
    # AI Features
    path('ai/consumption-analyzer/', AIConsumptionAnalyzerView.as_view(), name='ai-consumption-analyzer'),
    path('ai/meal-optimization/', AIMealOptimizationView.as_view(), name='ai-meal-optimization'),
    path('ai/expiration-prediction/', AIExpirationPredictionView.as_view(), name='ai-expiration-prediction'),
    path('ai/waste-estimation/', AIWasteEstimationView.as_view(), name='ai-waste-estimation'),
    path('ai/ocr-process/', OCRProcessImageView.as_view(), name='ocr-process'),
    # Admin Panel
    path('admin/analytics/', AdminAnalyticsView.as_view(), name='admin-analytics'),
    path('', include(router.urls)),
]

